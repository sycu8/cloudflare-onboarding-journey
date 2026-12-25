import type { BlogPost } from '../blog';

/** Intermediate · Developer Platform — rewritten from Cloudflare Developer Platform blog themes */
export const postDeveloperPlatform: BlogPost = {
  slug: 'developer-platform-xay-ung-dung-khong-can-quan-ly-server',
  date: '2026-08-10',
  topic: 'developer-platform',
  level: 'intermediate',
  readingMinutes: 3,
  title: {
    vi: 'Chọn dịch vụ Cloudflare cho ứng dụng đầu tiên',
    en: 'Cloudflare Developer Platform for your first web application',
  },
  description: {
    vi: 'Vẽ đường đi của một lượt đăng ký trước khi chọn dịch vụ. Bạn sẽ thấy phần nào có thể trả về dưới dạng tệp tĩnh và phần nào cần mã chạy trên máy chủ.',
    en: 'An intermediate overview of the Developer Platform: Workers, storage, data, AI, and security side by side — how to choose building blocks once you know CDN/WAF basics.',
  },
  excerpt: {
    vi: 'Một trang đăng ký sự kiện cần chỗ hiển thị, nơi xử lý biểu mẫu và cách lưu danh sách khách.',
    en: 'The Developer Platform is like an edge Lego set: compute (Workers), storage boxes (R2/KV/D1), AI, and protection layers — assemble by use case instead of buying a whole data center.',
  },
  keywords: {
    vi: 'Cloudflare Developer Platform, Workers R2 D1, xây ứng dụng serverless, edge platform, học Cloudflare trung cấp',
    en: 'Cloudflare Developer Platform, Workers R2 D1, build serverless apps, edge platform, intermediate Cloudflare',
  },
  sections: [
    {
      heading: {
        vi: 'Vì sao “không quản lý server” vẫn là kỹ sư thật?',
        en: 'Why “no servers to manage” is still real engineering',
      },
      paragraphs: [
        {
          vi: 'Một trang đăng ký sự kiện cần chỗ hiển thị, nơi xử lý biểu mẫu và cách lưu danh sách khách. Vẽ đường đi của một lượt đăng ký trước khi chọn dịch vụ. Bạn sẽ thấy phần nào có thể trả về dưới dạng tệp tĩnh và phần nào cần mã chạy trên máy chủ.',
          en: 'Serverless does not mean no computers exist — it means you are not patching OS disks yourself. You still design APIs, data models, cost limits, error observability, and security. Cloudflare’s Developer Platform colocates those building blocks on the same network that already serves CDN and web security.',
        },
        {
          vi: 'Các bài trên blog.cloudflare.com về Developer Platform, Workers, và AI thường lặp một thông điệp: tích hợp thắng “dụng cụ rời”. Bindings giúp Worker nói chuyện với R2/D1/AI một cách có kiểm soát. Đó là lợi thế khi team nhỏ cần ship nhanh nhưng không muốn mười bảng điều khiển khác nhau.',
          en: 'Cloudflare Blog posts about the Developer Platform, Workers, and AI often repeat one message: integration beats a pile of disconnected tools. Bindings let a Worker talk to R2/D1/AI in a controlled way. That helps small teams ship fast without ten unrelated dashboards.',
        },
        {
          vi: 'Nếu bạn đã đọc các bài CDN, WAF, Workers và AI trong chuỗi này, bạn đang đứng ở điểm nối: Application Services bảo vệ và tăng tốc thứ đang có; Developer Platform giúp bạn xây thứ mới tại điểm biên.',
          en: 'If you have read the CDN, WAF, Workers, and AI posts in this series, you are at the join point: Application Services protect and accelerate what you already have; the Developer Platform helps you build new things on the edge.',
        },
      ],
      diagramSlug: 'programmable-platforms'
    },
    {
      heading: {
        vi: 'Bản đồ thành phần theo câu hỏi sản phẩm (không theo tên marketing)',
        en: 'A component map by product question (not marketing names)',
      },
      paragraphs: [
        {
          vi: 'Cần chạy logic khi có yêu cầu? → Workers. Cần lưu file/ảnh/backup đối tượng? → R2. Cần khóa và giá trị đơn giản, đọc nhiều? → KV. Cần SQL cho ứng dụng vừa? → D1. Cần suy luận AI? → Workers AI (+ AI Gateway khi vận hành). Cần bảo vệ HTTP? → WAF/CDN vẫn nằm trong cùng hệ sinh thái.',
          en: 'Need logic on a request? → Workers. Need object/file/image storage? → R2. Need simple, read-heavy key-value? → KV. Need SQL for a mid-size app? → D1. Need AI inference? → Workers AI (+ AI Gateway for operations). Need HTTP protection? → WAF/CDN still live in the same ecosystem.',
        },
        {
          vi: 'Đừng chọn cơ sở dữ liệu vì “nghe hiện đại”. Chọn vì mẫu truy cập: nếu bạn chỉ lưu phiên flag, KV có thể đủ; nếu bạn cần quan hệ đăng ký workshop và truy vấn, D1 hợp hơn. Hub có tình huống triển khai static website, build serverless ứng dụng, và build AI applications để bạn đối chiếu.',
          en: 'Do not pick a database because it “sounds modern.” Pick it for access patterns: session flags may fit KV; relational workshop signups fit D1 better. This hub’s deploy-static-site, build-serverless-app, and build-AI-applications use cases help you compare.',
        },
        {
          vi: 'Hãy thử lần theo một lượt đăng ký. Trình duyệt tải biểu mẫu, Worker kiểm tra dữ liệu rồi ghi thông tin vào D1. Nếu khách đính kèm ảnh, bạn có thể lưu ảnh trong R2 và giữ mã tham chiếu ở D1.',
          en: 'For SEO/AEO and retention: each product page on this hub answers “what / why / when.” This blog supplies the narrative that connects those pages — with FAQs, blog.cloudflare.com sources, and internal backlinks so readers do not bounce after the first definition.',
        },
      ],
    },
    {
      heading: {
        vi: 'Một lộ trình dự án 2 tuần cho người học trung cấp',
        en: 'A two-week project path for intermediate learners',
      },
      paragraphs: [
        {
          vi: 'Trong tuần đầu, thử một trang tĩnh và một API trả dữ liệu JSON. Khi đã chạy ổn định, hãy thêm D1 hoặc R2 theo nhu cầu. Nếu cần tóm tắt nội dung, thử Workers AI với dữ liệu mẫu và dùng AI Gateway để theo dõi lượt gọi.',
          en: 'Week 1: a Worker + static page (Pages or assets) + one JSON API; add WAF/proxy if you have a real domain. Week 2: persistence (D1 or R2), then one small AI feature via Workers AI; wrap AI Gateway if you call models often. Write a human README — that is AEO practice too.',
        },
        {
          vi: 'Khi kẹt, ưu tiên tài liệu chính thức và changelog; dùng bài viết hub để giữ mô hình tinh thần ổn định. Liên kết chéo tới lộ trình Developer Platform, roadmap vai trò Developer, và các bài CDN/WAF/Workers/AI trong blog để tạo vòng học thay vì trang “củi chết”.',
          en: 'When stuck, prefer official docs and the changelog; use hub articles to keep your mental model stable. Cross-link the Developer Platform track, the Developer role roadmap, and the CDN/WAF/Workers/AI posts so learning becomes a loop instead of a dead-end page.',
        },
        {
          vi: 'Mục tiêu không phải “biết hết sản phẩm Cloudflare”. Mục tiêu là chọn đúng 3–5 khối cho một tình huống, giải thích được cho đồng nghiệp non-tech, và biết chỗ xem nguồn gốc trên blog.cloudflare.com khi nền tảng thay đổi.',
          en: 'The goal is not “know every Cloudflare product.” The goal is to pick the right 3–5 blocks for one use case, explain them to a non-technical teammate, and know where to read originals on blog.cloudflare.com when the platform evolves.',
        },
      ],
    },
  ],
  faq: [
    {
      question: {
        vi: 'Developer Platform khác “chỉ dùng CDN” như thế nào?',
        en: 'How is the Developer Platform different from “just using the CDN”?',
      },
      answer: {
        vi: 'CDN chủ yếu phân phối và cache nội dung. Developer Platform thêm compute và dịch vụ dữ liệu/AI để bạn xây ứng dụng và API trên cùng mạng edge.',
        en: 'A CDN mainly distributes and caches content. The Developer Platform adds compute plus data/AI services so you can build apps and APIs on the same edge network.',
      },
    },
    {
      question: {
        vi: 'Pages và Workers khác nhau chỗ nào?',
        en: 'What is the difference between Pages and Workers?',
      },
      answer: {
        vi: 'Pages rất mạnh để triển khai site/frontend và tích hợp workflow git. Workers là đơn vị compute linh hoạt cho API và logic edge. Nhiều dự án dùng cả hai.',
        en: 'Pages excels at deploying sites/frontends with git workflows. Workers are flexible compute units for APIs and edge logic. Many projects use both.',
      },
    },
    {
      question: {
        vi: 'Tôi nên bắt đầu sản phẩm nào trước trên Developer Platform?',
        en: 'Which Developer Platform product should I start with?',
      },
      answer: {
        vi: 'Hãy bắt đầu với Workers (hoặc Pages nếu bạn ưu tiên website tĩnh), rồi thêm lưu trữ khi cần lưu dữ liệu thật. AI là bước tiếp theo khi tình huống rõ.',
        en: 'Start with Workers (or Pages if you primarily need a static site), then add storage when you must persist real data. Add AI once the use case is clear.',
      },
    },
  ],
  sources: [
    { title: 'Workers · Cloudflare Workers', href: 'https://developers.cloudflare.com/workers/' },
    { title: 'Workers · Static Assets', href: 'https://developers.cloudflare.com/workers/static-assets/' },
    { title: 'D1 · Cloudflare D1', href: 'https://developers.cloudflare.com/d1/' },
    { title: 'Workers KV · Cloudflare Workers KV', href: 'https://developers.cloudflare.com/kv/' },
    { title: 'R2 · Cloudflare R2', href: 'https://developers.cloudflare.com/r2/' },
    { title: 'Pages · Cloudflare Pages', href: 'https://developers.cloudflare.com/pages/' },
    { title: 'Workers AI · Cloudflare Workers AI', href: 'https://developers.cloudflare.com/workers-ai/' },
  ],
  relatedTrack: 'developer-platform',
  relatedProductSlugs: ['workers', 'cdn'],
  relatedPostSlugs: [
    'cloudflare-workers-la-gi-cho-nguoi-moi',
    'workers-ai-chay-mo-hinh-ai-khong-can-tu-quan-ly-gpu',
    'cdn-la-gi-cloudflare-cache-cho-nguoi-moi',
  ],
  hubLinks: [
    {
      href: '/tracks/developer-platform/',
      label: { vi: 'Lộ trình Developer Platform', en: 'Developer Platform track' },
    },
    {
      href: '/use-cases/developer-platform/',
      label: { vi: 'Use cases Developer Platform', en: 'Developer Platform use cases' },
    },
    {
      href: '/roadmaps/developer/',
      label: { vi: 'Roadmap vai trò Developer', en: 'Developer role roadmap' },
    },
    {
      href: '/changelog/',
      label: { vi: 'Changelog sản phẩm', en: 'Product changelog' },
    },
    {
      href: '/products/workers/',
      label: { vi: 'Workers — khối compute trung tâm', en: 'Workers — central compute block' },
    },
  ],
  diagramSlugs: [
    'fullstack-application',
    'programmable-platforms',
  ],
};
