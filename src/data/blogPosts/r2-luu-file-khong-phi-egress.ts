import type { BlogPost } from '../blog';

/** Entry · Developer Platform — rewritten from Cloudflare R2 / storage themes on blog.cloudflare.com */
export const postR2LuuFileKhongPhiEgressChoNguoiMoi: BlogPost = {
  slug: 'r2-luu-file-khong-phi-egress-cho-nguoi-moi',
  date: '2026-08-25',
  topic: 'developer-platform',
  level: 'entry',
  readingMinutes: 3,
  title: {
    vi: 'Lưu tệp trên R2 và đọc đúng các khoản chi phí',
    en: 'What is R2? Object storage on Cloudflare without egress sticker shock',
  },
  description: {
    vi: 'Khi ước tính chi phí, hãy tách dung lượng lưu trữ, số thao tác đọc ghi và dịch vụ xử lý đi kèm. Phí truyền dữ liệu ra ngoài chỉ là một phần của phép tính.',
    en: 'Explain Cloudflare R2 for beginners: images, backups, static assets; vs classic hosting disks; and wiring Workers via bindings without scary download egress fees.',
  },
  excerpt: {
    vi: 'Một ảnh chỉ tải lên một lần nhưng có thể được đọc hàng nghìn lần.',
    en: 'R2 is Cloudflare object storage with an S3-style API. Egress is free on every access path: Workers, the S3 API, r2.dev, and custom domains. You pay for storage, Class A/B operations, and data retrieval if you use Infrequent Access.',
  },
  keywords: {
    vi: 'Cloudflare R2 là gì, kho lưu trữ đối tượng, không phí egress, lưu tệp ảnh, Workers binding R2, học Developer Platform',
    en: 'what is Cloudflare R2, object storage, zero egress, image storage, Workers R2 binding, Developer Platform beginner',
  },
  sections: [
    {
      heading: {
        vi: 'Object lưu trữ là gì — và vì sao không chỉ dùng ổ đĩa hosting?',
        en: 'What is object storage — and why not only a hosting disk?',
      },
      paragraphs: [
        {
          vi: 'Một ảnh chỉ tải lên một lần nhưng có thể được đọc hàng nghìn lần. Khi ước tính chi phí, hãy tách dung lượng lưu trữ, số thao tác đọc ghi và dịch vụ xử lý đi kèm. Phí truyền dữ liệu ra ngoài chỉ là một phần của phép tính.',
          en: 'Traditional hosting ties disk space to one server: limited capacity, harder backup and scale when traffic grows. Object storage (like R2) stores files as keyed objects — image.png, backup/2026-08.zip — in a bucket, accessed via HTTP(S) APIs, scaling separately from your app server.',
        },
        {
          vi: 'R2 tương thích API kiểu S3. Trang pricing nói không tính phí egress cho mọi lưu trữ class, kể cả khi tải trực tiếp qua Workers API, S3 API và tên miền r2.dev. Nếu bạn gắn dịch vụ tính phí khác vào bucket, dịch vụ đó có thể tính phí riêng.',
          en: 'R2 speaks an S3-compatible API. The pricing page says there are no egress charges for any storage class, including downloads through the Workers API, the S3 API, and r2.dev domains. If you connect another metered service to the bucket, that service may charge you.',
        },
        {
          vi: 'Use case điển hình: ảnh upload người dùng, video ngắn, export backup cơ sở dữ liệu, static asset cho website, log archive. Không phù hợp thay cơ sở dữ liệu quan hệ — dùng D1 hoặc DB chuyên dụng cho dữ liệu có cấu trúc và truy vấn phức tạp.',
          en: 'Typical uses: user uploads, short video, database backup exports, site static assets, log archives. Not a replacement for relational databases — use D1 or a dedicated DB for structured data and complex queries.',
        },
      ],
      diagramSlug: 'storing-user-generated-content',
    },
    {
      heading: {
        vi: 'Egress là gì — và R2 giúp gì cho ví tiền?',
        en: 'What is egress — and how does R2 help your budget?',
      },
      paragraphs: [
        {
          vi: 'Egress là dữ liệu ra Internet khi người dùng tải tệp. R2 không tính egress trên mọi lưu trữ class và mọi đường truy cập. Bạn trả lưu trữ và thao tác Class A/B. Infrequent Access còn có phí data retrieval.',
          en: 'Egress is data leaving to the Internet when users download a file. R2 charges no egress for any storage class or access path. You pay for storage and Class A/B operations. Infrequent Access also has a data retrieval fee.',
        },
        {
          vi: 'Đừng đọc “không egress” thành “miễn phí mọi thứ”. Phần vượt hạn mức miễn phí tính lưu trữ và Class A/B. Infrequent Access không nằm trong hạn mức miễn phí và có phí lấy dữ liệu. Bài này không báo giá — đối chiếu trang pricing.',
          en: 'Do not read “no egress” as “everything is free.” Usage above the free tier is billed as storage and Class A/B operations. Infrequent Access is outside the free tier and adds a data retrieval fee. This post is not a quote — check the pricing page.',
        },
        {
          vi: 'So với giữ ảnh trên cùng VPS chạy WordPress: R2 tách lưu trữ khỏi compute — VPS restart không làm mất tệp; scale CDN/Worker không cần copy ảnh sang máy mới. Phù hợp lộ trình Developer Platform trên trang này.',
          en: 'Vs keeping images on the same VPS running WordPress: R2 separates storage from compute — VPS restarts do not wipe files; scaling CDN/Workers does not require copying images to new machines. Fits the Developer Platform track on this hub.',
        },
      ],
      diagramSlug: 'optimizing-image-delivery-with-cloudflare-image-resizing-and-r2',
    },
    {
      heading: {
        vi: 'Gắn R2 với Workers — binding thay vì hard-code key',
        en: 'Attach R2 to Workers — bindings instead of hard-coded keys',
      },
      paragraphs: [
        {
          vi: 'Trong wrangler.toml hoặc dashboard, bạn khai báo binding R2 (ví dụ MY_BUCKET) gắn với bucket. Worker gọi env.MY_BUCKET.put(key, tệp) hoặc .get(key) — credential do platform inject, không nằm trong source frontend.',
          en: 'In wrangler.toml or the dashboard, declare an R2 binding (e.g. MY_BUCKET) tied to a bucket. The Worker calls env.MY_BUCKET.put(key, file) or .get(key) — credentials are injected by the platform, not in frontend source.',
        },
        {
          vi: 'Pattern upload an toàn: trình duyệt gửi tệp tới Worker (hoặc presigned URL ngắn hạn do Worker cấp) → Worker validate loại file/kích thước → put R2 → trả URL public hoặc signed. Không expose secret S3 key trong JavaScript client.',
          en: 'Safer upload pattern: browser sends file to Worker (or a short-lived presigned URL from Worker) → Worker validates type/size → put to R2 → return public or signed URL. Never expose S3 secrets in client JavaScript.',
        },
        {
          vi: 'Kết hợp Image Resizing hoặc CDN: lưu bản gốc trên R2, phục vụ biến thể resize qua Cloudflare — giảm bandwidth và tăng tốc mobile. Bài CDN trên trang này giải thích cache; R2 giải thích “tệp gốc nằm ở đâu”.',
          en: 'Combine Image Resizing or CDN: store originals on R2, serve resized variants through Cloudflare — less bandwidth, faster mobile. The CDN post on this hub explains cache; R2 explains “where the original file lives.”',
        },
        {
          vi: 'Pages có thể đọc static từ build output; R2 cho nội dung động người dùng tạo. Nhiều ứng dụng full-stack: Pages UI + Worker API + R2 lưu trữ — xem diagram fullstack trên trang này.',
          en: 'Pages can serve static build output; R2 holds dynamic user-generated content. Many full-stack apps: Pages UI + Worker API + R2 storage — see the fullstack diagram on this hub.',
        },
      ],
    },
    {
      heading: {
        vi: 'Bắt đầu tuần đầu — và lỗi thường gặp',
        en: 'Your first week — and common mistakes',
      },
      paragraphs: [
        {
          vi: 'Tuần 1: tạo bucket test; upload vài tệp qua dashboard hoặc wrangler; viết Worker GET trả một object; thử public access vs private + signed URL. Đọc tài liệu lifecycle nếu cần xóa log cũ tự động.',
          en: 'Week 1: create a test bucket; upload files via dashboard or wrangler; write a GET Worker returning one object; try public access vs private plus signed URLs. Read lifecycle docs if you need automatic old-log deletion.',
        },
        {
          vi: 'Lỗi phổ biến: bucket public toàn bộ — lộ tệp nhạy cảm; không giới hạn kích thước upload — bị spam; quên CORS khi frontend gọi trực tiếp; nhầm R2 thay SQL. Sao lưu: R2 không thay chiến lược backup ứng dụng — vẫn cần versioning hoặc export định kỳ.',
          en: 'Common mistakes: fully public buckets leaking sensitive files; no upload size limits — spam abuse; missing CORS for direct frontend calls; treating R2 as SQL. Backups: R2 does not replace app backup strategy — still version or export on a schedule.',
        },
        {
          vi: 'Tiếp theo: bài Pages vs Workers, Developer Platform overview, tình huống build serverless ứng dụng. Một demo upload avatar nhỏ học R2 nhanh hơn đọc mười trang pricing.',
          en: 'Next: Pages vs Workers post, Developer Platform overview, build-serverless-app use case. A tiny avatar-upload demo teaches R2 faster than ten pages of pricing.',
        },
      ],
    },
  ],
  faq: [
    {
      question: {
        vi: 'R2 có thay hosting WordPress không?',
        en: 'Can R2 replace WordPress hosting?',
      },
      answer: {
        vi: 'Không trực tiếp. WordPress cần PHP và cơ sở dữ liệu trên server. R2 phù hợp lưu media, backup, hoặc static asset — kết hợp với hosting/Worker xử lý logic.',
        en: 'Not directly. WordPress needs PHP and a database on a server. R2 fits media, backups, or static assets — combined with hosting or Workers for logic.',
      },
    },
    {
      question: {
        vi: 'File trên R2 có tự cache CDN không?',
        en: 'Are R2 files automatically CDN-cached?',
      },
      answer: {
        vi: 'Khi bạn phục vụ qua Worker hoặc tên miền riêng gắn Cloudflare với cache rule phù hợp, có thể cache edge. Bucket private + signed URL thì cache phức tạp hơn — thiết kế cố ý.',
        en: 'When served through a Worker or a Cloudflare custom domain with sensible cache rules, edge cache is possible. Private buckets plus signed URLs make caching trickier — design intentionally.',
      },
    },
    {
      question: {
        vi: 'R2 và S3 khác nhau chính ở đâu cho người mới?',
        en: 'What is the main R2 vs S3 difference for beginners?',
      },
      answer: {
        vi: 'API tương thích S3 và không tính egress trên mọi đường (Workers, S3, r2.dev, tên miền riêng). Chi phí nằm ở lưu trữ, thao tác, và retrieval nếu dùng Infrequent Access.',
        en: 'S3-compatible API and no egress on every path (Workers, S3, r2.dev, custom domains). Cost is storage, operations, and retrieval if you use Infrequent Access.',
      },
    },
  ],
  sources: [
    { title: 'R2 · S3 API compatibility', href: 'https://developers.cloudflare.com/r2/api/s3/api/' },
    { title: 'R2 · Pricing', href: 'https://developers.cloudflare.com/r2/pricing/' },
    { title: 'R2 · Presigned URLs', href: 'https://developers.cloudflare.com/r2/api/s3/presigned-urls/' },
    { title: 'R2 · Public buckets', href: 'https://developers.cloudflare.com/r2/buckets/public-buckets/' },
  ],
  relatedTrack: 'developer-platform',
  relatedProductSlugs: ['r2', 'workers'],
  relatedPostSlugs: [
    'developer-platform-xay-ung-dung-khong-can-quan-ly-server',
    'cloudflare-workers-la-gi-cho-nguoi-moi',
    'pages-vs-workers-khi-nao-dung-gi',
  ],
  hubLinks: [
    { href: '/products/workers/', label: { vi: 'Workers (trang sản phẩm)', en: 'Workers (product page)' } },
    { href: '/tracks/developer-platform/', label: { vi: 'Lộ trình Developer Platform', en: 'Developer Platform track' } },
    { href: '/use-cases/build-serverless-app/', label: { vi: 'Use case: app serverless', en: 'Use case: build serverless app' } },
    { href: '/content-delivery/', label: { vi: 'Content Delivery trên trang này', en: 'Content Delivery on this hub' } },
    { href: '/cloudflare-101/', label: { vi: 'Cloudflare 101', en: 'Cloudflare 101' } },
  ],
  diagramSlugs: [
    'storing-user-generated-content',
    'optimizing-image-delivery-with-cloudflare-image-resizing-and-r2',
  ],
};
