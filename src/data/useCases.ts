import type { LocalizedString } from '../i18n/types';

export type UseCaseHubCategory = 'build-new' | 'secure-accelerate';

export type UseCaseSlug =
  | 'protect-website'
  | 'secure-api'
  | 'defend-ddos-attacks'
  | 'accelerate-content-delivery'
  | 'optimize-marketing-site'
  | 'ecommerce-security-performance'
  | 'media-streaming-delivery'
  | 'build-serverless-app'
  | 'deploy-static-site'
  | 'build-ai-applications'
  | 'build-saas-platform'
  | 'govern-enterprise-ai'
  | 'operate-cloudflare-workloads'
  | 'replace-vpn'
  | 'secure-remote-users'
  | 'secure-saas-access'
  | 'company-wide-security';

export type UseCase = {
  slug: UseCaseSlug;
  title: LocalizedString;
  problem: LocalizedString;
  architecture: LocalizedString;
  /** Aligns with categories on developers.cloudflare.com/use-cases/ */
  hubCategory: UseCaseHubCategory;
  /** Official Cloudflare use-case hub page */
  officialUrl: string;
  steps?: { vi: string[]; en: string[] };
  bullets?: { vi: string[]; en: string[] };
  commonMistakes?: { vi: { title: string; detail: string }[]; en: { title: string; detail: string }[] };
  relatedTrack: 'application-services' | 'developer-platform' | 'cloudflare-one' | 'ai-security-adoption' | 'operational-excellence';
  nextCta: { href: string; label: LocalizedString };
};

export const OFFICIAL_USE_CASES_HUB = 'https://developers.cloudflare.com/use-cases/';

export const useCaseHubCategoryMeta: Record<
  UseCaseHubCategory,
  { title: LocalizedString; headline: LocalizedString }
> = {
  'build-new': {
    title: { vi: 'Xây ứng dụng mới', en: 'Build something new' },
    headline: {
      vi: 'Deploy website, API, AI và nền tảng SaaS trên Cloudflare từ đầu.',
      en: 'Deploy websites, APIs, AI apps, and SaaS platforms on Cloudflare from the ground up.',
    },
  },
  'secure-accelerate': {
    title: { vi: 'Bảo vệ và tăng tốc ứng dụng', en: 'Secure and accelerate' },
    headline: {
      vi: 'Thêm Cloudflare vào ứng dụng hoặc hạ tầng hiện có — bảo mật, performance, Zero Trust, media.',
      en: 'Add Cloudflare to existing apps or infrastructure — security, performance, Zero Trust, media.',
    },
  },
};

export const useCaseHubCategoryOrder: UseCaseHubCategory[] = ['build-new', 'secure-accelerate'];

export const useCases: UseCase[] = [
  {
    slug: 'protect-website',
    hubCategory: 'secure-accelerate',
    officialUrl: 'https://developers.cloudflare.com/use-cases/application-security/',
    title: { vi: 'Bảo vệ website với Cloudflare', en: 'Protect a website with Cloudflare' },
    problem: {
      vi: 'Bạn có public website và muốn giảm thời gian gián đoạn, chặn các tấn công phổ biến, cải thiện tốc độ tải trang và hiểu lưu lượng tốt hơn.',
      en: 'You have a public website and want to reduce downtime, block common attacks, improve loading speed, and understand traffic.',
    },
    architecture: {
      vi: 'Visitor → Cloudflare DNS + Proxy + Security + Cache → Origin website',
      en: 'Visitor → Cloudflare DNS + Proxy + Security + Cache → Origin website',
    },
    steps: {
      vi: [
        'Add tên miền vào Cloudflare',
        'Review DNS records',
        'Proxy đúng bản ghi',
        'Set SSL/TLS mode đúng cách',
        'Enable basic security rules',
        'Review cache behavior',
        'Monitor analytics',
      ],
      en: [
        'Add the domain to Cloudflare',
        'Review DNS records',
        'Proxy the right records',
        'Set SSL/TLS mode correctly',
        'Enable basic security rules',
        'Review cache behavior',
        'Monitor analytics',
      ],
    },
    commonMistakes: {
      vi: [
        {
          title: 'Proxy hết mọi thứ mà không hiểu lưu lượng',
          detail: 'Chỉ proxy những bản ghi cần đi qua Cloudflare. Các bản ghi nội bộ/đặc thù có thể cần giữ “DNS only”.',
        },
        {
          title: 'Chọn sai SSL/TLS mode',
          detail: 'Sai mode dễ gây redirect loop hoặc “invalid certificate”. Hãy hiểu mối quan hệ giữa Cloudflare và chứng chỉ ở máy chủ gốc.',
        },
        {
          title: 'Cache “mù” các trang dynamic',
          detail: 'Không cache trang có user-specific content (login/cart). Bắt đầu với tệp tĩnh và các trang thật sự cacheable.',
        },
        {
          title: 'Không giới hạn tần suất login/forms',
          detail: 'Login, signup, OTP, search là đường dẫn hay bị abuse. Thêm giới hạn tần suất theo đường dẫn trước.',
        },
        {
          title: 'Bỏ quên máy chủ gốc security',
          detail: 'Cloudflare không thay thế hoàn toàn hardening ở máy chủ gốc. Chặn bypass, cập nhật dependencies, và kiểm soát admin endpoints.',
        },
      ],
      en: [
        {
          title: 'Proxying everything without understanding traffic',
          detail: 'Proxy only records that should pass through Cloudflare. Some internal/special records should stay “DNS only”.',
        },
        {
          title: 'Wrong SSL/TLS mode',
          detail: 'Wrong modes can cause redirect loops or “invalid certificate”. Understand how Cloudflare interacts with your origin cert.',
        },
        {
          title: 'Caching dynamic pages blindly',
          detail: 'Avoid caching user-specific pages (login/cart). Start with static assets and truly cacheable pages.',
        },
        {
          title: 'No rate limiting on login or forms',
          detail: 'Login, signup, OTP, search are frequently abused. Add path-based rate limiting early.',
        },
        {
          title: 'Ignoring origin security',
          detail: 'Cloudflare is not a full replacement for origin hardening. Prevent bypass, patch dependencies, and protect admin endpoints.',
        },
      ],
    },
    relatedTrack: 'application-services',
    nextCta: { href: '/content-delivery', label: { vi: 'Tối ưu tốc độ website', en: 'Speed up your website' } },
  },
  {
    slug: 'secure-api',
    hubCategory: 'secure-accelerate',
    officialUrl: 'https://developers.cloudflare.com/use-cases/apis/',
    title: { vi: 'Bảo vệ API với Cloudflare', en: 'Secure an API with Cloudflare' },
    problem: {
      vi: 'API thường bị abuse bởi bots, scrapers, credential stuffing, excessive yêu cầu và broken clients.',
      en: 'APIs are often abused by bots, scrapers, credential stuffing, excessive requests, and broken clients.',
    },
    architecture: {
      vi: 'Mobile/Web Client → Cloudflare API security controls → API origin',
      en: 'Mobile/Web Client → Cloudflare API security controls → API origin',
    },
    bullets: {
      vi: [
        'API Shield: discovery endpoint, schema validation, sequence analytics',
        'WAF + managed rules cho pattern phổ biến',
        'Rate limiting theo endpoint (login, OTP, search, checkout)',
        'Bot protection cho lưu lượng automation xấu',
        'mTLS/JWT validation cho client và auth endpoints',
        'Logging/analytics để thấy top paths & top clients',
      ],
      en: [
        'API Shield: endpoint discovery, schema validation, sequence analytics',
        'WAF + managed rules for common patterns',
        'Endpoint-based rate limiting (login, OTP, search, checkout)',
        'Bot protection for harmful automation',
        'mTLS/JWT validation for clients and auth endpoints',
        'Logging/analytics to see top paths & clients',
      ],
    },
    relatedTrack: 'application-services',
    nextCta: {
      href: '/products/api-shield',
      label: { vi: 'Xem API Shield', en: 'Explore API Shield' },
    },
  },
  {
    slug: 'defend-ddos-attacks',
    hubCategory: 'secure-accelerate',
    officialUrl: 'https://developers.cloudflare.com/use-cases/application-security/ddos/',
    title: { vi: 'Giữ website hoạt động khi gặp DDoS', en: 'Defend against DDoS and stay online' },
    problem: {
      vi: 'Website hoặc API bị flood lưu lượng, dễ sập máy chủ gốc hoặc tốn chi phí bandwidth khi không có lớp bảo vệ L3/L7.',
      en: 'Your website or API faces traffic floods, risking origin overload or bandwidth cost without L3/L7 protection.',
    },
    architecture: {
      vi: 'Attacker/bot → Cloudflare edge (DDoS + WAF + rate limit) → Origin',
      en: 'Attacker/bot → Cloudflare edge (DDoS + WAF + rate limit) → Origin',
    },
    bullets: {
      vi: [
        'Bật proxy orange-cloud cho bản ghi public',
        'DDoS protection tự động tại điểm biên; theo dõi Security Events',
        'WAF managed rules + custom rules cho pattern lạ',
        'Rate limiting khi attack nhắm đường dẫn cụ thể',
        'Origin chỉ nhận lưu lượng đã lọc — chặn bypass IP trực tiếp',
      ],
      en: [
        'Proxy public DNS records (orange cloud)',
        'Automatic edge DDoS protection; monitor Security Events',
        'WAF managed + custom rules for unusual patterns',
        'Rate limiting when attacks target specific paths',
        'Origin accepts filtered traffic only — block direct IP bypass',
      ],
    },
    relatedTrack: 'application-services',
    nextCta: {
      href: '/tracks/application-services/as-3-l1',
      label: { vi: 'Bài học DDoS & WAF', en: 'DDoS & WAF lesson' },
    },
  },
  {
    slug: 'accelerate-content-delivery',
    hubCategory: 'secure-accelerate',
    officialUrl: 'https://developers.cloudflare.com/use-cases/performance/',
    title: { vi: 'Tăng tốc phân phối nội dung (CDN)', en: 'Accelerate content delivery' },
    problem: {
      vi: 'Người dùng toàn cầu trải nghiệm chậm vì máy chủ gốc xa, cache chưa tối ưu và routing chưa thông minh.',
      en: 'Global users see slow experiences because the origin is far away, caching is not tuned, and routing is not optimized.',
    },
    architecture: {
      vi: 'User → Cloudflare CDN (cache, image optimization, smart routing) → Origin',
      en: 'User → Cloudflare CDN (cache, image optimization, smart routing) → Origin',
    },
    bullets: {
      vi: [
        'Cache static và dynamic tại điểm biên',
        'Image optimization (WebP/AVIF, resize)',
        'Argo Smart Routing / HTTP/3 (tuỳ plan)',
        'Load balancing giữa nhiều máy chủ gốc',
        'Web Analytics / RUM để đo trải nghiệm thật',
      ],
      en: [
        'Cache static and dynamic content at the edge',
        'Image optimization (WebP/AVIF, resize)',
        'Argo Smart Routing / HTTP/3 (plan-dependent)',
        'Load balancing across origins',
        'Web Analytics / RUM for real user metrics',
      ],
    },
    relatedTrack: 'application-services',
    nextCta: {
      href: '/content-delivery',
      label: { vi: 'Hướng dẫn Content delivery', en: 'Content delivery guide' },
    },
  },
  {
    slug: 'optimize-marketing-site',
    hubCategory: 'secure-accelerate',
    officialUrl: 'https://developers.cloudflare.com/zaraz/',
    title: {
      vi: 'Giúp trang giới thiệu tải nhanh hơn',
      en: 'Optimize marketing & landing pages (tags, fonts, speed)',
    },
    problem: {
      vi: 'Landing và trang campaign chậm vì quá nhiều tag phía trình duyệt (GTM, Meta Pixel, TikTok…), font tải từ Google Fonts CDN, và team marketing không đo được LCP/INP thực tế sau khi chạy ads.',
      en: 'Landing and campaign pages feel slow because too many browser tags (GTM, Meta Pixel, TikTok…), fonts load from Google Fonts CDN, and marketing cannot see real LCP/INP after ads go live.',
    },
    architecture: {
      vi: 'Visitor → CDN + Speed + Fonts + Zaraz → Origin / vendor APIs',
      en: 'Visitor → CDN + Speed + Fonts + Zaraz → Origin / vendor APIs',
    },
    steps: {
      vi: [
        'Xác nhận tên miền đã proxy (orange cloud) — không proxy thì Speed/Zaraz/Fonts không áp dụng',
        'Speed > Optimization: bật Brotli và Early Hints; Auto Minify chỉ sau khi test môi trường thử nghiệm',
        'Bật Cloudflare Fonts để phục vụ font qua edge thay third-party font CDN',
        'Tag Administration / Zaraz: thêm công cụ (GA, Meta…) và dần tắt script GTM/pixel trên HTML',
        'Bật Web Analytics hoặc Speed Observatory — so sánh LCP/INP trước và sau campaign',
      ],
      en: [
        'Confirm the domain is proxied (orange cloud) — without proxy, Speed/Zaraz/Fonts do not apply',
        'Speed > Optimization: enable Brotli and Early Hints; Auto Minify only after staging tests',
        'Enable Cloudflare Fonts so fonts are served from the edge instead of a third-party font CDN',
        'Tag Administration / Zaraz: add tools (GA, Meta…) and gradually remove GTM/pixel scripts from HTML',
        'Turn on Web Analytics or Speed Observatory — compare LCP/INP before and after the campaign',
      ],
    },
    bullets: {
      vi: [
        'Zaraz = tag manager phía edge/server: giữ tracking & ads, giảm JS nặng trên trình duyệt',
        'Cloudflare Fonts: privacy + ít kết nối phụ + cache font tại PoP gần người dùng',
        'Speed (Brotli, Early Hints, HTTP/3): tối ưu delivery từ dashboard, không cần sửa code ứng dụng',
        'Web Analytics / RUM: chứng minh cải thiện Core Web Vitals cho stakeholder',
        'Song song CDN/cache static (xem tình huống tăng tốc CDN) khi asset nặng',
      ],
      en: [
        'Zaraz = edge/server tag manager: keep tracking & ads, fewer heavy scripts in the browser',
        'Cloudflare Fonts: privacy, fewer extra connections, fonts cached at a nearby PoP',
        'Speed (Brotli, Early Hints, HTTP/3): delivery tweaks from the dashboard — no app code changes',
        'Web Analytics / RUM: prove Core Web Vitals gains to stakeholders',
        'Pair with CDN/cache for heavy assets (see the accelerate content delivery scenario)',
      ],
    },
    commonMistakes: {
      vi: [
        {
          title: 'Nhồi hết pixel/GTM phía client rồi mới nghĩ tới tốc độ',
          detail: 'Mỗi tag thêm JS và yêu cầu. Ưu tiên Zaraz (hoặc giảm số công cụ) trước khi tối ưu ảnh/hero.',
        },
        {
          title: 'Bật Auto Minify hoặc Rocket Loader không test môi trường thử nghiệm',
          detail: 'Có thể làm gãy tracking hoặc layout. Bật từng bước trên staging/preview, rồi mới môi trường chính thức.',
        },
        {
          title: 'Quên consent / privacy khi migrate tag',
          detail: 'Zaraz hỗ trợ quản lý consent — cấu hình trước khi chạy ads ở thị trường có GDPR/PDPA.',
        },
        {
          title: 'Chỉ nhìn Lighthouse lab, bỏ RUM sau campaign',
          detail: 'Lab khác lưu lượng thực tế. Dùng Web Analytics hoặc Speed Observatory khi ads đang chạy để thấy LCP/INP thực tế.',
        },
      ],
      en: [
        {
          title: 'Dumping every pixel/GTM client-side before thinking about speed',
          detail: 'Each tag adds JS and requests. Prefer Zaraz (or fewer tools) before polishing hero images.',
        },
        {
          title: 'Enabling Auto Minify or Rocket Loader without staging tests',
          detail: 'Can break tracking or layout. Flip settings one at a time on staging/preview, then production.',
        },
        {
          title: 'Forgetting consent / privacy when migrating tags',
          detail: 'Zaraz supports consent management — configure it before running ads in GDPR/PDPA markets.',
        },
        {
          title: 'Only watching Lighthouse lab scores, not RUM after the campaign',
          detail: 'Lab ≠ real traffic. Use Web Analytics or Speed Observatory while ads run to see real LCP/INP.',
        },
      ],
    },
    relatedTrack: 'application-services',
    nextCta: {
      href: '/content-delivery#zaraz-tags',
      label: { vi: 'Zaraz & Fonts trên Content delivery', en: 'Zaraz & Fonts in Content delivery' },
    },
  },
  {
    slug: 'ecommerce-security-performance',
    hubCategory: 'secure-accelerate',
    officialUrl: 'https://developers.cloudflare.com/use-cases/e-commerce/',
    title: { vi: 'Bảo vệ và tăng tốc cửa hàng trực tuyến', en: 'E-commerce security and performance' },
    problem: {
      vi: 'Cửa hàng online cần checkout nhanh, chống bot/card testing và bảo vệ biểu mẫu nhạy cảm trong mùa cao điểm.',
      en: 'Online stores need fast checkout, protection from bots/card testing, and secure forms during peak traffic.',
    },
    architecture: {
      vi: 'Shopper → CDN + WAF + Bot/Turnstile → Checkout API / Origin',
      en: 'Shopper → CDN + WAF + Bot/Turnstile → Checkout API / Origin',
    },
    bullets: {
      vi: [
        'Cache catalog & static assets; bypass cache cho cart/checkout',
        'WAF + giới hạn tần suất trên login/payment paths',
        'Bot Management / Turnstile cho biểu mẫu nhạy cảm',
        'SSL/TLS full strict; PCI-aware origin config',
        'Load balancing khi scale campaign',
      ],
      en: [
        'Cache catalog and static assets; bypass cache for cart/checkout',
        'WAF + rate limits on login and payment paths',
        'Bot Management / Turnstile on sensitive forms',
        'Full strict SSL/TLS; PCI-aware origin configuration',
        'Load balancing when scaling campaigns',
      ],
    },
    relatedTrack: 'application-services',
    nextCta: {
      href: '/use-cases/protect-website/',
      label: { vi: 'Tình huống bảo vệ website', en: 'Protect a website scenario' },
    },
  },
  {
    slug: 'media-streaming-delivery',
    hubCategory: 'secure-accelerate',
    officialUrl: 'https://developers.cloudflare.com/use-cases/media-streaming/',
    title: { vi: 'Phân phối ảnh và video cho nhiều người xem', en: 'Deliver images and stream video at scale' },
    problem: {
      vi: 'Bạn cần phân phối video, ảnh hoặc rich media toàn cầu với encode, tối ưu và chi phí egress hợp lý.',
      en: 'You need to deliver video, images, or rich media globally with encoding, optimization, and sensible egress cost.',
    },
    architecture: {
      vi: 'Creator/Origin → Cloudflare Images / Stream → CDN → End user',
      en: 'Creator/Origin → Cloudflare Images / Stream → CDN → End user',
    },
    bullets: {
      vi: [
        'Cloudflare Stream cho video on-demand / live',
        'Images / Image Resizing cho thumbnail & poster',
        'R2 cho lưu trữ asset (tuỳ kiến trúc)',
        'Cache rules cho segment & manifest',
        'Bảo vệ máy chủ gốc và signed URLs khi cần',
      ],
      en: [
        'Cloudflare Stream for on-demand / live video',
        'Images / Image Resizing for thumbnails and posters',
        'R2 for asset storage (architecture-dependent)',
        'Cache rules for segments and manifests',
        'Protect origin and use signed URLs when needed',
      ],
    },
    relatedTrack: 'application-services',
    nextCta: {
      href: '/products/stream',
      label: { vi: 'Xem Cloudflare Stream', en: 'Explore Cloudflare Stream' },
    },
  },
  {
    slug: 'build-serverless-app',
    hubCategory: 'build-new',
    officialUrl: 'https://developers.cloudflare.com/use-cases/web-apps/',
    title: { vi: 'Xây ứng dụng không cần quản lý máy chủ', en: 'Build a serverless app on Cloudflare' },
    problem: {
      vi: 'Bạn muốn triển khai ứng dụng nhanh mà không cần quản lý server.',
      en: 'You want to deploy an app quickly without managing servers.',
    },
    architecture: {
      vi: 'User → Cloudflare Pages frontend → Pages Function / Worker API → D1 / KV / R2',
      en: 'User → Cloudflare Pages frontend → Pages Function / Worker API → D1 / KV / R2',
    },
    bullets: {
      vi: [
        'Website: Pages (static-first, cực nhanh)',
        'API: Pages Functions hoặc Workers',
        'Relational data: D1',
        'Config/progress: KV',
        'File storage: R2',
        'Bot protection: Turnstile',
        'Analytics: Cloudflare Web Analytics',
      ],
      en: [
        'Website: Pages (static-first, very fast)',
        'API: Pages Functions or Workers',
        'Relational data: D1',
        'Config/progress: KV',
        'File storage: R2',
        'Bot protection: Turnstile',
        'Analytics: Cloudflare Web Analytics',
      ],
    },
    relatedTrack: 'developer-platform',
    commonMistakes: {
      vi: [
        {
          title: 'Deploy môi trường chính thức trước khi test preview URL',
          detail: 'Mỗi PR có preview Pages — dùng để QA trước khi merge vào branch môi trường chính thức.',
        },
        {
          title: 'Binding D1/KV/R2 thiếu trên hệ thống đang chạy env',
          detail: 'Binding có thể khác giữa preview và môi trường chính thức trong Pages settings. Kiểm tra cả hai environment.',
        },
        {
          title: 'Worker chạy logic nặng không phù hợp isolate',
          detail: 'CPU-bound dài hoặc dependency lớn có thể cần Containers hoặc tách service — đừng nhồi hết vào một Worker.',
        },
      ],
      en: [
        {
          title: 'Shipping production before testing preview URLs',
          detail: 'Each PR gets a Pages preview — use it for QA before merging to the production branch.',
        },
        {
          title: 'Missing D1/KV/R2 bindings on production env',
          detail: 'Bindings can differ between preview and production in Pages settings. Verify both environments.',
        },
        {
          title: 'Heavy logic unsuitable for Worker isolates',
          detail: 'Long CPU-bound work or huge deps may need Containers or a split service — do not cram everything into one Worker.',
        },
      ],
    },
    nextCta: { href: '/tracks/developer-platform', label: { vi: 'Xem track Developer Platform', en: 'View Developer Platform track' } },
  },
  {
    slug: 'deploy-static-site',
    hubCategory: 'build-new',
    officialUrl: 'https://developers.cloudflare.com/use-cases/web-apps/deploy-frontend/',
    title: { vi: 'Đưa website tĩnh lên Pages', en: 'Deploy a static site with Pages' },
    problem: {
      vi: 'Bạn có frontend tĩnh (marketing website, tài liệu, landing) và muốn triển khai nhanh, HTTPS, preview PR mà không quản lý server.',
      en: 'You have a static frontend (marketing, docs, landing) and want fast deploy, HTTPS, and PR previews without servers.',
    },
    architecture: {
      vi: 'Git push → Cloudflare Pages build → Global CDN → Visitor',
      en: 'Git push → Cloudflare Pages build → Global CDN → Visitor',
    },
    steps: {
      vi: [
        'Kết nối repo Git (GitHub/GitLab)',
        'Chọn framework preset và output directory (Astro: dist)',
        'Deploy production branch',
        'Dùng preview URL cho mỗi PR',
        'Tùy chọn: tên miền riêng + Web Analytics',
      ],
      en: [
        'Connect a Git repo (GitHub/GitLab)',
        'Pick framework preset and output directory (Astro: dist)',
        'Deploy production branch',
        'Use preview URLs per PR',
        'Optional: custom domain + Web Analytics',
      ],
    },
    relatedTrack: 'developer-platform',
    nextCta: {
      href: '/tracks/developer-platform/dp-2-l1',
      label: { vi: 'Bài học Pages', en: 'Pages lesson' },
    },
  },
  {
    slug: 'build-ai-applications',
    hubCategory: 'build-new',
    officialUrl: 'https://developers.cloudflare.com/use-cases/ai/',
    title: { vi: 'Thêm trợ lý AI vào ứng dụng', en: 'Build AI applications on Cloudflare' },
    problem: {
      vi: 'Bạn muốn trợ lý trả lời theo tài liệu nội bộ và dẫn lại nguồn. Tài liệu nào người hỏi được phép xem, và ai kiểm tra trước khi trợ lý thực hiện một thao tác?',
      en: 'You want inference, RAG, or multi-model gateways without operating your own GPU clusters.',
    },
    architecture: {
      vi: 'Worker xác minh người hỏi, tìm tài liệu họ được phép đọc rồi gửi phần liên quan cho mô hình.',
      en: 'User → Worker/Pages → AI Gateway / Workers AI → Vectorize + R2/KV',
    },
    bullets: {
      vi: [
        'Chạy mô hình bằng Workers AI.',
        'Dùng AI Gateway để theo dõi thời gian chờ và lỗi khi gọi mô hình.',
        'Tìm đoạn liên quan bằng Vectorize và giới hạn kết quả theo quyền đọc.',
        'Dùng Durable Objects để giữ riêng từng cuộc trò chuyện.',
        'Lưu tài liệu gốc trong R2 và cấu hình ít thay đổi trong KV.',
      ],
      en: [
        'Workers AI for edge inference',
        'AI Gateway: routing, caching, observability to LLM providers',
        'Vectorize for RAG embeddings',
        'Durable Objects for session/stateful chat',
        'R2/KV for documents and configuration',
      ],
    },
    relatedTrack: 'developer-platform',
    nextCta: {
      href: '/tracks/developer-platform/dp-5-l1',
      label: { vi: 'Bắt đầu AI trên Developer Platform', en: 'Start AI on the Developer Platform' },
    },
  },
  {
    slug: 'build-saas-platform',
    hubCategory: 'build-new',
    officialUrl: 'https://developers.cloudflare.com/use-cases/saas/',
    title: { vi: 'Tách dữ liệu khách hàng trên cùng ứng dụng SaaS', en: 'Build a multi-tenant SaaS platform' },
    problem: {
      vi: 'Mỗi khách hàng cần tên miền và chứng chỉ riêng. Bạn muốn biết họ dùng bao nhiêu tài nguyên và bảo đảm họ chỉ đọc được dữ liệu của mình.',
      en: 'SaaS needs customer custom domains, automatic SSL, isolated tenant compute/storage, and usage visibility.',
    },
    architecture: {
      vi: 'Tenant traffic → SSL for SaaS / Workers for Platforms → per-tenant D1/KV/R2',
      en: 'Tenant traffic → SSL for SaaS / Workers for Platforms → per-tenant D1/KV/R2',
    },
    bullets: {
      vi: [
        'SSL for SaaS: certificate cho customer domains',
        'Workers for Platforms: isolated user code',
        'Per-tenant D1, KV, R2 buckets',
        'Access policies cho admin vs tenant users',
        'Analytics & billing hooks per tenant',
      ],
      en: [
        'SSL for SaaS: certificates for customer domains',
        'Workers for Platforms: isolated user code',
        'Per-tenant D1, KV, and R2 buckets',
        'Access policies for admin vs tenant users',
        'Analytics and billing hooks per tenant',
      ],
    },
    relatedTrack: 'developer-platform',
    nextCta: {
      href: '/products/workers-for-platforms',
      label: { vi: 'Workers for Platforms', en: 'Workers for Platforms' },
    },
  },
  {
    slug: 'govern-enterprise-ai',
    hubCategory: 'secure-accelerate',
    officialUrl: 'https://developers.cloudflare.com/cloudflare-one/',
    title: { vi: 'Quản trị AI doanh nghiệp', en: 'Govern enterprise AI adoption' },
    problem: { vi: 'Nhân viên dùng công cụ AI trên web, còn ứng dụng của công ty gọi mô hình qua API. Làm sao biết ở mỗi nơi dữ liệu nào có thể rời khỏi công ty?', en: 'Teams use many AI SaaS tools and LLM providers but lack visibility, data controls, and consistent policy for users, prompts, tools, and public AI apps.' },
    architecture: { vi: 'Với nhân viên, kiểm tra thiết bị và dịch vụ họ truy cập. Với ứng dụng, kiểm tra người gọi, quyền của công cụ và dữ liệu gửi đến mô hình.', en: 'User/device → WARP + SWG → CASB/DLP → sanctioned AI (Access/RBI) → AI Gateway or AI app (WAF + Bots)' },
    bullets: { vi: ['Xem dịch vụ AI trong nhật ký Gateway và rà quyền chia sẻ của ứng dụng đã kết nối CASB.', 'Dùng Gateway để cho phép hoặc chặn truy cập theo nhóm người dùng.', 'Giới hạn tải tệp trong phiên duyệt web cách ly.', 'Dùng AI Gateway để theo dõi lượt gọi mô hình từ ứng dụng của công ty.', 'Kiểm tra yêu cầu bằng WAF và giới hạn tần suất gọi API công khai.'], en: ['CASB inventories Shadow AI and SaaS posture', 'SWG allows, blocks, or steers AI destinations by policy', 'RBI reduces file-upload risk in AI web apps', 'AI Gateway provides routing, guardrails, and audit for app-owned AI', 'WAF/Firewall for AI, rate limiting, and bot controls protect public endpoints'] },
    relatedTrack: 'ai-security-adoption',
    nextCta: { href: '/tracks/ai-security-adoption/asa-1-l1', label: { vi: 'Bắt đầu AI Security & Adoption', en: 'Start AI Security & Adoption' } },
  },
  {
    slug: 'replace-vpn',
    hubCategory: 'secure-accelerate',
    officialUrl: 'https://developers.cloudflare.com/use-cases/company-security/employee-access/',
    title: { vi: 'Thay thế VPN bằng Zero Trust access', en: 'Replace VPN with Zero Trust access' },
    problem: {
      vi: 'VPN truyền thống thường cấp quyền truy cập mạng quá rộng, gây friction và không phù hợp cho SaaS/remote work/app-specific access.',
      en: 'Traditional VPN often grants overly broad network access, creates operational friction, and is not ideal for SaaS/remote work/app-specific access.',
    },
    architecture: {
      vi: 'User + device + identity → Cloudflare Zero Trust policy → Private application',
      en: 'User + device + identity → Cloudflare Zero Trust policy → Private application',
    },
    steps: {
      vi: ['Liệt kê internal ứng dụng', 'Xác định người dùng groups', 'Kết nối danh tính nhà cung cấp', 'Define access policies', 'Test với một low-risk ứng dụng', 'Monitor access logs', 'Mở rộng dần'],
      en: ['List internal apps', 'Identify user groups', 'Connect identity provider', 'Define access policies', 'Test with one low-risk app', 'Monitor access logs', 'Expand gradually'],
    },
    relatedTrack: 'cloudflare-one',
    commonMistakes: {
      vi: [
        {
          title: 'Coi Zero Trust là “VPN mới” với full network access',
          detail: 'ZTNA cấp quyền theo ứng dụng, không phải subnet. User không nên thấy toàn bộ mạng nội bộ sau khi đăng nhập.',
        },
        {
          title: 'Không log và audit Access sessions',
          detail: 'Thiếu log khiến không điều tra được sự cố. Bật logging và review định kỳ ai vào ứng dụng nào.',
        },
        {
          title: 'Policy không có owner và ngày review',
          detail: 'Policy cũ tích tụ quyền thừa. Mỗi ứng dụng chính sách cần owner và lịch review hàng quý.',
        },
      ],
      en: [
        {
          title: 'Treating Zero Trust as a “new VPN” with full network access',
          detail: 'ZTNA grants per-app access, not subnets. Users should not see the entire internal network after login.',
        },
        {
          title: 'No Access session logging or audit',
          detail: 'Missing logs make incidents hard to investigate. Enable logging and review who accessed which apps.',
        },
        {
          title: 'Policies without owners or review dates',
          detail: 'Stale policies accumulate excess access. Each app policy needs an owner and quarterly review.',
        },
      ],
    },
    nextCta: { href: '/tracks/cloudflare-one', label: { vi: 'Xem track Cloudflare One', en: 'View Cloudflare One track' } },
  },
  {
    slug: 'company-wide-security',
    hubCategory: 'secure-accelerate',
    officialUrl: 'https://developers.cloudflare.com/use-cases/company-security/',
    title: { vi: 'Bảo mật toàn doanh nghiệp (Zero Trust)', en: 'Company-wide security (Zero Trust)' },
    problem: {
      vi: 'Tổ chức cần bảo vệ nhân viên, thiết bị, SaaS, email và dữ liệu — không chỉ một ứng dụng public.',
      en: 'Organizations must protect employees, devices, SaaS, email, and data — not just one public application.',
    },
    architecture: {
      vi: 'Users/devices → Cloudflare One (Access, Gateway, CASB, DLP, Email) → Apps & Internet',
      en: 'Users/devices → Cloudflare One (Access, Gateway, CASB, DLP, Email) → Apps & Internet',
    },
    bullets: {
      vi: [
        'ZTNA / Access cho ứng dụng nội bộ & SaaS',
        'Secure Web Gateway + DNS filtering',
        'CASB + DLP cho data exfiltration',
        'Email security chống phishing',
        'Device posture qua WARP/MDM',
      ],
      en: [
        'ZTNA / Access for internal and SaaS apps',
        'Secure Web Gateway + DNS filtering',
        'CASB + DLP for data exfiltration',
        'Email security against phishing',
        'Device posture via WARP/MDM',
      ],
    },
    relatedTrack: 'cloudflare-one',
    nextCta: {
      href: '/tracks/cloudflare-one',
      label: { vi: 'Lộ trình Cloudflare One', en: 'Cloudflare One track' },
    },
  },
  {
    slug: 'secure-remote-users',
    hubCategory: 'secure-accelerate',
    officialUrl: 'https://developers.cloudflare.com/use-cases/company-security/internet-access/',
    title: {
      vi: 'Truy cập ứng dụng từ nhà và văn phòng',
      en: 'Secure user connections (remote & hybrid)',
    },
    problem: {
      vi: 'Users làm việc từ nhiều network, dùng SaaS công cụ, truy cập internal ứng dụng và duyệt Internet ngoài office perimeter.',
      en: 'Users work from many networks, use SaaS tools, access internal apps, and browse the Internet outside the office perimeter.',
    },
    architecture: {
      vi: 'User/device → Cloudflare Zero Trust → SaaS/private app/Internet',
      en: 'User/device → Cloudflare Zero Trust → SaaS/private app/Internet',
    },
    bullets: {
      vi: [
        'Secure Web Gateway: kiểm soát web lưu lượng theo chính sách',
        'DNS filtering: chặn tên miền độc hại sớm',
        'CASB: kiểm soát rủi ro SaaS',
        'DLP: giảm rò rỉ dữ liệu',
        'ZTNA: access private apps theo identity/device context',
        'Email security: giảm phishing & malware qua email',
      ],
      en: [
        'Secure Web Gateway: policy-based web traffic control',
        'DNS filtering: block malicious domains early',
        'CASB: manage SaaS risk',
        'DLP: reduce sensitive data leakage',
        'ZTNA: identity/device-context access for private apps',
        'Email security: reduce phishing & email-borne malware',
      ],
    },
    relatedTrack: 'cloudflare-one',
    commonMistakes: {
      vi: [
        {
          title: 'Chỉ bật SWG mà không có ZTNA cho ứng dụng nội bộ',
          detail: 'Remote người dùng vẫn cần VPN nếu ứng dụng private chưa publish qua Access. Kết hợp SWG + ZTNA theo tình huống.',
        },
        {
          title: 'Block quá aggressive gây trường hợp chặn nhầm',
          detail: 'DNS/HTTP chính sách chặn tên miền hợp pháp (CDN, update server) làm người dùng không làm việc được. Pilot log-only trước.',
        },
        {
          title: 'Bỏ qua email security trong làm việc từ xa',
          detail: 'Phishing qua email vẫn là vector chính. Gateway email hoặc Area 1 bổ sung cho SWG browsing.',
        },
      ],
      en: [
        {
          title: 'SWG only without ZTNA for internal apps',
          detail: 'Remote users still need VPN if private apps are not published via Access. Combine SWG + ZTNA by use case.',
        },
        {
          title: 'Over-aggressive blocking causing false positives',
          detail: 'DNS/HTTP policies blocking legitimate domains (CDNs, update servers) block work. Pilot in log-only mode first.',
        },
        {
          title: 'Ignoring email security for remote work',
          detail: 'Phishing via email remains a top vector. Add Gateway email or Area 1 alongside SWG browsing.',
        },
      ],
    },
    nextCta: { href: '/workshop', label: { vi: 'Tham gia workshop', en: 'Join workshop' } },
  },
  {
    slug: 'secure-saas-access',
    hubCategory: 'secure-accelerate',
    officialUrl: 'https://developers.cloudflare.com/use-cases/company-security/employee-access/',
    title: { vi: 'Truy cập SaaS an toàn với Access', en: 'Secure SaaS access with Access' },
    problem: {
      vi: 'Team dùng Salesforce, Google Workspace, internal công cụ — cần SSO, chính sách theo group và không mở toàn bộ mạng như VPN.',
      en: 'Teams use Salesforce, Google Workspace, internal tools — you need SSO, group policies, not full-network VPN access.',
    },
    architecture: {
      vi: 'User + IdP → Cloudflare Access policy → SaaS / self-hosted app',
      en: 'User + IdP → Cloudflare Access policy → SaaS / self-hosted app',
    },
    bullets: {
      vi: [
        'Kết nối danh tính nhà cung cấp (Google, Azure AD, Okta…)',
        'Tạo Access ứng dụng cho từng SaaS hoặc tên máy',
        'Policy: allow theo group, tình trạng thiết bị (tuỳ plan)',
        'Không cần VPN cho từng ứng dụng SaaS',
        'Audit log ai truy cập ứng dụng nào',
      ],
      en: [
        'Connect identity provider (Google, Azure AD, Okta…)',
        'Create Access applications per SaaS or hostname',
        'Policies: allow by group, device posture (plan-dependent)',
        'No VPN required per SaaS app',
        'Audit logs for app access',
      ],
    },
    relatedTrack: 'cloudflare-one',
    nextCta: {
      href: '/tracks/cloudflare-one/c1-2-l1',
      label: { vi: 'Bài học Access & ZTNA', en: 'Access & ZTNA lesson' },
    },
  },
  {
    slug: 'operate-cloudflare-workloads',
    hubCategory: 'secure-accelerate',
    officialUrl: 'https://developers.cloudflare.com/fundamentals/reference/',
    title: { vi: 'Vận hành tác vụ Cloudflare', en: 'Operate Cloudflare workloads' },
    problem: { vi: 'Team cần phát hiện sự cố nhanh, bản phát hành an toàn, giữ service available và tối ưu performance/cost khi tác vụ tăng.', en: 'Teams need to detect incidents quickly, release safely, keep services available, and optimize performance/cost as workloads grow.' },
    architecture: { vi: 'Signals (analytics, logs, Security Events) → triage/runbook → safe change/rollback → verify → operational review', en: 'Signals (analytics, logs, Security Events) → triage/runbook → safe change/rollback → verify → operational review' },
    steps: { vi: ['Thiết lập baseline lưu lượng, lỗi, độ trễ và security signals', 'Viết quy trình xử lý cho outage, attack và bad bản phát hành', 'Dùng preview + môi trường chính thức verification + khôi phục cấu hình cũ criteria', 'Review status, incidents, performance và cost định kỳ'], en: ['Establish traffic, error, latency, and security baselines', 'Write runbooks for outages, attacks, and bad releases', 'Use preview + production verification + rollback criteria', 'Review status, incidents, performance, and cost regularly'] },
    relatedTrack: 'operational-excellence',
    nextCta: { href: '/tracks/operational-excellence/oe-1-l1', label: { vi: 'Bắt đầu Operational Excellence', en: 'Start Operational Excellence' } },
  },
];

export type UseCaseTrack = UseCase['relatedTrack'];

export const useCaseTrackLabels: Record<
  UseCaseTrack,
  { title: LocalizedString; headline: LocalizedString; trackHref: string }
> = {
  'application-services': {
    title: { vi: 'Application Services', en: 'Application Services' },
    headline: {
      vi: 'Website, API công khai, CDN, WAF, SSL/TLS và performance.',
      en: 'Websites, public APIs, CDN, WAF, SSL/TLS, and performance.',
    },
    trackHref: '/tracks/application-services',
  },
  'developer-platform': {
    title: { vi: 'Developer Platform', en: 'Developer Platform' },
    headline: {
      vi: 'Pages, Workers, D1, KV, R2, Turnstile và triển khai serverless.',
      en: 'Pages, Workers, D1, KV, R2, Turnstile, and serverless deploy.',
    },
    trackHref: '/tracks/developer-platform',
  },
  'cloudflare-one': {
    title: { vi: 'Cloudflare One', en: 'Cloudflare One' },
    headline: {
      vi: 'Zero Trust, ZTNA, WARP, Gateway, DLP, AI controls và thay thế VPN.',
      en: 'Zero Trust, ZTNA, WARP, Gateway, DLP, AI controls, and VPN replacement.',
    },
    trackHref: '/tracks/cloudflare-one',
  },
  'ai-security-adoption': {
    title: { vi: 'AI Security & Adoption', en: 'AI Security & Adoption' },
    headline: { vi: 'Tìm công cụ AI đang được dùng, bảo vệ dữ liệu và xây trợ lý có giới hạn quyền.', en: 'Govern Shadow AI and protect AI applications in layers.' },
    trackHref: '/tracks/ai-security-adoption',
  },
  'operational-excellence': {
    title: { vi: 'Operational Excellence', en: 'Operational Excellence' },
    headline: { vi: 'Vận hành tác vụ Cloudflare an toàn, ổn định và hiệu quả.', en: 'Operate Cloudflare workloads safely, reliably, and efficiently.' },
    trackHref: '/tracks/operational-excellence',
  },
};

export const useCaseTrackOrder: UseCaseTrack[] = [
  'application-services',
  'developer-platform',
  'cloudflare-one',
  'ai-security-adoption',
  'operational-excellence',
];

export function getUseCasesByTrack(track: UseCaseTrack): UseCase[] {
  return useCases.filter((u) => u.relatedTrack === track);
}

export function getUseCasesByHubCategory(category: UseCaseHubCategory): UseCase[] {
  return useCases.filter((u) => u.hubCategory === category);
}

export function getUseCase(slug: UseCaseSlug) {
  const found = useCases.find((u) => u.slug === slug);
  if (!found) throw new Error(`Unknown use case: ${slug}`);
  return found;
}

