#!/usr/bin/env node
/**
 * Cheap gate for the scheduled publish run. No model, no npm packages.
 * Prints the slugs the run would generate, or a skip line when today's
 * post is already published or live and the backlog has nothing eligible.
 *
 *   node --experimental-strip-types scripts/blog-precheck.mjs
 *
 * Writes needed=true|false and slugs=a,b to GITHUB_OUTPUT when that file is set.
 */
import { appendFileSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { capForRun, ictDay, mergePublishRecords } from './lib/blog-review/cadence.mjs';
import { publishedSlugs } from './lib/blog-review/repo.mjs';
import { MAX_POSTS_PER_RUN, isPublishBlocked, precheckDecision, selectRunQueue } from './lib/blog-review/queue.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://onboarding.orangecloud.vn';

function todayVn(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

function arg(name) {
  const hit = process.argv.find((item) => item.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : '';
}

async function loadEditorial(env) {
  const accountId = env.CLOUDFLARE_ACCOUNT_ID || env.CF_ACCOUNT_ID_FALLBACK;
  const token = env.CLOUDFLARE_API_TOKEN;
  const dbId = env.D1_DATABASE_ID;
  if (!accountId || !token || !dbId) return { rows: [], source: 'skipped' };
  try {
    const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${dbId}/query`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ sql: 'SELECT date, slug, status, note, updated_at FROM blog_editorial', params: [] }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { rows: [], source: `http-${res.status}` };
    const body = await res.json();
    return { rows: body?.result?.[0]?.results || [], source: 'd1' };
  } catch {
    return { rows: [], source: 'error' };
  }
}

async function liveSlugSet(slugs) {
  const live = new Set();
  await Promise.all(slugs.map(async (slug) => {
    try {
      const res = await fetch(`${SITE}/blog/${slug}/`, {
        redirect: 'follow',
        signal: AbortSignal.timeout(4000),
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; OrangeCloudBlogPublish/1.0; +https://onboarding.orangecloud.vn/)' },
      });
      if (res.status === 200) live.add(slug);
    } catch {
      // A failed lookup is not proof the page is live.
    }
  }));
  return live;
}

const queue = JSON.parse(readFileSync(path.join(root, 'src/data/blogSchedule.data.json'), 'utf8'));
const explicitDate = arg('date') || process.env.OVERRIDE_DATE || '';
const explicitSlug = arg('slug') || process.env.OVERRIDE_SLUG || '';
const force = (arg('force') || process.env.OVERRIDE_FORCE || '') === 'true';
const today = explicitDate && !explicitDate.includes(',') ? explicitDate : todayVn();
const published = publishedSlugs(root);
const { rows: editorial, source: d1 } = await loadEditorial(process.env);
const explicitSlugs = explicitSlug.split(',').map((slug) => slug.trim()).filter(Boolean);
const explicitDates = explicitDate.split(',').map((date) => date.trim()).filter(Boolean);
const explicitTargets = explicitSlugs.length || explicitDates.length
  ? queue.filter((item) => (
    (!explicitSlugs.length || explicitSlugs.includes(item.slug))
    && (!explicitDates.length || explicitDates.includes(item.date))
  ))
  : null;
function postRecords() {
  const dir = path.join(root, 'src/data/blogPosts');
  const records = [];
  for (const file of readdirSync(dir)) {
    if (!file.endsWith('.ts')) continue;
    const text = readFileSync(path.join(dir, file), 'utf8');
    const slug = text.match(/slug:\s*'([^']+)'/)?.[1];
    const date = text.match(/date:\s*'([^']+)'/)?.[1];
    let gitOn = '';
    if (slug) {
      try {
        const stamped = execFileSync('git', ['log', '-1', '--format=%cI', '--', path.join('src/data/blogPosts', file)], { cwd: root, encoding: 'utf8' }).trim();
        gitOn = ictDay(stamped);
      } catch {
        gitOn = '';
      }
    }
    if (slug) records.push({ slug, date: date || '', gitOn });
  }
  return records;
}

const cadencePath = path.join(root, 'src/data/blogCadence.json');
const cadenceLog = existsSync(cadencePath) ? JSON.parse(readFileSync(cadencePath, 'utf8')) : { published: [] };
const records = mergePublishRecords(postRecords(), cadenceLog, editorial);
const cadence = capForRun({ explicit: Boolean(explicitTargets), force, today, records });
if (!cadence.due) {
  console.log(`precheck today=${today} d1=${d1}`);
  console.log(`precheck needed=false ${cadence.reason}`);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'needed=false\nslugs=\n');
  process.exit(0);
}
const todayItem = queue.find((item) => item.date === today);
const pool = explicitTargets
  || selectRunQueue({ queue, today, published, live: new Set(), editorial, limit: 50 });
const probe = [...new Set([...(todayItem ? [todayItem.slug] : []), ...pool.map((item) => item.slug)])];
const live = process.env.BLOG_SKIP_LIVE_CHECK === '1' ? new Set() : await liveSlugSet(probe);
const decision = precheckDecision({
  queue,
  today,
  published,
  live,
  editorial,
  explicitTargets,
  cadence,
  limit: MAX_POSTS_PER_RUN,
});
console.log(`precheck today=${today} d1=${d1}`);
if (todayItem) {
  console.log(`precheck today-slug=${todayItem.slug} live=${live.has(todayItem.slug)} published=${published.has(todayItem.slug)} blocked=${isPublishBlocked(todayItem, published, live, editorial)}`);
}
for (const item of decision.targets) console.log(`precheck pick ${item.date} ${item.slug} attempts=${item.attempts}`);
console.log(decision.needed ? `precheck needed=true ${decision.reason}` : `precheck needed=false ${decision.reason}`);
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, `needed=${decision.needed}\nslugs=${decision.targets.map((item) => item.slug).join(',')}\n`);
}
