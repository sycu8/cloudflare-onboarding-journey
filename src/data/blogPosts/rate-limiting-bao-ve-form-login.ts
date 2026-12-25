import type { BlogPost } from '../blog';

/** Entry · Security — rate limiting for forms and login */
export const postRateLimitingBaoVeFormLogin: BlogPost = {
  slug: 'rate-limiting-bao-ve-form-login',
  date: '2026-09-24',
  topic: 'security',
  level: 'entry',
  readingMinutes: 3,
  title: {
    vi: 'Giới hạn lượt đăng nhập mà ít làm phiền khách thật',
    en: 'Rate limiting: a simple brake on form spam and password guessing',
    km: 'Rate limiting៖ របាំងសាមញ្ញបញ្ហ spam form និងការទាយពាក្យសម្ងាត់',
  },
  description: {
    vi: 'Xem số lần thử đăng nhập bình thường và cách ứng dụng ghi nhận thất bại. Dùng dữ liệu đó để chọn ngưỡng ban đầu và theo dõi trường hợp chặn nhầm.',
    en: 'Rate limiting for beginners: cap requests by IP/path, protect signup forms and login, combine with WAF, and watch false positives.',
    km: 'ស្វែងយល់ពីការកំណត់ចំនួនសំណើតាមអាសយដ្ឋាន IP និងផ្លូវ URL ដើម្បីការពារទម្រង់ចុះឈ្មោះ និងទំព័រចូលគណនី។',
  },
  excerpt: {
    vi: 'Nếu nhiều người cùng dùng Wi-Fi văn phòng, chặn theo IP có thể ảnh hưởng đến cả nhóm.',
    en: 'Form spam and login brute force do not need fancy hacks — just many requests. Rate limiting is a “counting window”: more than N times in T seconds means block or challenge.',
    km: 'Spam form និង brute-force login មិនត្រូវការ hack ស្មុគស្មាញ — គ្រាន់តែ request ច្រើន។ Rate limiting គឺ "បង្អួចរាប់"៖ លើស N ដងក្នុង T វិនាទី នោះ block ឬ challenge។',
  },
  keywords: {
    vi: 'giới hạn tần suất Cloudflare, chặn spam biểu mẫu, bảo vệ đăng nhập, WAF giới hạn tần suất, brute force',
    en: 'Cloudflare rate limiting, block form spam, protect login, WAF rate limit, brute force',
    km: 'ការកំណត់ចំនួនសំណើ, Cloudflare WAF, ការពារទម្រង់ចុះឈ្មោះ, ចូលគណនី',
  },
  sections: [
    {
      heading: {
        vi: 'Rate limiting giải quyết vấn đề gì?',
        en: 'What problem does rate limiting solve?',
        km: 'តើការកំណត់ចំនួនសំណើជួយអ្វីខ្លះ?',
      },
      paragraphs: [
        {
          vi: 'Nếu nhiều người cùng dùng Wi-Fi văn phòng, chặn theo IP có thể ảnh hưởng đến cả nhóm. Xem số lần thử đăng nhập bình thường và cách ứng dụng ghi nhận thất bại. Dùng dữ liệu đó để chọn ngưỡng ban đầu và theo dõi trường hợp chặn nhầm.',
          en: 'Picture a workshop signup form or login page: an attacker (or bot) sends thousands of requests in minutes — spamming the database, slowing the origin, or trying passwords from a list. The origin must handle each request; without limits, one IP can consume resources like hundreds of real users.',
          km: 'ស្រមៃថាទម្រង់ចុះឈ្មោះសិក្ខាសាលាទទួលសំណើជាច្រើនពីប្រភពតែមួយ។ កំណត់ចំនួនសំណើក្នុងអំឡុងពេលជាក់លាក់ ដើម្បីកាត់បន្ថយបន្ទុក។',
        },
        {
          vi: 'Gói Free có một quy tắc với khoảng đếm 10 giây. Bạn có thể dùng Path và Verified Bot để chọn yêu cầu cần đếm. Chẳng hạn, hãy chọn đường dẫn /login, quan sát nhịp đăng nhập bình thường rồi mới quyết định ngưỡng.',
          en: 'Free includes one rule with a 10-second counting period. You can use Path and Verified Bot in the match expression. For example, select /login, observe a normal burst of sign-ins and use that as a starting point for your threshold.',
          km: 'គម្រោង Free ផ្ដល់ច្បាប់មួយដែលរាប់សំណើក្នុងរយៈពេល ១០ វិនាទី។ អ្នកអាចប្រើ Path និង Verified Bot ក្នុងលក្ខខណ្ឌ។ សាកកំណត់ផ្លូវ /login មុន។',
        },
        {
          vi: 'Trước khi đặt ngưỡng, hãy so sánh ngày thường với lúc vừa mở đăng ký. Nhiều người bấm gửi cùng lúc có thể là dấu hiệu chương trình được quan tâm.',
          en: 'Compare an ordinary day with the first moments after registration opens. A sudden rise in submissions may be exactly what the organizers expected. Look at successful registrations as well as raw traffic.',
          km: 'ពិនិត្យសំណើធម្មតា និងសំណើពេលមានមនុស្សចូលច្រើន ដើម្បីកំណត់កម្រិតសមស្រប។',
        },
      ],
      diagramSlug: 'bot-management',
    },
    {
      heading: {
        vi: 'Giới hạn theo IP, đường dẫn và kết hợp WAF',
        en: 'Limits by IP, path, and combining with WAF',
        km: 'កំណត់តាម IP និងផ្លូវ ហើយប្រើរួមជាមួយ WAF',
      },
      paragraphs: [
        {
          vi: 'Theo IP: phổ biến nhất — mỗi địa chỉ nguồn có ngưỡng riêng. Theo đường dẫn: `/api/signup` nghiêm hơn `/` vì abuse tập trung điểm cuối. Theo header hoặc khóa API khi bạn có client đã xác thực — tránh một partner API làm quá tải.',
          en: 'By IP: most common — each source address gets its own threshold. By path: `/api/signup` stricter than `/` because abuse targets endpoints. By header or API key when you have authenticated clients — so one partner API cannot overload you.',
          km: 'ជ្រើសផ្លូវដូចជា /login ហើយរាប់សំណើតាម IP ប្រភព។ ទំព័រសាធារណៈផ្សេងអាចមានកម្រិតខុសគ្នា។',
        },
        {
          vi: 'WAF (Web Application Firewall) lọc payload xấu (SQL injection, XSS); giới hạn tần suất lọc volume. Form đăng nhập thường cần cả hai: WAF chặn payload lạ, giới hạn tần suất chặn volume cao. Tutorial Turnstile + WAF + Bot Management trên tài liệu Cloudflare minh họa stack cho đăng nhập — hub trỏ tới tình huống bảo vệ website.',
          en: 'A WAF filters bad payloads (SQL injection, XSS); rate limiting filters volume. Login forms often need both: WAF blocks weird payloads, rate limits block high volume. The Turnstile + WAF + Bot Management tutorial on Cloudflare docs illustrates the login stack — the hub points to protect-website use cases.',
          km: 'WAF ជួយពិនិត្យខ្លឹមសារសំណើ។ ការកំណត់ចំនួនសំណើជួយពិនិត្យថាប្រភពមួយផ្ញើញឹកញាប់ប៉ុនណា។',
        },
        {
          vi: 'Nếu đang dùng công cụ nhận diện bot, bạn có thể đối chiếu kết quả của nó với những lần vượt ngưỡng. Đừng vội chặn một dịch vụ tự động mà ứng dụng vẫn cần.',
          en: 'If you also monitor bot traffic, compare those signals with requests that crossed the threshold. Check whether an automated service is a legitimate integration before blocking it.',
          km: 'បើមានឧបករណ៍សម្គាល់បូត សូមពិនិត្យទិន្នន័យរបស់វាបន្ថែម ដើម្បីកុំឱ្យប៉ះពាល់ដល់សេវាស្វ័យប្រវត្តិដែលអ្នកអនុញ្ញាត។',
        },
      ],
    },
    {
      heading: {
        vi: 'False positive: đừng chặn người dùng thật sau chiến dịch marketing',
        en: 'False positives: do not block real users after a marketing campaign',
        km: 'កុំឱ្យច្បាប់រារាំងអ្នកប្រើពិតពេលមានកម្មវិធីផ្សព្វផ្សាយ',
      },
      paragraphs: [
        {
          vi: 'Rate limit quá chặt có thể chặn công ty (một IP outbound) hoặc trường học — nhiều người dùng cùng IP. Giải pháp: ngưỡng cao hơn cho GET, chặt hơn cho POST đăng nhập; whitelist IP nội bộ nếu cần; dùng challenge thay vì block cứng để người dùng thật vượt qua Turnstile.',
          en: 'Overly tight limits can block a company (one outbound IP) or a school — many users share one IP. Fixes: higher thresholds for GET, stricter for POST login; whitelist internal IPs if needed; use challenge instead of hard block so real users pass Turnstile.',
          km: 'នៅសាលា ឬការិយាល័យ មនុស្សជាច្រើនអាចប្រើ IP សាធារណៈតែមួយ។ កម្រិតទាបពេកអាចរារាំងមនុស្សទាំងអស់។',
        },
        {
          vi: 'Luôn monitor sau khi bật rule mới: dashboard Security Events cho biết rule nào kích hoạt bao nhiêu. Nếu spike block trùng giờ lưu lượng marketing, hãy điều chỉnh ngưỡng hoặc thêm exception có thời hạn.',
          en: 'Always monitor after enabling a new rule: Security Events dashboard shows which rules fire how often. If block spikes match marketing traffic hours, adjust thresholds or add a time-bound exception.',
          km: 'បន្ទាប់ពីបើកច្បាប់ សូមពិនិត្យ Security Events និងប្រៀបធៀបជាមួយចំនួនអ្នកចុះឈ្មោះបានជោគជ័យ។',
        },
        {
          vi: 'Với biểu mẫu dùng Turnstile, máy chủ cần kiểm tra mã xác thực trước khi nhận thông tin. Thử gửi lại biểu mẫu với mã không hợp lệ để chắc rằng ứng dụng từ chối.',
          en: 'If the form uses Turnstile, validate the token on the server before accepting the submission. Try a test submission with an invalid token and verify that it never reaches the registration database.',
          km: 'សម្រាប់ទម្រង់ដែលប្រើ Turnstile សូមឱ្យម៉ាស៊ីនមេផ្ទៀងផ្ទាត់ថូខិនមុនពេលទទួលព័ត៌មាន។',
        },
      ],
    },
    {
      heading: {
        vi: 'Bắt đầu với một đường dẫn quan trọng',
        en: 'Start with one important path',
        km: 'ចាប់ផ្ដើមពីផ្លូវមួយដែលសំខាន់',
      },
      paragraphs: [
        {
          vi: 'Gói Free đếm yêu cầu trong từng khoảng 10 giây. Nếu số liệu bạn có là tổng theo phút, hãy xem lại các đợt tăng ngắn trong phút đó trước khi chọn ngưỡng.',
          en: 'Free counts over a 10-second period. A one-minute total can conceal a brief burst of legitimate traffic. Look at shorter intervals before choosing a limit for the path you selected.',
          km: 'លើគម្រោង Free សូមជ្រើសផ្លូវមួយ ហើយវាស់តាមចន្លោះ ១០ វិនាទី។ កុំយកចំនួនសំណើក្នុងមួយនាទីមកប្រើផ្ទាល់។',
        },
        {
          vi: 'Đọc trang Rate limiting và WAF trên trang này; bài WAF cho người mới giải thích lớp bảo vệ chung. Khi cần sâu hơn, mở blog.cloudflare.com/tag/security/ và tài liệu giới hạn tần suất rules.',
          en: 'Read Rate limiting and WAF pages on the hub; the beginner WAF post explains the general protection layer. For depth, open blog.cloudflare.com/tag/security/ and rate limiting rules docs.',
          km: 'បន្ទាប់មកសាកពិនិត្យករណីអ្នកប្រើចុចផ្ញើម្ដងទៀត ដើម្បីដឹងថាច្បាប់ប៉ះពាល់ដល់ការប្រើប្រាស់ធម្មតាឬទេ។',
        },
      ],
    },
  ],
  faq: [
    {
      question: {
        vi: 'Rate limiting có thay Turnstile không?',
        en: 'Can rate limiting replace Turnstile?',
        km: 'តើការកំណត់ចំនួនសំណើអាចជំនួស Turnstile បានទេ?',
      },
      answer: {
        vi: 'Không hoàn toàn. Rate limit chặn volume; Turnstile phân biệt human vs bot tốt hơn cho biểu mẫu. Nhiều website dùng cả hai.',
        en: 'Not fully. Rate limits stop volume; Turnstile better separates humans from bots on forms. Many sites use both.',
        km: 'ឧបករណ៍ទាំងពីរមានតួនាទីផ្សេងគ្នា។ កម្រិតសំណើគ្រប់គ្រងបរិមាណ ចំណែកថូខិនពី Turnstile ត្រូវផ្ទៀងផ្ទាត់នៅម៉ាស៊ីនមេ។',
      },
    },
    {
      question: {
        vi: 'Rate limiting áp dụng cho API Workers không?',
        en: 'Does rate limiting apply to Workers APIs?',
        km: 'តើអាចប្រើជាមួយ API លើ Workers បានទេ?',
      },
      answer: {
        vi: 'Có — qua WAF giới hạn tần suất rules trên zone proxy, hoặc logic giới hạn tần suất trong Worker (KV/Durable Objects) cho API riêng. Chọn theo mức độ kiểm soát bạn cần.',
        en: 'Yes — via WAF rate limiting rules on a proxied zone, or rate limit logic in a Worker (KV/Durable Objects) for custom APIs. Choose based on control you need.',
        km: 'បាន។ អ្នកអាចប្រើច្បាប់ WAF លើដែនដែលបញ្ជូនតាម Cloudflare ឬកំណត់ក្នុងកម្មវិធីផ្ទាល់។',
      },
    },
    {
      question: {
        vi: 'Free plan có giới hạn tần suất không?',
        en: 'Is rate limiting on the Free plan?',
        km: 'តើគម្រោង Free មានការកំណត់ចំនួនសំណើទេ?',
      },
      answer: {
        vi: 'Có. Gói Free có một quy tắc, khoảng đếm 10 giây và hai trường dùng trong điều kiện lọc là Path và Verified Bot.',
        en: 'Yes. Free includes one rule with a 10-second counting period and supports Path and Verified Bot in its match expression.',
        km: 'មានច្បាប់មួយ និងចន្លោះរាប់ ១០ វិនាទី។ ប្រើ Path និង Verified Bot ដើម្បីកំណត់សំណើដែលត្រូវរាប់។',
      },
    },
  ],
  sources: [
    { title: 'WAF · Rate limiting rules', href: 'https://developers.cloudflare.com/waf/rate-limiting-rules/' },
    { title: 'WAF · Rate limiting best practices', href: 'https://developers.cloudflare.com/waf/rate-limiting-rules/best-practices/' },
    { title: 'Turnstile · Validate the token', href: 'https://developers.cloudflare.com/turnstile/get-started/server-side-validation/' },
  ],
  relatedTrack: 'application-services',
  relatedProductSlugs: ['rate-limiting', 'waf'],
  relatedPostSlugs: [
    'waf-bao-ve-website-cho-nguoi-moi',
    'cdn-la-gi-cloudflare-cache-cho-nguoi-moi',
    'observability-logs-workers-cho-nguoi-moi',
  ],
  hubLinks: [
    { href: '/products/rate-limiting/', label: { vi: 'Rate limiting (trang sản phẩm)', en: 'Rate limiting (product page)', km: 'ការកំណត់ចំនួនសំណើ' } },
    { href: '/products/waf/', label: { vi: 'WAF (trang sản phẩm)', en: 'WAF (product page)', km: 'ជញ្ជាំងការពារកម្មវិធីបណ្ដាញ WAF' } },
    { href: '/use-cases/protect-website/', label: { vi: 'Use case: bảo vệ website', en: 'Use case: protect a website', km: 'ករណីប្រើប្រាស់សម្រាប់ការពារគេហទំព័រ' } },
    { href: '/tracks/application-services/', label: { vi: 'Lộ trình Application Services', en: 'Application Services track', km: 'មេរៀន Application Services' } },
    { href: '/products/turnstile/', label: { vi: 'Turnstile cho form', en: 'Turnstile for forms', km: 'ការពារទម្រង់ដោយប្រើ Turnstile' } },
  ],
  diagramSlugs: [
    'bot-management',
    'securing-data-in-transit',
  ],
};
