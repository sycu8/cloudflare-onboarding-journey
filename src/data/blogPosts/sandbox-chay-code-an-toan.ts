import type { BlogPost } from '../blog';

/** Intermediate · Developer Platform — Cloudflare Sandbox for untrusted code */
export const postSandboxChayCodeAnToan: BlogPost = {
  slug: 'sandbox-chay-code-an-toan-tren-edge',
  date: '2026-09-26',
  topic: 'developer-platform',
  level: 'intermediate',
  readingMinutes: 3,
  title: {
    vi: 'Thử mã do AI viết trong Cloudflare Sandbox',
    en: 'Cloudflare Sandbox: running untrusted code more safely',
    km: 'Cloudflare Sandbox៖ រត់ code មិនទុកចិត្តបានយ៉ាងសុវត្ថិភាពជាង',
  },
  description: {
    vi: 'Hãy tạo môi trường riêng với dữ liệu giả, giới hạn thời gian chạy và chỉ cấp những quyền cần thiết. Xem kết quả trước khi cho mã tiếp xúc với dữ liệu thật.',
    en: 'An intermediate explainer of the Sandbox SDK: when user/agent code needs isolation, how it differs from regular Workers, and agent code interpreters at the edge.',
    km: 'ស្វែងយល់ពីពេលដែលកូដរបស់អ្នកប្រើ ឬភ្នាក់ងារ AI ត្រូវការបរិស្ថានដាច់ដោយឡែក និងរបៀបដាក់កម្រិតសិទ្ធិជាមួយ Sandbox SDK។',
  },
  excerpt: {
    vi: 'Bạn muốn chạy một đoạn mã chưa kiểm tra để xem kết quả.',
    en: 'Workers run code you deploy — trusted. When users or agents send scripts to execute, you need a separate sandbox: Cloudflare Sandbox is that layer.',
    km: 'Workers រត់ code ដែលអ្នក deploy — ទុកចិត្តបាន។ នៅពេលអ្នកប្រើ ឬ agent ផ្ញើ script ត្រូវប្រតិបត្តិ អ្នកត្រូវការ sandbox ដាច់ដោយឡែក៖ Cloudflare Sandbox គឺជាស្រទាប់នោះ។',
  },
  keywords: {
    vi: 'Cloudflare Sandbox, chạy code an toàn edge, agent code interpreter, cách ly code người dùng, Sandbox SDK',
    en: 'Cloudflare Sandbox, safe code execution edge, agent code interpreter, user code isolation, Sandbox SDK',
    km: 'Cloudflare Sandbox, កូដអ្នកប្រើ, ភ្នាក់ងារ AI, សុវត្ថិភាព, Workers',
  },
  sections: [
    {
      heading: {
        vi: 'Workers thường vs code không tin cậy: ranh giới quan trọng',
        en: 'Regular Workers vs untrusted code: an important boundary',
        km: 'តើអ្នកណាជាអ្នកសរសេរកូដដែលត្រូវដំណើរការ?',
      },
      paragraphs: [
        {
          vi: 'Bạn muốn chạy một đoạn mã chưa kiểm tra để xem kết quả. Hãy tạo môi trường riêng với dữ liệu giả, giới hạn thời gian chạy và chỉ cấp những quyền cần thiết. Xem kết quả trước khi cho mã tiếp xúc với dữ liệu thật.',
          en: 'Cloudflare Workers run JavaScript/Wasm you write and deploy — you trust that code. The Workers isolate model is strong for short request/response work, but when your product lets users run Python snippets, agents generate shell commands, or a chat AI includes a “code interpreter,” you are executing untrusted input.',
          km: 'ក្រុមរបស់អ្នកអាចពិនិត្យកូដដែលដាក់លើ Workers បាន។ ចុះបើអ្នកប្រើផ្ទុកស្គ្រីបឡើង ឬភ្នាក់ងារ AI បង្កើតកូដថ្មីតាមសំណើ?',
        },
        {
          vi: 'Chạy untrusted code trong cùng ngữ cảnh với logic chính rủi ro: đọc secret binding, truy cập network không mong muốn, hoặc treo tài nguyên. Sandbox SDK trên Cloudflare cung cấp môi trường cách ly — container-like trên nền Workers — để chạy script trong “hộp” riêng, giới hạn hơn Worker môi trường chính thức của bạn.',
          en: 'Running untrusted code in the same context as core logic risks reading secret bindings, unwanted network access, or hanging resources. The Cloudflare Sandbox SDK provides an isolated environment — container-like on the Workers platform — to run scripts in a separate “box,” more constrained than your production Worker.',
          km: 'បើកូដនោះអាចចូលដល់ព័ត៌មានសម្ងាត់របស់កម្មវិធី ហានិភ័យនឹងកើនឡើង។ Sandbox ផ្ដល់កន្លែងដាច់ដោយឡែកសម្រាប់ដំណើរការកូដ។',
        },
        {
          vi: 'Trên blog.cloudflare.com/tag/sandbox/, Cloudflare mô tả tình huống agent và lập trình viên platform: khi AI agent cần thực thi công cụ do người dùng hoặc mô hình đề xuất, isolation không phải tùy chọn mà là yêu cầu kiến trúc. Bài này nối Sandbox với Workers intro và Developer Platform trên trang này.',
          en: 'On blog.cloudflare.com/tag/sandbox/, Cloudflare describes agent and developer platform use cases: when an AI agent must run tools proposed by users or models, isolation is an architecture requirement, not an option. This post connects Sandbox to Workers intro and Developer Platform on the hub.',
          km: 'ឧទាហរណ៍ ភ្នាក់ងារមួយអាចបង្កើតស្គ្រីបសម្រាប់សង្ខេបឯកសារ CSV។ កំណត់ឱ្យវាអានបានតែឯកសារដែលពាក់ព័ន្ធ។',
        },
      ],
      diagramSlug: 'fullstack-application',
    },
    {
      heading: {
        vi: 'Khi nào nên dùng Sandbox — và khi nào Workers đủ',
        en: 'When to use Sandbox — and when Workers alone is enough',
        km: 'ពេលណាគួរប្រើ Sandbox ហើយពេលណាប្រើតែ Workers គ្រប់គ្រាន់?',
      },
      paragraphs: [
        {
          vi: 'Dùng Workers thường khi: API của bạn, redirect, auth check, ghép header, gọi D1/R2, suy luận Workers AI với prompt bạn kiểm soát. Dùng Sandbox khi: người dùng upload code để chạy; agent loop “generate → execute → observe”; bài hướng dẫn platform “chạy thử JavaScript/Python”; CI preview chạy script build trong môi trường tách.',
          en: 'Use regular Workers when: your API, redirects, auth checks, header injection, D1/R2 calls, Workers AI inference with prompts you control. Use Sandbox when: users upload code to run; agent loops “generate → execute → observe”; tutorial platforms “try JavaScript/Python”; CI previews running build scripts in isolation.',
          km: 'សម្រាប់ API ដែលអ្នកគ្រប់គ្រង ការផ្ទៀងផ្ទាត់សិទ្ធិ និងការប្ដូរទិស URL អ្នកអាចប្រើ Worker។ Containers អនុញ្ញាតឱ្យអ្នកកំណត់រូបភាពប្រព័ន្ធដែលត្រូវដំណើរការ។',
        },
        {
          vi: 'Cloudflare tách từng Sandbox khỏi Worker và các Sandbox khác. Ứng dụng vẫn phải xác định ai được mở môi trường nào. Với hai tài khoản thử nghiệm, hãy xác nhận người thứ hai không đọc được tệp tạm của người thứ nhất.',
          en: 'Cloudflare isolates each sandbox from your Worker and other sandboxes. Your application still decides who can open a given environment. Use two test accounts to verify that a temporary file from the first account is unavailable to the second.',
          km: 'Sandbox ដំណើរការដាច់ពី Worker និង Sandbox ផ្សេងទៀត។ កម្មវិធីរបស់អ្នកនៅតែត្រូវសម្រេចថាអ្នកណាអាចបើកបរិស្ថានណាមួយ។',
        },
        {
          vi: 'Kết hợp AI Gateway + Workers AI + Sandbox: Gateway kiểm soát chi phí và log LLM; Workers AI suy luận; Sandbox chạy công cụ code agent sinh ra — stack phổ biến cho agent platform trung cấp.',
          en: 'Combine AI Gateway + Workers AI + Sandbox: Gateway controls LLM cost and logs; Workers AI infers; Sandbox runs tool code the agent generates — a common stack for intermediate agent platforms.',
          km: 'Workers AI អាចបង្កើតស្គ្រីប។ AI Gateway ជួយតាមដានការហៅម៉ូដែល។ Worker ពិនិត្យសិទ្ធិមុនផ្ញើកូដទៅ Sandbox។',
        },
      ],
    },
    {
      heading: {
        vi: 'Thiết kế an toàn cơ bản cho Sandbox tác vụ',
        en: 'Basic safe design for Sandbox workloads',
        km: 'របៀបកំណត់សិទ្ធិសម្រាប់ការងារក្នុង Sandbox',
      },
      paragraphs: [
        {
          vi: 'Một: không đưa môi trường chính thức secret vào Sandbox instance — dùng token scoped ngắn hạn nếu script cần gọi API ngoài. Hai: timeout cứng và giới hạn CPU/memory — script treo không kéo sập Worker chính. Ba: log output sandbox riêng, không trộn với log người dùng phiên. Bốn: validate input trước khi exec — Sandbox không thay validation.',
          en: 'One: do not put production secrets in the Sandbox instance — use short-lived scoped tokens if scripts need external APIs. Two: hard timeouts and CPU/memory caps — a hung script should not take down the main Worker. Three: log sandbox output separately from user session logs. Four: validate input before exec — Sandbox does not replace validation.',
          km: 'កុំផ្ដល់សោសម្ងាត់នៃប្រព័ន្ធពិត។ បើត្រូវហៅ API សូមប្រើថូខិនរយៈពេលខ្លីដែលមានសិទ្ធិត្រឹមត្រូវ ហើយកំណត់ឯកសារ និងបណ្ដាញដែលអាចចូលបាន។',
        },
        {
          vi: 'Năm: giới hạn tần suất điểm cuối kích hoạt sandbox — abuse “free code runner” rất phổ biến. Sáu: network chính sách: chỉ allowlist tên miền cần thiết. Docs Sandbox trên developers.cloudflare.com/sandbox/ chi tiết API — hub có trang sản phẩm Sandbox trong Cloudflare 101.',
          en: 'Five: rate limit the endpoint that triggers sandbox — abuse of “free code runners” is common. Six: network policy: allowlist only required domains. Sandbox docs at developers.cloudflare.com/sandbox/ detail the API — the hub lists Sandbox in Cloudflare 101.',
          km: 'កំណត់ចំនួនសំណើ និងពេលដំណើរការ។ កត់ត្រាលទ្ធផលដោយចៀសវាងការកត់ទិន្នន័យឯកជន។',
        },
        {
          vi: 'Sơ đồ fullstack-application trên reference architecture gắn Workers, Pages, D1, R2 — Sandbox thường ngồi trong lớp compute khi ứng dụng fullstack có tính năng “chạy code”.',
          en: 'The fullstack-application reference diagram ties Workers, Pages, D1, R2 — Sandbox usually sits in the compute layer when a fullstack app has a “run code” feature.',
          km: 'ពេលភ្ជាប់ទៅ D1 ឬ R2 សូមឱ្យ Worker ជ្រើសតែទិន្នន័យដែលចាំបាច់សម្រាប់ការងារនោះ។',
        },
      ],
    },
    {
      heading: {
        vi: 'Lộ trình học: từ Worker đến Sandbox',
        en: 'Learning path: from Worker to Sandbox',
        km: 'ចាប់ផ្ដើមពី Worker តូចមួយ រួចបន្ថែម Sandbox',
      },
      paragraphs: [
        {
          vi: 'Bước 1: triển khai Worker hello và một API đơn giản (hub: Workers intro). Bước 2: thêm Workers AI hoặc agent đơn giản. Bước 3: khi agent cần “run công cụ”, đọc Sandbox tài liệu và thử SDK với script an toàn (ví dụ tính toán số, không network). Bước 4: thêm giới hạn tần suất, observability, và AI Gateway nếu agent gọi LLM.',
          en: 'Step 1: deploy a hello Worker and simple API (hub: Workers intro). Step 2: add Workers AI or a simple agent. Step 3: when the agent needs to “run tools,” read Sandbox docs and try the SDK with safe scripts (e.g. math, no network). Step 4: add rate limits, observability, and AI Gateway if the agent calls LLMs.',
          km: 'បង្កើត API សាមញ្ញសិន។ បន្ទាប់មកសាកស្គ្រីបជាមួយទិន្នន័យសាកល្បង ហើយពិនិត្យថាសំណើគ្មានសិទ្ធិត្រូវបានបដិសេធ។',
        },
        {
          vi: 'Đọc blog.cloudflare.com/tag/developer-platform/ cho câu chuyện sản phẩm; lộ trình Developer Platform trên trang này giữ thứ tự học ổn định. Sandbox là chủ đề trung cấp — đừng nhảy vào trước khi hiểu Workers và binding cơ bản.',
          en: 'Read blog.cloudflare.com/tag/developer-platform/ for product stories; the Developer Platform track on the hub keeps learning order stable. Sandbox is intermediate — do not jump in before understanding Workers and basic bindings.',
          km: 'ប្រើមេរៀន Developer Platform ដើម្បីពិនិត្យលំហូរទិន្នន័យ និងការបែងចែកតួនាទីមុនដាក់ឱ្យប្រើប្រាស់។',
        },
      ],
    },
  ],
  faq: [
    {
      question: {
        vi: 'Sandbox có thay Workers không?',
        en: 'Does Sandbox replace Workers?',
        km: 'តើ Sandbox ជំនួស Workers ឬទេ?',
      },
      answer: {
        vi: 'Không. Workers là nền compute chính; Sandbox là môi trường cách ly cho code không tin cậy. App thường dùng Worker làm orchestrator gọi Sandbox.',
        en: 'No. Workers are the main compute base; Sandbox is an isolated environment for untrusted code. Apps usually use a Worker as orchestrator calling Sandbox.',
        km: 'Worker ទទួលសំណើ និងពិនិត្យសិទ្ធិ។ Sandbox ផ្ដល់កន្លែងដាច់ដោយឡែកសម្រាប់កូដដែលត្រូវដំណើរការ។',
      },
    },
    {
      question: {
        vi: 'Sandbox có liên quan Containers không?',
        en: 'Is Sandbox related to Containers?',
        km: 'តើ Sandbox ទាក់ទងនឹង Containers ដូចម្តេច?',
      },
      answer: {
        vi: 'Có. Sandbox SDK sử dụng Containers và cung cấp các thao tác như chạy lệnh và đọc tệp. Khi tự xây dựng một dịch vụ trên Containers, bạn chọn image và tổ chức các thao tác này trong ứng dụng.',
        en: 'Yes. Sandbox SDK builds on Containers and exposes operations such as running commands and reading files. When you build a service directly on Containers, you supply the image and design those operations yourself.',
        km: 'Sandbox SDK ប្រើ Containers ហើយផ្ដល់មុខងារសម្រាប់ដំណើរការពាក្យបញ្ជា និងធ្វើការជាមួយឯកសារ។',
      },
    },
    {
      question: {
        vi: 'Agent AI có bắt buộc Sandbox không?',
        en: 'Is Sandbox mandatory for AI agents?',
        km: 'តើភ្នាក់ងារ AI ទាំងអស់ត្រូវការ Sandbox ឬទេ?',
      },
      answer: {
        vi: 'Không bắt buộc cho mọi agent — agent chỉ đọc LLM không cần exec code. Khi agent thực thi tool/code do user/model sinh ra, isolation (Sandbox hoặc tương đương) nên là mặc định.',
        en: 'Not mandatory for every agent — read-only LLM agents need no code exec. When agents run tools/code from users/models, isolation (Sandbox or equivalent) should be the default.',
        km: 'បើភ្នាក់ងារគ្រាន់តែស្វែងរកទិន្នន័យតាម API ដែលបានអនុញ្ញាត វាអាចមិនចាំបាច់ប្រើ Sandbox។ ពិចារណាប្រើវានៅពេលត្រូវដំណើរការកូដថ្មី។',
      },
    },
  ],
  sources: [
    { title: 'Sandboxes on Cloudflare', href: 'https://developers.cloudflare.com/sandbox/' },
    { title: 'Sandbox security', href: 'https://developers.cloudflare.com/sandbox/concepts/security/' },
  ],
  relatedTrack: 'developer-platform',
  relatedProductSlugs: ['sandbox', 'workers'],
  relatedPostSlugs: [
    'cloudflare-workers-la-gi-cho-nguoi-moi',
    'developer-platform-xay-ung-dung-khong-can-quan-ly-server',
    'ai-gateway-chi-phi-token-kiem-soat',
  ],
  hubLinks: [
    {
      href: '/products/sandbox/',
      label: { vi: 'Sandbox SDK (trang sản phẩm)', en: 'Sandbox SDK (product page)', km: 'ស្វែងយល់ពី Sandbox SDK' },
    },
    {
      href: '/products/workers/',
      label: { vi: 'Workers — compute nền', en: 'Workers — base compute', km: 'មូលដ្ឋាននៃ Workers' },
    },
    {
      href: '/tracks/developer-platform/',
      label: { vi: 'Lộ trình Developer Platform', en: 'Developer Platform track', km: 'មេរៀន Developer Platform' },
    },
    {
      href: '/use-cases/developer-platform/',
      label: { vi: 'Use cases Developer Platform', en: 'Developer Platform use cases', km: 'ករណីប្រើប្រាស់ Developer Platform' },
    },
    {
      href: '/products/agents/',
      label: { vi: 'Agents trên Cloudflare', en: 'Agents on Cloudflare', km: 'ភ្នាក់ងារ AI លើ Cloudflare' },
    },
  ],
  diagramSlugs: [
    'fullstack-application',
    'programmable-platforms',
  ],
};
