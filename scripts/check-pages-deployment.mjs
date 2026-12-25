// Match the upload to the checked-out revision without following a preview login redirect.
import { setTimeout as sleep } from 'node:timers/promises';
import { execFileSync } from 'node:child_process';

const [project, url, environment, branch] = process.argv.slice(2);
const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token } = process.env;
const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
if (!account || !token || !branch || !/^[a-z0-9-]+$/.test(project) ||
    !['preview', 'production'].includes(environment) ||
    !/^https:\/\/[a-f0-9]+\.[a-z0-9-]+\.pages\.dev$/.test(url) ||
    !url.endsWith(`.${project}.pages.dev`)) {
  throw new Error('Invalid Pages deployment parameters');
}
const endpoint = new URL(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(account)}/pages/projects/${project}/deployments`);
endpoint.searchParams.set('env', environment);
endpoint.searchParams.set('per_page', '25');

for (let attempt = 0; attempt < 12; attempt++) {
  if (attempt) await sleep(5000);
  const res = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${token}` },
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
  if (res.status === 429 || res.status >= 500) continue;
  if (!res.ok) throw new Error(`Pages deployment lookup failed (HTTP ${res.status})`);
  const data = await res.json();
  if (!data.success || !Array.isArray(data.result)) throw new Error('Invalid Pages response');
  const deployment = data.result.find(item => item.url === url);
  if (!deployment) continue;
  const meta = deployment.deployment_trigger?.metadata;
  if (deployment.environment !== environment || meta?.branch !== branch || meta?.commit_hash !== commit) {
    throw new Error(`Unexpected revision, branch or environment for ${url}`);
  }
  if (deployment.latest_stage?.status === 'failure') throw new Error(`Pages deployment failed for ${url}`);
  if (deployment.latest_stage?.name === 'deploy' && deployment.latest_stage.status === 'success') {
    console.log(`Verified ${url} on ${branch} at ${commit} (${environment})`);
    process.exit(0);
  }
}
throw new Error(`No successful Pages upload for ${url} at ${commit}`);
