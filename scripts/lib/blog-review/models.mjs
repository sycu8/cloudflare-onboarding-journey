/** Real model adapters (prompt files + chatJson). Not used by offline tests. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { chatJson, llmConfig } from '../llm.mjs';
import { failingClaimBrief } from './ground.mjs';
import { postWordCount } from './checks.mjs';
import { excerptAround } from './review.mjs';
import { docLinkRank, toPromptPassages } from './sources.mjs';

/** @param {string} root */
export function createModels(root, env = process.env) {
  const prompt = (name) => readFileSync(path.join(root, 'scripts/prompts', `${name}.md`), 'utf8');
  const cfg = llmConfig(env);
  const diagrams = JSON.parse(readFileSync(path.join(root, 'src/data/referenceDiagrams.data.json'), 'utf8')).map((d) => d.slug);
  const sourcesBlock = (sources) => {
    const entries = Object.entries(sources).sort((a, b) => docLinkRank(a[0]) - docLinkRank(b[0]) || a[0].localeCompare(b[0]));
    let budget = 24_000;
    const blocks = [];
    for (const [url, text] of entries) {
      if (budget < 400) break;
      const passage = toPromptPassages(text, Math.min(8_000, budget));
      if (!passage) continue;
      budget -= passage.length;
      blocks.push(`### SOURCE ${url}\n${passage}`);
    }
    return blocks.join('\n\n');
  };
  return {
    name: cfg.model || null,
    configured: cfg.configured,
    async generate({ item, sources, existingSlugs = [], repair = false }) {
      const shape = repair
        ? '\n\nYour previous reply was rejected. Return one JSON object shaped exactly {"post":{...},"claims":[...]} and nothing else.'
        : '';
      return chatJson(
        {
          system: prompt('blog-generate'),
          user: [
            `SCHEDULE ITEM:\n${JSON.stringify(item, null, 2)}`,
            `ALLOWED diagramSlugs: ${diagrams.join(', ')}`,
            `ALLOWED relatedPostSlugs: ${existingSlugs.join(', ')}`,
            `SOURCE EXCERPTS:\n${sourcesBlock(sources)}`,
          ].join('\n\n') + shape,
        },
        { env, maxOutputTokens: 16384 },
      );
    },
    async review({ post, ledger, sources }) {
      const excerpts = Object.fromEntries(
        (ledger?.claims || []).map((c) => [`${c.id} ${c.sourceUrl}`, excerptAround(sources[c.sourceUrl] || '', c.quote)]),
      );
      return chatJson(
        {
          system: prompt('blog-review'),
          user: `POST:\n${JSON.stringify(post, null, 2)}\n\nLEDGER:\n${JSON.stringify(ledger, null, 2)}\n\nSOURCE TEXT AROUND EACH QUOTE:\n${JSON.stringify(excerpts, null, 2)}`,
        },
        { env, temperature: 0 },
      );
    },
    async expand({ post, ledger, sources, report }) {
      const words = `Current length: vi=${postWordCount(post, 'vi')} words, en=${postWordCount(post, 'en')} words. Sections=${(post.sections || []).length}. FAQ=${(post.faq || []).length}. Keep the vi/en word ratio between 0.8 and 2.2, with a vi and en heading on every section and the same FAQ count in both languages.`;
      const uncited = (report?.findings || [])
        .filter((finding) => finding.rule === 'FACT-012')
        .map((finding) => `- ${finding.location || ''} ${finding.message}`)
        .join('\n');
      return chatJson(
        {
          system: prompt('blog-expand'),
          user: `${words}\n\nPOST:\n${JSON.stringify(post, null, 2)}\n\nLEDGER:\n${JSON.stringify(ledger, null, 2)}\n\nUNCITED (do not restore these unless a passage quote supports them):\n${uncited || '(none)'}\n\nSOURCE PASSAGES:\n${sourcesBlock(sources)}`,
        },
        { env, maxOutputTokens: 16384 },
      );
    },
    async translate({ text, from, to }) {
      const raw = await chatJson(
        {
          system: 'You translate one paragraph for a bilingual Cloudflare explainer. Return JSON {"text":"..."} and nothing else. Vietnamese must use diacritics. English must not contain Vietnamese. Do not add a product limit, price, plan, or behaviour that is not already in the source sentence.',
          user: `Translate from ${from} to ${to}:\n${text}`,
        },
        { env, maxOutputTokens: 2048 },
      );
      return String(raw?.text || '').trim();
    },
    async fix({ post, ledger, report, sources, repair = false }) {
      const findings = report.findings.filter((f) => f.severity !== 'minor' || report.verdict === 'fail');
      const brief = failingClaimBrief(report, ledger, sources);
      const words = `Current length: vi=${postWordCount(post, 'vi')} words, en=${postWordCount(post, 'en')} words. Each language needs at least 450. Keep the vi/en word ratio between 0.8 and 2.2. Headings and FAQ entries must exist in both languages, with the same FAQ count.`;
      const shape = repair
        ? '\n\nYour previous reply was rejected. Return one JSON object shaped exactly {"post":{...},"claims":[...]} and nothing else.'
        : '';
      return chatJson(
        {
          system: prompt('blog-fix'),
          user: `POST:\n${JSON.stringify(post, null, 2)}\n\nLEDGER:\n${JSON.stringify(ledger, null, 2)}\n\n${words}\n\nFAILING CLAIMS:\n${brief || '(none)'}\n\nFINDINGS:\n${JSON.stringify(findings, null, 2)}\n\nSOURCE PASSAGES (copy quotes from these sentences only):\n${sourcesBlock(sources)}${shape}`,
        },
        { env, maxOutputTokens: 16384 },
      );
    },
  };
}
