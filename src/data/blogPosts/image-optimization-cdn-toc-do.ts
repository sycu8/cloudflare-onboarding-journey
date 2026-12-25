import type { BlogPost } from '../blog';

/** Entry · CDN — image optimization and delivery speed */
export const postImageOptimizationCdnTocDo: BlogPost = {
  slug: 'image-optimization-cdn-toc-do',
  date: '2026-09-22',
  topic: 'cdn',
  level: 'entry',
  readingMinutes: 3,
  title: {
    vi: 'Giảm dung lượng ảnh mà vẫn giữ chữ rõ trên điện thoại',
    en: 'Heavy images slow sites: CDN and image optimization on Cloudflare',
    km: 'រូបភាពធំធ្វើឱ្យគេហទំព័រយឺត៖ CDN និងការបង្កើនប្រសិទ្ធភាពរូបភាពលើ Cloudflare',
  },
  description: {
    vi: 'Chọn kích thước theo vùng hiển thị và mật độ điểm ảnh của màn hình. So sánh dung lượng tải về cùng độ rõ của những chi tiết nhỏ nhất.',
    en: 'A beginner explainer: why images are common culprits, CDN cache and Cloudflare Images/resize, mobile tuning — raw cache alone does not fix oversized assets.',
    km: 'ស្វែងយល់ពីមូលហេតុដែលរូបភាពធ្វើឱ្យទំព័រយឺត និងរបៀបជ្រើសទំហំឱ្យសមនឹងអេក្រង់ទូរសព្ទ ដោយប្រើ CDN និង Cloudflare Images។',
  },
  excerpt: {
    vi: 'Trang chỉ hiển thị ảnh rộng vài trăm điểm ảnh nhưng trình duyệt lại tải cả bản gốc.',
    en: 'A phone may download a large original for a small thumbnail. Match the file to the display size and check that text stays legible.',
    km: 'ទូរសព្ទអាចទាញយករូបដើមធំសម្រាប់បង្ហាញរូបតូច។ ជ្រើសទំហំឱ្យសមនឹងអេក្រង់ ហើយពិនិត្យថាអក្សរនៅច្បាស់។',
  },
  keywords: {
    vi: 'tối ưu ảnh Cloudflare, CDN tốc độ, Images resize, WebP AVIF, tăng tốc website ảnh',
    en: 'Cloudflare image optimization, CDN speed, Images resize, WebP AVIF, speed up image-heavy sites',
    km: 'កែលម្អរូបភាព, ទំហំឯកសារ, Cloudflare Images, CDN, WebP, AVIF',
  },
  sections: [
    {
      heading: {
        vi: 'Vì sao ảnh thường là “thủ phạm” đầu tiên khi website chậm?',
        en: 'Why images are often the first culprit when a site feels slow',
        km: 'ហេតុអ្វីគួរពិនិត្យរូបភាពមុនគេ ពេលគេហទំព័រយឺត?',
      },
      paragraphs: [
        {
          vi: 'Một trang bán hàng có thể chỉ hiện ảnh nhỏ bằng lòng bàn tay nhưng trình duyệt vẫn tải cả ảnh gốc. Hãy mở thẻ Network trên trình duyệt, chọn tệp ảnh và so kích thước tải xuống với phần diện tích mà ảnh chiếm trên màn hình.',
          en: 'A product grid can show a small thumbnail while the phone downloads the original camera file. In the browser Network panel, select an image, check its transfer size and compare the pixel dimensions with the space it occupies on the page.',
          km: 'ទំព័រលក់ទំនិញអាចបង្ហាញរូបតូចមួយ ប៉ុន្តែកម្មវិធីរុករកបែរជាទាញយកឯកសារដើមទាំងមូល។ សាកពិនិត្យទំហំឯកសារដែលទូរសព្ទទាញយក។',
        },
        {
          vi: 'CDN (như Cloudflare Cache) giúp giao tệp gần người dùng — giảm độ trễ mạng. Nhưng nếu tệp vốn đã nặng, CDN chỉ “chuyển khối lớn nhanh hơn một chút”. Tối ưu ảnh giảm kích thước tệp: đúng định dạng (WebP/AVIF), đúng kích thước pixel, nén hợp lý. Trên blog.cloudflare.com, bài về images và CDN thường đi cặp: phân phối + biến đổi.',
          en: 'A CDN (like Cloudflare Cache) delivers files closer to users — less network latency. But if the file is already huge, the CDN only “moves a big block a bit faster.” Image optimization shrinks file size: right format (WebP/AVIF), right pixel dimensions, sensible compression. On blog.cloudflare.com, image and CDN posts often pair: distribution + transformation.',
          km: 'CDN អាចបញ្ជូនច្បាប់ចម្លងពីទីតាំងជិតអ្នកប្រើ។ បើឯកសារនៅតែធំ អ្នកប្រើនៅតែចំណាយទិន្នន័យច្រើន។ ការប្ដូរទំហំរូបជួយកាត់បន្ថយបញ្ហានេះ។',
        },
        {
          vi: 'Bài CDN cơ bản trên trang này giải thích cache edge; bài này đi sâu ảnh — lớp nội dung thường nặng nhất trên landing page và shop online.',
          en: 'The hub’s basic CDN post explains edge cache; this one goes deeper on images — the heaviest layer on most landing pages and online shops.',
          km: 'អត្ថបទមូលដ្ឋានអំពី CDN ពន្យល់ពីការរក្សាទុកច្បាប់ចម្លង។ នៅទីនេះ យើងពិនិត្យថាតើគួរបញ្ជូនរូបទំហំប៉ុនណា។',
        },
      ],
      diagramSlug: 'optimizing-image-delivery-with-cloudflare-image-resizing-and-r2',
    },
    {
      heading: {
        vi: 'Cache + resize: hai tầng làm việc cùng nhau',
        en: 'Cache + resize: two layers working together',
        km: 'ប្ដូរទំហំរូប ហើយរក្សាច្បាប់ចម្លងសម្រាប់សំណើបន្ទាប់',
      },
      paragraphs: [
        {
          vi: 'Tầng 1 — CDN cache: sau lần đầu người dùng (hoặc edge) lấy ảnh, bản sao có thể được giữ gần người dùng cho yêu cầu sau. Tốt cho ảnh tĩnh ít đổi: logo, icon, ảnh sản phẩm đã publish. Tầng 2 — resize/transform: Cloudflare Images hoặc image resizing qua URL cho phép yêu cầu `width=800,format=webp` thay vì ship tệp gốc 3000px cho mọi thiết bị.',
          en: 'Layer 1 — CDN cache: after the first fetch, a copy can stay near the user for later requests. Great for stable static images: logos, icons, published product shots. Layer 2 — resize/transform: Cloudflare Images or URL image resizing lets you request `width=800,format=webp` instead of shipping a 3000px original to every device.',
          km: 'CDN អាចរក្សាច្បាប់ចម្លងបន្ទាប់ពីទាញយកលើកដំបូង។ Cloudflare Images អាចកាត់រូប និងប្ដូរទំហំឱ្យសមនឹងកន្លែងបង្ហាញ។',
        },
        {
          vi: 'Kết hợp với R2 (kho lưu trữ đối tượng), nhiều team lưu ảnh gốc trên R2, phục vụ biến thể qua Workers hoặc Images — máy chủ gốc không phải resize mỗi yêu cầu. Sơ đồ reference architecture “optimizing image delivery with Image Resizing and R2” trên tài liệu Cloudflare minh họa luồng này; hub có diagram tương ứng.',
          en: 'Combined with R2 object storage, many teams store originals on R2 and serve variants via Workers or Images — the origin does not resize every request. The reference architecture diagram “optimizing image delivery with Image Resizing and R2” on Cloudflare docs illustrates this flow; the hub has the matching diagram.',
          km: 'អ្នកអាចទុករូបដើមក្នុង R2 រួចបង្កើតរូបតូចសម្រាប់បញ្ជីផលិតផល និងរូបធំសម្រាប់ទំព័រលម្អិត។',
        },
        {
          vi: 'Lưu ý: cache mạnh không sửa ảnh design xấu hoặc tệp export sai từ Photoshop “không tối ưu”. Vẫn cần quy trình content: export đúng kích thước trước khi upload.',
          en: 'Note: aggressive cache does not fix bad design assets or unoptimized Photoshop exports. You still need a content workflow: export at the right size before upload.',
          km: 'ការរក្សាច្បាប់ចម្លងមិនអាចធ្វើឱ្យអក្សរព្រាលក្នុងរូបដើមច្បាស់ឡើងទេ។ ពិនិត្យគុណភាពរូបដើមផង។',
        },
      ],
    },
    {
      heading: {
        vi: 'Mobile và responsive: không gửi ảnh desktop cho mọi người',
        en: 'Mobile and responsive: do not send desktop images to everyone',
        km: 'ជ្រើសរូបឱ្យសមនឹងអេក្រង់ទូរសព្ទ',
      },
      paragraphs: [
        {
          vi: 'Responsive images dùng `srcset` hoặc picture element: trình duyệt chọn tệp nhỏ trên mobile, lớn trên desktop. Cloudflare có thể phục vụ biến thể theo tham số URL hoặc header — giảm bytes thực sự đi qua mạng. Đây là “tối ưu tốc độ” có đo được: giảm MB per page view.',
          en: 'Responsive images use `srcset` or the picture element: the browser picks a small file on mobile, larger on desktop. Cloudflare can serve variants by URL params or headers — reducing bytes that actually cross the network. This is measurable speed work: fewer MB per page view.',
          km: 'ប្រើ srcset ឬ picture ដើម្បីឱ្យកម្មវិធីរុករកជ្រើសរើសរូបតាមទំហំអេក្រង់ និងដង់ស៊ីតេភីកសែល។',
        },
        {
          vi: 'Lazy loading (tải ảnh khi sắp vào viewport) giúp trang “có vẻ” mở nhanh hơn — ảnh dưới fold không tranh băng thông với nội dung trên. Kết hợp lazy load + CDN + resize: pattern phổ biến trên blog và shop hiệu năng cao.',
          en: 'Lazy loading (load images near the viewport) makes the page feel faster opening — below-the-fold images do not fight bandwidth with above-the-fold content. Lazy load + CDN + resize is the common pattern on high-performance blogs and shops.',
          km: 'អាចពន្យារពេលទាញយករូបនៅខាងក្រោមទំព័រ រហូតដល់អ្នកប្រើរំកិលជិតដល់។ ចំពោះរូបសំខាន់នៅផ្នែកខាងលើ គួរឱ្យវាបង្ហាញភ្លាម។',
        },
        {
          vi: 'Nếu bạn theo lộ trình Application Services, học CDN cache trước, thêm Images sau khi Lighthouse chỉ ảnh. Trang sản phẩm Images và Content Delivery trên trang này là bước tiếp theo.',
          en: 'If you follow the Application Services track, learn CDN cache first, add Images when Lighthouse points at images. The Images product page and Content Delivery hub pages are the next step.',
          km: 'ក្នុងផ្នែក Application Services សូមស្វែងយល់អំពី CDN ជាមុន រួចសាកប្ដូរទំហំរូប និងប្រៀបធៀបលទ្ធផល។',
        },
      ],
    },
    {
      heading: {
        vi: 'Checklist tuần đầu cho website ảnh nhiều',
        en: 'First-week checklist for image-heavy sites',
        km: 'អ្វីដែលគួរពិនិត្យក្នុងសប្ដាហ៍ដំបូង',
      },
      paragraphs: [
        {
          vi: 'Kiểm tra kích thước tệp ảnh hero và sản phẩm — mục tiêu dưới vài trăm KB cho ảnh lớn, nhỏ hơn cho icon. Bật proxy Cloudflare (đám mây cam) nếu chưa. Thử resize qua Images hoặc resizing URL cho một trang thử nghiệm. Chạy Lighthouse trước/sau. Purge cache sau khi thay ảnh quan trọng.',
          en: 'Check hero and product file sizes — aim under a few hundred KB for large images, smaller for icons. Enable Cloudflare proxy (orange cloud) if not already. Try resize via Images or resizing URL on one pilot page. Run Lighthouse before/after. Purge cache after changing important images.',
          km: 'ពិនិត្យទំហំរូបបដា និងរូបផលិតផល។ សាកល្បងលើទូរសព្ទ ហើយប្រៀបធៀបល្បឿន និងភាពច្បាស់នៃអក្សរ។',
        },
        {
          vi: 'Điện thoại có đang tải cùng một ảnh lớn như máy tính không? Nếu có, hãy thử thêm phiên bản nhỏ rồi xem trình duyệt thực sự chọn tệp nào.',
          en: 'Does the phone fetch the same oversized file as a desktop browser? Add a smaller version to the available choices and check which file the browser actually selects.',
          km: 'តើទូរសព្ទទាញយករូបធំដូចកុំព្យូទ័រដែរឬទេ? បើដូចគ្នា សាកបន្ថែមរូបតូច ហើយពិនិត្យឯកសារដែលកម្មវិធីរុករកជ្រើស។',
        },
      ],
    },
  ],
  faq: [
    {
      question: {
        vi: 'CDN cache có thay thế Cloudflare Images không?',
        en: 'Does CDN cache replace Cloudflare Images?',
        km: 'តើឃ្លាំងសម្ងាត់របស់ CDN អាចជំនួស Cloudflare Images បានទេ?',
      },
      answer: {
        vi: 'Không. Cache phân phối nhanh; Images/resize giảm kích thước và định dạng. Site ảnh nhiều thường cần cả hai.',
        en: 'No. Cache delivers fast; Images/resize shrinks size and format. Image-heavy sites usually need both.',
        km: 'CDN ជួយបញ្ជូនច្បាប់ចម្លងឱ្យលឿន។ Images ជួយប្ដូរទំហំ និងទ្រង់ទ្រាយឯកសារ។ អ្នកអាចប្រើទាំងពីររួមគ្នា។',
      },
    },
    {
      question: {
        vi: 'WebP và AVIF có bắt buộc không?',
        en: 'Are WebP and AVIF mandatory?',
        km: 'តើចាំបាច់ត្រូវប្រើ WebP ឬ AVIF ទេ?',
      },
      answer: {
        vi: 'Không bắt buộc nhưng thường nhẹ hơn JPEG cho cùng chất lượng. Cloudflare có thể phục vụ format phù hợp trình duyệt; phương án dự phòng JPEG vẫn hợp lý cho ảnh cũ.',
        en: 'Not mandatory but usually lighter than JPEG at similar quality. Cloudflare can serve formats browsers support; JPEG fallback is still fine for legacy assets.',
        km: 'មិនចាំបាច់ទេ។ សាកប្រៀបធៀបទំហំ និងគុណភាពជាមួយ JPEG លើកម្មវិធីរុករកដែលអ្នកអានប្រើ។',
      },
    },
    {
      question: {
        vi: 'Ảnh người dùng upload (UGC) tối ưu khác gì ảnh tĩnh?',
        en: 'How is user-uploaded (UGC) image tuning different from static images?',
        km: 'តើត្រូវរៀបចំរូបដែលអ្នកប្រើបានផ្ទុកឡើងយ៉ាងដូចម្តេច?',
      },
      answer: {
        vi: 'UGC cần pipeline: lưu gốc (thường R2), resize on demand, cache biến thể. Ảnh tĩnh do designer export có thể tối ưu một lần trước upload.',
        en: 'UGC needs a pipeline: store originals (often R2), resize on demand, cache variants. Static designer exports can be optimized once before upload.',
        km: 'រក្សារូបដើមក្នុងកន្លែងដូចជា R2។ បង្កើតទំហំដែលត្រូវការពេលមានសំណើ ហើយរក្សាច្បាប់ចម្លងតាមសិទ្ធិចូលមើល។',
      },
    },
  ],
  sources: [
    { title: 'Images · Features', href: 'https://developers.cloudflare.com/images/optimization/features/' },
    { title: 'Cache · Cloudflare Cache', href: 'https://developers.cloudflare.com/cache/' },
    { title: 'Images', href: 'https://developers.cloudflare.com/images/' },
  ],
  relatedTrack: 'application-services',
  relatedProductSlugs: ['images', 'cdn'],
  relatedPostSlugs: [
    'cdn-la-gi-cloudflare-cache-cho-nguoi-moi',
    'waf-bao-ve-website-cho-nguoi-moi',
    'developer-platform-xay-ung-dung-khong-can-quan-ly-server',
  ],
  hubLinks: [
    { href: '/content-delivery/', label: { vi: 'Content Delivery trên trang này', en: 'Content Delivery on this hub', km: 'ការចែកចាយមាតិកា' } },
    { href: '/products/images/', label: { vi: 'Images (trang sản phẩm)', en: 'Images (product page)', km: 'ស្វែងយល់ពី Images' } },
    { href: '/products/cdn/', label: { vi: 'CDN (trang sản phẩm)', en: 'CDN (product page)', km: 'ស្វែងយល់ពី CDN' } },
    { href: '/tracks/application-services/', label: { vi: 'Lộ trình Application Services', en: 'Application Services track', km: 'មេរៀន Application Services' } },
    { href: '/use-cases/accelerate-content-delivery/', label: { vi: 'Use case: tăng tốc nội dung', en: 'Use case: accelerate content delivery', km: 'ករណីប្រើប្រាស់សម្រាប់ការចែកចាយមាតិកាឱ្យលឿន' } },
  ],
  diagramSlugs: [
    'optimizing-image-delivery-with-cloudflare-image-resizing-and-r2',
    'distributed-web-performance-architecture',
  ],
};
