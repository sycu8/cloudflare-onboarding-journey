/**
 * Blog auto-review: rubric checks, source quote verification, report schema,
 * state machine and the generate → review → fix → approved | held loop.
 * Offline and deterministic (fake fetch and fake models).
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runDeterministicChecks, postWordCount } from './lib/blog-review/checks.mjs';
import { runPipeline } from './lib/blog-review/pipeline.mjs';
import { applyScheduleDefaults, buildCheckContext, foldLocaleShape, renderPostModule } from './lib/blog-review/repo.mjs';
import { blogPostSchemaErrors } from './lib/blog-review/postSchema.mjs';
import { dropResolvedResidual, quoteCoversClaim, reviewPost, scoreCategories } from './lib/blog-review/review.mjs';
import { normalizeClaimId, repairFaqLabels, sanitizeClaim } from './lib/blog-review/ground.mjs';
import { CATEGORIES } from './lib/blog-review/rubric.mjs';
import { REVIEW_REPORT_SCHEMA, validate } from './lib/blog-review/schema.mjs';
import { cachedSourceFetcher, candidateFetchUrls, isOfficialUrl, quoteFound } from './lib/blog-review/sources.mjs';
import { afterReview, canStart, normalizeStatus } from './lib/blog-review/state.mjs';
import { chatJson, extractJson, llmConfig } from './lib/llm.mjs';
import { mirrorRow, parseMaxRounds, processTargets, summaryEmail, writeApproved } from './blog-auto.mjs';
import { healStep } from './lib/blog-review/heal.mjs';
import { noteWithAttempts, parseAttempts, precheckDecision, selectRunQueue } from './lib/blog-review/queue.mjs';
import { shouldNudgePublish } from './blog-nudge.mjs';
import { assignPublishSlots, cadenceDecision, capForRun, countThisWeek, mergePublishRecords, recordShipped, todayInVietnam, weekday } from './lib/blog-review/cadence.mjs';
import { acceptCandidates, isNearDuplicate, isOfficialDocsUrl } from './lib/blog-review/planner.mjs';
import { afterMainPushRejected, prCreateBlocked, publishBranchName } from './blog-publish-ref.mjs';
import { blogKeywordText } from '../src/lib/search/localeText.ts';
import { publishedOnDisk } from './blog-on-approve.mjs';
import { countBlogWordsIsCorrupted } from './blog-register-scaffold.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const clone = (v) => JSON.parse(JSON.stringify(v));

// ---------------- fixtures ----------------
const DOC = 'https://developers.cloudflare.com/workers/platform/limits/';
const BLOG = 'https://blog.cloudflare.com/workers-kv-is-ga/';
const QUOTE = 'Workers KV is a global, low-latency, key-value data store.';
const PAGES = {
  [`${DOC}index.md`]: `# Limits\n\n${QUOTE} It supports exceptionally high read volumes.\n\nA Worker on the Free plan can use up to 10 ms of CPU time per request.`,
  [DOC]: '<html><body><p>Rendered page</p></body></html>',
  [BLOG]: '<html><body><article><p>Today we are announcing general availability.</p></article></body></html>',
};
const fakeFetch = cachedSourceFetcher(async (url) => (PAGES[url] ? { status: 200, text: PAGES[url] } : { status: 404, text: '' }));

const viSentence = 'Bài viết này giải thích cách Cloudflare giúp trang web của bạn chạy nhanh hơn và an toàn hơn cho người mới bắt đầu.';
const enSentence = 'This article explains how Cloudflare helps your website run faster and more safely for people who are just starting.';
const para = (n) => ({ vi: Array(n).fill(viSentence).join(' '), en: Array(n).fill(enSentence).join(' ') });

function goodPost() {
  return {
    slug: 'workers-kv-test-post',
    date: '2026-11-25',
    topic: 'workers',
    level: 'entry',
    readingMinutes: 3,
    title: { vi: 'Workers KV cho người mới: lưu dữ liệu gần người dùng', en: 'Workers KV for beginners: store data close to users' },
    description: {
      vi: 'Hướng dẫn ngắn gọn về Workers KV: khi nào nên dùng, giới hạn quan trọng và cách bắt đầu an toàn trên Cloudflare.',
      en: 'A short guide to Workers KV: when to use it, the limits that matter, and how to start safely on Cloudflare.',
    },
    excerpt: { vi: 'Workers KV là kho khóa-giá trị toàn cầu, độ trễ thấp.', en: 'Workers KV is a global, low-latency key-value store.' },
    keywords: { vi: 'Workers KV, Cloudflare, lưu trữ edge', en: 'Workers KV, Cloudflare, edge storage' },
    sections: [
      {
        heading: { vi: 'Workers KV là gì?', en: 'What is Workers KV?' },
        paragraphs: [
          { vi: 'Theo tài liệu chính thức, Workers KV là kho dữ liệu khóa-giá trị toàn cầu với độ trễ thấp.', en: 'According to the official docs, Workers KV is a global, low-latency key-value data store.' },
          para(4),
        ],
      },
      {
        heading: { vi: 'Giới hạn CPU trên gói Free', en: 'CPU limits on the Free plan' },
        paragraphs: [
          { vi: 'Một Worker trên gói Free được dùng tối đa 10 ms CPU cho mỗi request.', en: 'A Worker on the Free plan can use up to 10 ms of CPU time per request.' },
          para(4),
        ],
      },
      { heading: { vi: 'Bắt đầu thế nào?', en: 'How do you start?' }, paragraphs: [para(4), para(3)] },
    ],
    faq: [1, 2, 3].map((i) => ({
      question: { vi: `Câu hỏi thường gặp số ${i} về Workers KV là gì?`, en: `What is frequently asked question number ${i} about Workers KV?` },
      answer: para(1),
    })),
    sources: [
      { title: 'Workers limits', href: DOC },
      { title: 'Workers KV is GA', href: BLOG },
    ],
    relatedTrack: 'developer-platform',
    relatedProductSlugs: ['workers-kv'],
    relatedPostSlugs: ['kv-key-value-edge-khi-nao-dung'],
    hubLinks: [
      { href: '/blog/', label: { vi: 'Blog hub', en: 'Blog hub' } },
      { href: '/cloudflare-101/', label: { vi: 'Cloudflare 101', en: 'Cloudflare 101' } },
    ],
    diagramSlugs: ['fullstack-application'],
  };
}
function goodLedger() {
  return {
    slug: 'workers-kv-test-post',
    claims: [
      { id: 'C1', location: 's0.p0', text: 'Workers KV is a global low-latency key-value store.', sourceUrl: DOC, quote: QUOTE },
      { id: 'C2', location: 's1.p0', text: 'Free plan Workers get 10 ms CPU per request.', sourceUrl: DOC, quote: 'A Worker on the Free plan can use up to 10 ms of CPU time per request.' },
      { id: 'C3', location: 's1.heading', text: 'The Free plan has CPU limits.', sourceUrl: DOC, quote: 'A Worker on the Free plan can use up to 10 ms of CPU time per request.' },
    ],
  };
}

const files = { '/images/blog/kv-flow.svg': '<svg viewBox="0 0 10 10"><title>Workers to Workers KV</title><text font-size="14">Workers → Workers KV</text></svg>', '/images/blog/kv-flow.mmd': 'graph LR' };
const ctx = {
  diagramSlugs: new Set(['fullstack-application']),
  postSlugs: new Set(['kv-key-value-edge-khi-nao-dung']),
  today: '2026-11-22',
  fileSize: (p) => (p in files ? Buffer.byteLength(files[p]) : null),
  readText: (p) => files[p] ?? null,
};
const okModelReview = async ({ ledger }) => ({ claims: ledger.claims.map((c) => ({ id: c.id, verdict: 'supported' })), uncitedClaims: [], findings: [] });
const rules = (findings) => new Set(findings.map((f) => f.rule));

// ---------------- sources ----------------
assert.equal(isOfficialUrl('https://developers.cloudflare.com/kv/'), true);
assert.equal(isOfficialUrl('https://www.cloudflare.com/plans/'), true);
assert.equal(isOfficialUrl('https://www.cloudflare.com/vi-vn/plans/'), true);
assert.equal(isOfficialUrl('https://blog.cloudflare.com/x/'), true);
assert.equal(isOfficialUrl('http://developers.cloudflare.com/kv/'), false, 'https only');
assert.equal(isOfficialUrl('https://community.cloudflare.com/t/1'), false);
assert.equal(isOfficialUrl('https://developers.cloudflare.com.evil.example/'), false);
assert.equal(isOfficialUrl('https://www.cloudflare.com/careers/'), false);
assert.equal(isOfficialUrl('https://medium.com/cloudflare'), false);
assert.deepEqual(candidateFetchUrls('https://developers.cloudflare.com/kv/#x'), ['https://developers.cloudflare.com/kv/index.md', 'https://developers.cloudflare.com/kv/']);
assert.equal(quoteFound('<p>Workers&nbsp;KV is a <b>global</b>, low-latency, key-value data store.</p>', QUOTE), true);
assert.equal(quoteFound('Workers KV is a global key-value data store.', QUOTE), false, 'paraphrase is not a quote');
assert.equal(quoteFound('anything', 'too short'), false);

// ---------------- deterministic checks: the good post is clean ----------------
assert.ok(postWordCount(goodPost(), 'en') >= 400 && postWordCount(goodPost(), 'vi') >= 400, 'fixture length');
const clean = runDeterministicChecks(goodPost(), goodLedger(), ctx);
assert.deepEqual(clean, [], `good post should have no findings: ${JSON.stringify(clean, null, 1)}`);

// ---------------- each rule fails closed ----------------
const mutate = (fn, ledgerFn) => {
  const p = goodPost();
  const l = goodLedger();
  fn(p, l);
  if (ledgerFn) ledgerFn(l);
  return rules(runDeterministicChecks(p, l, ctx));
};
assert.ok(rules(runDeterministicChecks(goodPost(), null, ctx)).has('FACT-001'), 'missing ledger');
assert.ok(mutate((p, l) => { l.claims[0].sourceUrl = 'https://medium.com/kv'; }).has('FACT-002'), 'non-official claim source');
assert.ok(mutate((p) => { p.sources.push({ title: 'SO', href: 'https://stackoverflow.com/q/1' }); }).has('FACT-002'));
assert.ok(mutate((p, l) => { l.claims = l.claims.filter((c) => c.id !== 'C2'); }).has('FACT-004'), 'uncited number');
assert.ok(mutate((p) => { p.sections[2].paragraphs[0].en += ' It costs $5 per month.'; }).has('FACT-004'), 'uncited price');
assert.ok(mutate((p) => { p.sections[0].paragraphs[1].en += ' CloudFlare is great.'; }).has('FACT-005'), 'brand casing');
assert.ok(mutate((p, l) => { l.claims[0].location = 's9.p9'; }).has('FACT-001'), 'claim location must exist');
assert.ok(mutate((p) => { p.faq[0].answer.en = 'TODO'; }).has('STR-006'), 'placeholder');
assert.ok(mutate((p) => { p.sections = p.sections.slice(0, 2); }).has('STR-002'));
assert.ok(mutate((p) => { p.sections[2].paragraphs[0].vi = 'Bai viet nay giai thich cach Cloudflare giup trang web cua ban chay nhanh hon.'; }).has('I18N-003'), 'vi without diacritics');
assert.ok(mutate((p) => { delete p.sections[2].paragraphs[1].en; }).has('I18N-001'));
assert.ok(mutate((p) => { p.title.km = 'ខ្មែរ'; }).has('I18N-002'), 'km all-or-none');
assert.ok(mutate((p) => { p.sections[2].paragraphs[0].en = enSentence; }).has('I18N-005'), 'truncated translation');
assert.ok(mutate((p) => { p.relatedPostSlugs = ['does-not-exist']; }).has('SEO-005'));
assert.ok(mutate((p) => { p.title.en = 'KV'; }).has('SEO-002'));
assert.ok(mutate((p) => { p.sections[2].paragraphs[0].en += ' Run `wrangler publish` to ship.'; }).has('CODE-001'));
assert.ok(mutate((p) => { p.sections[2].paragraphs[0].en += ' Set node_compat = true in wrangler.toml.'; }).has('CODE-001'));
assert.ok(mutate((p) => { p.sections[2].paragraphs[0].en += ' Use compatibility_date = "2027-01-01" today.'; }).has('CODE-002'));
assert.ok(mutate((p) => { p.diagramSlugs = ['made-up-diagram']; }).has('DIA-001'));
const img = (extra) => ({ src: '/images/blog/kv-flow.svg', alt: { vi: 'Sơ đồ Workers đọc dữ liệu từ Workers KV', en: 'Diagram of a Worker reading from Workers KV' }, caption: { vi: 'Worker đọc khóa từ KV.', en: 'A Worker reads a key from KV.' }, provenance: 'original-diagram', labelsLanguageNeutral: true, ...extra });
assert.deepEqual([...mutate((p) => { p.images = [img()]; })], [], 'good original diagram passes');
assert.ok(mutate((p) => { p.images = [img({ src: 'https://example.com/a.png' })]; }).has('IMG-001'), 'no hotlinks');
assert.ok(mutate((p) => { p.images = [img({ src: '/images/blog/missing.webp' })]; }).has('IMG-001'));
assert.ok(mutate((p) => { p.images = [img({ alt: { vi: 'Sơ đồ Workers đọc dữ liệu', en: '' } })]; }).has('IMG-004'), 'alt in each language');
assert.ok(mutate((p) => { p.images = [img({ provenance: undefined })]; }).has('IMG-005'));
assert.ok(mutate((p) => { p.images = [img({ provenance: 'illustration', license: 'CC0', alt: { vi: 'Giao diện dashboard Cloudflare WAF', en: 'Cloudflare dashboard WAF screen' } })]; }).has('IMG-006'), 'no fake dashboard');
assert.ok(mutate((p) => { p.images = [img({ provenance: 'illustration' })]; }).has('IMG-008'), 'license');
files['/images/blog/bad.svg'] = '<svg><text font-size="8" onclick="x()">Worker KV</text></svg>';
const badSvg = mutate((p) => { p.images = [img({ src: '/images/blog/bad.svg', labelsLanguageNeutral: false })]; });
for (const r of ['DIA-002', 'DIA-003', 'DIA-004', 'DIA-005', 'DIA-006', 'DIA-007']) assert.ok(badSvg.has(r), r);

// ---------------- review: network + model, report schema ----------------
const passReport = await reviewPost({ post: goodPost(), ledger: goodLedger(), round: 1, ctx, fetchSource: fakeFetch, llmReview: okModelReview, model: 'fake', requireModel: true, now: new Date('2026-11-22T02:00:00Z') });
assert.equal(passReport.verdict, 'pass', JSON.stringify(passReport.findings));
assert.deepEqual(validate(REVIEW_REPORT_SCHEMA, passReport), []);
assert.ok(passReport.claims.every((c) => c.quoteFound && c.verdict === 'supported'));
assert.equal(passReport.categories.factual.score, 100);

const offline = await reviewPost({ post: goodPost(), ledger: goodLedger(), round: 1, ctx, llmReview: okModelReview, requireModel: true });
assert.equal(offline.verdict, 'fail', 'offline can never pass');
assert.ok(rules(offline.findings).has('FACT-006'));

const noModel = await reviewPost({ post: goodPost(), ledger: goodLedger(), round: 1, ctx, fetchSource: fakeFetch, requireModel: true });
assert.equal(noModel.verdict, 'fail', 'missing model fails closed');

const wrongQuote = goodLedger();
wrongQuote.claims[0].quote = 'Workers KV is strongly consistent everywhere at once.';
const wq = await reviewPost({ post: goodPost(), ledger: wrongQuote, round: 1, ctx, fetchSource: fakeFetch, llmReview: okModelReview, requireModel: true });
assert.equal(wq.verdict, 'fail');
assert.ok(rules(wq.findings).has('FACT-008'), 'invented quote is caught by code even if the model says supported');
assert.equal(wq.claims[0].verdict, 'unverifiable', 'model cannot upgrade an unfound quote');

const deadSource = goodPost();
deadSource.sources.push({ title: 'Gone', href: 'https://developers.cloudflare.com/gone/' });
assert.ok(rules((await reviewPost({ post: deadSource, ledger: goodLedger(), round: 1, ctx, fetchSource: fakeFetch, llmReview: okModelReview, requireModel: true })).findings).has('FACT-007'));

const contradicted = async ({ ledger }) => ({ claims: ledger.claims.map((c) => ({ id: c.id, verdict: c.id === 'C2' ? 'contradicted' : 'supported', note: 'paid plan' })), uncitedClaims: [], findings: [] });
assert.ok(rules((await reviewPost({ post: goodPost(), ledger: goodLedger(), round: 1, ctx, fetchSource: fakeFetch, llmReview: contradicted, requireModel: true })).findings).has('FACT-011'));
const uncited = async (i) => ({ ...(await okModelReview(i)), uncitedClaims: [{ location: 's2.p0', text: 'KV replicates in 1 second' }] });
assert.ok(rules((await reviewPost({ post: goodPost(), ledger: goodLedger(), round: 1, ctx, fetchSource: fakeFetch, llmReview: uncited, requireModel: true })).findings).has('FACT-012'));
const garbage = async () => ({ verdict: 'looks fine' });
assert.ok(rules((await reviewPost({ post: goodPost(), ledger: goodLedger(), round: 1, ctx, fetchSource: fakeFetch, llmReview: garbage, requireModel: true })).findings).has('FACT-009'), 'malformed model output fails closed');
const oddVerdict = async ({ ledger }) => ({ claims: ledger.claims.map((c) => ({ id: c.id, verdict: c.id === 'C1' ? 'mostly-true' : 'supported' })), uncitedClaims: [], findings: [] });
assert.ok(rules((await reviewPost({ post: goodPost(), ledger: goodLedger(), round: 1, ctx, fetchSource: fakeFetch, llmReview: oddVerdict, requireModel: true })).findings).has('FACT-011'), 'unknown verdict downgrades that claim');
assert.ok(!rules((await reviewPost({ post: goodPost(), ledger: goodLedger(), round: 1, ctx, fetchSource: fakeFetch, llmReview: oddVerdict, requireModel: true })).findings).has('FACT-009'), 'unknown verdict does not reject the whole review');
const aliasedIds = async ({ ledger }) => ({ claims: ledger.claims.map((c) => ({ id: `claim-${String(c.id).replace(/^C/i, '')}`, verdict: 'supported' })), uncitedClaims: [], findings: [] });
assert.ok(!rules((await reviewPost({ post: goodPost(), ledger: goodLedger(), round: 1, ctx, fetchSource: fakeFetch, llmReview: aliasedIds, requireModel: true })).findings).has('FACT-009'), 'claim-1 is normalized to C1');
const throws = async () => { throw new Error('HTTP 500'); };
assert.equal((await reviewPost({ post: goodPost(), ledger: goodLedger(), round: 1, ctx, fetchSource: fakeFetch, llmReview: throws, requireModel: true })).verdict, 'fail');

// scoring
const s1 = scoreCategories([{ rule: 'SEO-004', category: 'seo', severity: 'minor', message: 'x' }]);
assert.equal(s1.categories.seo.score, 90);
assert.equal(s1.verdict, 'pass', 'one minor SEO finding still passes');
const s2 = scoreCategories([{ rule: 'STR-003', category: 'structure', severity: 'major', message: 'x' }]);
assert.equal(s2.categories.structure.score, 75);
assert.equal(s2.verdict, 'fail', 'one major structure finding drops below 80');
assert.equal(scoreCategories([{ rule: 'FACT-003', category: 'factual', severity: 'minor', message: 'x' }]).verdict, 'fail', 'factual needs 100');
assert.deepEqual(Object.keys(s1.categories), CATEGORIES);

// ---------------- state machine ----------------
assert.deepEqual(afterReview({ verdict: 'pass', round: 1, maxRounds: 3 }).next, 'approved');
assert.deepEqual(afterReview({ verdict: 'fail', round: 1, maxRounds: 3 }).next, 'fixing');
assert.deepEqual(afterReview({ verdict: 'fail', round: 3, maxRounds: 3 }).next, 'held');
assert.deepEqual(afterReview({ error: 'boom', round: 1, maxRounds: 3 }).next, 'held');
assert.deepEqual(afterReview({ round: 1, maxRounds: 3 }).next, 'held');
assert.equal(normalizeStatus('emailed'), 'scheduled', 'legacy emailed rows re-enter the default-approved flow');
assert.equal(canStart({ item: {}, autoEnabled: true, alreadyPublished: false, requireEmailApproval: false }).ok, true, 'approved by default');
assert.equal(canStart({ item: {}, autoEnabled: false, alreadyPublished: false }).state, 'held_by_editor', 'kill switch');
assert.equal(canStart({ item: { hold: true }, autoEnabled: true, alreadyPublished: false }).ok, false);
assert.equal(canStart({ item: {}, autoEnabled: true, alreadyPublished: false, requireEmailApproval: true, emailApproved: false }).ok, false, 'email override');
assert.equal(canStart({ item: {}, autoEnabled: true, alreadyPublished: true }).state, 'published');
assert.equal(parseMaxRounds('2'), 2);
assert.equal(parseMaxRounds('99'), 3);
assert.equal(parseMaxRounds(undefined), 3);

// ---------------- pipeline ----------------
const item = { date: '2026-11-25', slug: 'workers-kv-test-post', sourceHints: [BLOG], docsHints: [DOC] };
let fixCalls = 0;
const broken = () => { const p = goodPost(); p.sections[1].paragraphs[0].en = 'A Worker on the Free plan can use up to 50 ms of CPU time per request.'; return p; };
const modelsFixOnce = {
  name: 'fake',
  generate: async () => ({ post: broken(), claims: goodLedger().claims.filter((c) => c.id !== 'C2' && c.id !== 'C3') }),
  review: okModelReview,
  fix: async () => { fixCalls += 1; return { post: goodPost(), claims: goodLedger().claims }; },
};
const approved = await runPipeline({ item, models: modelsFixOnce, fetchSource: fakeFetch, ctx, maxRounds: 3 });
assert.equal(approved.state, 'approved', approved.reason);
assert.equal(approved.reports.length, 1, 'uncited Free-plan figure is removed before review');
assert.equal(approved.reports[0].verdict, 'pass');
assert.equal(fixCalls, 0);
assert.equal(/Free plan|50 ms/i.test(approved.post.sections[1].paragraphs[0].en), false);

const stillBroken = () => {
  const p = goodPost();
  p.sections[2].paragraphs[0] = {
    vi: 'Ghi chú TODO còn sót cho người đọc.',
    en: 'TODO leftover for the reader note.',
  };
  return p;
};
const neverFixed = {
  ...modelsFixOnce,
  generate: async () => ({ post: stillBroken(), claims: goodLedger().claims }),
  fix: async () => ({ post: stillBroken(), claims: goodLedger().claims }),
};
const held = await runPipeline({ item, models: neverFixed, fetchSource: fakeFetch, ctx, maxRounds: 2 });
assert.equal(held.state, 'held');
assert.equal(held.reports.length, 2, 'stops after maxRounds');

const moved = await runPipeline({ item, models: { ...modelsFixOnce, generate: async () => ({ post: { ...goodPost(), slug: 'other', date: '2030-01-01' }, claims: goodLedger().claims }) }, fetchSource: fakeFetch, ctx });
assert.equal(moved.post.slug, item.slug, 'schedule owns slug/date');

assert.equal((await runPipeline({ item, models: { ...modelsFixOnce, generate: throws }, fetchSource: fakeFetch, ctx })).state, 'held');
let shapeTries = 0;
const shapeRetried = await runPipeline({
  item: { ...item, topic: 'ai', level: 'entry' },
  models: {
    ...modelsFixOnce,
    generate: async (call) => {
      shapeTries += 1;
      if (shapeTries === 1) return { nope: true };
      assert.equal(call.repair, true);
      const post = goodPost();
      post.topic = 'AI Crawl Control';
      post.level = 'Beginner';
      return { post, claims: goodLedger().claims.map((claim, index) => ({ ...claim, id: index === 0 ? 'claim-1' : claim.id })) };
    },
  },
  fetchSource: fakeFetch,
  ctx,
});
assert.equal(shapeRetried.state, 'approved', shapeRetried.reason);
assert.equal(shapeTries, 2);
assert.equal(shapeRetried.post.topic, 'ai');
assert.equal(shapeRetried.post.level, 'entry');
assert.ok(shapeRetried.ledger.claims.every((claim) => /^C\d{1,3}$/.test(claim.id)));
assert.equal((await runPipeline({ item: { ...item, sourceHints: [], docsHints: ['https://developers.cloudflare.com/nope/'] }, models: modelsFixOnce, fetchSource: fakeFetch, ctx })).state, 'held', 'no sources → held');
assert.equal((await runPipeline({ item, models: { ...modelsFixOnce, fix: throws, generate: async () => ({ post: stillBroken(), claims: goodLedger().claims }) }, fetchSource: fakeFetch, ctx })).state, 'held');

// ---------------- orchestrator gate ----------------
const queue = [{ date: '2026-11-22', slug: 'snippets-javascript-tren-edge' }, { date: '2026-11-25', slug: 'next-one' }];
const ran = [];
const r1 = await processTargets({ queue, env: { BLOG_AUTO_ENABLED: 'true' }, selectors: {}, today: '2026-11-22', published: new Set(), run: async (it) => { ran.push(it.slug); return { state: 'approved', reason: 'ok', files: [] }; } });
assert.deepEqual(ran, ['snippets-javascript-tren-edge']);
assert.equal(r1[0].state, 'approved');
const r2 = await processTargets({ queue, env: {}, selectors: {}, today: '2026-11-22', published: new Set(), run: async () => assert.fail('kill switch must stop generation') });
assert.equal(r2[0].state, 'held_by_editor');
const r3 = await processTargets({ queue, env: { BLOG_AUTO_ENABLED: 'true' }, selectors: { slug: 'snippets-javascript-tren-edge,next-one' }, today: '2026-11-01', published: new Set(['next-one']), run: async () => ({ state: 'held', reason: 'x', files: [] }) });
assert.deepEqual(r3.map((r) => r.state), ['held', 'published']);
assert.equal(r1[0].attempts, 1, 'a real attempt is counted');
const capped = await processTargets({
  queue,
  targets: [{ date: '2026-11-22', slug: 'snippets-javascript-tren-edge', attempts: 5 }],
  env: { BLOG_AUTO_ENABLED: 'true' },
  selectors: {},
  today: '2026-11-22',
  published: new Set(),
  run: async () => assert.fail('the retry cap must stop generation'),
});
assert.match(capped[0].reason, /retry cap/);
assert.equal(parseAttempts(noteWithAttempts('auto: held', 3)), 3);
assert.match(mirrorRow({ state: 'held', reason: 'facts', attempts: 4 }, {}).note, /attempts=4/);

const schedule = JSON.parse(readFileSync(path.join(root, 'src/data/blogSchedule.data.json'), 'utf8'));
const nextRun = selectRunQueue({ queue: schedule, today: '2026-12-07', published: new Set(), editorial: [] });
assert.deepEqual(nextRun.map((item) => item.slug), ['workers-static-assets-frontend']);
const afterCap = selectRunQueue({
  queue: schedule,
  today: '2026-12-07',
  published: new Set(['workers-static-assets-frontend']),
  editorial: [{ slug: 'waiting-room-bao-ve-khi-traffic-bung', status: 'held', note: 'auto: held | attempts=5' }],
});
assert.deepEqual(afterCap.map((item) => item.slug), ['dns-proxy-dam-may-cam-cho-nguoi-moi']);
const heldOnly = selectRunQueue({
  queue: schedule,
  today: '2026-12-08',
  published: new Set(schedule.map((item) => item.slug).filter((slug) => slug !== 'hyperdrive-ket-noi-postgres-nhanh-hon')),
  editorial: [{ slug: 'hyperdrive-ket-noi-postgres-nhanh-hon', status: 'held', note: 'attempts=1' }],
});
assert.equal(heldOnly[0].slug, 'hyperdrive-ket-noi-postgres-nhanh-hon', 'a held unpublished slug is still eligible');
const openNow = precheckDecision({ queue: schedule, today: '2026-12-07', published: new Set(), live: new Set(), editorial: [] });
assert.equal(openNow.needed, true);
assert.deepEqual(openNow.targets.map((item) => item.slug), ['workers-static-assets-frontend']);
const idle = precheckDecision({
  queue: schedule,
  today: '2026-12-07',
  published: new Set(schedule.filter((item) => item.date < '2026-12-07').map((item) => item.slug)),
  live: new Set(['workers-static-assets-frontend']),
  editorial: [],
});
assert.equal(idle.needed, false);
assert.match(idle.reason, /skip/);
const backlogOnly = precheckDecision({
  queue: schedule,
  today: '2026-12-07',
  published: new Set(),
  live: new Set(['workers-static-assets-frontend']),
  editorial: [],
});
assert.equal(backlogOnly.needed, true);
assert.equal(backlogOnly.targets[0].slug, 'dns-proxy-dam-may-cam-cho-nguoi-moi');
const raced = [];
const racedResult = await processTargets({
  queue,
  targets: [{ date: '2026-11-22', slug: 'snippets-javascript-tren-edge', attempts: 1 }],
  env: { BLOG_AUTO_ENABLED: 'true' },
  selectors: {},
  today: '2026-11-22',
  published: new Set(),
  confirmUnpublished: async () => false,
  run: async () => { raced.push('ran'); return { state: 'approved', reason: 'ok', files: [] }; },
});
assert.deepEqual(raced, []);
assert.equal(racedResult[0].state, 'published');
assert.equal(racedResult[0].attempts, 1, 'a slug that became live is not charged another attempt');

const emptySide = goodPost();
emptySide.sections[0].paragraphs[0] = { vi: 'Workers KV là khoá toàn cục, độ trễ thấp.', en: '' };
const filled = await healStep({
  post: emptySide,
  ledger: goodLedger(),
  report: { findings: [{ rule: 'I18N-001', severity: 'blocker', location: 's0.p0', message: 'Missing en text' }] },
  translate: async () => 'Workers KV is a global low-latency store.',
  step: 'empty',
});
assert.equal(filled.changed, true);
assert.match(emptySide.sections[0].paragraphs[0].en, /global low-latency/);
const dropped = goodPost();
dropped.sections[0].paragraphs[0] = { vi: '', en: 'This sentence has no Vietnamese side at all.' };
const removed = await healStep({
  post: dropped,
  ledger: goodLedger(),
  report: { findings: [{ rule: 'I18N-001', severity: 'blocker', location: 's0.p0', message: 'Missing vi text' }] },
  translate: async () => 'no diacritics here',
  step: 'empty',
});
assert.equal(removed.changed, true);
assert.equal(dropped.sections[0].paragraphs.some((p) => /no Vietnamese side/.test(p.en || '')), false);

const uncitedPost = goodPost();
uncitedPost.sections[1].paragraphs[0] = {
  vi: 'Snippets không cần một môi trường tính toán đầy đủ.',
  en: 'Snippets do not need a full compute environment.',
};
const strippedClaim = await healStep({
  post: uncitedPost,
  ledger: { claims: [] },
  report: { findings: [{ rule: 'FACT-012', severity: 'blocker', location: 's1.p0', message: 'uncited: Snippets do not need a full compute environment.' }] },
  step: 'uncited',
});
assert.equal(strippedClaim.changed, true);
assert.equal(JSON.stringify(uncitedPost.sections[1].paragraphs).includes('full compute environment'), false);

const faqPost = goodPost();
faqPost.faq[0].answer = {
  en: 'Workers KV is a global low-latency key-value store.',
  vi: 'Câu trả lời này nói về một chủ đề khác hẳn.',
};
const retranslated = await healStep({
  post: faqPost,
  ledger: { claims: [{ id: 'C9', location: 'faq0.a', text: 'Workers KV is a global low-latency key-value store.' }] },
  report: { findings: [{ rule: 'LLM-003', severity: 'blocker', location: 'faq0.a', message: 'Vietnamese answer does not match the English answer' }] },
  translate: async () => 'Workers KV là khoá toàn cục với độ trễ thấp.',
  step: 'faq',
});
assert.match(faqPost.faq[0].answer.vi, /độ trễ/);
assert.equal(retranslated.cleared[0].rule, 'LLM-003');

const mail = summaryEmail([{ date: '2026-11-22', slug: 'a', state: 'held', reason: 'still failing', lastReport: held.reports.at(-1) }]);
assert.match(mail.subject, /bị giữ/);
assert.match(mail.text, /KHÔNG được đăng/);

// ---------------- llm helpers (no network) ----------------
assert.deepEqual(extractJson('```json\n{"a":1}\n```'), { a: 1 });
assert.throws(() => extractJson('no json here'));
assert.equal(llmConfig({}).configured, false);
assert.equal(llmConfig({ BLOG_LLM_MODEL: '@cf/x', CLOUDFLARE_API_TOKEN: 't', CLOUDFLARE_ACCOUNT_ID: 'a' }).configured, true);
assert.equal(llmConfig({ BLOG_LLM_MODEL: '@cf/x' }).gatewayId, 'default', '@cf models need cf-aig-gateway-id');
assert.equal(llmConfig({ BLOG_LLM_MODEL: 'openai/gpt-5.5' }).gatewayId, '');
{
  let seen;
  const fakeAi = async (url, init) => { seen = { url, headers: init.headers, body: JSON.parse(init.body) }; return { ok: true, status: 200, json: async () => ({ output_text: '{"ok":true}' }) }; };
  const out = await chatJson({ system: 's', user: 'u' }, { env: { BLOG_LLM_MODEL: '@cf/openai/gpt-oss-120b', BLOG_AI_API_TOKEN: 'tok', CLOUDFLARE_ACCOUNT_ID: 'acc' }, fetchImpl: fakeAi });
  assert.deepEqual(out, { ok: true });
  assert.equal(seen.url, 'https://api.cloudflare.com/client/v4/accounts/acc/ai/v1/responses');
  assert.equal(seen.headers['cf-aig-gateway-id'], 'default');
  assert.equal(seen.body.model, '@cf/openai/gpt-oss-120b');
  assert.equal(seen.body.reasoning.effort, 'low');
  assert.equal(seen.body.max_output_tokens >= 8192, true);
  await assert.rejects(chatJson({ system: 's', user: 'u' }, { env: {} }), /required/);
}

// ---------------- approved files: TS module round-trips and registers ----------------
{
  const tmp = mkdtempSync(path.join(tmpdir(), 'blog-auto-'));
  try {
    mkdirSync(path.join(tmp, 'src/data/blogPosts'), { recursive: true });
    copyFileSync(path.join(root, 'src/data/blog.ts'), path.join(tmp, 'src/data/blog.ts'));
    const tricky = goodPost();
    tricky.sections[0].paragraphs[1].en += " It's a \\ backslash and a 'quote'.\nNew line.";
    const written = writeApproved(tmp, { post: tricky, ledger: goodLedger(), reports: [passReport] });
    assert.deepEqual(written.slice(1), ['src/data/blogReviews/workers-kv-test-post.claims.json', 'src/data/blogReviews/workers-kv-test-post.review.json', 'src/data/blog.ts']);
    const mod = await import(pathToFileURL(path.join(tmp, written[0])).href);
    assert.deepEqual(clone(Object.values(mod)[0]), clone(tricky), 'rendered TS imports back to the same post');
    assert.equal(publishedOnDisk('workers-kv-test-post', path.join(tmp, 'src/data/blogPosts')), true, 'legacy published detector sees it');
    const blogTs = readFileSync(path.join(tmp, 'src/data/blog.ts'), 'utf8');
    assert.match(blogTs, /import \{ postWorkersKvTestPost \} from '\.\/blogPosts\/workers-kv-test-post';/);
    assert.equal(countBlogWordsIsCorrupted(blogTs), false);
    assert.deepEqual(validate(REVIEW_REPORT_SCHEMA, JSON.parse(readFileSync(path.join(tmp, written[2]), 'utf8'))), []);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

// rule ids with digits (I18N-…) are valid in reports
assert.deepEqual(validate(REVIEW_REPORT_SCHEMA, { ...passReport, findings: [{ rule: 'I18N-002', category: 'bilingual', severity: 'major', message: 'x' }] }), []);

// ---------------- committed schema file matches the code ----------------
const committed = JSON.parse(readFileSync(path.join(root, 'docs/blog/review-report.schema.json'), 'utf8'));
assert.deepEqual(committed, JSON.parse(JSON.stringify(REVIEW_REPORT_SCHEMA)), 'regenerate docs/blog/review-report.schema.json');

// ---------------- real repo context loads; reference diagram slugs resolve ----------------
const repoCtx = buildCheckContext(root, { today: '2026-11-22', allowExistingSlug: true });
assert.ok(repoCtx.diagramSlugs.has('fullstack-application'));
assert.ok(repoCtx.postSlugs.size >= 30);

const dotted = goodPost();
delete dotted.keywords;
delete dotted.sections[0].heading;
dotted['keywords.vi'] = 'snippets, edge';
dotted['keywords.en'] = 'snippets, edge';
dotted.sections[0]['heading.vi'] = 'Snippets là gì';
dotted.sections[0]['heading.en'] = 'What Snippets are';
foldLocaleShape(dotted);
assert.equal(dotted.keywords.en, 'snippets, edge');
assert.equal(dotted.sections[0].heading.en, 'What Snippets are');
assert.equal(dotted['keywords.en'], undefined);
const rendered = renderPostModule(dotted, { exportName: 'postSnippet', reportRel: 'src/data/blogReviews/x.review.json' });
assert.match(rendered, /keywords: \{/);
assert.match(rendered, /heading: \{/);
assert.equal(/'keywords\.en'/.test(rendered), false);

const missingKeywords = goodPost();
delete missingKeywords.keywords;
assert.ok(rules(runDeterministicChecks(missingKeywords, goodLedger(), ctx)).has('I18N-001'), 'keywords without vi/en fail review');
const missingHeading = goodPost();
missingHeading.sections[0].heading = undefined;
assert.ok(
  runDeterministicChecks(missingHeading, goodLedger(), ctx).some((f) => f.rule === 'I18N-001' && f.location === 's0.heading'),
  'a heading without vi/en fails review',
);

assert.equal(blogKeywordText({ slug: 'x', topic: 'workers', level: 'entry' }), 'workers entry');
assert.equal(blogKeywordText({ keywords: undefined }).includes('undefined'), false);

assert.equal(mirrorRow({ state: 'approved', reason: 'all rubric thresholds met' }, {}).state, 'held');
assert.match(mirrorRow({ state: 'approved', reason: 'ok' }, {}).note, /publish build did not succeed/);
assert.equal(mirrorRow({ state: 'approved', reason: 'ok' }, { PUBLISH_SUCCEEDED: 'true' }).state, 'approved');
assert.equal(mirrorRow({ state: 'held', reason: 'no' }, { PUBLISH_SUCCEEDED: 'true' }).state, 'held');

let reviewCalls = 0;
const retryLedger = goodLedger();
retryLedger.claims = [
  ...retryLedger.claims,
  { id: 'C9', location: 'excerpt', text: 'This claim invents a paid-plan limit the quote does not contain.', sourceUrl: DOC, quote: QUOTE },
];
const flakyReview = async ({ ledger }) => {
  reviewCalls += 1;
  const ids = (ledger?.claims || []).map((claim) => claim.id);
  const visible = reviewCalls === 1 ? ids.filter((id) => id !== 'C9') : ids;
  return { claims: visible.map((id) => ({ id, verdict: 'supported' })), uncitedClaims: [], findings: [] };
};
const retried = await reviewPost({ post: goodPost(), ledger: retryLedger, round: 1, ctx, fetchSource: fakeFetch, llmReview: flakyReview, requireModel: true });
assert.ok(!rules(retried.findings).has('FACT-010'), 'a missing verdict is retried before FACT-010');
assert.ok(reviewCalls >= 2);

let stubbornCalls = 0;
const neverVerdict = async () => {
  stubbornCalls += 1;
  return { claims: [], uncitedClaims: [], findings: [] };
};
const uncovered = goodLedger();
uncovered.claims = [{ id: 'C9', location: 'excerpt', text: 'This claim invents a paid-plan limit the quote does not contain.', sourceUrl: DOC, quote: QUOTE }];
const stillMissing = await reviewPost({ post: goodPost(), ledger: uncovered, round: 1, ctx, fetchSource: fakeFetch, llmReview: neverVerdict, requireModel: true });
assert.ok(rules(stillMissing.findings).has('FACT-010'));
assert.equal(stubbornCalls, 3, 'initial review plus two batch retries');
assert.equal(quoteCoversClaim('Workers KV is a global low-latency key-value store.', QUOTE), true);

const labeled = goodPost();
labeled.faq[2].answer = { vi: 'A5: Có thể.', en: 'A5: Yes.' };
repairFaqLabels(labeled);
assert.equal(labeled.faq[2].answer.vi, 'Có thể.');
assert.equal(labeled.faq[2].answer.en, 'Yes.');
const residual = dropResolvedResidual({
  findings: [
    { rule: 'FACT-012', category: 'factual', severity: 'blocker', message: 'Uncited Cloudflare claim: A sentence that is gone from the post entirely now.' },
    { rule: 'LLM-003', category: 'bilingual', severity: 'major', message: 'FAQ answer label is mismatched (A5 instead of A3).', location: 'faq2.a' },
  ],
  categories: {},
}, labeled);
assert.equal(residual.findings.length, 0);
assert.equal(residual.verdict, 'pass');

const bare = goodPost();
delete bare.topic;
delete bare.title.en;
assert.ok(blogPostSchemaErrors(bare).some((issue) => issue.startsWith('topic')));
assert.ok(blogPostSchemaErrors(bare).some((issue) => issue.includes('title.en')));
assert.ok(rules(runDeterministicChecks(bare, goodLedger(), ctx)).has('I18N-001'), 'schema gaps block review');
const scheduled = goodPost();
delete scheduled.topic;
delete scheduled.level;
applyScheduleDefaults(scheduled, { topic: 'workers', level: 'entry' });
assert.equal(scheduled.topic, 'workers');
assert.equal(blogPostSchemaErrors(goodPost()).length, 0);
const coerced = goodPost();
coerced.topic = 'AI Crawl Control';
coerced.level = 'Beginner';
applyScheduleDefaults(coerced, { topic: 'ai', level: 'entry' });
assert.equal(coerced.topic, 'ai');
assert.equal(coerced.level, 'entry');
const kept = goodPost();
kept.topic = 'security';
applyScheduleDefaults(kept, { topic: 'ai', level: 'entry' });
assert.equal(kept.topic, 'security', 'a valid enum is not replaced by the schedule');
assert.equal(normalizeClaimId('claim-1'), 'C1');
assert.equal(normalizeClaimId('C01'), 'C01');
assert.equal(normalizeClaimId('c2'), 'C2');
assert.equal(sanitizeClaim({ id: 'c2', location: 's0.p0', text: 'x', sourceUrl: DOC, quote: QUOTE, verdict: 'supported' }).id, 'C2');
assert.equal('verdict' in sanitizeClaim({ id: 'C2', text: 'x', verdict: 'supported' }), false);

const now = Date.parse('2026-12-08T00:00:00Z');
const at = (conclusion, createdAt, status = 'completed') => ({ status, conclusion, createdAt });
assert.equal(shouldNudgePublish([], now).dispatch, true);
assert.equal(shouldNudgePublish([at('success', '2026-12-07T20:00:00Z')], now).dispatch, true, 'a success older than 2 hours can be nudged');
assert.equal(shouldNudgePublish([at('success', '2026-12-07T23:00:00Z')], now).dispatch, false);
assert.equal(shouldNudgePublish([at('skipped', '2026-12-07T23:30:00Z')], now).dispatch, false);
assert.equal(shouldNudgePublish([{ status: 'in_progress', conclusion: '', createdAt: '2026-12-07T18:00:00Z' }], now).dispatch, false);
assert.equal(shouldNudgePublish([{ status: 'queued', conclusion: '', createdAt: '2026-12-07T18:00:00Z' }], now).dispatch, false);
assert.equal(shouldNudgePublish([at('startup_failure', '2026-12-07T23:21:00Z')], now).dispatch, true, 'one startup_failure does not block');
assert.equal(shouldNudgePublish([
  at('startup_failure', '2026-12-07T23:21:00Z'),
  at('failure', '2026-12-07T23:40:00Z'),
], now).dispatch, true, 'two failures stay under the cap');
assert.equal(shouldNudgePublish([
  at('startup_failure', '2026-12-07T22:10:00Z'),
  at('failure', '2026-12-07T22:40:00Z'),
  at('cancelled', '2026-12-07T23:10:00Z'),
], now).dispatch, false, 'three failed runs in 2 hours stop the nudge');
assert.equal(shouldNudgePublish([
  at('startup_failure', '2026-12-07T18:00:00Z'),
  at('startup_failure', '2026-12-07T19:00:00Z'),
  at('startup_failure', '2026-12-07T23:21:00Z'),
], now).dispatch, true, 'failures older than 2 hours do not count toward the cap');

assert.equal(publishBranchName({ runId: '47979982416', attempt: '1', day: '20261208' }), 'blog-auto/20261208-47979982416-1');
assert.equal(publishBranchName({ runId: '47979982416', attempt: '2', day: '20261208' }), 'blog-auto/20261208-47979982416-2');
assert.equal(publishBranchName({ runId: '47979982416', day: '20261208' }), 'blog-auto/20261208-47979982416-1');
const permissionError = 'pull request create failed: GraphQL: GitHub Actions is not permitted to create or approve pull requests (createPullRequest)';
assert.equal(prCreateBlocked(permissionError), true);
assert.equal(prCreateBlocked('branch already exists'), false);
const mainMovedText = '! [rejected] HEAD -> main (non-fast-forward)\nhint: Updates were rejected because the tip of your current branch is behind';
assert.equal(afterMainPushRejected(1, mainMovedText), 'rebase');
assert.equal(afterMainPushRejected(1, '! [rejected] HEAD -> main (fetch first)'), 'rebase');
assert.equal(afterMainPushRejected(2, mainMovedText), 'stop', 'the second push is the last try');
assert.equal(afterMainPushRejected(1, 'Permission to push to main was denied'), 'stop');

assert.equal(weekday('2026-12-08'), 2, '8 Dec 2026 is Tuesday');
const tue = cadenceDecision({ today: '2026-12-08', records: [{ slug: 'old', date: '2026-11-10' }] });
assert.equal(tue.due, true);
assert.equal(tue.slot, '2026-12-08');
const cappedWeek = cadenceDecision({
  today: '2026-12-11',
  records: [
    { slug: 'a', publishedOn: '2026-12-08' },
    { slug: 'b', publishedOn: '2026-12-11' },
  ],
});
assert.equal(cappedWeek.due, false);
assert.equal(cappedWeek.reason, 'skip: weekly cap');
const tooClose = cadenceDecision({ today: '2026-12-11', records: [{ slug: 'a', publishedOn: '2026-12-10' }] });
assert.equal(tooClose.due, false);
assert.equal(tooClose.reason, 'skip: spacing');
const fridayOpen = cadenceDecision({ today: '2026-12-11', records: [{ slug: 'a', publishedOn: '2026-12-08' }] });
assert.equal(fridayOpen.due, true);
assert.equal(fridayOpen.slot, '2026-12-11');
const monday = cadenceDecision({ today: '2026-12-07', records: [] });
assert.equal(monday.due, false);
assert.equal(monday.reason, 'skip: no slot due');
const cappedPrecheck = precheckDecision({
  queue: schedule,
  today: '2026-12-11',
  published: new Set(),
  live: new Set(),
  editorial: [],
  cadence: { due: false, reason: 'skip: weekly cap' },
});
assert.equal(cappedPrecheck.needed, false);
assert.equal(cappedPrecheck.reason, 'skip: weekly cap');
assert.equal(shouldNudgePublish([], Date.parse('2026-12-08T02:00:00Z'), { due: false, reason: 'skip: weekly cap' }).dispatch, false);
assert.equal(shouldNudgePublish([], Date.parse('2026-12-08T02:00:00Z'), { due: false, reason: 'skip: weekly cap' }).reason, 'skip: weekly cap');
const merged = mergePublishRecords(
  [{ slug: 'zaraz', date: '2026-11-10' }],
  { published: [{ slug: 'zaraz', on: '2026-12-08' }] },
  [{ slug: 'warp', status: 'published', date: '2026-12-01', updated_at: '2026-12-08 03:00:00' }],
);
assert.equal(cadenceDecision({ today: '2026-12-08', records: merged }).reason, 'skip: weekly cap');
assert.equal(recordShipped({ published: [] }, [{ slug: 'hyperdrive', on: '2026-12-08' }]).published[0].on, '2026-12-08');
const eight = assignPublishSlots({
  topics: ['hyperdrive', 'browser', 'stream', 'transform', 'shield', 'snippets', 'cache', 'gateway', 'extra'].map((slug) => ({ slug, topic: 'cdn' })),
  today: '2026-12-08',
  records: [{ slug: 'old', date: '2026-11-10' }],
  count: 8,
});
assert.equal(eight.length, 8);
assert.deepEqual(eight.map((item) => item.date), ['2026-12-08', '2026-12-11', '2026-12-15', '2026-12-18', '2026-12-22', '2026-12-25', '2026-12-29', '2027-01-01']);
assert.equal(isOfficialDocsUrl('https://developers.cloudflare.com/workers/'), true);
assert.equal(isOfficialDocsUrl('https://blog.cloudflare.com/workers/'), false);
const existingTopics = [{ slug: 'workers-intro', product: 'workers', topic: 'workers', angle: { en: 'run javascript at the edge' }, relatedProductSlugs: ['workers'] }];
assert.equal(isNearDuplicate({ slug: 'workers-kv', product: 'workers', angle: { en: 'store keys' } }, existingTopics), true);
assert.equal(isNearDuplicate({ slug: 'turnstile-forms', product: 'turnstile', angle: { en: 'replace a captcha on a form' } }, existingTopics), false);
const accepted = await acceptCandidates([
  { slug: 'turnstile-forms', product: 'turnstile', angle: { en: 'replace a captcha on a form' }, sources: ['https://developers.cloudflare.com/turnstile/', 'https://example.com/nope'] },
  { slug: 'workers-again', product: 'workers', angle: { en: 'another workers post' }, sources: ['https://developers.cloudflare.com/workers/'] },
  { slug: 'no-docs', product: 'spectrum', angle: { en: 'tcp proxy for beginners' }, sources: ['https://developers.cloudflare.com/spectrum/'] },
], existingTopics, async (url) => ({ status: url.includes('spectrum') ? 404 : 200 }));
assert.deepEqual(accepted.map((item) => item.slug), ['turnstile-forms']);
assert.equal(accepted[0].sources[0], 'https://developers.cloudflare.com/turnstile/');
const shippedToday = ['waiting-room', 'zaraz', 'stream', 'transform'].map((slug) => ({ slug, publishedOn: '2026-12-08' }));
assert.equal(cadenceDecision({ today: '2026-12-08', records: shippedToday }).reason, 'skip: weekly cap');
assert.equal(cadenceDecision({ today: '2026-12-13', records: shippedToday }).reason, 'skip: weekly cap');
const afterFullWeek = assignPublishSlots({
  topics: ['hyperdrive', 'browser', 'shield', 'snippets', 'cache', 'gateway', 'warp', 'crawl'].map((slug) => ({ slug, topic: 'cdn' })),
  today: '2026-12-08',
  records: shippedToday,
  count: 8,
});
assert.deepEqual(afterFullWeek.map((item) => item.date), ['2026-12-15', '2026-12-18', '2026-12-22', '2026-12-25', '2026-12-29', '2027-01-01', '2027-01-05', '2027-01-08']);
assert.equal(mergePublishRecords([{ slug: 'stream', date: '2026-11-13', gitOn: '2026-12-08' }], { published: [] }, [])[0].publishedOn, '', 'a git stamp is not a ship day');
const shallowClone = Array.from({ length: 33 }, (_, index) => ({ slug: `old-${index}`, date: '2026-08-01', gitOn: '2026-12-08' }));
const depth1 = mergePublishRecords(shallowClone, { published: [{ slug: 'old-0', on: '2026-12-08' }] }, []);
assert.equal(countThisWeek(depth1, '2026-12-08'), 1, 'one shallow commit must not fill the week');
assert.notEqual(cadenceDecision({ today: '2026-12-08', records: depth1 }).reason, 'skip: weekly cap');
assert.equal(capForRun({ explicit: true, force: false, today: '2026-12-08', records: shippedToday }).reason, 'skip: weekly cap');
assert.equal(capForRun({ explicit: true, force: true, today: '2026-12-08', records: shippedToday }).reason, 'force');
// Exercise the real CLI with a full week, independently of the live publication log.
// Keep credentials and the real gh executable out of this offline test.
const nudgeRoot = mkdtempSync(path.join(tmpdir(), 'blog-nudge-'));
try {
  mkdirSync(path.join(nudgeRoot, 'scripts/lib/blog-review'), { recursive: true });
  mkdirSync(path.join(nudgeRoot, 'src/data/blogPosts'), { recursive: true });
  for (const file of ['scripts/blog-nudge.mjs', 'scripts/lib/blog-review/cadence.mjs']) {
    copyFileSync(path.join(root, file), path.join(nudgeRoot, file));
  }
  const on = todayInVietnam();
  writeFileSync(path.join(nudgeRoot, 'src/data/blogCadence.json'), JSON.stringify({
    published: [{ slug: 'first', on }, { slug: 'second', on }],
  }));
  const nudgeCli = spawnSync(process.execPath, ['scripts/blog-nudge.mjs'], {
    cwd: nudgeRoot,
    encoding: 'utf8',
    env: { PATH: nudgeRoot, HOME: nudgeRoot },
  });
  assert.equal(nudgeCli.status, 0, nudgeCli.stderr);
  assert.match(nudgeCli.stdout, /skip: weekly cap/);
} finally {
  rmSync(nudgeRoot, { recursive: true, force: true });
}

console.log('test-blog-review: all assertions passed');
