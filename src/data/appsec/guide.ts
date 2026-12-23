export const t = (vi: string, en: string, km?: string) => ({ vi, en, km });
export const docs = 'https://developers.cloudflare.com/';
export const reference = 'https://bestpractice.pongpisit.com/';
export const sources = {
  phases: 'ruleset-engine/reference/phases-list/',
  order: 'waf/feature-interoperability/',
  skip: 'waf/custom-rules/skip/options/',
  ddos: 'ddos-protection/managed-rulesets/http/override-parameters/',
  tls: 'ssl/origin-configuration/ssl-modes/full-strict/',
  hsts: 'ssl/edge-certificates/additional-options/http-strict-transport-security/',
  origin: 'ssl/origin-configuration/authenticated-origin-pull/',
  managed: 'waf/managed-rules/reference/cloudflare-managed-ruleset/',
  owasp: 'waf/managed-rules/reference/owasp-core-ruleset/concepts/',
  tune: 'waf/managed-rules/waf-exceptions/',
  overrides: 'ruleset-engine/managed-rulesets/override-managed-ruleset/',
  events: 'waf/analytics/security-events/',
  analytics: 'waf/analytics/security-analytics/',
  release: 'waf/change-log/',
  sbfm: 'bots/get-started/super-bot-fight-mode/',
  bots: 'bots/get-started/bot-management/',
  botScore: 'bots/concepts/bot-score/',
  custom: 'waf/custom-rules/',
  geo: 'waf/custom-rules/use-cases/block-traffic-from-specific-countries/',
  verified: 'waf/custom-rules/use-cases/allow-traffic-from-verified-bots/',
  lists: 'waf/tools/lists/custom-lists/',
  admin: 'waf/custom-rules/use-cases/site-admin-only-known-ips/',
  account: 'waf/account/custom-rulesets/create-api/',
  score: 'waf/detections/attack-score/',
  credentials: 'waf/detections/leaked-credentials/',
  uploads: 'waf/detections/malicious-uploads/',
  jwtPolicy: 'api-shield/security/jwt-validation/api/',
  api: 'api-shield/plans/',
  schema: 'api-shield/security/schema-validation/',
  jwt: 'api-shield/security/jwt-validation/',
  mtls: 'api-shield/security/mtls/',
  sequence: 'api-shield/security/sequence-mitigation/',
  scripts: 'client-side-security/',
  rate: 'waf/rate-limiting-rules/',
  params: 'waf/rate-limiting-rules/parameters/',
  cost: 'waf/rate-limiting-rules/request-rate/',
  logs: 'logs/logpush/logpush-job/datasets/zone/firewall_events/',
  terraform: 'terraform/additional-configurations/waf-managed-rulesets/',
  fields: 'ruleset-engine/rules-language/fields/reference/',
  operators: 'ruleset-engine/rules-language/operators/',
  functions: 'ruleset-engine/rules-language/functions/',
  actions: 'ruleset-engine/rules-language/actions/',
  normalize: 'rules/normalization/',
  detect: 'waf/detections/',
  challenges: 'cloudflare-challenges/challenge-types/challenge-pages/',
  gateway: 'cloudflare-one/traffic-policies/',
  cache: 'cache/concepts/cache-responses/',
  access: 'cloudflare-one/access-controls/policies/',
};
export type Source = keyof typeof sources;
export const link = (source: Source) => docs + sources[source];
export const title = t('AppSec Best Practices', 'AppSec Best Practices', 'AppSec Best Practices');
export const intro = t(
  'Chọn biện pháp bảo vệ cho từng luồng truy cập, thử quy tắc WAF và kiểm tra trước khi chặn.',
  'Choose protections for each traffic flow, test WAF rules and review their impact before blocking.',
);
export const stages = [
  {
    id: 'foundation',
    name: t('Nền tảng', 'Foundation'),
    days: '1–7',
    goal: t(
      'Kiểm tra đường đi đến máy chủ gốc và bảo vệ các luồng chính.',
      'Secure the origin and keep essential traffic working.',
    ),
  },
  {
    id: 'enterprise',
    name: t('Chính sách Enterprise', 'Enterprise'),
    days: '8–30',
    goal: t(
      'Dùng dữ liệu thực để điều chỉnh ngưỡng và ngoại lệ.',
      'Tune thresholds and exceptions with production evidence.',
    ),
  },
  {
    id: 'advanced',
    name: t('Bảo vệ chuyên sâu', 'Advanced'),
    days: '31–90',
    goal: t(
      'Kiểm soát API, bot, tệp tải lên và mã phía trình duyệt.',
      'Cover APIs, automation, uploads and browser scripts.',
    ),
  },
];
export const phases = [
  [
    'HTTP DDoS',
    'ddos_l7',
    t(
      'Cấu hình bảo vệ DDoS lớp 7. Mức nhạy mặc định là High.',
      'Configure L7 protection. High is the default sensitivity.',
    ),
  ],
  [
    'Custom rules',
    'http_request_firewall_custom',
    t('Kiểm tra đường dẫn, danh sách IP và điểm bot.', 'Check paths, IP lists and bot scores.'),
  ],
  [
    'Rate limiting',
    'http_ratelimit',
    t('Đối chiếu bộ đếm. Một số điều kiện cần phản hồi.', 'Check counters. Some increments need a response.'),
  ],
  [
    'Managed Rules',
    'http_request_firewall_managed',
    t('Áp dụng các bộ quy tắc và ngoại lệ đã chọn.', 'Apply deployed rulesets and their exceptions.'),
  ],
  [
    'Super Bot Fight Mode',
    'http_request_sbfm',
    t('Xử lý theo nhóm bot nếu đang dùng SBFM.', 'Apply category actions where SBFM is active.'),
  ],
] as const;
const check = (id: string, source: Source, vi: string, en: string) => ({ id, source, ...t(vi, en) });
export const checklist = [
  [
    check(
      'tls',
      'tls',
      'Bật proxy DNS. Chọn Full (strict) sau khi kiểm tra chuỗi chứng chỉ, tên máy và hạn dùng tại origin.',
      'Proxy the DNS record. Verify origin certificate trust, hostname and expiry before selecting Full (strict).',
    ),
    check(
      'https',
      'hsts',
      'Kiểm tra máy khách với TLS 1.2+ và chuyển hướng HTTPS. Thử HSTS với thời hạn ngắn trước khi áp dụng cho tên miền con.',
      'Test TLS 1.2+ clients and HTTPS redirects. Stage HSTS with a short lifetime before including subdomains.',
    ),
    check(
      'origin',
      'origin',
      'Buộc xác thực AOP tại origin. Kiểm tra từng hostname với SNI đúng qua IPv4 và IPv6, thử cả khi có và khi thiếu chứng chỉ khách.',
      'Enforce Authenticated Origin Pulls at the origin. Verify each hostname with correct SNI over IPv4 and IPv6, with and without the required client certificate.',
    ),
    check(
      'ddos',
      'ddos',
      'Giữ High cho HTTP DDoS. Ghi nhận lưu lượng hợp lệ bị chặn trước khi chỉnh từng quy tắc.',
      'Keep HTTP DDoS at High. Document legitimate matches before overriding an individual rule.',
    ),
    check(
      'managed',
      'managed',
      'Kiểm tra phạm vi, trạng thái và hành động thực tế của Managed Rules. Hẹn ngày kết thúc thử nghiệm Log.',
      'Verify Managed Rules scope, status and effective actions. Set a date to end any Log trial.',
    ),
    check(
      'crs',
      'owasp',
      'Nếu dùng OWASP, thử riêng mức PL1, ngưỡng Medium và kiểm tra từng quy tắc đóng góp điểm.',
      'For optional OWASP CRS, test PL1 and Medium separately and inspect contributing matches.',
    ),
    check(
      'login',
      'rate',
      'Đo đăng nhập lúc thường và cao điểm. Kiểm tra lại bộ đếm, NAT và các lần thử lại.',
      'Measure normal and peak sign-ins. Check counters against shared IPs and retries.',
    ),
    check(
      'traffic',
      'sbfm',
      'Thử tìm kiếm, sitemap, tệp tĩnh, thanh toán, giám sát, ứng dụng di động và Tunnel sau mỗi lần đổi chính sách bot hoặc quốc gia.',
      'Retest indexing, sitemaps, assets, payments, monitoring, mobile clients and Tunnel after each bot or geography change.',
    ),
    check(
      'events',
      'events',
      'Đối chiếu Security Analytics và Events hằng ngày. Kiểm tra lịch phát hành WAF và bản vá CVE riêng.',
      'Compare Security Analytics with Events daily. Track WAF releases separately from vendor patches.',
    ),
  ],
  [
    check(
      'attack',
      'score',
      'Lưu mẫu theo đường dẫn, Ray ID, thời gian và tỷ lệ chặn nhầm trước khi đổi từ Log sang Block.',
      'Record route, Ray IDs, timestamps and false positives before promoting attack scores from Log to Block.',
    ),
    check(
      'exceptions',
      'tune',
      'Thu hẹp ngoại lệ theo ID, host và đường dẫn. Ghi lý do, người phụ trách, ngày hết hạn và cách hoàn tác.',
      'Limit exceptions by ID, host and path. Record a reason, owner, expiry and rollback procedure.',
    ),
    check(
      'credentials',
      'credentials',
      'Bật phát hiện thông tin rò rỉ. Kiểm tra riêng biểu mẫu, API và vị trí tùy chỉnh.',
      'Enable leaked credential detection. Test forms, APIs and any custom detection locations separately.',
    ),
    check(
      'failed',
      'params',
      'Chọn mã phản hồi thực tế của lần đăng nhập lỗi. Kiểm tra khi origin đổi Host.',
      'Count the real login failure response. Verify increments when Origin Rules rewrite Host.',
    ),
    check(
      'zones',
      'account',
      'Thử trên một zone Enterprise. Kiểm tra phạm vi triển khai và danh sách IP văn phòng, đối tác.',
      'Pilot on one Enterprise zone. Verify deployment scope and office and partner IP lists.',
    ),
    check(
      'siem',
      'logs',
      'Kiểm tra dữ liệu Logpush http_requests và firewall_events trong SIEM trong 24 giờ, gồm Ray ID, ID quy tắc và điểm khi có.',
      'Check 24 hours of http_requests and firewall_events in your SIEM for Ray IDs, rule IDs and available scores.',
    ),
    check(
      'overrides',
      'overrides',
      'Kiểm tra thứ tự ưu tiên của ghi đè theo quy tắc, thẻ và toàn bộ ruleset sau mỗi đợt cập nhật.',
      'Recheck override priority after releases. Individual rules take precedence over tags, then ruleset defaults.',
    ),
  ],
  [
    check(
      'bot',
      'bots',
      'Kiểm tra điểm bot theo host, phương thức và trang trình duyệt. Xác nhận lại khách hàng và đối tác.',
      'Inspect bot scores by host, method and browser route. Retest customers and partners.',
    ),
    check(
      'counter',
      'cost',
      'Kiểm tra định danh thiếu, trùng, rỗng và tiêu đề chi phí từ origin.',
      'Test missing, duplicate and empty identifiers and the cost header from the origin.',
    ),
    check(
      'schema',
      'schema',
      'Kiểm kê endpoint và thử schema với yêu cầu hợp lệ, kể cả phiên bản ứng dụng cũ.',
      'Inventory endpoints and replay valid payloads, including older app versions, against the schema.',
    ),
    check(
      'sequence',
      'sequence',
      'Kiểm tra JWT hoặc mTLS, phân quyền tại ứng dụng và thứ tự gọi API theo phiên.',
      'Verify JWT or mTLS, application authorization and API sequencing within sessions.',
    ),
    check(
      'uploads',
      'uploads',
      'Xác định cách xử lý tệp độc hại, mã hóa, quét lỗi hoặc quét chưa đủ.',
      'Define outcomes for malicious, encrypted, failed and partially scanned uploads.',
    ),
    check(
      'scripts',
      'scripts',
      'Xem báo cáo CSP trước khi giới hạn nguồn script và kết nối.',
      'Review CSP reports before enforcing script and connection allowlists.',
    ),
    check(
      'routes',
      'normalize',
      'Thử đường dẫn quản trị, biểu mẫu, dấu gạch chéo, chữ hoa và các trường hợp ngoài phạm vi.',
      'Retest admin and form paths, trailing slashes, casing and routes outside the scope.',
    ),
    check(
      'rollback',
      'terraform',
      'Lưu phiên bản quy tắc, ngoại lệ và giới hạn trong Terraform. Thử khôi phục cấu hình trước đó.',
      'Version rules, exceptions and limits in Terraform. Rehearse restoring the previous configuration.',
    ),
  ],
];
