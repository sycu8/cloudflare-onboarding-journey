import type { BlogPost } from '../blog';

/** Entry · Developer Platform — rewritten from Wrangler / deploy workflow blog themes */
export const postWranglerDeployTuMayTinhLenEdge: BlogPost = {
  slug: 'wrangler-deploy-tu-may-tinh-len-edge',
  date: '2026-09-04',
  topic: 'developer-platform',
  level: 'entry',
  readingMinutes: 3,
  title: {
    vi: 'Triển khai Worker từ máy tính bằng Wrangler',
    en: 'What is Wrangler? From laptop code to running globally at the edge',
  },
  description: {
    vi: 'Kiểm tra tài khoản và tên Worker đích trước khi triển khai. Mở địa chỉ Wrangler trả về rồi so sánh kết quả với bản chạy trên máy.',
    en: 'A beginner guide to the Wrangler CLI: local dev, production deploy, never committing secrets, and how it ties to Workers and Pages.',
  },
  excerpt: {
    vi: 'Bạn đã chạy được ứng dụng trên máy cá nhân và muốn thử qua một địa chỉ web.',
    en: 'Wrangler is the crane that lifts Workers and static sites from your machine onto Cloudflare’s network. Understanding `dev`, `deploy`, and secrets helps you ship without leaking API keys.',
  },
  keywords: {
    vi: 'Wrangler là gì, triển khai Cloudflare Workers, wrangler deploy, CLI Cloudflare, học Developer Platform',
    en: 'what is Wrangler, deploy Cloudflare Workers, wrangler deploy, Cloudflare CLI, learn Developer Platform',
  },
  sections: [
    {
      heading: {
        vi: 'Wrangler giải quyết vấn đề gì cho lập trình viên?',
        en: 'What problem does Wrangler solve for developers?',
      },
      paragraphs: [
        {
          vi: 'Bạn đã chạy được ứng dụng trên máy cá nhân và muốn thử qua một địa chỉ web. Kiểm tra tài khoản và tên Worker đích trước khi triển khai. Mở địa chỉ Wrangler trả về rồi so sánh kết quả với bản chạy trên máy.',
          en: 'Before Wrangler, deploying to the edge often meant manual dashboard clicks or homemade scripts. Wrangler is the official CLI: scaffold (`wrangler init`), run locally (`wrangler dev`), deploy (`wrangler deploy` or `wrangler pages deploy`), manage D1/KV/R2 bindings and secrets — with `wrangler.toml` (or equivalent config) describing the environment.',
        },
        {
          vi: 'Wrangler là công cụ dòng lệnh cho dự án Cloudflare. Trong thư mục dự án, kiểm tra tệp cấu hình như `wrangler.toml` hoặc `wrangler.jsonc`. Sau đó dùng `wrangler dev` để chạy thử và `wrangler deploy` khi đã sẵn sàng phát hành Worker.',
          en: 'Developer Platform posts on blog.cloudflare.com treat Wrangler as the on-ramp to Workers: you write TypeScript/JavaScript, Wrangler bundles and pushes to hundreds of edge locations. No SSH into a server or nginx tuning just to try a small API.',
        },
        {
          vi: 'Với trang Astro có Pages Functions, bạn có thể dựng trang bằng `npm run build` rồi chạy `wrangler pages dev dist` nếu thư mục đầu ra là dist. Khi triển khai trực tiếp lên Pages, lệnh tương ứng là `wrangler pages deploy` kèm thư mục đầu ra.',
          en: 'On this hub, workshop signup and quiz run through Pages Functions — local full stack is often `npm run build` then `wrangler pages dev dist`. Astro dev (`npm run dev`) serves static pages only; `/api/*` needs Wrangler pages dev.',
        },
      ],
      diagramSlug: 'serverless-global-apis',
    },
    {
      heading: {
        vi: 'Phân biệt bản chạy trên máy và hệ thống đang phục vụ người dùng',
        en: 'Local dev vs production: two worlds to keep separate',
      },
      paragraphs: [
        {
          vi: 'Kiểm tra liên kết D1, KV và các dịch vụ khác trước khi thử ghi dữ liệu. Một dự án đang chạy trên máy vẫn có thể gọi tài nguyên từ xa nếu bạn cấu hình như vậy. Dùng dữ liệu giả và giữ tệp `.dev.vars` ngoài Git.',
          en: '`wrangler dev` (or `pages dev`) simulates local bindings: local D1, KV preview, variables from `.dev.vars`. This is where you break things safely. Production uses real remote bindings — wrong migrations or accidental table drops hit real users.',
        },
        {
          vi: 'Để đặt giá trị bí mật cho Worker, dùng `wrangler secret put KEY` với đúng môi trường đích. Chỉ chia sẻ tên biến với đồng nghiệp, tránh gửi giá trị thật trong tin nhắn.',
          en: 'Golden rule: do not paste production secrets into Slack; use `wrangler secret put KEY` for production and `.dev.vars` (gitignored) for local. This hub’s `wrangler.toml` uses a `.example` file — the real one is not committed.',
        },
        {
          vi: 'Nếu Pages tạo bản xem trước cho từng nhánh, hãy kiểm tra riêng biến môi trường và liên kết dữ liệu của bản xem trước. Thử gửi biểu mẫu và xác nhận bản ghi nằm đúng nơi.',
          en: 'Preview URLs from Git integration (Pages) per PR are “fake production”: use separate preview bindings when possible; avoid destructive tests on a shared production database.',
        },
      ],
    },
    {
      heading: {
        vi: 'Thử một thay đổi từ đầu đến cuối',
        en: 'Typical deploy flows: a single Worker and an Astro site with Functions',
      },
      paragraphs: [
        {
          vi: 'Trong một Worker mẫu tạo bằng `wrangler init`, sửa lời chào trong `src/index.ts`. Dùng `wrangler dev` để xem kết quả. Kiểm tra tên Worker và tài khoản trước khi chạy `wrangler deploy`.',
          en: 'Single Worker API: `wrangler init` → code in `src/index.ts` → test with `wrangler dev` → `wrangler deploy` → attach a route or custom domain in the dashboard. Static site + API: build frontend (`npm run build`), Functions in `functions/`, `wrangler pages deploy dist` or push Git for Pages CI deploy.',
        },
        {
          vi: 'Gửi một yêu cầu thử rồi xem nhật ký trực tiếp bằng `wrangler tail`. Nếu không thấy yêu cầu, kiểm tra lại địa chỉ vừa mở và Worker mà bạn đang theo dõi.',
          en: 'After deploy, `wrangler tail` streams realtime logs — more useful than blind `console.log` when debugging production 500s. Add dashboard observability as traffic grows.',
        },
        {
          vi: 'Nếu dùng Pages và đã kết nối Git, hãy xem lịch sử bản dựng của nhánh vừa đẩy. Đối chiếu mã phiên bản với thay đổi bạn muốn thử.',
          en: 'Read the Workers intro and Developer Platform posts on this hub before optimizing complex CI. Week-one goal: one successful deploy from your laptop, one from Git — knowing both paths is enough for most side projects.',
        },
      ],
    },
    {
      heading: {
        vi: 'Ba việc cần kiểm tra trước lần phát hành đầu tiên',
        en: 'Checklist before your first deploy',
      },
      paragraphs: [
        {
          vi: 'Kiểm tra `name` và `compatibility_date` trong cấu hình. Xác nhận tên tài nguyên liên kết. Cuối cùng, thử một yêu cầu có kết quả dễ đối chiếu trên bản xem trước.',
          en: 'One: `wrangler.toml` has the right `name` and `compatibility_date`. Two: D1/KV binding names match code (`env.DB`). Three: secrets are set remotely, not in Git. Four: run local smoke tests with `wrangler pages dev` if the site has APIs. Five: check custom domain and SSL mode (Full strict when origin has a valid cert).',
        },
        {
          vi: 'Nếu bản mới có lỗi, bạn sẽ quay lại phiên bản nào? Với thay đổi cấu trúc dữ liệu, hãy kiểm tra xem mã cũ còn đọc được dữ liệu sau thay đổi không.',
          en: 'Self-check: “If I merge this branch to main, will any D1 migration run automatically?” If yes, review the SQL first. Wrangler makes deploy fast — review responsibility stays yours.',
        },
      ],
    },
  ],
  faq: [
    {
      question: {
        vi: 'Khi nào nên dùng Wrangler thay cho bảng điều khiển?',
        en: 'How is Wrangler different from dashboard deploy?',
      },
      answer: {
        vi: 'Bảng điều khiển tiện cho lần thử đầu. Khi nhiều người cùng phát hành, lưu cấu hình trong Git và chạy Wrangler trong CI giúp cả nhóm xem lại từng thay đổi.',
        en: 'The dashboard suits quick experiments. Wrangler repeats in CI, versions binding config, and scripts secrets — the norm for teams and production.',
      },
    },
    {
      question: {
        vi: 'Đã kết nối Pages với Git thì có cần cài Wrangler không?',
        en: 'Do you need Wrangler if you only use Pages Git integration?',
      },
      answer: {
        vi: 'Pages có thể tự dựng trang khi bạn đẩy mã lên Git. Wrangler vẫn hữu ích nếu bạn muốn thử Pages Functions ngay trên máy.',
        en: 'Git CI can deploy without daily local Wrangler, but Wrangler still helps with `pages dev`, secrets, D1 migrations, and `tail` debugging.',
      },
    },
    {
      question: {
        vi: 'Tôi lỡ đưa khóa bí mật vào Git thì xử lý thế nào?',
        en: 'What if you committed a secret to Git?',
      },
      answer: {
        vi: 'Thu hồi khóa đã lộ, tạo khóa mới và cập nhật dịch vụ đang dùng khóa đó. Xem lại nhật ký trong khoảng thời gian khóa có thể đã bị đọc, sau đó xử lý các bản sao trong kho mã và nhật ký dựng ứng dụng.',
        en: 'Rotate the secret immediately on the provider and Cloudflare, remove it from Git history if possible, and use `wrangler secret put` instead of plain files. Treat exposed secrets as compromised.',
      },
    },
  ],
  sources: [
    { title: 'Workers · Wrangler', href: 'https://developers.cloudflare.com/workers/wrangler/' },
    { title: 'Workers · CLI', href: 'https://developers.cloudflare.com/workers/get-started/guide/' },
    { title: 'Workers · Secrets', href: 'https://developers.cloudflare.com/workers/configuration/secrets/' },
    { title: 'Workers · Real-time logs', href: 'https://developers.cloudflare.com/workers/observability/logs/real-time-logs/' },
    { title: 'Pages · Direct Upload', href: 'https://developers.cloudflare.com/pages/get-started/direct-upload/' },
  ],
  relatedTrack: 'developer-platform',
  relatedProductSlugs: ['workers'],
  relatedPostSlugs: [
    'cloudflare-workers-la-gi-cho-nguoi-moi',
    'developer-platform-xay-ung-dung-khong-can-quan-ly-server',
    'd1-sqlite-edge-cho-app-nho',
  ],
  hubLinks: [
    { href: '/products/workers/', label: { vi: 'Workers (trang sản phẩm)', en: 'Workers (product page)' } },
    { href: '/tracks/developer-platform/', label: { vi: 'Lộ trình Developer Platform', en: 'Developer Platform track' } },
    { href: '/use-cases/deploy-static-site/', label: { vi: 'Triển khai website tĩnh với Pages', en: 'Use case: deploy a static site' } },
    { href: '/roadmaps/developer/', label: { vi: 'Lộ trình cho lập trình viên', en: 'Developer roadmap' } },
    { href: '/changelog/', label: { vi: 'Cập nhật sản phẩm', en: 'Product changelog' } },
  ],
  diagramSlugs: ['serverless-global-apis', 'fullstack-application'],
};
