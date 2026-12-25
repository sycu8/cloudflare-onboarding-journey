import type { LocalizedString } from '../i18n/types';

// Keyed by spreadsheet feature ID so filtering and reordering cannot mix up explanations.
export const planExplanations: Record<string, LocalizedString> = {
  'globally-load-balanced-cdn': {
    vi: 'Mạng phân phối nội dung (CDN) đưa yêu cầu đến điểm phục vụ phù hợp để người dùng tải trang nhanh hơn.',
    en: 'The content delivery network routes each request to a suitable location to speed up page loads.',
  },
  'static-content-caching': {
    vi: 'Lưu bản sao ảnh, tệp CSS và JavaScript gần người xem để giảm số lần tải từ máy chủ gốc.',
    en: 'Stores copies of images, CSS and JavaScript near visitors to reduce requests to your origin.',
  },
  'cache-bypass-on-cookie': {
    vi: 'Bỏ qua bộ nhớ đệm khi có cookie bạn chỉ định, chẳng hạn cookie đăng nhập, để mỗi người thấy đúng nội dung của mình.',
    en: 'Skips the cache when a chosen cookie is present, for example to show signed-in visitors their own account details.',
  },
  'custom-cache-keys': {
    vi: 'Cho phép lưu nhiều phiên bản của cùng một URL, chẳng hạn bản tiếng Việt và tiếng Anh, dựa trên thông tin trong yêu cầu.',
    en: 'Lets one URL have different cached versions based on request details, such as the visitor’s language.',
  },
  'min-cache-ttl-expiry-edge': {
    vi: 'Khoảng thời gian ngắn nhất bạn có thể đặt để Cloudflare coi bản lưu là còn mới trước khi cần kiểm tra lại.',
    en: 'The shortest freshness period you can set for a copy cached on Cloudflare’s network.',
  },
  'min-cache-ttl-expiry-browser': {
    vi: 'Khoảng thời gian ngắn nhất bạn có thể đặt để trình duyệt dùng lại bản lưu mà chưa cần kiểm tra với máy chủ.',
    en: 'The shortest time you can tell a browser to reuse a cached copy before checking with the server.',
  },
  'client-max-upload-size-mb': {
    vi: 'Dung lượng dữ liệu tối đa cho một yêu cầu tải lên qua Cloudflare, tính bằng MB. Máy chủ của bạn có thể đặt giới hạn thấp hơn.',
    en: 'The maximum size in MB of one upload request through Cloudflare. Your server may have a lower limit.',
  },
  'tcp-turbo': {
    vi: 'Tự điều chỉnh cách truyền dữ liệu qua kết nối TCP để trang web tải nhanh hơn.',
    en: 'Automatically tunes TCP connections to speed up data transfers.',
  },
  'instant-full-cache-purge': {
    vi: 'Xóa toàn bộ bản lưu của một tên miền trên mạng Cloudflare. Các lần truy cập tiếp theo có thể làm tăng tải cho máy chủ gốc.',
    en: 'Clears all cached content for a zone. Subsequent visits may temporarily increase traffic to your origin.',
  },
  'cache-purge-by-tag': {
    vi: 'Xóa các bản lưu có cùng nhãn, chẳng hạn mọi trang liên quan đến một sản phẩm vừa đổi giá.',
    en: 'Clears cached items with the same tag, such as all pages for a product whose price just changed.',
  },
  'cache-purge-by-host': {
    vi: 'Xóa bản lưu theo tên máy chủ, chẳng hạn chỉ xóa nội dung của shop.example.com và giữ nguyên phần còn lại.',
    en: 'Clears cached content for one hostname, such as shop.example.com, while leaving other hosts untouched.',
  },
  'prioritized-ip-ranges': {
    vi: 'Dùng các dải IP được ưu tiên định tuyến cho lưu lượng của ứng dụng.',
    en: 'Routes application traffic through IP ranges that receive routing priority.',
  },
  'prefetching-urls': {
    vi: 'Nạp trước vào bộ nhớ đệm những tài nguyên người xem có thể cần ở bước tiếp theo để giảm thời gian chờ.',
    en: 'Loads likely next resources into the cache ahead of time to reduce waiting.',
  },
  'argo-smart-routing': {
    vi: 'Dựa vào tình trạng mạng theo thời gian thực để chọn đường truyền nhanh hơn đến máy chủ gốc, tránh các tuyến đang tắc nghẽn.',
    en: 'Uses live network conditions to find faster paths to your origin and avoid congestion.',
  },
  'tiered-caching': {
    vi: 'Khi một điểm phục vụ chưa có nội dung, Cloudflare sẽ hỏi tầng bộ nhớ đệm phía trên trước khi gửi yêu cầu đến máy chủ gốc.',
    en: 'Checks an upper cache tier for missing content before sending a request to your origin.',
  },
  'load-balancing': {
    vi: 'Chia lưu lượng giữa nhiều máy chủ và có thể chuyển sang máy chủ dự phòng khi một máy gặp sự cố.',
    en: 'Distributes traffic across servers and can switch to a backup if one fails.',
  },
  'global-load-balancing-geo-based-routing': {
    vi: 'Đưa người dùng ở từng khu vực đến nhóm máy chủ bạn chọn, chẳng hạn phục vụ khách châu Á từ Singapore.',
    en: 'Sends visitors in each region to a chosen server pool, for example routing Asian visitors to Singapore.',
  },
  'load-balancing-health-checks': {
    vi: 'Định kỳ kiểm tra phản hồi của máy chủ để bộ cân bằng tải biết máy nào còn có thể nhận yêu cầu.',
    en: 'Periodically tests server responses so the load balancer knows which servers can take requests.',
  },
  'china-network': {
    vi: 'Phục vụ nội dung từ các điểm mạng tại Trung Quốc đại lục để giảm độ trễ cho người truy cập tại đây.',
    en: 'Serves content from locations in mainland China to reduce latency for visitors there.',
  },
  'stream': {
    vi: 'Cho phép tải video lên, lưu trữ và phát với chất lượng tự điều chỉnh theo tốc độ mạng của người xem.',
    en: 'Uploads, stores and encodes video for playback that adapts to the viewer’s connection.',
  },
  'stream-delivery': {
    vi: 'Lưu tạm và phân phối video qua mạng Cloudflare khi bạn đã có hệ thống lưu trữ và xử lý video riêng.',
    en: 'Caches and delivers video over Cloudflare’s network when you already handle storage and encoding.',
  },
  'accelerated-mobile-links-amp': {
    vi: 'Tính năng cũ giúp mở nhanh phiên bản AMP của trang được liên kết trên điện thoại. Cloudflare đã ngừng hỗ trợ AMP.',
    en: 'This former feature opened AMP versions of linked pages faster on mobile. Cloudflare has retired AMP support.',
  },
  'ipv6-http-2-spdy': {
    vi: 'IPv6 giúp thiết bị kết nối bằng địa chỉ thế hệ mới. HTTP/2 cho phép tải nhiều tài nguyên cùng lúc trên một kết nối và kế thừa công nghệ SPDY.',
    en: 'IPv6 supports a newer generation of IP addresses. HTTP/2 builds on SPDY to load multiple resources over one connection.',
  },
  'websockets': {
    vi: 'Giữ kết nối hai chiều giữa trình duyệt và máy chủ để nhận tin nhắn hoặc cập nhật tỷ số ngay khi có thay đổi.',
    en: 'Keeps a two-way connection open for live updates such as chat messages or sports scores.',
  },
  'async-javascript-loading-with-rocket-loader': {
    vi: 'Hoãn chạy JavaScript để người xem thấy nội dung trang sớm hơn trong lúc các đoạn mã tiếp tục tải.',
    en: 'Defers JavaScript execution so visitors can see page content sooner while scripts load.',
  },
  'image-optimization-with-polish': {
    vi: 'Tự nén ảnh để giảm dung lượng tải xuống mà bạn không cần chỉnh từng tệp gốc.',
    en: 'Automatically compresses images to reduce downloads without editing each original file.',
  },
  'image-resizing': {
    vi: 'Tạo các phiên bản ảnh có kích thước phù hợp với màn hình, chẳng hạn ảnh thu nhỏ cho danh sách sản phẩm.',
    en: 'Creates images sized for each display, such as thumbnails for a product listing.',
  },
  'mobile-optimization-cloudflare-mirage': {
    vi: 'Mirage từng hiển thị ảnh nhỏ trước rồi tải ảnh rõ hơn khi người xem cuộn đến. Cloudflare đã ngừng cung cấp tính năng này.',
    en: 'Mirage used to show previews and load full images as visitors scrolled. Cloudflare has retired this feature.',
  },
  'cname-setup': {
    vi: 'Cho phép đưa một số tên miền con qua Cloudflare trong khi vẫn quản lý DNS chính tại nhà cung cấp hiện tại.',
    en: 'Proxies selected hostnames through Cloudflare while keeping your existing authoritative DNS provider.',
  },
  'subdomain-zones-ltz': {
    vi: 'Tách một tên miền con thành vùng DNS riêng để nhóm phụ trách tự quản lý cấu hình của mình.',
    en: 'Makes a subdomain a separate DNS zone so its team can manage settings independently.',
  },
  'header-rewrites': {
    vi: 'Thêm, sửa hoặc xóa thông tin trong phần đầu yêu cầu hoặc phản hồi HTTP mà không cần sửa mã ứng dụng.',
    en: 'Adds, changes or removes HTTP request or response headers without changing application code.',
  },
  'key-value-storage-with-workers': {
    vi: 'Cho phép Workers lưu và tra cứu dữ liệu theo khóa, chẳng hạn tìm địa chỉ chuyển hướng dựa trên đường dẫn cũ.',
    en: 'Lets Workers look up stored values by key, such as finding a redirect destination from an old path.',
  },
  'unmetered-ddos-mitigation': {
    vi: 'Lọc lưu lượng tấn công làm quá tải dịch vụ (DDoS) mà không tính phí theo dung lượng tấn công được xử lý.',
    en: 'Filters distributed denial-of-service (DDoS) attacks without charging by the volume of attack traffic mitigated.',
  },
  'enterprise-ddos-mitigation': {
    vi: 'Cho phép tinh chỉnh cách phát hiện và xử lý DDoS theo đặc điểm lưu lượng của ứng dụng.',
    en: 'Lets you tune DDoS detection and mitigation to match your application’s traffic patterns.',
  },
  'true-client-ip-header': {
    vi: 'Gửi địa chỉ IP của người truy cập đến máy chủ gốc qua trường True-Client-IP để hệ thống có thể ghi nhận đúng nguồn truy cập.',
    en: 'Passes the visitor’s IP to your origin in the True-Client-IP header for accurate logging.',
  },
  'cloudflare-access-basic': {
    vi: 'Kiểm tra danh tính trước khi cho phép người dùng mở ứng dụng nội bộ, chẳng hạn trang quản trị.',
    en: 'Checks a user’s identity before allowing access to an internal application such as an admin portal.',
  },
  'cloudflare-access-premium': {
    vi: 'Mở rộng kiểm soát truy cập cho tổ chức có nhiều người dùng, chẳng hạn yêu cầu cả tài khoản hợp lệ và thiết bị đạt chuẩn.',
    en: 'Extends access controls for larger teams, for example requiring both an approved identity and a compliant device.',
  },
  'mutual-tls': {
    vi: 'Máy khách và máy chủ cùng xác minh chứng chỉ của nhau, giúp API chỉ nhận kết nối từ các ứng dụng được cấp chứng chỉ hợp lệ.',
    en: 'The client and server verify each other’s certificates so an API can restrict connections to approved clients.',
  },
  'spectrum-for-tcp-udp': {
    vi: 'Đưa kết nối TCP hoặc UDP qua Cloudflare để bảo vệ các dịch vụ ngoài web, chẳng hạn máy chủ trò chơi.',
    en: 'Proxies TCP or UDP traffic through Cloudflare to protect non-web services such as game servers.',
  },
  'static-ips-anycast-your-own-ip': {
    vi: 'Cho phép dùng IP cố định hoặc quảng bá dải IP của bạn từ nhiều điểm trên mạng Cloudflare để giữ nguyên địa chỉ dịch vụ.',
    en: 'Uses fixed addresses or announces your own IP range from multiple Cloudflare locations to keep service addresses stable.',
  },
  'deploy-intelligence-to-identify-new-threats': {
    vi: 'Kết hợp tín hiệu từ nhiều nguồn để nhận diện sớm địa chỉ IP và hành vi có dấu hiệu tấn công mới.',
    en: 'Combines signals from multiple sources to identify IP addresses and behavior associated with emerging threats.',
  },
  'reputation-based-threat-protection': {
    vi: 'Dựa vào lịch sử hoạt động của địa chỉ IP để nhận biết và kiểm tra kỹ hơn những lượt truy cập đáng ngờ.',
    en: 'Uses an IP address’s activity history to identify requests that warrant closer checks.',
  },
  'comment-spam-protection': {
    vi: 'Giúp hạn chế các chương trình tự động đăng bình luận rác trên website.',
    en: 'Helps reduce junk comments posted by automated programs.',
  },
  'content-scraping-protection': {
    vi: 'Giúp nhận biết và hạn chế bot tự động sao chép hàng loạt bài viết, giá bán hoặc dữ liệu trên trang.',
    en: 'Helps identify and limit bots that copy articles, prices or other site data in bulk.',
  },
  'api-protection-api-shield': {
    vi: 'Giúp phát hiện các API đang hoạt động và kiểm tra xem yêu cầu gửi đến có đúng cấu trúc mà API quy định hay không.',
    en: 'Discovers active API endpoints and checks incoming requests against the expected API structure.',
  },
  'page-shield': {
    vi: 'Theo dõi mã JavaScript và các kết nối trong trình duyệt để phát hiện thay đổi đáng ngờ, chẳng hạn mã lạ trên trang thanh toán.',
    en: 'Monitors browser scripts and connections for suspicious changes, such as an unexpected script on a checkout page.',
  },
  'domain-protection': {
    vi: 'Yêu cầu xác minh riêng trước khi thay đổi thông tin quan trọng như chủ sở hữu hoặc máy chủ DNS của tên miền.',
    en: 'Requires additional verification before sensitive changes such as updates to domain ownership or nameservers.',
  },
  'ddos-alerts': {
    vi: 'Gửi thông báo khi Cloudflare phát hiện tấn công DDoS để đội vận hành biết dịch vụ nào cần theo dõi.',
    en: 'Notifies your team when Cloudflare detects a DDoS attack so they know which service to monitor.',
  },
  'spectrum-ddos-protection-for-ssh-minecraft': {
    vi: 'Lọc lưu lượng tấn công DDoS trước khi đến dịch vụ quản trị từ xa qua SSH hoặc máy chủ trò chơi Minecraft.',
    en: 'Filters DDoS traffic before it reaches SSH remote administration services or Minecraft servers.',
  },
  'spectrum-ddos-protection-for-rdp': {
    vi: 'Giúp bảo vệ kết nối máy tính từ xa qua RDP trước các đợt tấn công gây quá tải.',
    en: 'Helps protect Remote Desktop Protocol (RDP) connections from DDoS attacks.',
  },
  'advanced-bot-management': {
    vi: 'Đánh giá khả năng mỗi yêu cầu đến từ bot để bạn áp dụng quy tắc riêng cho từng loại lưu lượng.',
    en: 'Scores how likely each request is to come from a bot so you can apply different traffic rules.',
  },
  'captcha-js-challenge': {
    vi: 'Yêu cầu trình duyệt thực hiện bước xác minh tự động hoặc có tương tác trước khi cho truy cập.',
    en: 'Asks the browser to complete an automatic or interactive check before granting access.',
  },
  'bot-fight-mode': {
    vi: 'Tự động phát hiện và đưa ra thử thách cho các bot phổ biến nhằm hạn chế truy cập tự động không mong muốn.',
    en: 'Automatically challenges common bots to discourage unwanted automated visits.',
  },
  'super-bot-fight-mode': {
    vi: 'Cho phép chọn cách xử lý theo nhóm bot, chẳng hạn chặn bot tự động và cho phép công cụ tìm kiếm đã xác minh.',
    en: 'Lets you choose actions for different bot categories, such as allowing verified search crawlers while blocking unwanted automation.',
  },
  'dns-firewall': {
    vi: 'Đứng trước máy chủ DNS hiện có để lọc tấn công DDoS và lưu tạm câu trả lời, giúp giảm tải cho máy chủ.',
    en: 'Shields your existing DNS servers from DDoS traffic and caches replies to reduce their workload.',
  },
  'universal-ssl-certificate': {
    vi: 'Cloudflare tự cấp và gia hạn chứng chỉ để trình duyệt kết nối HTTPS với các tên miền được hỗ trợ.',
    en: 'Cloudflare issues and renews certificates automatically for HTTPS connections to covered hostnames.',
  },
  'keyless-ssl': {
    vi: 'Cho phép Cloudflare xử lý kết nối HTTPS trong khi khóa riêng của chứng chỉ vẫn nằm trên hệ thống bạn kiểm soát.',
    en: 'Lets Cloudflare handle HTTPS connections while the certificate’s private key stays on systems you control.',
  },
  'bring-your-own-ssl-certificate-custom-ssl': {
    vi: 'Cho phép dùng chứng chỉ TLS do bạn tự chọn và tải lên để phục vụ HTTPS cho người truy cập.',
    en: 'Lets you upload a TLS certificate of your choice for visitor HTTPS connections.',
  },
  'cloudflare-for-saas': {
    vi: 'Cho phép khách hàng dùng tên miền riêng để truy cập dịch vụ của bạn, với HTTPS do Cloudflare hỗ trợ.',
    en: 'Lets customers use their own domains to access your service over HTTPS.',
  },
  'advanced-certificate-manager': {
    vi: 'Cho phép chọn tên miền cần bảo vệ và tùy chỉnh chứng chỉ, chẳng hạn chọn tổ chức cấp chứng chỉ phù hợp.',
    en: 'Lets you choose which hostnames to cover and customize certificate settings such as the issuing authority.',
  },
  'does-waf-need-to-be-contracted-separately-to-receive-access-to-waf-fea': {
    vi: 'Cho biết hợp đồng có yêu cầu đăng ký riêng dịch vụ tường lửa ứng dụng web (WAF) để sử dụng các tính năng liên quan hay không.',
    en: 'Indicates whether your contract needs a separate web application firewall (WAF) subscription for the listed capabilities.',
  },
  'number-of-custom-waf-rules': {
    vi: 'Số quy tắc tường lửa bạn có thể tự tạo, chẳng hạn yêu cầu xác minh khi có người truy cập trang quản trị.',
    en: 'How many firewall rules you can create, such as requiring a challenge for requests to the admin page.',
  },
  'security-analytics': {
    vi: 'Cho phép lọc và xem lưu lượng theo nguồn, đường dẫn hoặc hành động bảo mật để tìm dấu hiệu bất thường.',
    en: 'Filters traffic by source, path or security action to help you spot unusual activity.',
  },
  'free-managed-ruleset': {
    vi: 'Bộ quy tắc miễn phí giúp chặn các cuộc tấn công nhắm vào những lỗ hổng nghiêm trọng thường bị khai thác.',
    en: 'A free set of rules that helps block attacks on widely exploited, high-impact vulnerabilities.',
  },
  'cloudflare-managed-ruleset': {
    vi: 'Bộ quy tắc do Cloudflare cập nhật để phát hiện và ngăn các kiểu tấn công vào ứng dụng web.',
    en: 'A set of rules maintained by Cloudflare to detect and stop web application attacks.',
  },
  'owasp-core-ruleset': {
    vi: 'Bộ quy tắc OWASP cộng điểm các dấu hiệu bất thường trong yêu cầu để xác định khi nào cần xử lý.',
    en: 'OWASP rules add up suspicious signals in a request to determine when to take action.',
  },
  'waf-attack-score-machine-learning-detection': {
    vi: 'Dùng mô hình học máy để chấm điểm từng yêu cầu. Điểm càng thấp thì yêu cầu càng có khả năng là một cuộc tấn công.',
    en: 'Uses machine learning to score requests. Lower scores indicate a higher likelihood of attack.',
  },
  'exposed-credentials-check': {
    vi: 'Tính năng cũ kiểm tra xem tên đăng nhập và mật khẩu đã từng bị lộ hay chưa. Cloudflare hiện khuyến nghị dùng Leaked Credentials Detection.',
    en: 'This older check looks for previously exposed username and password pairs. Cloudflare now recommends Leaked Credentials Detection.',
  },
  'sensitive-data-detection': {
    vi: 'Tìm dấu hiệu dữ liệu nhạy cảm, chẳng hạn số thẻ thanh toán, trong nội dung ứng dụng trả về cho người dùng.',
    en: 'Looks for sensitive data such as payment card numbers in responses sent to visitors.',
  },
  'waf-content-scanning': {
    vi: 'Quét tệp tải lên để phát hiện mã độc và cho phép bạn đặt quy tắc xử lý tệp đáng ngờ.',
    en: 'Scans uploads for malware so you can define rules for suspicious files.',
  },
  'number-of-custom-lists-account-level': {
    vi: 'Số danh sách bạn có thể tạo trong tài khoản để dùng chung cho nhiều quy tắc, chẳng hạn danh sách IP của các văn phòng.',
    en: 'How many reusable lists your account can create, for example a list of office IP addresses shared by several rules.',
  },
  'managed-ip-lists': {
    vi: 'Danh sách IP do Cloudflare cập nhật để bạn dùng trong quy tắc, chẳng hạn danh sách địa chỉ IP có hoạt động đáng ngờ.',
    en: 'Cloudflare maintains these lists of IP addresses for use in rules, for example to identify suspicious sources.',
  },
  'rate-limiting-ip-based': {
    vi: 'Giới hạn số yêu cầu từ mỗi địa chỉ IP trong một khoảng thời gian để giảm tình trạng truy cập quá mức.',
    en: 'Limits how many requests each IP address can send in a given time to reduce excessive traffic.',
  },
  'rate-limiting-rules': {
    vi: 'Số quy tắc giới hạn tần suất bạn có thể tạo. Ví dụ, bạn có thể đặt ngưỡng riêng cho trang đăng nhập và API.',
    en: 'The number of rate limits you can define, for example separate thresholds for login requests and API calls.',
  },
  'advanced-rate-limiting': {
    vi: 'Cho phép đếm yêu cầu theo nhiều tiêu chí, chẳng hạn khóa API, để mỗi ứng dụng có hạn mức riêng dù dùng chung IP.',
    en: 'Counts requests by additional criteria such as an API key, so applications can have separate limits even when sharing an IP.',
  },
  'rate-limiting-counting-periods': {
    vi: 'Khoảng thời gian dùng để đếm yêu cầu. Với giới hạn 100 yêu cầu mỗi phút, khoảng đếm là 1 phút.',
    en: 'The time window used to count requests. For a limit of 100 requests per minute, the window is one minute.',
  },
  'rate-limiting-timeout-periods': {
    vi: 'Thời gian duy trì biện pháp xử lý sau khi vượt ngưỡng, chẳng hạn tạm chặn yêu cầu trong 10 phút.',
    en: 'How long an action stays in effect after a limit is exceeded, for example a ten-minute block.',
  },
  'account-level-waf': {
    vi: 'Cho phép quản lý chung quy tắc tường lửa cho nhiều tên miền trong cùng một tài khoản.',
    en: 'Manages shared firewall rules across multiple domains in one account.',
  },
  'user-agent-blocking-rules': {
    vi: 'Xử lý yêu cầu dựa trên tên trình duyệt hoặc phần mềm mà bên gửi tự khai báo trong trường User-Agent.',
    en: 'Applies actions based on the browser or software name the client reports in its User-Agent header.',
  },
  'zone-lockdown-rules': {
    vi: 'Giới hạn quyền truy cập vào một số URL cho những địa chỉ IP được phép, chẳng hạn chỉ mở trang quản trị cho mạng văn phòng.',
    en: 'Restricts selected URLs to approved IP addresses, for example limiting the admin page to the office network.',
  },
  'payload-inspection': {
    vi: 'Cho phép xem phần dữ liệu đã kích hoạt quy tắc WAF để tìm nguyên nhân khi một yêu cầu hợp lệ bị chặn.',
    en: 'Lets you inspect the part of a request that triggered a WAF rule to investigate false positives.',
  },
  'log-simulate-traffic-before-execute-testing-purpose': {
    vi: 'Ghi lại những yêu cầu khớp với quy tắc để bạn đánh giá tác động trước khi bật chế độ chặn.',
    en: 'Logs matching requests so you can assess the effect of a rule before enabling blocking.',
  },
  'global-anycast-dns': {
    vi: 'Nhiều máy chủ DNS cùng dùng một địa chỉ IP để mạng có thể chuyển truy vấn đến điểm phục vụ phù hợp.',
    en: 'Multiple DNS servers share an IP address so the network can route queries to a suitable location.',
  },
  'dnssec': {
    vi: 'Cho phép bên tra cứu DNS xác minh rằng câu trả lời đến từ đúng nguồn và không bị sửa trên đường truyền.',
    en: 'Lets DNS resolvers verify that answers are authentic and have not been altered in transit.',
  },
  'custom-nameservers': {
    vi: 'Cho phép dùng tên máy chủ DNS theo thương hiệu của bạn, chẳng hạn ns1.example.com.',
    en: 'Lets you use branded names for your DNS servers, such as ns1.example.com.',
  },
  'wildcard-dns-record': {
    vi: 'Dùng một bản ghi như *.example.com để trả lời cho nhiều tên miền con chưa có bản ghi riêng.',
    en: 'Uses one record such as *.example.com to answer for many subdomains without individual records.',
  },
  'wildcard-dns-record-proxy': {
    vi: 'Đưa lưu lượng web của các tên miền con khớp với bản ghi đại diện qua Cloudflare để áp dụng các tính năng bảo vệ và tăng tốc.',
    en: 'Routes web requests matching a wildcard DNS record through Cloudflare for protection and faster delivery.',
  },
  'secondary-dns': {
    vi: 'Đồng bộ bản ghi từ máy chủ DNS chính sang máy chủ phụ để có thêm nơi trả lời khi người dùng tra cứu tên miền.',
    en: 'Copies records from a primary DNS server to a secondary one so another server can answer queries.',
  },
  'waiting-room': {
    vi: 'Đưa khách truy cập vào hàng chờ ảo khi lượng người dùng tăng đột biến, chẳng hạn lúc mở bán vé.',
    en: 'Places visitors in a virtual queue during traffic spikes such as a ticket sale.',
  },
  'multi-user-administrative-access': {
    vi: 'Cho phép nhiều người cùng quản lý tài khoản Cloudflare bằng thông tin đăng nhập riêng của từng người.',
    en: 'Lets multiple people manage a Cloudflare account using their own logins.',
  },
  'role-based-access-control': {
    vi: 'Phân quyền theo vai trò, chẳng hạn cho phép nhóm kỹ thuật sửa DNS còn nhóm tài chính quản lý hóa đơn.',
    en: 'Assigns permissions by role, for example letting engineers edit DNS and finance staff manage billing.',
  },
  'read-only-user-access': {
    vi: 'Cho phép thành viên xem thông tin trong phạm vi được cấp quyền mà không thể sửa cấu hình.',
    en: 'Allows members to view authorized information without changing settings.',
  },
  'multi-org-setup': {
    vi: 'Giúp quản lý nhiều đơn vị trong cùng doanh nghiệp và tách phạm vi quản trị cho từng đơn vị.',
    en: 'Supports multiple organizational units with separate administration for each.',
  },
  'sso-support': {
    vi: 'Cho phép thành viên đăng nhập Cloudflare bằng tài khoản công ty thông qua hệ thống đăng nhập một lần (SSO).',
    en: 'Lets team members sign in to Cloudflare with their company identity using single sign-on (SSO).',
  },
  'cloudflare-api-access': {
    vi: 'Cho phép phần mềm đọc dữ liệu hoặc thay đổi cấu hình Cloudflare tự động, chẳng hạn cập nhật bản ghi DNS.',
    en: 'Lets software read data or automate configuration changes such as DNS record updates.',
  },
  'terraform-integration': {
    vi: 'Cho phép mô tả cấu hình Cloudflare bằng mã để nhóm có thể xem lại thay đổi và triển khai nhất quán trên nhiều môi trường.',
    en: 'Defines Cloudflare settings as code so teams can review changes and deploy them consistently across environments.',
  },
  'site-dns-analytics': {
    vi: 'Hiển thị số lượt yêu cầu web và truy vấn DNS để bạn theo dõi xu hướng truy cập tên miền.',
    en: 'Shows web requests and DNS queries so you can track traffic trends for a domain.',
  },
  'cache-analytics': {
    vi: 'Cho biết nội dung nào được trả từ bộ nhớ đệm và nội dung nào vẫn phải tải từ máy chủ gốc.',
    en: 'Shows which requests the cache serves and which still reach your origin.',
  },
  'site-analytics-resolution': {
    vi: 'Khoảng thời gian nhỏ nhất cho mỗi điểm trên biểu đồ truy cập. Khoảng càng ngắn, bạn càng dễ thấy các đợt tăng đột biến.',
    en: 'The smallest time interval represented by each chart point. Shorter intervals reveal brief traffic spikes.',
  },
  'dns-analytics-historical-time': {
    vi: 'Khoảng thời gian bạn có thể xem lại số liệu truy vấn DNS để so sánh trước và sau khi thay đổi cấu hình.',
    en: 'How far back you can review DNS query statistics to compare activity before and after a change.',
  },
  'firewall-analytics-historical-time': {
    vi: 'Khoảng thời gian bạn có thể xem lại hoạt động của tường lửa để điều tra những yêu cầu đã bị chặn.',
    en: 'How far back you can review firewall activity when investigating blocked requests.',
  },
  'load-balancing-analytics-historical-time': {
    vi: 'Khoảng thời gian bạn có thể xem lại cách lưu lượng được phân bổ giữa các nhóm máy chủ.',
    en: 'How far back you can review traffic distribution across server pools.',
  },
  'audit-logs': {
    vi: 'Ghi lại ai đã thay đổi cấu hình nào và vào lúc nào, giúp truy tìm nguyên nhân khi có sự cố.',
    en: 'Records who changed which settings and when to help trace the cause of an incident.',
  },
  'request-logs': {
    vi: 'Lưu thông tin từng yêu cầu web, chẳng hạn đường dẫn, thời điểm và mã phản hồi, để hỗ trợ tìm lỗi.',
    en: 'Records individual web requests, including the path, time and response status, to help troubleshoot errors.',
  },
  'waiting-room-analytics': {
    vi: 'Cho biết số người đang xếp hàng và thời gian chờ để bạn điều chỉnh lượng khách được vào trang.',
    en: 'Shows queue size and waiting times so you can adjust how many visitors enter the site.',
  },
  'iso-27001': {
    vi: 'Chứng nhận cho biết hệ thống quản lý an toàn thông tin của Cloudflare đã được đánh giá theo tiêu chuẩn ISO 27001.',
    en: 'Certification that Cloudflare’s information security management system has been assessed against ISO 27001.',
  },
  'soc-2-type-ii-soc-3': {
    vi: 'SOC 2 Type II đánh giá cách các biện pháp kiểm soát vận hành trong một giai đoạn. SOC 3 tóm tắt kết quả để công bố rộng rãi.',
    en: 'SOC 2 Type II evaluates how controls operate over time. SOC 3 summarizes the results for public use.',
  },
  'pci-dss-4-0-1': {
    vi: 'Tiêu chuẩn bảo vệ dữ liệu thẻ thanh toán. Tài liệu của Cloudflare giúp bạn xác định phần dịch vụ nằm trong phạm vi đánh giá.',
    en: 'A standard for protecting payment card data. Cloudflare’s documentation helps you identify which services the assessment covers.',
  },
  'ticket-support': {
    vi: 'Gửi yêu cầu hỗ trợ và theo dõi quá trình xử lý qua một mã yêu cầu riêng.',
    en: 'Opens a support ticket with a reference number so you can track its progress.',
  },
  'initial-ticket-support-response-time': {
    vi: 'Thời gian từ lúc gửi yêu cầu đến khi nhận phản hồi đầu tiên của đội hỗ trợ. Việc xử lý xong có thể mất lâu hơn.',
    en: 'Time from submitting a ticket to the first support reply. Resolving the issue can take longer.',
  },
  'chat-support': {
    vi: 'Trao đổi trực tiếp với nhân viên hỗ trợ qua cửa sổ trò chuyện để được hướng dẫn xử lý vấn đề.',
    en: 'Lets you discuss an issue with a support agent in a live chat.',
  },
  '24x7x365-emergency-phone-support': {
    vi: 'Cho phép gọi đội hỗ trợ bất cứ lúc nào khi có sự cố khẩn cấp, kể cả cuối tuần và ngày lễ.',
    en: 'Provides a phone line for emergencies at any hour, including weekends and holidays.',
  },
  'under-attack-support-engineer-for-magic-transit': {
    vi: 'Kỹ sư hỗ trợ đội vận hành xử lý tấn công DDoS đang diễn ra trên mạng được Magic Transit bảo vệ.',
    en: 'An engineer helps your team respond to an active DDoS attack on a network protected by Magic Transit.',
  },
  'uptime-sla': {
    vi: 'Tỷ lệ thời gian dịch vụ được cam kết hoạt động trong kỳ, tính theo điều kiện của thỏa thuận dịch vụ (SLA).',
    en: 'The percentage of time a service is committed to be available during a period under the service level agreement (SLA).',
  },
  'uptime-service-credits': {
    vi: 'Khoản có thể được khấu trừ vào phí dịch vụ nếu thời gian hoạt động thấp hơn mức cam kết và đáp ứng điều kiện hợp đồng.',
    en: 'A credit that may reduce your bill if availability falls below the commitment and the contract conditions are met.',
  },
  'customer-success-manager-led-onboarding-assistance': {
    vi: 'Người phụ trách khách hàng giúp bạn lập kế hoạch, xác định các bước cần làm và theo dõi tiến độ triển khai ban đầu.',
    en: 'A customer success manager helps plan your rollout, identify the first steps and track progress.',
  },
  'designated-customer-success-manager-and-solutions-engineer': {
    vi: 'Có đầu mối phụ trách khách hàng và kỹ sư giải pháp theo sát mục tiêu sử dụng và các vấn đề kỹ thuật của doanh nghiệp.',
    en: 'A designated customer success manager and solutions engineer work with your team on adoption goals and technical questions.',
  },
  'cloudflare-success-offering': {
    vi: 'Các gói hỗ trợ doanh nghiệp triển khai, vận hành và tối ưu cấu hình Cloudflare theo nhu cầu.',
    en: 'Service packages that provide different levels of help with rollout, operations and configuration reviews.',
  },
};
