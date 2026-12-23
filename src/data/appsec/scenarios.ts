import { t, type Source } from './guide';
const site = 'http.host eq "www.example.com"';
const path = 'http.request.uri.path';
const login = site + ' and ' + path + ' eq "/login"';
const read = 'http.request.method in {"GET" "HEAD"}';
const post = 'http.request.method eq "POST"';
const publicRead =
  read +
  ' and (' +
  path +
  ' in {"/" "/robots.txt" "/sitemap.xml"} or starts_with(' +
  path +
  ', "/catalog/") or starts_with(' +
  path +
  ', "/assets/"))';
const crawler = 'cf.client.bot and cf.verified_bot_category eq "Search Engine Crawler" and ' + publicRead;
const abroad = site + ' and ip.src.country ne "VN"';
const api = 'http.host eq "api.example.com"';
const cert = 'cf.tls_client_auth.cert_verified and not cf.tls_client_auth.cert_revoked';
const browser =
  'http.request.method eq "GET" and not cf.bot_management.verified_bot and not cf.bot_management.static_resource';
const appBot = 'cf.bot_management.score ge 1 and cf.bot_management.score lt 30';
const upload = api + ' and ' + post + ' and ' + path + ' eq "/upload"';
const admin = site + ' and (' + path + ' eq "/admin" or starts_with(' + path + ', "/admin/"))';
const scenario = (
  id: string,
  source: Source,
  vi: string,
  en: string,
  detailVi: string,
  detailEn: string,
  expression = '',
  action = 'Review',
) => ({ id, source, title: t(vi, en), detail: t(detailVi, detailEn), expression, action });
export const scenarios = [
  scenario(
    'F-01',
    'custom',
    'Tệp cấu hình nội bộ',
    'Private configuration files',
    'Chặn tệp nhạy cảm và gỡ chúng khỏi thư mục web.',
    'Block accidental downloads and remove the files from the web root.',
    site + ' and ' + path + ' in {"/.env" "/.git/config"}',
    'Block',
  ),
  scenario(
    'F-02',
    'rate',
    'Lượt gửi đăng nhập',
    'Sign-in submissions',
    'Thử 10 lượt/IP/60 giây khi gói hỗ trợ. Kiểm tra lưu lượng từ mạng dùng chung.',
    'Trial 10 per IP in 60 seconds where supported. Check shared office traffic.',
    login + ' and ' + post,
    'Rate limit',
  ),
  scenario(
    'F-03',
    'skip',
    'Giám sát tình trạng',
    'Health checks',
    'Chỉ bỏ qua SBFM cho IP giám sát đã xác nhận. Giữ nguyên WAF.',
    'Skip only SBFM for trusted monitoring addresses. Retain WAF checks.',
    site + ' and ' + path + ' eq "/health" and ' + read + ' and ip.src in $monitors',
    'Skip SBFM',
  ),
  scenario(
    'F-04',
    'managed',
    'Bộ quy tắc Cloudflare',
    'Cloudflare Managed Ruleset',
    'Kiểm tra Default cho cả hành động và trạng thái. Ép Enabled có thể bật cả quy tắc mặc định tắt.',
    'Check Default for both action and status. Forcing Enabled can activate rules disabled by default.',
  ),
  scenario(
    'F-04B',
    'owasp',
    'Đánh giá OWASP',
    'OWASP trial',
    'Bắt đầu PL1 và Medium (40). Kiểm tra lỗi chặn nhầm khi tải tệp.',
    'Begin with PL1 and Medium (40). Check legitimate uploads for false positives.',
  ),
  scenario(
    'F-05',
    'verified',
    'Cửa hàng nội địa và bot tìm kiếm',
    'Domestic store with search indexing',
    'Cho bot tìm kiếm đã xác thực đọc trang công khai. Nhóm này gồm nhiều nhà cung cấp.',
    'Preserve public reads by verified search crawlers. The category includes multiple providers.',
    abroad + ' and not (' + crawler + ')',
    'Block',
  ),
  scenario(
    'F-06',
    'verified',
    'Mở rộng cho bot đã xác thực',
    'Broader verified bot access',
    'Chỉ mở rộng khi các nhóm bot khác cần đọc tài nguyên công khai.',
    'Use only if other verified bot categories also need public assets.',
    abroad + ' and not (cf.client.bot and ' + publicRead + ')',
    'Block',
  ),
  scenario(
    'F-07',
    'geo',
    'Giới hạn toàn zone',
    'Zone-wide country policy',
    'Rủi ro cao kể cả với webhook và nhân viên đi công tác. Chỉ áp dụng khi mọi host có cùng yêu cầu.',
    'High impact for webhooks and traveling staff. Require a common policy across every host.',
    'ip.src.country ne "VN"',
    'Block',
  ),
  scenario(
    'F-08',
    'geo',
    'Cổng thành viên',
    'Member portal',
    'Giới hạn một hostname, giữ website chính mở. Xác thực người dùng riêng.',
    'Limit a single host. Keep public pages reachable and verify identity separately.',
    'http.host eq "members.example.com" and ip.src.country ne "VN"',
    'Block',
  ),
  scenario(
    'F-09',
    'lists',
    'Thanh toán và tìm kiếm',
    'Payments and indexing',
    'Dùng IP do đối tác xác nhận. Luôn xác thực chữ ký callback tại ứng dụng.',
    'Use provider-confirmed networks. Validate callback signatures in the application.',
    abroad +
      ' and not ((' +
      crawler +
      ') or (' +
      post +
      ' and ' +
      path +
      ' eq "/payment/callback" and ip.src in $payments))',
    'Block',
  ),
  scenario(
    'F-10',
    'geo',
    'Giới hạn đặt hàng',
    'Domestic orders',
    'Giữ trang xem hàng và luồng hoàn tiền hoạt động.',
    'Keep browsing and refund flows accessible.',
    abroad + ' and ' + post + ' and ' + path + ' eq "/orders"',
    'Block',
  ),
  scenario(
    'F-11',
    'admin',
    'Mạng văn phòng',
    'Office network',
    'Kiểm tra VPN dự phòng và xác thực đa yếu tố.',
    'Verify backup VPN egress and enforce MFA.',
    'http.host eq "staff.example.com" and not (ip.src in $staff)',
    'Block',
  ),
  scenario(
    'F-12',
    'custom',
    'Danh mục chỉ đọc',
    'Read-only catalog',
    'Xác nhận yêu cầu CORS trước khi giới hạn phương thức.',
    'Check CORS preflight before restricting methods.',
    api + ' and ' + path + ' eq "/products" and not (http.request.method in {"GET" "HEAD" "OPTIONS"})',
    'Block',
  ),
  scenario(
    'F-13',
    'params',
    'Xác thực OTP lỗi',
    'Failed OTP verification',
    'Đếm theo IP với cùng phạm vi và mã lỗi thực tế như 401. Giới hạn theo tài khoản ở ứng dụng.',
    'Repeat the scope in the IP counter with the actual failure status, such as 401. Limit per account in the app.',
    api + ' and ' + path + ' eq "/otp" and ' + post,
    'Rate limit',
  ),
  scenario(
    'E-01',
    'score',
    'Điểm tấn công thấp',
    'Low attack scores',
    'Enterprise có thể thử ngưỡng 20. Xem mẫu hợp lệ trước khi chặn. Business dùng cf.waf.score.class eq "attack".',
    'Trial 20 on Enterprise. Review legitimate matches before blocking. On Business use cf.waf.score.class eq "attack".',
    site + ' and cf.waf.score le 20',
    'Block',
  ),
  scenario(
    'E-02',
    'challenges',
    'Cập nhật tài khoản trên web',
    'Browser account changes',
    'Chỉ thử với biểu mẫu trình duyệt. Loại trừ ứng dụng gửi JSON và AJAX.',
    'Use only on browser form navigation. Exclude JSON and AJAX clients.',
    site + ' and ' + post + ' and ' + path + ' eq "/account/save" and cf.waf.score in {21..50}',
    'Managed Challenge',
  ),
  scenario(
    'E-03',
    'score',
    'Điểm SQLi cho API',
    'API SQLi score',
    'Trên cùng thang điểm SQLi, ngưỡng 15 khớp ít điểm hơn 20. Đánh giá riêng với điểm tổng hợp.',
    'A SQLi cutoff of 15 matches fewer scores than 20 on that vector. Evaluate it separately from the global score.',
    api + ' and starts_with(' + path + ', "/v1/") and cf.waf.score.sqli le 15',
    'Block',
  ),
  scenario(
    'E-04',
    'credentials',
    'Cặp thông tin đã rò rỉ',
    'Leaked sign-in pairs',
    'Bật phát hiện trước. Dùng MFA và khôi phục tài khoản khi cần.',
    'Enable detection first. Add MFA and account recovery where needed.',
    login + ' and ' + post + ' and cf.waf.credential_check.username_and_password_leaked',
    'Managed Challenge',
  ),
  scenario(
    'E-05',
    'params',
    'Đăng nhập thất bại',
    'Failed sign-ins',
    'Đếm theo IP. Lặp lại biểu thức và thêm and http.response.code eq 401 nếu ứng dụng dùng 401.',
    'Group by IP. Repeat the filter and append and http.response.code eq 401 if that denotes failure.',
    login + ' and ' + post,
    'Rate limit',
  ),
  scenario(
    'E-06',
    'mtls',
    'Đồng bộ đối tác',
    'Partner sync',
    'Giới hạn ngoại lệ SBFM theo chứng chỉ đối tác đã xác thực. Nếu có nhiều CA, kiểm tra cả CA như A-16.',
    'Scope the SBFM exception to authorized certificates. With multiple CAs, also check the issuer as in A-16.',
    api + ' and ' + post + ' and ' + path + ' eq "/sync" and ' + cert + ' and ip.src in $partners',
    'Skip SBFM',
  ),
  scenario(
    'E-07',
    'owasp',
    'Điều chỉnh OWASP',
    'Tuning CRS',
    'Tăng PL để thêm quy tắc. Ngưỡng High 25 nhạy hơn Medium 40 và Low 60. Mỗi lần thay một tham số.',
    'Higher PL adds rules. High 25 is more sensitive than Medium 40 or Low 60. Change one setting per trial.',
  ),
  scenario(
    'E-08',
    'account',
    'Triển khai nhiều zone',
    'Multi-zone rollout',
    'Đặt điều kiện vào quy tắc execute ở cấp tài khoản. Xác minh tập zone và thứ tự trước khi nhân rộng.',
    'Use an account entry point execute rule. Verify the selected zones and ordering before expanding.',
    '(' + site + ') and cf.zone.plan eq "ENT"',
    'Execute',
  ),
  scenario(
    'E-09',
    'overrides',
    'Ngoại lệ theo ID',
    'Rule overrides',
    'Tra ID gây chặn nhầm. Ưu tiên chỉnh quy tắc cụ thể và kiểm tra thẻ ảnh hưởng cả quy tắc tương lai.',
    'Find the offending ID. Prefer a specific override and review tag changes that can affect future rules.',
  ),
  scenario(
    'A-01',
    'bots',
    'Bot đã xác minh',
    'Verified automation',
    'Đối chiếu bot cần thiết với hoạt động tìm kiếm và giám sát.',
    'Compare crawler and monitoring activity with your expected clients.',
    site + ' and cf.bot_management.verified_bot',
    'Log',
  ),
  scenario(
    'A-02',
    'botScore',
    'Tự động hóa tại trang đăng nhập',
    'Automated login visits',
    'Điểm 1 biểu thị tự động. Kiểm tra trình quản lý mật khẩu.',
    'Score 1 indicates automation. Check password manager behavior.',
    login + ' and ' + browser + ' and cf.bot_management.score eq 1',
    'Log',
  ),
  scenario(
    'A-03',
    'botScore',
    'Lượt truy cập có thể tự động',
    'Likely automated visits',
    'Xem riêng điểm 2–29. Không tính điểm 0 vì chưa đánh giá.',
    'Review 2–29 separately. Exclude uncomputed score 0.',
    login + ' and ' + browser + ' and cf.bot_management.score in {2..29}',
    'Log',
  ),
  scenario(
    'A-04',
    'bots',
    'Trang thanh toán',
    'Checkout navigation',
    'Theo dõi tỷ lệ hoàn tất mua hàng. Tách API thanh toán.',
    'Watch conversion and keep payment APIs separate.',
    site + ' and ' + path + ' eq "/checkout" and ' + browser + ' and ' + appBot,
    'Managed Challenge',
  ),
  scenario(
    'A-05',
    'params',
    'Hạn mức cho khóa API',
    'API key budget',
    'Xác thực khóa trước tác vụ tốn tài nguyên. So sánh RL-05, RL-07 và RL-08.',
    'Authenticate the key before expensive work. Compare RL-05, RL-07 and RL-08.',
  ),
  scenario(
    'A-06',
    'params',
    'Phiên Clearance',
    'Clearance refresh',
    'Dùng UUID ổn định khi cookie đổi. Ghép RL-16 với RL-17 để xử lý giá trị thiếu.',
    'Use the stable UUID across refreshes. Pair RL-16 and RL-17 to handle missing values.',
  ),
  scenario(
    'A-07',
    'cost',
    'Chi phí GraphQL',
    'GraphQL cost',
    'Origin trả điểm theo truy vấn. So sánh ngân sách theo khóa hoặc theo phiên ở RL-30 và RL-31.',
    'Have the origin score each query. Compare the key and session budgets in RL-30 and RL-31.',
  ),
  scenario(
    'A-08',
    'uploads',
    'Tệp có mã độc',
    'Malicious files',
    'Bật phát hiện cho zone. Giới hạn quy tắc chặn theo đường dẫn. Các tệp dùng chung 50 MB đầu của body.',
    'Enable zone-wide detection. Scope the blocking rule to the path. Files share the first 50 MB of the body.',
    upload + ' and cf.waf.content_scan.has_malicious_obj',
    'Block',
  ),
  scenario(
    'A-09',
    'uploads',
    'Kết quả quét chưa rõ',
    'Inconclusive scans',
    'Log chỉ ghi nhận sự kiện. Thiết lập cách ly hoặc kiểm tra tệp tại ứng dụng trước khi chấp nhận.',
    'Log only records the match. Arrange quarantine or review in the application before accepting the file.',
    upload +
      ' and (cf.waf.content_scan.has_encrypted_obj or cf.waf.content_scan.truncated or cf.waf.content_scan.has_failed)',
    'Log',
  ),
  scenario(
    'A-10',
    'schema',
    'Hợp đồng OpenAPI',
    'OpenAPI contract',
    'Lưu endpoint và kiểm tra phiên bản schema. Free, Pro và Business chỉ có Block nên hãy thử trên staging. Enterprise có thể bắt đầu với Log.',
    'Save endpoints and check schema versions. Free, Pro and Business support only Block, so test on staging. Enterprise can start with Log.',
  ),
  scenario(
    'A-11',
    'jwtPolicy',
    'Xác thực JWT',
    'JWT validation',
    'API Shield chạy Log hoặc Block khi điều kiện sai. Không thêm not. Thay ID và giới hạn theo endpoint. Kiểm tra quyền tại ứng dụng.',
    'API Shield JWT validation acts on false. Keep this requirement positive. Replace the configuration ID, scope to endpoints and authorize in the app.',
    'is_jwt_valid("<TOKEN_CONFIGURATION_ID>")',
    'JWT validation',
  ),
  scenario(
    'A-12',
    'scripts',
    'Nguồn script được phép',
    'Browser resource policy',
    'Lập danh sách script và kết nối. Thử chế độ chỉ báo cáo trước khi áp dụng CSP trên trang thanh toán.',
    'Inventory scripts and connections. Use report-only before enforcing CSP on payment pages.',
  ),
  scenario(
    'A-13',
    'admin',
    'Ranh giới trang quản trị',
    'Admin route boundaries',
    'Thử /admin, /admin/ và /administrator. Đối chiếu chuẩn hóa đường dẫn với origin.',
    'Test /admin, /admin/ and /administrator. Match normalization to your origin.',
    admin + ' and not (ip.src in $staff)',
    'Block',
  ),
  scenario(
    'A-14',
    'geo',
    'Biểu mẫu theo vùng',
    'Regional forms',
    'Chỉ giới hạn thao tác gửi. Giữ nguyên trang thông tin.',
    'Restrict submission only. Keep the landing page open.',
    abroad + ' and ' + post + ' and ' + path + ' eq "/signup"',
    'Block',
  ),
  scenario(
    'A-15',
    'lists',
    'Quốc gia và mạng nhân viên',
    'Staff location and network',
    'Yêu cầu cả hai điều kiện. Luôn kiểm tra danh tính.',
    'Require both conditions and authenticate staff separately.',
    admin + ' and not (ip.src.country eq "VN" and ip.src in $staff)',
    'Block',
  ),
  scenario(
    'A-16',
    'mtls',
    'Xác thực chứng chỉ đối tác',
    'Partner certificate issuer',
    'Mọi gói dùng được CA do Cloudflare quản lý. Tải CA riêng lên cần Enterprise. Thay SKI, kiểm tra thu hồi và phân quyền từng đối tác tại ứng dụng.',
    'All plans support a Cloudflare-managed CA. Uploading a custom CA requires Enterprise. Replace the issuer SKI, test revocation and authorize each partner in the app.',
    api +
      ' and ' +
      path +
      ' eq "/sync" and not (' +
      cert +
      ' and cf.tls_client_auth.cert_issuer_ski eq "<ISSUER_SKI>")',
    'Block',
  ),
  scenario(
    'A-17',
    'custom',
    'Phương thức và kiểu JSON',
    'Method and JSON media type',
    'Ví dụ endpoint POST chỉ nhận application/json. Kiểm tra charset và OPTIONS nếu có.',
    'Strict POST endpoint accepting application/json. Test charset parameters and preflight separately.',
    api +
      ' and ' +
      path +
      ' eq "/submit" and not (' +
      post +
      ' and not http.request.headers.truncated and len(http.request.headers["content-type"]) eq 1 and lower(http.request.headers["content-type"][0]) eq "application/json")',
    'Block',
  ),
  scenario(
    'A-18',
    'functions',
    'Tham số xuất dữ liệu',
    'Export query arguments',
    'Yêu cầu đúng một format hợp lệ. Xử lý giải mã đồng nhất tại máy chủ.',
    'Require one accepted format. Keep decoding consistent at the server.',
    api +
      ' and ' +
      path +
      ' eq "/export" and not (has_key(http.request.uri.args, "format") and len(http.request.uri.args["format"]) eq 1 and http.request.uri.args["format"][0] in {"csv" "json"})',
    'Block',
  ),
  scenario(
    'A-19',
    'functions',
    'Giới hạn số dòng JSON',
    'Nested report limits',
    'Cần quyền đọc body. Xác thực lại tại origin kể cả khi body bị cắt.',
    'Requires body access. Revalidate at origin, including truncated bodies.',
    api +
      ' and ' +
      post +
      ' and ' +
      path +
      ' eq "/reports" and (http.request.body.truncated or not (coalesce(lookup_json_integer(http.request.body.raw, "report", "rows"), 0) in {1..500} and coalesce(lookup_json_string(http.request.body.raw, "report", "format"), "") in {"csv" "json"}))',
    'Block',
  ),
  scenario(
    'A-20',
    'botScore',
    'Kết hợp hai điểm rủi ro',
    'Two signals on search',
    'Đánh giá cả điểm bot và WAF trên trang tìm kiếm HTML.',
    'Require both bot and WAF signals on an HTML search page.',
    site + ' and ' + path + ' eq "/search" and ' + browser + ' and ' + appBot + ' and cf.waf.score in {21..50}',
    'Managed Challenge',
  ),
  scenario(
    'A-21',
    'params',
    'Nhập dữ liệu không hợp lệ',
    'Rejected imports',
    'Advanced Rate Limiting. Đếm theo host và IP, lặp lại phạm vi kèm mã 422 nếu phù hợp.',
    'Advanced Rate Limiting. Group by host and IP. Repeat the scope with status 422 where appropriate.',
    api + ' and ' + post + ' and starts_with(' + path + ', "/imports/")',
    'Rate limit',
  ),
];
