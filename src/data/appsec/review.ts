import { t, type Source } from './guide';

const note = (source: Source, name: string, vi: string, en: string) => ({ source, name, ...t(vi, en) });
export const corrections = [
  note(
    'jwtPolicy',
    'A-11 · JWT',
    'Trong quy tắc xác thực JWT của API Shield, hành động chạy khi điều kiện sai. Dùng is_jwt_valid(...) để yêu cầu JWT hợp lệ. Thêm not sẽ đảo kết quả. Thử cả token hợp lệ, hết hạn và bị thiếu.',
    'An API Shield token validation rule acts when its policy is false. Require is_jwt_valid(...) directly. Negation reverses the outcome. Test valid, expired and absent tokens.',
  ),
  note(
    'phases',
    'ddos_l7',
    'Năm mục chỉ mô tả các tính năng bảo mật chính. ddos_l7 là vị trí cấu hình. API Shield, chuyển hướng và cache cũng có thể tham gia. Qua WAF chưa chắc đến origin.',
    'The five security entries are a partial view. ddos_l7 is a configuration phase. API Shield, redirects and caching can also participate. Passing WAF does not guarantee an origin fetch.',
  ),
  note(
    'origin',
    'AOP · TLS',
    'Một lỗi TLS khi truy cập bằng IP chưa chứng minh origin đã khóa. Kiểm tra từng host với đúng SNI và chứng chỉ khách. AOP toàn cục dùng chung chứng chỉ giữa các tài khoản.',
    'One TLS failure at a bare IP cannot establish origin isolation. Verify the intended hostname, SNI and client certificate requirements. Global AOP shares a certificate across accounts.',
  ),
  note(
    'functions',
    'cf.random_seed',
    'Mỗi yêu cầu có seed mới. Lấy mẫu 10% không đảm bảo cùng một người luôn ở cùng nhóm.',
    'Each request gets fresh randomness. A 10% sample does not keep a visitor in a stable cohort.',
  ),
  note(
    'uploads',
    'A-08 · A-09',
    'Khi bật, tính năng phát hiện kiểm tra lưu lượng đến trên toàn zone. Giới hạn đường dẫn áp dụng cho quy tắc xử lý. Các tệp dùng chung giới hạn 50 MB đầu của body.',
    'Enabled detection inspects incoming zone traffic. The path scopes the response rule. All files share the first 50 MB of the body.',
  ),
  note(
    'score',
    'E-03 · SQLi',
    'Với cùng thang điểm, điều kiện ≤15 hẹp hơn ≤20. Điểm SQLi khác điểm tổng hợp. So sánh mẫu thực trước khi kết luận quy tắc mạnh hơn.',
    'On the same scale ≤15 matches fewer values than ≤20. SQLi and combined scores are distinct. Compare observed matches before calling one policy stricter.',
  ),
];
export const setup = [
  note(
    'release',
    'WAF · CVE',
    'Xem lịch thay đổi thường vào thứ Hai hoặc thứ Ba. Tuần đầu thường chỉ Log, sau đó chuyển sang hành động dự kiến. Quy tắc cũ có thể vẫn chặn, bản khẩn cấp có thể bỏ qua thời gian chờ. Tra CVE trong Zero Wire và changelog, kiểm tra ID, last_updated, phạm vi, trạng thái và ngoại lệ. Vá riêng theo khuyến cáo nhà cung cấp.',
    'Check Monday or Tuesday releases. A typical seven-day Log trial precedes the intended action. Existing protection may remain active and emergency changes can ship sooner. Compare Zero Wire and the changelog by CVE. Verify rule ID, last_updated, scope, status and exceptions. Apply the vendor patch independently.',
  ),
  note(
    'managed',
    'Managed Rules',
    'Security → Settings → Web application exploits. Free có bộ Free Managed Ruleset. Từ Pro có Cloudflare Managed Ruleset và OWASP. Thử Log nếu gói hỗ trợ rồi khôi phục Default. Kiểm tra cả quy tắc bị tắt.',
    'Security → Settings → Web application exploits. Free includes the Free Managed Ruleset. Pro and above add Cloudflare Managed Ruleset and OWASP. End any supported Log trial by restoring Default. Inspect disabled rules too.',
  ),
  note(
    'sbfm',
    'Bot Fight Mode · SBFM',
    'Security → Settings → Bot traffic. Bot Fight Mode không thể bỏ qua bằng Skip. SBFM có trên Pro trở lên khi chưa dùng Bot Management. Giữ Allow cho bot đã xác minh khi cần lập chỉ mục. Với Tunnel giữ Definitely automated ở Allow. Thử riêng JS Detections, tệp tĩnh và WordPress loopback.',
    'Security → Settings → Bot traffic. Skip cannot exempt Bot Fight Mode. SBFM starts at Pro without Bot Management. Keep indexing bots allowed. With Tunnel, keep Definitely automated on Allow. Test JS Detections, static assets and WordPress loopback separately.',
  ),
  note(
    'bots',
    'Bot Management',
    'Tiện ích Enterprise thay SBFM. Kiểm tra cập nhật mô hình, Bot Analytics và cảnh báo. Tạo quy tắc riêng theo điểm trong Security → Security rules → Create rule → Custom rules.',
    'Enterprise add-on replacing SBFM. Review model updates, Bot Analytics and alerts. Configure score actions in Security → Security rules → Create rule → Custom rules.',
  ),
  note(
    'detect',
    'WAF · Enterprise',
    'Điểm số cần Enterprise, Business chỉ có nhóm điểm. Mọi gói có phát hiện mật khẩu bị lộ, từ Pro có kiểm tra cặp thông tin. Quét mã độc khi tải lên cần mua thêm.',
    'Numeric scores require Enterprise. Business exposes the class. Password leak detection spans all plans and pair detection starts at Pro. Upload scanning requires a separate Enterprise add-on.',
  ),
  note(
    'api',
    'API Shield',
    'Kiểm kê endpoint, thử schema rồi chọn JWT, mTLS và kiểm soát chuỗi gọi theo nhu cầu. Hạn mức endpoint và schema phụ thuộc gói. Xác minh quyền dùng từng tính năng API Shield, kể cả khi đã dùng mTLS.',
    'Discover and save operations, trial schema validation, then assess JWT, mTLS and sequence mitigation. Endpoint and schema limits vary by plan. Confirm API Shield entitlements independently of mTLS.',
  ),
  note(
    'scripts',
    'Client-Side Security',
    'Mọi gói theo dõi script. Từ Business có theo dõi kết nối và cookie. Advanced bổ sung phát hiện mã độc, cảnh báo thay đổi mã và quy tắc CSP.',
    'All plans monitor scripts. Business adds connection and cookie visibility. Advanced adds malicious script detection, code change alerts and content security rules.',
  ),
  note(
    'skip',
    'Skip',
    'ruleset chỉ bỏ phần còn lại của bộ hiện tại. phase áp dụng ở zone. phases có thể bỏ qua rate limiting, Managed Rules hoặc SBFM, kể cả ở zone nếu đặt từ tài khoản. products áp dụng cho các mục riêng như bic, hot, securityLevel, uaBlock và zoneLockdown. Không dùng Skip cho DDoS.',
    'ruleset skips the rest of the current set. Current phase skip is zone-only. Named phases can bypass rate limits, Managed Rules and SBFM at both levels from an account rule. products covers separate checks such as bic, hot, securityLevel, uaBlock and zoneLockdown. DDoS cannot be skipped.',
  ),
  note(
    'events',
    'Security Events',
    'Lọc theo Ray ID, host, đường dẫn, thời gian và dịch vụ. Đối chiếu với nhật ký ứng dụng. Thu hẹp ngoại lệ theo ID gây lỗi, thử lại rồi gỡ ngoại lệ khi hết hạn.',
    'Filter by Ray ID, host, path, time and service. Correlate application logs. Scope exceptions to the responsible ID, retest and retire expired exceptions.',
  ),
];
export const community = 'https://github.com/ThreatDefence/agentic-attack-detections/';
export const snapshot = 'd92540965c397444af9853718c8bb48daa073496';
export const signals = [
  note(
    'custom',
    'AG-01 · ARTEX',
    'Đối chiếu User-Agent tự khai với tần suất và tuyến truy cập.',
    'Correlate framework user agents with frequency and route.',
  ),
  note(
    'custom',
    'AG-02 · AI',
    'Ghi nhận đường dẫn cấu hình, tiêu đề và dấu hiệu thăm dò. Gỡ tệp riêng khỏi web.',
    'Review configuration paths, headers and probe indicators. Remove private files from public hosting.',
  ),
  note(
    'jwtPolicy',
    'AG-03 · JWT',
    'Mẫu chuỗi chỉ là tín hiệu. Xác thực token theo A-11.',
    'Treat unsigned-token string patterns as hints. Enforce validation with A-11.',
  ),
  note(
    'challenges',
    'AG-04 · Scanner',
    'Xác minh lịch kiểm thử được phép trước khi thử thách trình duyệt.',
    'Check authorized scans before a browser challenge.',
  ),
  note(
    'lists',
    'AG-05 · IP',
    'Xem xét thời hạn và mạng dùng chung của IP được báo cáo.',
    'Review expiry and shared hosting for reported addresses.',
  ),
  note(
    'fields',
    'AG-06 · CyberStrikeAI',
    'Kiểm tra quyền đọc body và khả năng bị cắt. Không ghi nội dung nhạy cảm.',
    'Check body access and truncation for suspicious requests. Avoid logging sensitive payloads.',
  ),
  note(
    'verified',
    'AG-07 · AI readers',
    'Đối chiếu trong SIEM vì tác nhân đọc trang có thể hợp lệ.',
    'Correlate page readers in the SIEM. Legitimate use is common.',
  ),
  note(
    'custom',
    'AG-08 · Hermes',
    'Kiểm tra truy cập thư mục kết quả và quyền tại máy chủ.',
    'Investigate result directory access and origin permissions.',
  ),
  note(
    'access',
    'AG-09 · WSUS',
    'Giới hạn dịch vụ quản trị và đồng bộ cho máy được phép. Kiểm tra đường cập nhật.',
    'Limit administration and sync to authorized systems. Retest legitimate updates.',
  ),
];
export const feeds = [
  ['ThreatDefence · IPv4 / IPv6 / domains / URLs / User-Agent', community + 'tree/' + snapshot + '/feeds'],
  ['Spamhaus DROP · IPv4 / IPv6', 'https://www.spamhaus.org/blocklists/do-not-route-or-peer/'],
  ['Feodo Tracker · C2', 'https://feodotracker.abuse.ch/blocklist/'],
  ['IPsum · IP', 'https://github.com/stamparm/ipsum'],
  ['HaGeZi · DNS', 'https://github.com/hagezi/dns-blocklists#tif'],
  ['ai.robots.txt · Crawlers', 'https://github.com/ai-robots-txt/ai.robots.txt'],
  ['MISP Warninglists', 'https://github.com/MISP/misp-warninglists'],
  ['UT1 · Domains / URLs', 'https://github.com/olbat/ut1-blacklists'],
  ['URLhaus · Malware', 'https://urlhaus.abuse.ch/api/'],
  ['OpenPhish · Phishing', 'https://openphish.com/phishing_feeds.html'],
];
