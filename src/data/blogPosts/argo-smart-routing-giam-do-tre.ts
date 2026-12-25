import type { BlogPost } from '../blog';

/** Entry · CDN — rewritten from Cloudflare Argo Smart Routing and Smart Shield docs */
export const postArgoSmartRoutingGiamDoTre: BlogPost = {
  slug: 'argo-smart-routing-giam-do-tre',
  date: '2026-11-04',
  topic: 'cdn',
  level: 'entry',
  readingMinutes: 8,
  title: {
    vi: 'Khi nào Argo Smart Routing giúp trang phản hồi nhanh hơn?',
    en: 'Argo Smart Routing: a smarter path between visitors and your origin',
  },
  description: {
    vi: 'Yêu cầu tra cứu thường phải về máy chủ gốc. Hãy đo thời gian trên chặng mạng đó và thời gian máy chủ xử lý riêng để biết Argo có thể giúp ở đâu.',
    en: 'See when Argo Smart Routing can reduce the wait for an origin response and how to compare latency before and after a change.',
  },
  excerpt: {
    vi: 'Ảnh đã lưu trong bộ nhớ đệm tải nhanh, nhưng trang tra cứu đơn hàng vẫn chậm.',
    en: 'A CDN serves files near the visitor. Argo handles the remaining trip to the origin, when the page is not in cache or a dynamic page must ask the origin every time.',
  },
  keywords: {
    vi: 'Argo Smart Routing là gì, giảm độ trễ, Smart Shield, khác Tiered Cache, đo độ trễ Cloudflare',
    en: 'what is Argo Smart Routing, reduce latency, Smart Shield, Argo vs Tiered Cache, measure Cloudflare latency',
  },
  sections: [
    {
      heading: {
        vi: 'Chậm có khi do đường đi, không chỉ do máy chủ',
        en: 'Slowness is sometimes the path, not only the server',
      },
      paragraphs: [
        {
          vi: 'Ảnh đã lưu trong bộ nhớ đệm tải nhanh, nhưng trang tra cứu đơn hàng vẫn chậm. Yêu cầu tra cứu thường phải về máy chủ gốc. Hãy đo thời gian trên chặng mạng đó và thời gian máy chủ xử lý riêng để biết Argo có thể giúp ở đâu.',
          en: 'Visitors far from the origin often see a slow site even when the origin is not overloaded. Packets cross the public Internet, hit a congested stretch, and only then reach Cloudflare or travel from Cloudflare to the origin. A CDN helps a lot when the file is already on a machine near the visitor. Dynamic HTML, an API, or the first request before cache still has to reach the origin. That stretch is where Argo Smart Routing steps in.',
        },
        {
          vi: 'Tài liệu Argo nói sản phẩm nhìn sự cố mạng theo thời gian thực và đưa lưu lượng web qua đường hiệu quả hơn, né chỗ nghẽn. Kết quả mà Cloudflare mô tả là tải nhanh hơn, ổn định hơn, và đỡ tốn hơn. Lợi ích rõ nhất với người dùng ở xa máy chủ gốc. Trang xử lý website chậm của Cloudflare nói Argo giảm độ trễ trung bình khoảng 30 phần trăm. Đó là mức trung bình họ công bố, không phải lời hứa cho từng website. Site của bạn có thể hơn hoặc kém, nên phải đo.',
          en: 'The Argo docs say the product watches network trouble in real time and sends web traffic over a more efficient path, avoiding congestion. Cloudflare describes the result as faster loads, better reliability, and lower cost. The gain is clearest for visitors far from the origin. The Cloudflare page about slow websites says Argo reduces latency by an average of about 30 percent. That is the average they publish, not a promise for every site. Yours can do better or worse, so measure it.',
        },
        {
          vi: 'Argo nằm trong Smart Shield, lớp Cloudflare dùng để giảm tải cho máy chủ gốc. Gói cơ bản chỉ có Smart Tiered Cache và Connection Reuse, chưa có Argo. Muốn có Argo, gói trả thêm là Smart Shield + Argo. Free, Pro và Business mua được gói đó. Smart Shield Advanced cũng gồm Argo, thêm Regional Tiered Cache và Cache Reserve, nhưng trang Get started nói gói Advanced hiện không bán cho Free, Pro và Business. Enterprise dùng được mọi gói, kể cả Advanced. Trang Argo còn nói Enterprise có thể xem trước Argo mà không cần ký hợp đồng mới: dùng đầy đủ, không tính phí theo lưu lượng, trong thời gian xem trước. Đừng bật chỉ vì cái tên nghe có vẻ nhanh.',
          en: 'Argo sits inside Smart Shield, the Cloudflare layer that lightens the load on the origin. The base package has only Smart Tiered Cache and Connection Reuse, and does not include Argo. The paid add-on that adds Argo is Smart Shield + Argo. Free, Pro, and Business can buy that package. Smart Shield Advanced also includes Argo, plus Regional Tiered Cache and Cache Reserve, but the Get started page says Advanced is not currently sold to Free, Pro, or Business. Enterprise can use every package, including Advanced. The Argo page also says Enterprise can preview Argo without signing a new contract: full access, with no metered usage fee, during that preview. Do not turn it on only because the name sounds fast.',
        },
      ],
      diagramSlug: 'distributed-web-performance-architecture',
    },
    {
      heading: {
        vi: 'Argo chọn đường. Cache là việc khác',
        en: 'Argo picks a path. Cache is a different job',
      },
      paragraphs: [
        {
          vi: 'Nếu trình duyệt nhận tệp từ cache gần nhà (`cf-cache-status: HIT`), máy chủ gốc không phải trả tệp đó. Argo không phải lý do lần HIT đó nhanh. Argo có ích khi yêu cầu vẫn phải tới máy chủ gốc: lần MISS, trang không được cache, hoặc API động. Tiered Cache giảm số lần máy chủ gốc bị hỏi, bằng cách để một tầng cache phía trên phục vụ nhiều máy gần người dùng. Argo không thay việc đó. Một website chậm vì không cache được CSS vẫn nên sửa Cache Rules trước.',
          en: 'If the browser gets a file from a nearby cache (`cf-cache-status: HIT`), the origin does not have to send that file. Argo is not why that HIT felt fast. Argo helps when the request still has to reach the origin: a MISS, a page that is not cached, or a dynamic API. Tiered Cache cuts how often the origin is asked, by letting an upper cache serve many machines near visitors. Argo does not replace that. A site that is slow because CSS is not cached should fix Cache Rules first.',
        },
        {
          vi: 'Smart Shield chỉ thấy lưu lượng đi qua proxy Cloudflare. Bản ghi DNS chỉ có đám mây xám, tức DNS-only, không đi qua Smart Shield. Muốn Argo có việc để làm, bản ghi của website phải được proxy. Origin nằm trong mạng riêng thì tài liệu nói Argo Smart Routing không được hỗ trợ. Đừng lên kế hoạch Argo cho một máy chủ gốc private rồi mới đọc giới hạn đó.',
          en: 'Smart Shield only sees traffic that goes through the Cloudflare proxy. A DNS record with a grey cloud, meaning DNS-only, does not go through Smart Shield. For Argo to have a job, the website record must be proxied. If the origin sits on a private network, the docs say Argo Smart Routing is not supported. Do not plan Argo for a private origin and only then read that limit.',
        },
        {
          vi: 'Khi Argo hoặc Tiered Cache bật, header `cf-ray` mà máy chủ gốc thấy có thể khác `cf-ray` khách nhận. Origin thấy mã của trung tâm dữ liệu đã nối tới máy chủ gốc, không phải trung tâm dữ liệu đã nhận yêu cầu của khách. Đó là điều tài liệu mô tả, không phải lỗi định tuyến. Số đo thời gian trả lời của máy chủ gốc trong Origin Analytics cũng gồm thời gian đi qua Argo hoặc Tiered Cache nếu bạn đã bật. Nó sẽ cao hơn số mà chính máy chủ đo, vì máy chủ chỉ tính thời gian xử lý của nó.',
          en: 'When Argo or Tiered Cache is on, the `cf-ray` the origin sees can differ from the `cf-ray` the visitor receives. The origin sees the code of the data center that connected to the origin, not the data center that accepted the visitor request. The docs describe that, and it is not a routing bug. Origin response time in Origin Analytics also includes time spent in Argo or Tiered Cache when you have them on. It will be higher than the number the server itself measures, because the server only times its own processing.',
        },
      ],
    },
    {
      heading: {
        vi: 'Khi nào đáng bật, khi nào chưa',
        en: 'When it is worth turning on, and when it is not',
      },
      paragraphs: [
        {
          vi: 'Đáng xem Argo khi khách ở châu lục khác máy chủ gốc, một số đường mạng hay nghẽn, hoặc bạn cần thời gian tới máy chủ gốc đều hơn. Tài liệu xử lý website chậm cũng xếp Argo vào nhóm cách xử lý khi máy chủ gốc ở xa, bên cạnh tăng tỷ lệ cache, Tiered Cache, và đặt máy chủ gốc gần hơn. Nếu người dùng và máy chủ cùng một thành phố, và trang đã cache tốt, Argo ít việc để làm.',
          en: 'Look at Argo when visitors are on another continent from the origin, some network paths congest often, or you need a steadier time to the origin. The slow-website docs also list Argo as a fix when the origin is far away, next to a better cache hit ratio, Tiered Cache, and moving the origin closer. If the visitors and the server share one city, and the pages are already cached well, Argo has less work to do.',
        },
        {
          vi: 'Chưa nên bật khi bạn chưa biết chậm ở đâu. Một truy vấn cơ sở dữ liệu 800 mili giây sẽ vẫn chậm sau khi đường mạng nhanh hơn 30 phần trăm. Sửa ứng dụng hoặc cache trước. Cũng chưa nên bật để “cho chắc” trên website nội bộ chỉ có người trong nước, nếu biểu đồ chưa cho thấy đường tới máy chủ gốc là nút thắt. Giá nằm trong dashboard, tài liệu không ghi một mức cố định ở trang giới thiệu. Hãy xem gói Smart Shield trước khi bật, vì Argo đi cùng gói đó chứ không còn là một nút riêng biệt như tên cũ.',
          en: 'Wait if you do not yet know where the slowness is. An 800 millisecond database query stays slow after the network path gets 30 percent faster. Fix the app or the cache first. Also wait before turning it on “just in case” for a domestic site, if the charts do not show the path to the origin as the bottleneck. Pricing is in the dashboard. The intro docs do not print one fixed price. Look at the Smart Shield package before you enable it, because Argo now travels with that package rather than as a separate old switch.',
        },
        {
          vi: 'Trang Get started của Smart Shield ghi các bước: đăng nhập dashboard, chọn tài khoản và tên miền, rồi mở Speed, rồi Smart Shield, sau đó chọn gói. Chọn Smart Shield + Argo khi khách ở xa máy chủ gốc. Gói Advanced chỉ dành cho Enterprise. Sau khi bật, Observatory và phân tích Argo là chỗ xem máy chủ gốc có đỡ việc hơn không. Bản xem trước của Enterprise, không cần hợp đồng mới, không có nghĩa là Argo miễn phí mãi. Đọc điều khoản gói trước khi coi đó là giá dài hạn.',
          en: 'The Smart Shield Get started page lists the steps: sign in to the dashboard, select the account and domain, then open Speed, then Smart Shield, and choose a package. Pick Smart Shield + Argo when visitors are far from the origin. Advanced is for Enterprise only. After it is on, Observatory and the Argo analytics are where you see whether the origin is doing less work. The Enterprise preview, which does not need a new contract, does not mean Argo stays free. Read the package terms before treating that preview as the long-term price.',
        },
      ],
    },
    {
      heading: {
        vi: 'Đo trước và sau, đừng tin một lần curl',
        en: 'Measure before and after, not one curl',
      },
      paragraphs: [
        {
          vi: 'Trước khi bật, ghi lại ba thứ trong vài ngày có lưu lượng thực tế. Một: thời gian máy chủ gốc trả header, xem ở Origin Analytics, nhớ là số này gồm cả đường đi. Hai: tỷ lệ cache HIT cho tệp tĩnh. Ba: một hành trình người dùng thực, ví dụ trang chủ từ mạng nhà và từ điện thoại ngoài văn phòng. Một lệnh curl từ máy bạn chỉ nói về đường của máy đó.',
          en: 'Before you enable it, write down three things across a few days of real traffic. One: how long the origin takes to return headers, in Origin Analytics, remembering that this number includes the path. Two: the cache HIT ratio for static files. Three: one real visitor journey, such as the homepage from a home network and from a phone outside the office. One curl from your laptop only describes that laptop path.',
        },
        {
          vi: 'Sau khi bật, so sánh cùng các số đó, cùng giờ trong tuần nếu được. Phân tích Argo có sẵn để đối chiếu hiệu năng khi có và khi không có Argo. Đừng kết luận sau mười phút. Đường mạng đổi trong ngày. Nếu HIT tăng mà thời gian máy chủ gốc không đổi, bạn vừa sửa cache, không phải vừa thấy Argo. Nếu thời gian máy chủ gốc giảm với khách ở xa mà khách gần máy chủ gốc không đổi, đó đúng như tài liệu mô tả.',
          en: 'After you enable it, compare the same numbers, at the same hour of the week if you can. Argo analytics are there to compare performance with and without Argo. Do not decide after ten minutes. Network paths change during the day. If HIT goes up and origin time stays the same, you fixed cache, you did not just see Argo. If origin time drops for far visitors and stays flat for visitors near the origin, that matches what the docs describe.',
        },
        {
          vi: 'Câu tự kiểm tra: trang chậm là do tệp chưa được cache, do ứng dụng máy chủ gốc, hay do đường tới máy chủ gốc? Chỉ câu thứ ba mới là lý do mở Argo. Đọc trang CDN và Cache Rules trên trang này, bài Load Balancing nếu bạn có nhiều máy chủ gốc, và tài liệu Argo cùng Smart Shield khi cần đúng gói. Argo không chặn tấn công và không thay WAF. Nó chỉ chọn đường đi của lưu lượng web đã được proxy.',
          en: 'Self-check: is the slow page an uncached file, a slow origin app, or the path to the origin? Only the third answer is a reason to turn on Argo. Read the CDN and Cache Rules pages on this hub, the Load Balancing post if you have several origins, and the Argo and Smart Shield docs when you need the right package. Argo does not block attacks and does not replace the WAF. It only chooses the path for web traffic that is already proxied.',
        },
      ],
    },
  ],
  faq: [
    {
      question: {
        vi: 'Argo có thay CDN không?',
        en: 'Does Argo replace a CDN?',
      },
      answer: {
        vi: 'Không. CDN và cache phục vụ nội dung gần người dùng. Argo chọn đường trên mạng Cloudflare cho chặng tới máy chủ gốc. Site nên cache đúng trước, rồi mới xem Argo.',
        en: 'No. The CDN and cache serve content near the visitor. Argo chooses a path on the Cloudflare network for the trip to the origin. Cache the right things first, then look at Argo.',
      },
    },
    {
      question: {
        vi: 'Mọi website có cải thiện tốc độ như nhau không?',
        en: 'Will every site see the same improvement?',
      },
      answer: {
        vi: 'Không. Đường truyền đến máy chủ gốc và tỷ lệ phản hồi từ bộ nhớ đệm đều ảnh hưởng tới kết quả. Hãy so sánh thời gian nhận byte đầu tiên cho cùng một nhóm yêu cầu trước và sau khi bật Argo.',
        en: 'No. Results depend on the network path and how often requests reach the origin. Compare time to first byte for the same mix of requests, regions and times of day before and after enabling Argo.',
      },
    },
    {
      question: {
        vi: 'Origin trong mạng riêng có dùng Argo được không?',
        en: 'Can a private origin use Argo?',
      },
      answer: {
        vi: 'Tài liệu private origins nói Argo Smart Routing không được hỗ trợ cho máy chủ gốc loại này. Đừng bật rồi mới kiểm tra.',
        en: 'The private-origins docs say Argo Smart Routing is not supported for that kind of origin. Do not enable it and check afterwards.',
      },
    },
    {
      question: {
        vi: 'Bật Argo ở đâu trên bảng điều khiển?',
        en: 'Where do I enable Argo in the dashboard?',
      },
      answer: {
        vi: 'Trang Get started ghi: đăng nhập, chọn tên miền, rồi Speed, rồi Smart Shield. Gói trả thêm có Argo là Smart Shield + Argo. Advanced gồm Argo nhưng chỉ Enterprise dùng được. Record DNS của website phải được proxy.',
        en: 'The Get started page says: sign in, select the domain, then Speed, then Smart Shield. The paid package that adds Argo is Smart Shield + Argo. Advanced also includes Argo, and only Enterprise can use it. The site DNS record must be proxied.',
      },
    },
  ],
  sources: [
    { title: 'Argo Smart Routing', href: 'https://developers.cloudflare.com/argo-smart-routing/' },
    { title: 'Smart Shield · Cloudflare Smart Shield', href: 'https://developers.cloudflare.com/smart-shield/' },
    { title: 'Smart Shield · Get started', href: 'https://developers.cloudflare.com/smart-shield/get-started/' },
    { title: 'Fundamentals · Cloudflare HTTP headers', href: 'https://developers.cloudflare.com/fundamentals/reference/http-headers/' },
    { title: 'Argo Smart Routing · Analytics', href: 'https://developers.cloudflare.com/argo-smart-routing/analytics/' },
    { title: 'DNS · Cloudflare Services for Private Origins', href: 'https://developers.cloudflare.com/dns/private-origins/' },
  ],
  relatedTrack: 'application-services',
  relatedProductSlugs: ['cdn'],
  relatedPostSlugs: [
    'cdn-la-gi-cloudflare-cache-cho-nguoi-moi',
    'cache-rules-vs-page-rules-nguoi-moi',
    'load-balancing-ha-website-don-gian',
  ],
  hubLinks: [
    { href: '/content-delivery/', label: { vi: 'Content Delivery trên trang này', en: 'Content Delivery on this hub' } },
    { href: '/products/cdn/', label: { vi: 'CDN là gì? (trang sản phẩm)', en: 'What is CDN? (product page)' } },
    { href: '/tracks/application-services/', label: { vi: 'Lộ trình Application Services', en: 'Application Services track' } },
    { href: '/use-cases/accelerate-content-delivery/', label: { vi: 'Use case: tăng tốc nội dung', en: 'Use case: accelerate content delivery' } },
    { href: '/blog/', label: { vi: 'Blog hub', en: 'Blog hub' } },
  ],
  diagramSlugs: ['distributed-web-performance-architecture'],
};
