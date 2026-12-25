# Development guide

[Project overview](../README.md) · [Tiếng Việt](../README.vi.md) · [Contribution map](CONTRIBUTION_MAP.md) · [Release workflow](../.github/workflows/deploy.yml)

## Choose a local server

Install Node.js 22.12 or newer, then run `npm ci` from the repository root. Use one server at a time on port 4321.

| Goal | Command | What runs |
| --- | --- | --- |
| Edit lessons and components | `npm run dev` | Astro with live updates at [localhost:4321](http://localhost:4321) |
| Inspect generated HTML | `npm run build`, then `npm run preview` | Static files from `dist/` |
| Check headers, redirects and Functions | Follow the Pages preview steps below | Wrangler at [127.0.0.1:4321](http://127.0.0.1:4321) |

### Pages preview and tests

In a clean checkout, copy [wrangler.ci.toml](../wrangler.ci.toml) to `wrangler.toml` for the minimal preview used by CI. Keep any existing local configuration. The minimal file has no remote bindings.

```sh
npm run build
npx wrangler pages dev dist --ip 127.0.0.1 --port 4321
```

In another terminal, run the checks you need. Install Chromium once for Playwright.

```sh
npm run test:smoke
npx playwright install chromium
npm run test:e2e -- tests/reading-tables.spec.ts tests/card-layout.spec.ts
```

Run `npm run test:e2e` for the entire browser suite. Set `E2E_BASE_URL` if the server uses a different address. Run `npm run test:track-flow` for lesson order and `npm run verify:i18n` after a build for localized output.

## Where changes belong

| Area | Source and checks |
| --- | --- |
| Site and navigation | [Pages](../src/pages/), [layouts](../src/layouts/) and [components](../src/components/). Check narrow screens, keyboard navigation and language switching. |
| Tracks | [Track catalog](../src/data/trackCatalog.ts), [lesson data](../src/data/trackLessons.ts) and [flow](../src/data/trackFlow.ts). Keep lesson IDs stable so saved progress still resolves. |
| Plan comparison | [Imported data](../src/data/cloudflarePlans.data.json), [reviewed overrides](../src/data/cloudflarePlans.ts) and [explanations](../src/data/planExplanations.ts). Provide Vietnamese and English text for each displayed feature ID. Keep contract notes separate. |
| Network simulations | [Network model](../src/components/platform/networkModel.ts) and [comparison controls](../src/components/platform/Compare.tsx). The [README diagram](../.github/assets/cache-lab.svg) uses the default image workload. |
| Content and search | [Tutorial reader](../src/pages/tutorials/), [blog schedule](BLOG_SCHEDULE.md) and [optional AI Search](AI-SEARCH-SETUP.md). |
| Public metadata | [Agent discovery sources](../agent-discovery/), [DNS-AID](DNS-AID.md) and [response headers](../public/_headers). The build uses `PUBLIC_SITE_URL` for canonical URLs, sitemaps and discovery files. |

### Refresh tutorials and translations

The checked-in previews are enough for a normal build. To update content, run only the steps you need and review the generated diff before committing.

```sh
npm run resources:sync
node scripts/crawl-tutorial-previews.mjs
npm run translate:tutorials:report
npm run build
```

The [crawler](../scripts/crawl-tutorial-previews.mjs) reads the [resource catalog](../src/data/cloudflareResources.data.json) and writes [tutorial previews](../src/data/tutorialPreviews.data.json). Use `--force` to reparse cached Markdown or `--force --refetch` to download fresh content for existing previews. Keep `scripts/cache/` local. Refresh [reference diagrams](../src/data/referenceDiagrams.data.json) with `npm run diagrams:sync` and check the images with `npm run check:diagrams`.

Vietnamese is the default. Keep `vi` and `en` together, and supply `km` where available. The [language files](../src/i18n/) and tutorial overlays supplement inline translations. Review generated text in context.

| Task | Script |
| --- | --- |
| Khmer topic and role translations | `npm run translate:km:topics`, `npm run translate:km:steps` |
| Missing tutorial translations | `npm run translate:tutorials:vi`, `npm run translate:km:tutorials` or `npm run translate:tutorials` for both |
| Translation coverage | `npm run translate:tutorials:report`, `npm run translate:tutorials:check` |

Translation commands can contact an external provider. Review the [translation script](../scripts/fill-tutorial-overlays.mjs) and provider configuration before running them.

## Cloudflare services

For a local project with bindings, use [wrangler.toml.example](../wrangler.toml.example) as the starting point for an untracked `wrangler.toml`. Omit the AI and AI Search sections for a fully local preview. Keep credentials and account-specific configuration out of Git.

| Binding | Purpose | Setup |
| --- | --- | --- |
| `DB` | D1 storage for workshops, quiz submissions and editorial data | Apply the [migrations](../migrations/) to the selected database. |
| `SITE_CONFIG` | KV configuration and rate limits | Set the namespace ID for the intended environment. |
| `RESOURCES_BUCKET` | R2 assets served under `/assets/` | Use the bucket in the example configuration for local development. |
| `AI`, `HUB_SEARCH` | Optional model calls and semantic search | See [AI Search setup](AI-SEARCH-SETUP.md). |

For local D1 and R2 with the example resource names, run the following before starting the Pages preview. Repeat the R2 command for `favicon.ico`, `logo-cloudflare.svg` and `og-image.svg` if needed.

```sh
npx wrangler d1 migrations apply cloudflare-starter-hub-db --local
npx wrangler r2 object put cloudflare-starter-hub-resources/static/favicon.svg --file=public/favicon.svg --local
```

For hosted environments, follow the [production checklist](../PRODUCTION_CHECKLIST.md) and [workshop access guide](WORKSHOP-ADMIN-ACCESS.md). Use the [Cloudflare CLI guide](CF-CLI.md) for account and resource discovery. The project uses Wrangler for Pages deployments and local services.

- **Build configuration** includes `PUBLIC_SITE_URL` and `PUBLIC_TURNSTILE_SITE_KEY`. Values prefixed with `PUBLIC_` may appear in browser code.
- **Runtime settings** include `WORKSHOP_ADMIN_EMAILS`, `TURNSTILE_SECRET_KEY` and `RATE_LIMIT_SALT`. Keep server secrets in the intended environment. See the [local template](../.env.example) for the available variable names.
- **Deployment credentials** belong in GitHub Actions secrets. Do not commit tokens, `.env`, `.dev.vars` or `wrangler.toml`.

## Review and release

1. Branch from `main`, read the [contribution guide](../.github/CONTRIBUTING.md) and complete the [pull request checklist](../.github/pull_request_template.md).
2. The [Deploy workflow](../.github/workflows/deploy.yml) builds the site and runs smoke tests. For a configured UAT environment, use the preview URL posted on the PR for its latest commit.
3. A maintainer reviews the changes and UAT results before merging. The push to `main` starts the production workflow. Environment approval depends on the repository settings.
4. Check the production commit and smoke result, then open the changed pages on [onboarding.orangecloud.vn](https://onboarding.orangecloud.vn/). The workflow tests the [Pages hostname](https://cloudflare-starter-hub.pages.dev/) separately from the custom domain.

See [maintainer review](MAINTAINER_REVIEW.md) for `npm run review:pr` and [UAT deployment](UAT-DEPLOYMENT.md) for environment setup. The [package scripts](../package.json) also include maintainer commands for manual releases and asset synchronization.
