import type { BlogPost } from '../blog';

/** Intermediate · AI + Security — rewritten from AI Gateway / AI platform blog themes */
export const postAiGateway: BlogPost = {
  slug: 'ai-gateway-kiem-soat-va-bao-ve-traffic-ai',
  date: '2026-08-09',
  topic: 'ai',
  level: 'intermediate',
  readingMinutes: 3,
  title: {
    vi: 'Theo dõi lượt gọi mô hình bằng AI Gateway',
    en: 'What is AI Gateway? Control, observe, and protect AI traffic on Cloudflare',
  },
  description: {
    vi: 'Chọn một yêu cầu thử, theo dõi thời gian và trạng thái của từng lượt gọi qua AI Gateway rồi so với nhật ký ứng dụng.',
    en: 'An intermediate explainer of AI Gateway: why you should not call models “raw,” how a gateway helps with logs/retries/limits, and how it ties to AI application security.',
  },
  excerpt: {
    vi: 'Khách bấm gửi một lần nhưng ứng dụng gọi mô hình ba lần. Làm sao lần ra nguyên nhân?',
    en: 'AI Gateway is like a switchboard for calls to AI specialists: logging, limits, routing — so you keep control as the app grows.',
  },
  keywords: {
    vi: 'AI Gateway Cloudflare, kiểm soát lưu lượng AI, quan sát LLM, bảo mật ứng dụng AI, AI observability',
    en: 'Cloudflare AI Gateway, AI traffic control, LLM observability, AI application security, AI observability',
  },
  sections: [
    {
      heading: {
        vi: 'Một lần bấm gửi tạo ra bao nhiêu lượt gọi?',
        en: 'The real problem: AI apps that work but cannot be operated',
      },
      paragraphs: [
        {
          vi: 'Khách bấm gửi một lần nhưng ứng dụng gọi mô hình ba lần. Làm sao lần ra nguyên nhân? Chọn một yêu cầu thử, theo dõi thời gian và trạng thái của từng lượt gọi qua AI Gateway rồi so với nhật ký ứng dụng.',
           en: 'Since 2026-11-03, newly created AI Gateways require authentication; older unauthenticated gateways can continue operating but should be secured. Workers bindings are pre-authenticated. Logging is enabled by default: customers creating their first gateway on or after 2026-09-24 follow Workers Logs pricing and retention; earlier customers use Legacy Logs. Review sensitive-data handling before enabling or retaining request bodies.',
         },
        {
          vi: 'Có thể ứng dụng tự gọi lại sau khi hết thời gian chờ. Cũng có thể trợ lý cần một lượt để chọn công cụ rồi một lượt khác để diễn đạt kết quả. Hai tình huống này cần cách xử lý khác nhau.',
          en: 'Many AI prototypes call a provider API directly from the backend. The demo looks great — then production arrives: you cannot see which users burn tokens, upstream errors spike, one bad prompt explodes cost, or sensitive data leaks into a third-party log.',
        },
        {
          vi: 'Nếu các yêu cầu đi qua AI Gateway, bạn có thể xem thời gian xử lý và lỗi của từng mô hình ở cùng một nơi. Gắn mã tham chiếu phù hợp để đối chiếu với nhật ký của ứng dụng.',
          en: 'AI Gateway addresses the “plumbing” layer: instead of every service calling models its own way, you send AI traffic through one control door. Cloudflare Blog posts on the AI Platform/AI Gateway emphasize a unified API, observability, retries, and switching providers with less code churn.',
        },
        {
          vi: 'Thử với một câu hỏi ngắn và một tài liệu giả. Ghi lại số lượt gọi cho mỗi tác vụ trước khi quyết định có cần thay đổi mô hình hay không.',
          en: 'For intermediate learners, this is the maturity step from “we can call an LLM” to “we can operate an AI product.” It also bridges into security: you cannot protect what you cannot see.',
        },
      ],
      diagramSlug: 'ai-composable'
    },
    {
      heading: {
        vi: 'Đọc số liệu và chọn cách xử lý',
        en: 'Three things AI Gateway helps with even if you are not an ML expert',
      },
      paragraphs: [
        {
          vi: 'Nếu các lượt gọi bị lặp sau lỗi, kiểm tra thời gian chờ và số lần thử lại. Nếu nhiều người hỏi cùng một câu công khai, hãy cân nhắc dùng bộ nhớ đệm. Câu trả lời có dữ liệu riêng cần được tách theo quyền truy cập.',
          en: 'Observability: see which requests are slow, failing, or weird. Limits and control: reduce the risk that one client or bot burns your quota. Provider flexibility: Workers AI and third-party models can share one control layer — useful when you experiment with quality and price.',
        },
        {
          vi: 'WAF kiểm tra yêu cầu web đến ứng dụng. AI Gateway giúp quan sát chặng tiếp theo khi ứng dụng gọi mô hình. Hãy tìm xem lỗi nằm trên chặng nào.',
          en: 'Connect this to what you learned about WAFs: a WAF guards general website HTTP; AI Gateway guards model calls. Both are policy layers. The AI Protection cheatsheet on this hub also points to CASB, SWG, RBI, and WAF/Bots as organizations adopt AI more broadly.',
        },
        {
          vi: 'Khi chuyển sang mô hình dự phòng, kiểm tra nhà cung cấp đó có được phép nhận cùng loại dữ liệu hay không. Thử lại với câu hỏi mà bạn đã biết đáp án.',
          en: 'For on-page and AEO, answer real user questions: “How do we control ChatGPT/LLM cost at work?” — AI Gateway is an architecture answer, not a slogan. Internal links to Workers AI, Workers, and the AI Security track keep readers learning instead of bouncing after one definition.',
        },
      ],
    },
    {
      heading: {
        vi: 'Trước khi cho đồng nghiệp dùng thử',
        en: 'An intermediate checklist before production AI',
      },
      paragraphs: [
        {
          vi: 'Giữ khóa ở phía máy chủ. Kiểm tra quyền trước khi gọi mô hình và xác định ai được xem nhật ký. Dùng dữ liệu giả để thử giới hạn tần suất và tình huống dịch vụ tạm ngừng.',
          en: 'One: all model calls go through a gateway (or equivalent), with no API keys in the frontend. Two: logs are good enough to debug but follow a data policy — do not store raw secrets. Three: rate and budget limits exist. Four: you have a provider-failure plan (retry/fallback). Five: application protection (WAF/bots) exists if the endpoint is public.',
        },
        {
          vi: 'Kết thúc buổi thử, hãy trả lời ba câu hỏi. Một tác vụ cần bao nhiêu lượt gọi? Người dùng chờ bao lâu? Dữ liệu nào còn được lưu lại?',
          en: 'Read original posts on blog.cloudflare.com for newest features; use this hub for a stable learning path. If you are building agents, treat the Developer Platform as the factory and AI Gateway as the electrical control panel — missing either makes reliable ops hard.',
        },
      ],
    },
  ],
  faq: [
    {
      question: {
        vi: 'AI Gateway có bắt buộc với Workers AI không?',
        en: 'Is AI Gateway required for Workers AI?',
      },
      answer: {
        vi: 'Bạn có thể gọi Workers AI trực tiếp. Thêm AI Gateway khi cần theo dõi nhiều lượt gọi hoặc áp dụng các chính sách chung.',
        en: 'Not always required just to call a model, but highly worthwhile for observability, cost control, retries, or unifying providers. Production should treat a gateway as a healthy default.',
      },
    },
    {
      question: {
        vi: 'AI Gateway có thay WAF không?',
        en: 'Does AI Gateway replace a WAF?',
      },
      answer: {
        vi: 'Hai dịch vụ xử lý hai chặng khác nhau. WAF bảo vệ đường vào ứng dụng, còn AI Gateway xử lý các lượt gọi mô hình được định tuyến qua đó.',
        en: 'No. A WAF protects general web/API traffic. AI Gateway focuses on model-call paths. Public AI apps often need both layers.',
      },
    },
    {
      question: {
        vi: 'Nên học AI Gateway trước hay Workers AI trước?',
        en: 'Should I learn AI Gateway or Workers AI first?',
      },
      answer: {
        vi: 'Hãy gọi một mô hình trước. Sau đó đưa cùng yêu cầu qua AI Gateway để thấy thêm những thông tin nào có thể quan sát được.',
        en: 'Get one successful model call first (Workers AI or a provider), then add a Gateway when you need real operations. Learning them together is fine if you already have an app.',
      },
    },
  ],
  sources: [
    { title: 'AI Gateway · Changelog', href: 'https://developers.cloudflare.com/ai-gateway/changelog/' },
    { title: 'AI Gateway · Authenticated Gateway', href: 'https://developers.cloudflare.com/ai-gateway/configuration/authentication/' },
    { title: 'AI Gateway · Logging', href: 'https://developers.cloudflare.com/ai-gateway/observability/logging/' },
    { title: 'AI Gateway · Caching', href: 'https://developers.cloudflare.com/ai-gateway/features/caching/' },
    { title: 'AI Gateway · Cloudflare AI Gateway', href: 'https://developers.cloudflare.com/ai-gateway/' },
  ],
  relatedTrack: 'ai-security-adoption',
  relatedProductSlugs: ['ai-gateway', 'workers-ai', 'waf'],
  relatedPostSlugs: [
    'workers-ai-chay-mo-hinh-ai-khong-can-tu-quan-ly-gpu',
    'waf-bao-ve-website-cho-nguoi-moi',
    'developer-platform-xay-ung-dung-khong-can-quan-ly-server',
  ],
  hubLinks: [
    {
      href: '/products/ai-gateway/',
      label: { vi: 'AI Gateway là gì? (trang sản phẩm)', en: 'What is AI Gateway? (product page)' },
    },
    {
      href: '/cheatsheets/ai-protection-portfolio/',
      label: { vi: 'Cách chọn biện pháp bảo vệ AI', en: 'AI Protection Portfolio cheatsheet' },
    },
    {
      href: '/tracks/ai-security-adoption/',
      label: { vi: 'Lộ trình AI Security & Adoption', en: 'AI Security & Adoption track' },
    },
    {
      href: '/use-cases/govern-enterprise-ai/',
      label: { vi: 'Quản lý việc sử dụng AI trong công ty', en: 'Use case: govern enterprise AI' },
    },
    {
      href: '/products/waf/',
      label: { vi: 'Dùng WAF để bảo vệ API của trợ lý', en: 'WAF for public AI endpoints' },
    },
  ],
  diagramSlugs: [
    'ai-multivendor-observability-control',
    'ai-composable',
  ],
};
