#!/usr/bin/env node
/**
 * Start blog-auto-publish on main when GitHub has dropped its cron.
 * Dispatches only when no run is queued or in progress and none was
 * created in the last two hours. No date or slug inputs.
 *
 *   GH_TOKEN=… node scripts/blog-nudge.mjs
 */
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

export const NUDGE_WINDOW_MS = 2 * 60 * 60 * 1000;
const ACTIVE = new Set(['queued', 'in_progress', 'waiting', 'pending', 'requested', 'action_required']);

/**
 * @param {{ status?: string, createdAt?: string }[]} runs
 * @param {number} [now]
 */
export function shouldNudgePublish(runs, now = Date.now()) {
  const cutoff = now - NUDGE_WINDOW_MS;
  for (const run of runs || []) {
    const status = String(run?.status || '');
    if (ACTIVE.has(status)) return { dispatch: false, reason: `blog-auto-publish is ${status}` };
    const created = Date.parse(run?.createdAt || '');
    if (Number.isFinite(created) && created >= cutoff) {
      return { dispatch: false, reason: `blog-auto-publish ran at ${run.createdAt}` };
    }
  }
  return { dispatch: true, reason: 'no blog-auto-publish run in the last 2 hours' };
}

function gh(args) {
  return execFileSync('gh', args, { encoding: 'utf8' });
}

function main() {
  const raw = gh(['run', 'list', '--workflow', 'blog-auto-publish.yml', '--limit', '30', '--json', 'status,createdAt,databaseId']);
  const decision = shouldNudgePublish(JSON.parse(raw || '[]'));
  console.log(`nudge: ${decision.reason}`);
  if (!decision.dispatch) return;
  gh(['workflow', 'run', 'blog-auto-publish.yml', '--ref', 'main']);
  console.log('nudge: dispatched blog-auto-publish on main');
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  try {
    main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
