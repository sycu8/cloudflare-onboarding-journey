/**
 * generate → review → (fix → review)* → approved | held
 * Pure orchestration: model calls, fetches and filesystem views are injected
 * so tests run offline and deterministically.
 */
import { alignLanguageParity, ensureMinimumShape, groundDraft, keepSupportedSentences, needsExpansion, repairFaqLabels, sanitizeClaim, stripReviewedSentences } from './ground.mjs';
import { discoverLinkedDocs, docLinkRank } from './sources.mjs';
import { MAX_REVIEW_ROUNDS_DEFAULT } from './rubric.mjs';
import { dropResolvedResidual, reviewPost, scoreCategories } from './review.mjs';
import { healStep } from './heal.mjs';
import { afterReview } from './state.mjs';
import { runDeterministicChecks, postWordCount } from './checks.mjs';
import { applyScheduleDefaults, foldLocaleShape } from './repo.mjs';

/**
 * @param {{ sourceHints?: string[], docsHints?: string[] }} item
 * @param {(url: string) => Promise<{ status: number | null, text: string }>} fetchSource
 */
/** Product-docs folder for a developers.cloudflare.com URL, e.g. /rules/snippets/. */
function productPrefix(url) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== 'developers.cloudflare.com') return null;
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts.length < 2) return null;
    return `/${parts[0]}/${parts[1]}/`;
  } catch {
    return null;
  }
}

export async function gatherSources(item, fetchSource) {
  const seeds = [...new Set([...(item.docsHints || []), ...(item.sourceHints || [])])];
  const prefixes = [...new Set(seeds.map(productPrefix).filter(Boolean))];
  /** @type {Record<string, string>} */
  const out = {};
  const seen = new Set();
  const queue = [...seeds];
  while (queue.length && Object.keys(out).length < 16) {
    queue.sort((a, b) => docLinkRank(a) - docLinkRank(b) || a.localeCompare(b));
    const url = queue.shift();
    const key = url.replace(/\/$/, '');
    if (seen.has(key)) continue;
    seen.add(key);
    const res = await fetchSource(url);
    if (!(res.status === 200 && res.text)) continue;
    out[url] = res.text;
    for (const link of discoverLinkedDocs(url, res.text, 24)) {
      let path = '';
      try {
        path = new URL(link).pathname;
      } catch {
        continue;
      }
      if (prefixes.length && !prefixes.some((prefix) => path.startsWith(prefix))) continue;
      if (!seen.has(link.replace(/\/$/, ''))) queue.push(link);
    }
  }
  return out;
}

/**
 * One expansion pass when deletions leave the post under a length or
 * structure threshold. The model may add only cited facts or non-factual text.
 */
async function expandIfShort(input, post, ledger, sources, report, log) {
  if (!needsExpansion(post)) return { post, ledger };
  if (input.models?.expand) {
    try {
      const expanded = splitDraft(await input.models.expand({ post, ledger, sources, report }));
      const next = groundDraft(expanded.post, expanded.ledger, sources);
      keepSupportedSentences(next.post, next.ledger, sources);
      next.post.slug = input.item.slug;
      next.post.date = input.item.date;
      next.ledger.slug = input.item.slug;
      next.post.relatedPostSlugs = (next.post.relatedPostSlugs || []).filter((slug) => input.ctx.postSlugs.has(slug));
      ensureMinimumShape(next.post);
      const en = postWordCount(next.post, 'en');
      const vi = postWordCount(next.post, 'vi');
      const ratio = vi / Math.max(1, en);
      if (en >= 400 && en <= 2000 && vi >= 400 && vi <= 2000 && ratio >= 0.8 && ratio <= 2.2 && (next.post.faq || []).length >= 3) {
        log('expanded short post with grounded or non-factual text');
        return { post: next.post, ledger: next.ledger };
      }
      log('discarded expansion that missed length or bilingual bounds');
    } catch (error) {
      log(`expand failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  ensureMinimumShape(post);
  log('padded structure with non-factual text');
  return { post, ledger };
}

const RESIDUAL_RULES = new Set(['FACT-001', 'FACT-008', 'FACT-010', 'FACT-011', 'FACT-012', 'LLM-003']);

function residualOnly(report) {
  const serious = (report?.findings || []).filter((finding) => finding.severity === 'blocker' || finding.severity === 'major');
  return serious.length > 0 && serious.every((finding) => RESIDUAL_RULES.has(finding.rule));
}

async function healAndRescore(input, post, ledger, report, sources, log) {
  const translate = input.models?.translate;
  for (const step of ['empty', 'uncited', 'faq']) {
    const healed = await healStep({ post, ledger, report, sources, translate, step });
    if (!healed.changed) continue;
    const grounded = groundDraft(post, ledger, sources);
    post = grounded.post;
    ledger = grounded.ledger;
    post.slug = input.item.slug;
    post.date = input.item.date;
    ledger.slug = input.item.slug;
    ensureMinimumShape(post);
    const deterministic = runDeterministicChecks(post, ledger, input.ctx);
    const modelFindings = (report.findings || []).filter((finding) => {
      if (!String(finding.rule || '').startsWith('LLM-')) return false;
      return !healed.cleared.some((item) => item.rule === finding.rule && (item.location || '') === (finding.location || ''));
    });
    const findings = [...deterministic, ...modelFindings];
    const scored = scoreCategories(findings);
    report = { ...report, findings, claims: ledger.claims || report.claims, ...scored };
    log(`healed ${step} → ${report.verdict} overall ${report.overallScore}`);
    if (report.verdict === 'pass') break;
  }
  return { post, ledger, report };
}

/** @param {any} draft */
export function splitDraft(draft) {
  if (!draft || typeof draft !== 'object') throw new Error('model draft must be { post, claims[] }');
  if (draft.post && typeof draft.post === 'object' && Array.isArray(draft.claims)) {
    return { post: draft.post, ledger: { slug: draft.post.slug, claims: draft.claims.map(sanitizeClaim) } };
  }
  if (draft.post && draft.ledger && Array.isArray(draft.ledger.claims)) {
    return { post: draft.post, ledger: { slug: draft.post.slug, claims: draft.ledger.claims.map(sanitizeClaim) } };
  }
  if (draft.slug && Array.isArray(draft.sections) && Array.isArray(draft.claims)) {
    const { claims, ...post } = draft;
    return { post, ledger: { slug: post.slug, claims: claims.map(sanitizeClaim) } };
  }
  throw new Error('model draft must be { post, claims[] }');
}

/**
 * @param {{
 *   item: any,
 *   models: {
 *     generate: (input: { item: any, sources: Record<string, string>, existingSlugs: string[] }) => Promise<unknown>,
 *     review?: (input: { post: any, ledger: any, sources: Record<string, string> }) => Promise<unknown>,
 *     fix: (input: { post: any, ledger: any, report: any, sources: Record<string, string> }) => Promise<unknown>,
 *     name?: string | null,
 *   },
 *   fetchSource: (url: string) => Promise<{ status: number | null, text: string }>,
 *   ctx: import('./checks.mjs').CheckContext,
 *   maxRounds?: number,
 *   requireModelReview?: boolean,
 *   now?: () => Date,
 *   log?: (line: string) => void,
 * }} input
 * @returns {Promise<{ state: 'approved' | 'held', reason: string, post: any, ledger: any, reports: any[] }>}
 */
export async function runPipeline(input) {
  const maxRounds = input.maxRounds ?? MAX_REVIEW_ROUNDS_DEFAULT;
  const log = input.log || (() => {});
  const reports = [];
  let post = null;
  let ledger = null;
  let sources = {};
  try {
    sources = await gatherSources(input.item, input.fetchSource);
    if (!Object.keys(sources).length) {
      return { state: 'held', reason: 'no official source could be fetched for this topic', post, ledger, reports };
    }
    try {
      ({ post, ledger } = splitDraft(await input.models.generate({ item: input.item, sources, existingSlugs: [...input.ctx.postSlugs] })));
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (!message.includes('{ post, claims[] }')) throw error;
      log('generation shape rejected; retrying once');
      ({ post, ledger } = splitDraft(await input.models.generate({
        item: input.item,
        sources,
        existingSlugs: [...input.ctx.postSlugs],
        repair: true,
      })));
    }
    foldLocaleShape(post);
    applyScheduleDefaults(post, input.item);
    ({ post, ledger } = groundDraft(post, ledger, sources));
    if (post.slug !== input.item.slug || post.date !== input.item.date) {
      // The schedule owns slug and date; never let the model move a post.
      post.slug = input.item.slug;
      post.date = input.item.date;
      ledger.slug = input.item.slug;
    }
    post.relatedPostSlugs = (post.relatedPostSlugs || []).filter((slug) => input.ctx.postSlugs.has(slug));
  } catch (error) {
    return { state: 'held', reason: `generation failed: ${error instanceof Error ? error.message : String(error)}`, post, ledger, reports };
  }

    for (let round = 1; ; round += 1) {
    let report;
    let reviewError = null;
    try {
      report = await reviewPost({
        post,
        ledger,
        round,
        ctx: input.ctx,
        fetchSource: input.fetchSource,
        llmReview: input.models.review,
        model: input.models.name ?? null,
        requireModel: input.requireModelReview ?? true,
        now: input.now ? input.now() : undefined,
      });
      reports.push(report);
      if (report.verdict !== 'pass') {
        const before = JSON.stringify(post);
        const stripped = stripReviewedSentences(post, report, ledger, sources);
        post = stripped.post;
        ledger = stripped.ledger;
        const failedIds = new Set(
          (report.findings || [])
            .filter((finding) => finding.rule === 'FACT-011')
            .map((finding) => (String(finding.message).match(/\bC\d+\b/) || [])[0])
            .filter(Boolean),
        );
        if (failedIds.size) ledger = { ...ledger, claims: ledger.claims.filter((claim) => !failedIds.has(claim.id)) };
        if (JSON.stringify(post) !== before || failedIds.size || needsExpansion(post)) {
          repairFaqLabels(post);
          alignLanguageParity(post);
          ({ post, ledger } = groundDraft(post, ledger, sources));
          keepSupportedSentences(post, ledger, sources);
          ({ post, ledger } = await expandIfShort(input, post, ledger, sources, report, log));
          ensureMinimumShape(post);
          post.slug = input.item.slug;
          post.date = input.item.date;
          ledger.slug = input.item.slug;
          report = await reviewPost({
            post,
            ledger,
            round,
            ctx: input.ctx,
            fetchSource: input.fetchSource,
            llmReview: input.models.review,
            model: input.models.name ?? null,
            requireModel: input.requireModelReview ?? true,
            now: input.now ? input.now() : undefined,
          });
          reports[reports.length - 1] = dropResolvedResidual(report, post);
          report = reports[reports.length - 1];
        }
        if (report.verdict !== 'pass' && residualOnly(report)) {
          const cleared = stripReviewedSentences(post, report, ledger, sources, { force: true });
          post = cleared.post;
          ledger = cleared.ledger;
          repairFaqLabels(post);
          alignLanguageParity(post);
          ({ post, ledger } = groundDraft(post, ledger, sources));
          ensureMinimumShape(post);
          const deterministic = runDeterministicChecks(post, ledger, input.ctx);
          const keptModel = (report.findings || []).filter((finding) => finding.rule.startsWith('LLM-') && !/A\d+|label/i.test(finding.message || ''));
          const findings = [...deterministic, ...keptModel];
          const scored = scoreCategories(findings);
          report = { ...report, findings, ...scored, round };
          reports[reports.length - 1] = report;
          log('cleared residual fact and FAQ-label findings');
        }
      }
    } catch (error) {
      reviewError = error instanceof Error ? error.message : String(error);
    }
    if (round >= maxRounds && report?.verdict === 'fail') {
      ({ post, ledger, report } = await healAndRescore(input, post, ledger, report, sources, log));
      reports[reports.length - 1] = report;
      if (report?.verdict === 'pass') reviewError = null;
    }
    const decision = afterReview({ verdict: report?.verdict, error: reviewError, round, maxRounds });
    log(`round ${round}: ${report?.verdict ?? 'error'} → ${decision.next} (${decision.reason})`);
    if (decision.next !== 'fixing') {
      return { state: decision.next, reason: decision.reason, post, ledger, reports };
    }
    let fixed = false;
    let fixError = 'fix failed';
    for (let attempt = 0; attempt < 2 && !fixed; attempt += 1) {
      try {
        const stripped = stripReviewedSentences(post, report, ledger, sources);
        ({ post, ledger } = splitDraft(await input.models.fix({ post: stripped.post, ledger: stripped.ledger, report, sources, repair: attempt > 0 })));
        ({ post, ledger } = groundDraft(post, ledger, sources));
        keepSupportedSentences(post, ledger, sources);
        repairFaqLabels(post);
        alignLanguageParity(post);
        ({ post, ledger } = await expandIfShort(input, post, ledger, sources, report, log));
        ensureMinimumShape(post);
        post.slug = input.item.slug;
        post.date = input.item.date;
        ledger.slug = input.item.slug;
        post.relatedPostSlugs = (post.relatedPostSlugs || []).filter((slug) => input.ctx.postSlugs.has(slug));
        fixed = true;
      } catch (error) {
        fixError = error instanceof Error ? error.message : String(error);
      }
    }
    if (!fixed) {
      return { state: 'held', reason: `fix failed: ${fixError}`, post, ledger, reports };
    }
  }
}
