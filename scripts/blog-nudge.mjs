#!/usr/bin/env node
/**
 * Start blog-auto-publish on main when GitHub has dropped its cron.
 * A live run, or a success/skipped run from the last two hours, blocks
 * the dispatch. A failure, startup_failure, or cancellation does not,
 * unless three of those already happened in that window. No date or slug inputs.
 *
 *   GH_TOKEN=… node scripts/blog-nudge.mjs
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { cadenceDecision, ictDay, mergePublishRecords, todayInVietnam } from './lib/blog-review/cadence.mjs';

export const NUDGE_WINDOW_MS = 2 * 60 * 60 * 1000;
export const MAX_FAILED_NUDGES = 3;
const ACTIVE = new Set(['queued', 'in_progress', 'waiting', 'pending', 'requested', 'action_required']);
const QUIET = new Set(['success', 'skipped']);
const FAILED = new Set(['failure', 'startup_failure', 'cancelled', 'timed_out']);

/**
 * @param {{ status?: string, conclusion?: string, createdAt?: string }[]} runs
 * @param {number} [now]
 */
export function shouldNudgePublish(runs, now = Date.now(), slot = { due: true }) {
  if (slot && slot.due === false) {
    return { dispatch: false, reason: slot.reason || 'skip: no slot due' };
  }
  const cutoff = now - NUDGE_WINDOW_MS;
  let failed = 0;
  for (const run of runs || []) {
    const status = String(run?.status || '');
    const conclusion = String(run?.conclusion || '');
    if (ACTIVE.has(status) || ACTIVE.has(conclusion)) {
      return { dispatch: false, reason: `blog-auto-publish is ${status || conclusion}` };
    }
    const created = Date.parse(run?.createdAt || '');
    if (!Number.isFinite(created) || created < cutoff) continue;
    if (QUIET.has(conclusion)) {
      return { dispatch: false, reason: `blog-auto-publish ${conclusion} at ${run.createdAt}` };
    }
    if (FAILED.has(conclusion)) failed += 1;
  }
  if (failed >= MAX_FAILED_NUDGES) {
    return { dispatch: false, reason: `${failed} failed blog-auto-publish runs in the last 2 hours` };
  }
  return {
    dispatch: true,
    reason: failed
      ? `${failed} failed blog-auto-publish run(s) in the last 2 hours; under the retry cap`
      : 'no successful blog-auto-publish run in the last 2 hours',
  };
}

function gh(args) {
  return execFileSync('gh', args, { encoding: 'utf8' });
}

function postRecords(root) {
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

async function editorialRows(env) {
  const accountId = env.CLOUDFLARE_ACCOUNT_ID || env.CF_ACCOUNT_ID_FALLBACK;
  const token = env.CLOUDFLARE_API_TOKEN;
  const dbId = env.D1_DATABASE_ID;
  if (!accountId || !token || !dbId) return [];
  try {
    const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${dbId}/query`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ sql: 'SELECT date, slug, status, updated_at FROM blog_editorial WHERE status = ?', params: ['published'] }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return [];
    const body = await response.json();
    return body?.result?.[0]?.results || [];
  } catch {
    return [];
  }
}

export function slotForRepo(root, editorial, now = new Date()) {
  const logPath = path.join(root, 'src/data/blogCadence.json');
  const log = existsSync(logPath) ? JSON.parse(readFileSync(logPath, 'utf8')) : { published: [] };
  const records = mergePublishRecords(postRecords(root), log, editorial);
  return cadenceDecision({ today: todayInVietnam(now), records });
}

async function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const slot = slotForRepo(root, await editorialRows(process.env));
  if (!slot.due) {
    console.log(`nudge: ${slot.reason}`);
    return;
  }
  const raw = gh(['run', 'list', '--workflow', 'blog-auto-publish.yml', '--limit', '30', '--json', 'status,conclusion,createdAt,databaseId']);
  const decision = shouldNudgePublish(JSON.parse(raw || '[]'), Date.now(), slot);
  console.log(`nudge: ${decision.reason}`);
  if (!decision.dispatch) return;
  gh(['workflow', 'run', 'blog-auto-publish.yml', '--ref', 'main']);
  console.log('nudge: dispatched blog-auto-publish on main');
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
