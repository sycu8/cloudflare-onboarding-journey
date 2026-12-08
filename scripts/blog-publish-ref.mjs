#!/usr/bin/env node
/**
 * Branch name for an auto-reviewed blog publish, and the log line when
 * GitHub Actions is forbidden from opening the pull request.
 *
 *   node --experimental-strip-types scripts/blog-publish-ref.mjs
 *   node --experimental-strip-types scripts/blog-publish-ref.mjs blocked /tmp/pr-create.err
 *   node --experimental-strip-types scripts/blog-publish-ref.mjs after-push 1 /tmp/main-push.err
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * One branch per workflow attempt. A rerun must not reuse the branch the
 * previous attempt already pushed. Never force-push.
 * @param {{ runId: string, attempt?: string, day: string }} input
 */
export function publishBranchName(input) {
  const id = String(input.runId || '').trim();
  const attempt = String(input.attempt || '1').trim() || '1';
  const day = String(input.day || '').trim();
  if (!/^\d+$/.test(id)) throw new Error('publish branch needs a numeric GITHUB_RUN_ID');
  if (!/^\d+$/.test(attempt)) throw new Error('publish branch needs a numeric GITHUB_RUN_ATTEMPT');
  if (!/^\d{8}$/.test(day)) throw new Error('publish branch needs a UTC day YYYYMMDD');
  return `blog-auto/${day}-${id}-${attempt}`;
}

/** True when Actions is forbidden from opening the pull request. */
export function prCreateBlocked(stderr) {
  return /not permitted to create or approve pull requests/i.test(String(stderr || ''));
}

/**
 * A non-force push to main was rejected because main has new commits.
 * Other rejections (auth, hooks) are not this case.
 * @param {string} stderr
 */
export function mainMoved(stderr) {
  const text = String(stderr || '');
  return /non-fast-forward/i.test(text)
    || /fetch first/i.test(text)
    || /tip of your current branch is behind/i.test(text);
}

/**
 * What to do after push attempt `attempt` (1 or 2) failed.
 * At most two pushes. Only a "main moved" rejection on the first try
 * is followed by fetch, rebase, and a rebuild.
 * @param {number} attempt
 * @param {string} stderr
 * @returns {'rebase' | 'stop'}
 */
export function afterMainPushRejected(attempt, stderr) {
  if (Number(attempt) < 2 && mainMoved(stderr)) return 'rebase';
  return 'stop';
}

function utcDay(now = new Date()) {
  return now.toISOString().slice(0, 10).replace(/-/g, '');
}

function main() {
  const cmd = process.argv[2];
  if (cmd === 'blocked') {
    const file = process.argv[3];
    const text = file ? readFileSync(file, 'utf8') : '';
    process.stdout.write(prCreateBlocked(text) ? 'yes' : 'no');
    return;
  }
  if (cmd === 'after-push') {
    const attempt = Number(process.argv[3]);
    const file = process.argv[4];
    const text = file ? readFileSync(file, 'utf8') : '';
    process.stdout.write(afterMainPushRejected(attempt, text));
    return;
  }
  process.stdout.write(publishBranchName({
    runId: process.env.GITHUB_RUN_ID,
    attempt: process.env.GITHUB_RUN_ATTEMPT || '1',
    day: utcDay(),
  }));
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) main();
