#!/usr/bin/env node
/**
 * Branch name for an auto-reviewed blog publish, and the log line when
 * GitHub Actions is forbidden from opening the pull request.
 *
 *   node --experimental-strip-types scripts/blog-publish-ref.mjs
 *   node --experimental-strip-types scripts/blog-publish-ref.mjs hint /tmp/pr-create.err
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

/** @param {string} stderr */
export function actionsPrPermissionHint(stderr) {
  if (!/not permitted to create or approve pull requests/i.test(String(stderr || ''))) return '';
  return 'GitHub Actions is not permitted to create or approve pull requests (createPullRequest). pull-requests: write is already set on this workflow. Cuong: in this repository open Settings → Actions → General → Workflow permissions and turn on "Allow GitHub Actions to create and approve pull requests". No other token in this workflow can open the PR.';
}

function utcDay(now = new Date()) {
  return now.toISOString().slice(0, 10).replace(/-/g, '');
}

function main() {
  const cmd = process.argv[2];
  if (cmd === 'hint') {
    const file = process.argv[3];
    const text = file ? readFileSync(file, 'utf8') : '';
    process.stdout.write(actionsPrPermissionHint(text));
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
