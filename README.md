# Cloudflare Starter Hub

[![Deploy](https://github.com/sycu8/cloudflare-onboarding-journey/actions/workflows/deploy.yml/badge.svg?branch=main&event=push)](https://github.com/sycu8/cloudflare-onboarding-journey/actions/workflows/deploy.yml) &nbsp; [**Tiếng Việt**](README.vi.md) · [Live site](https://onboarding.orangecloud.vn/) · [Contributing](.github/CONTRIBUTING.md) · [MIT](LICENSE)

An independent, Vietnamese-first guide to Cloudflare with English and Khmer language options. Follow a request through a network, change one setting and see what happens. The simulations run in your browser.

**[Start the 30-minute newsroom tour](https://onboarding.orangecloud.vn/start-here/)** &nbsp; · &nbsp; [Choose a track](https://onboarding.orangecloud.vn/tracks/) &nbsp; · &nbsp; [Compare plans](https://onboarding.orangecloud.vn/plans/#full-comparison)

[![Cloudflare Starter Hub · 5 learning tracks and 118 website plan features](.github/assets/social-preview.jpg)](https://onboarding.orangecloud.vn/)

## What's new

- **[Plan comparison](https://onboarding.orangecloud.vn/plans/#full-comparison)** · Select any of 118 feature names for a short explanation in Vietnamese or English. Filter by category or show only differences between Business and Enterprise. The four plan names stay on one line, and small screens repeat the plan labels beside each value.
- **[My progress](https://onboarding.orangecloud.vn/progress/)** · Pick up where you left off, mark lessons and labs complete, and earn a badge for each finished track. Progress stays in the current browser.
- **[Field Guide](https://onboarding.orangecloud.vn/)** · Use the three shortcuts on the homepage to troubleshoot a problem, start a lesson or [take the 12-question quiz](https://onboarding.orangecloud.vn/quiz/beginner-readiness/).
- **[Mobile layouts](https://onboarding.orangecloud.vn/tracks/)** · Lesson cards adapt to the screen width, with actions aligned across each row and more room for long titles.

## Why did traffic to the origin double?

Keep the [simulator](https://onboarding.orangecloud.vn/architecture-compare/) at 1,000 image requests and lower the cache hit rate from 80% to 60%. The origin now handles 400 requests instead of 200. Try raising the hit rate to 90%. How many requests still reach the origin?

[![Cache simulation. At an 80% hit rate, 800 of 1,000 image requests are served from cache and 200 reach the origin. Open the interactive lab.](.github/assets/cache-lab.svg)](https://onboarding.orangecloud.vn/architecture-compare/)

## Five learning tracks

The [opening story](https://onboarding.orangecloud.vn/start-here/) follows a newsroom in Ho Chi Minh City through six situations. A reader opens a photo. An editor opens a private draft. What should the network do differently?

| Track | Question to explore |
| --- | --- |
| [Application Services](https://onboarding.orangecloud.vn/tracks/application-services/) | When should the firewall block a request, and when can the cache serve it? |
| [Developer Platform](https://onboarding.orangecloud.vn/tracks/developer-platform/) | How can a Worker remember the right conversation between requests? |
| [Cloudflare One](https://onboarding.orangecloud.vn/tracks/cloudflare-one/) | How do you give a contractor access to just one application? |
| [AI Security & Adoption](https://onboarding.orangecloud.vn/tracks/ai-security-adoption/) | Which data can an assistant use, and when should it ask for approval? |
| [Operational Excellence](https://onboarding.orangecloud.vn/tracks/operational-excellence/) | If a release slows the site down, which signals justify a rollback? |

Prefer a schedule? Follow the [first seven days](https://onboarding.orangecloud.vn/first-week/) or pick a [roadmap for your role](https://onboarding.orangecloud.vn/roadmaps/).

## Interactive labs and field guides

| Explore | What to try |
| --- | --- |
| [Anycast](https://onboarding.orangecloud.vn/anycast/) | Switch networks in Hanoi and see why the same IP can lead to different locations. |
| [Architecture builder](https://onboarding.orangecloud.vn/architecture-builder/) · [Request tracing](https://onboarding.orangecloud.vn/unified-platform/) | Build a design, then step through a simulated request and find where it stops. |
| [AppSec best practices](https://onboarding.orangecloud.vn/best-practices/) | Test a WAF expression with sample requests, check for rule conflicts and review a Terraform or API export. |
| [AI Agent](https://onboarding.orangecloud.vn/agent-playground/) · [Cloudflare OS](https://onboarding.orangecloud.vn/cloudflare-os-playground/) | Inspect a tool result and decide whether to approve the next action in a simulated workspace. |
| [Cloudflare One](https://onboarding.orangecloud.vn/cheatsheets/cloudflare-one-enterprise-vs-paygo/#full-comparison) · [Support packages](https://onboarding.orangecloud.vn/cheatsheets/enterprise-support-success-packages/#full-comparison) | Compare subscriptions and support separately from website plans. |

Browse [164 tutorial previews](https://onboarding.orangecloud.vn/resources/#cloudflare-resources), read [practical articles](https://onboarding.orangecloud.vn/blog/) or use [search](https://onboarding.orangecloud.vn/search/) to find a topic. Some lessons and tools fall back to English.

## Run locally

Use Node.js **22.12 or newer** and npm. The static site runs without Cloudflare credentials.

```sh
git clone https://github.com/sycu8/cloudflare-onboarding-journey.git
cd cloudflare-onboarding-journey
npm ci
npm run dev
```

Open [localhost:4321](http://localhost:4321). For Pages Functions, smoke tests and deployment, see the [development guide](docs/DEVELOPMENT.md).

## Contribute

Astro builds the pages. React powers the interactive tools, Tailwind CSS handles styling, and Cloudflare Pages hosts the site and its Functions.

| Change | Start here |
| --- | --- |
| Lessons and learning paths | [Tracks](src/data/tracks.ts) · [Lesson order](src/data/trackFlow.ts) · [Newsroom](src/data/newsroom.ts) |
| Plan explanations and limits | [Explanations](src/data/planExplanations.ts) · [Reviewed values](src/data/cloudflarePlans.ts) · [Table](src/components/interactive/PlanComparisonTable.tsx) |
| Simulators and guides | [Platform tools](src/components/platform/) · [AppSec content](src/data/appsec/) |
| Runtime and tests | [Functions](functions/) · [Migrations](migrations/) · [Playwright](tests/) |

Read the [contribution guide](.github/CONTRIBUTING.md) and [change map](docs/CONTRIBUTION_MAP.md) before opening a pull request. Found an outdated example? [Open an issue](https://github.com/sycu8/cloudflare-onboarding-journey/issues/new) with the page URL and the correction.

Maintained by [@sycu8](https://github.com/sycu8) · [MIT license](LICENSE) · Independent community project, unaffiliated with Cloudflare, Inc.
