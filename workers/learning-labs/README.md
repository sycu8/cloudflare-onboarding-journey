# Training lab Worker

One ES module serves 26 standalone lesson hostnames and two incident rooms. It has no bindings, credentials, third-party scripts or shared student store. No student-facing route changes a Cloudflare policy. All routes are selected from the exact host list. A browser can reset a new run in its own tab. The exercise record is self-reported, unsuitable for automated grading.

## Release

From the repository root run `npm run test:academy` on Node 22. Bundle `workers/learning-labs/worker.mjs` with esbuild, format esm, target es2022, UTF-8 output. The production Worker is `nextgen-learning-labs`. Deployments of Pages do not publish this Worker. Release the Worker separately after verification and UAT. Confirm that every lab-* custom domain belongs to this service before updates. Never replace an existing service or create a wildcard.

## Checks

Read the root page and /health, then use the two suggested trials in the lesson. Compare the returned site ID and colo with the selected site. Check the reset button and download a record. In 01 and 03, /public/logo.css uses the Workers Cache API with a fixed key per hostname and location, returning X-Lab-Cache. In 03, /receipt/alpha and /receipt/beta are fixed synthetic responses with private, no-store. POST /lab/form defaults to Log and accepts the training header X-Training-Mode with value block to simulate a refusal. Neither path accepts customer input. The quiz and Academy use their own host and access controls.

Keep examination keys, incident scripts and scoring guides outside this repository. In a rollback restore the known-good Worker version. The hostnames are intentionally independent of the live Enterprise sandboxes students receive.
