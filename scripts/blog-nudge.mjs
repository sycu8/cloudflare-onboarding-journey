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
import { pathToFileURL } from 'node:url';
import path from 'node:path';

export const NUDGE_WINDOW_MS = 2 * 60 * 60 * 1000;
export const MAX_FAILED_NUDGES = 3;
const ACTIVE = new Set(['queued', 'in_progress', 'waiting', 'pending', 'requested', 'action_required']);
const QUIET = new Set(['success', 'skipped']);
const FAILED = new Set(['failure', 'startup_failure', 'cancelled', 'timed_out']);

/**
 * @param {{ status?: string, conclusion?: string, createdAt?: string }[]} runs
 * @param {number} [now]
 */
export function shouldNudgePublish(runs, now = Date.now()) {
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

function main() {
  const raw = gh(['run', 'list', '--workflow', 'blog-auto-publish.yml', '--limit', '30', '--json', 'status,conclusion,createdAt,databaseId']);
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
