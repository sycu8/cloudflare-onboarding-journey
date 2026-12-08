#!/usr/bin/env node
/**
 * Write the next Tuesday/Friday publish plan. When fewer than four
 * unpublished topics remain, ask the configured Workers AI model for
 * beginner topics and keep only those with an official docs URL that
 * returns HTTP 200.
 *
 *   node --experimental-strip-types scripts/blog-plan.mjs
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { assignPublishSlots, ictDay, mergePublishRecords, todayInVietnam } from './lib/blog-review/cadence.mjs';
import { chatJson, llmConfig } from './lib/llm.mjs';
import { acceptCandidates } from './lib/blog-review/planner.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIN_BACKLOG = 4;

function publishedSlugs() {
  const slugs = new Set();
  const dir = path.join(root, 'src/data/blogPosts');
  for (const file of readdirSync(dir)) {
    if (!file.endsWith('.ts')) continue;
    const text = readFileSync(path.join(dir, file), 'utf8');
    const slug = text.match(/slug:\s*'([^']+)'/)?.[1];
    if (slug) slugs.add(slug);
  }
  return slugs;
}

async function proposeTopics(existing) {
  const cfg = llmConfig(process.env);
  if (!cfg.configured) return [];
  const raw = await chatJson({
    system: 'You plan beginner Cloudflare blog topics for a Vietnamese audience. Return JSON {"topics":[{"slug":"kebab-case","titleVi":"...","titleEn":"...","product":"short product name","topic":"ai|security|cdn|workers|developer-platform","angleVi":"...","angleEn":"...","sources":["https://developers.cloudflare.com/..."]}]}. Every source must be an official docs URL. Do not repeat a product or slug from the list you are given.',
    user: `EXISTING:\n${JSON.stringify(existing.map((item) => ({ slug: item.slug, product: (item.relatedProductSlugs || [])[0] || item.topic, angle: item.angle })), null, 2)}\n\nPropose 6 new topics.`,
  }, { env: process.env, maxOutputTokens: 4096 });
  return (raw?.topics || []).map((topic) => ({
    slug: topic.slug,
    product: topic.product,
    topic: topic.topic,
    angle: { vi: topic.angleVi, en: topic.angleEn },
    title: { vi: topic.titleVi, en: topic.titleEn },
    sources: topic.sources || [],
  }));
}

const queue = JSON.parse(readFileSync(path.join(root, 'src/data/blogSchedule.data.json'), 'utf8'));
const published = publishedSlugs();
const unpublished = queue.filter((item) => !published.has(item.slug));
let added = [];
if (unpublished.length < MIN_BACKLOG) {
  const candidates = await proposeTopics([...queue]);
  added = await acceptCandidates(candidates, queue.map((item) => ({
    slug: item.slug,
    product: (item.relatedProductSlugs || [])[0] || '',
    topic: item.topic,
    angle: item.angle,
    relatedProductSlugs: item.relatedProductSlugs,
  })), async (url) => {
    const response = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(8000) });
    return { status: response.status };
  });
  for (const topic of added) {
    queue.push({
      date: todayInVietnam(),
      slug: topic.slug,
      topic: ['ai', 'security', 'cdn', 'workers', 'developer-platform'].includes(topic.topic) ? topic.topic : 'developer-platform',
      level: 'entry',
      workingTitle: topic.title,
      angle: topic.angle,
      sourceHints: topic.sources,
      relatedTrack: 'developer-platform',
      relatedProductSlugs: [String(topic.product || '').toLowerCase()].filter(Boolean),
    });
  }
  if (added.length) writeFileSync(path.join(root, 'src/data/blogSchedule.data.json'), `${JSON.stringify(queue, null, 2)}\n`);
}

const posts = [];
for (const file of readdirSync(path.join(root, 'src/data/blogPosts'))) {
  if (!file.endsWith('.ts')) continue;
  const text = readFileSync(path.join(root, 'src/data/blogPosts', file), 'utf8');
  const slug = text.match(/slug:\s*'([^']+)'/)?.[1];
  const date = text.match(/date:\s*'([^']+)'/)?.[1];
  if (!slug) continue;
  let gitOn = '';
  try {
    gitOn = ictDay(execFileSync('git', ['log', '-1', '--format=%cI', '--', path.join('src/data/blogPosts', file)], { cwd: root, encoding: 'utf8' }).trim());
  } catch {
    gitOn = '';
  }
  posts.push({ slug, date: date || '', gitOn });
}
const cadencePath = path.join(root, 'src/data/blogCadence.json');
const cadenceLog = existsSync(cadencePath) ? JSON.parse(readFileSync(cadencePath, 'utf8')) : { published: [] };
const planned = assignPublishSlots({
  topics: queue.filter((item) => !published.has(item.slug)),
  today: todayInVietnam(),
  records: mergePublishRecords(posts, cadenceLog, []),
  count: 8,
});
const lines = [
  '# Blog publish plan',
  '',
  'At most two posts per ISO week in Asia/Ho_Chi_Minh, on Tuesday and Friday, with at least two days between posts. One post per run.',
  '',
  `Unpublished backlog: ${unpublished.length + added.length}. New topics added this run: ${added.length}.`,
  '',
  '| Publish date | Slug | Topic |',
  '| --- | --- | --- |',
  ...planned.map((item) => `| ${item.date} | \`${item.slug}\` | ${item.topic || ''} |`),
  '',
];
writeFileSync(path.join(root, 'docs/blog/PLAN.md'), lines.join('\n'));
for (const item of planned) console.log(`plan ${item.date} ${item.slug}`);
