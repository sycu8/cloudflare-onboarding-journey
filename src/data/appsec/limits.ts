import { t } from './guide';

const ip = 'ip.src',
  key = 'http.request.headers["x-api-key"]',
  session = 'http.request.cookies["session"]';
const cart = 'http.request.cookies["cart"]',
  mobile = 'http.request.headers["x-session-id"]';
const client = 'http.request.headers["x-client-id"]',
  sku = 'http.request.uri.args["sku"]';
const clearance = 'http.request.clearance.uuid',
  ja3 = 'cf.bot_management.ja3_hash',
  ja4 = 'cf.bot_management.ja4';
const claims = 'http.request.jwt.claims["<TOKEN_CONFIGURATION_ID>"][0]';
const subject = 'lookup_json_string(' + claims + ', "sub")',
  org = 'lookup_json_string(' + claims + ', "org", "id")';
const product = 'lookup_json_integer(http.request.body.raw, "sku")';
const op = 'lookup_json_string(http.request.body.raw, "operationName")';
const slot = 'http.request.body.form["slot"]',
  size = 'http.request.body.size';
const one = (field: string) => 'len(' + field + ') eq 1 and len(trim(' + field + '[0])) gt 0';
const header = (field: string) => 'not http.request.headers.truncated and ' + one(field);
const present = (value: string) => 'len(trim(coalesce(' + value + ', ""))) gt 0';
const body = 'not http.request.body.truncated and ';
const bot = 'not cf.bot_management.verified_bot and cf.bot_management.score in {1..29} and ';
const jwt = 'Advanced + API Shield',
  tls = 'Advanced + Bot Management',
  inspect = 'Advanced + WAF body';
type Options = {
  when?: string;
  count?: string;
  plan?: string;
  origin?: boolean;
  cost?: string;
  seconds?: number;
  budget?: number;
  host?: string;
  foldPath?: boolean;
};
function rule(n: number, vi: string, en: string, route: string, keys: string[], o: Options = {}) {
  const [method, path] = route.split(' ');
  const pathCheck = path.endsWith('*')
    ? (o.foldPath ? 'starts_with(lower(http.request.uri.path),' : 'starts_with(http.request.uri.path,') +
      ' "' +
      path.slice(0, -1) +
      '")'
    : 'http.request.uri.path eq "' + path + '"';
  const expression = [
    o.host ?? 'http.host eq "shop.example.com"',
    'http.request.method eq "' + method + '"',
    pathCheck,
    o.when,
  ]
    .filter(Boolean)
    .join(' and ');
  const id = 'RL-' + String(n).padStart(2, '0');
  const period = o.seconds ?? 60;
  const settings = {
    characteristics: ['cf.colo.id', ...keys],
    period,
    ...(o.cost
      ? { score_per_period: o.budget ?? 400, score_response_header_name: o.cost }
      : { requests_per_period: o.budget ?? 10 }),
    mitigation_timeout: period,
    requests_to_origin: !!(o.origin || o.cost || o.count?.includes('http.response.')),
    ...(o.count ? { counting_expression: expression + ' and ' + o.count } : {}),
  };
  return {
    id,
    title: t(vi, en),
    plan: o.plan ?? 'Advanced',
    keys,
    cost: o.cost,
    settings,
    json: JSON.stringify(
      { description: id + ' ' + en, enabled: false, action: 'log', expression, ratelimit: settings },
      null,
      2,
    ),
  };
}
const standard = { plan: 'Enterprise · IP' };
export const limits = [
  rule(1, 'Đặt hàng trong đợt giảm giá', 'Flash sale orders', 'POST /orders', [ip], standard),
  rule(2, 'Đăng ký qua mạng dùng chung', 'Signups behind shared NAT', 'POST /register', ['cf.unique_visitor_id'], {
    plan: 'Enterprise · NAT',
  }),
  rule(3, 'Lỗi truy cập trang sản phẩm', 'Rejected product reads', 'GET /products/*', [ip], {
    ...standard,
    when: 'not cf.bot_management.verified_bot',
    count: 'http.response.code in {403 404}',
    budget: 5,
    seconds: 180,
  }),
  rule(4, 'Ảnh phải lấy từ origin', 'Uncached thumbnails', 'GET /thumb/*', [ip], {
    ...standard,
    origin: true,
    budget: 100,
  }),
  rule(5, 'Khóa API thiếu hoặc trùng', 'Unusable API key fallback', 'POST /quotes', [ip], {
    ...standard,
    when:
      '(http.request.headers.truncated or not has_key(http.request.headers, "x-api-key") or not (' +
      one(key) +
      '))',
  }),
  rule(6, 'Thông báo đã xếp hàng', 'Queued reminders', 'POST /remind', [ip], {
    ...standard,
    count: 'http.response.code in {200 202} and http.response.headers["x-queued"][0] eq "1"',
  }),
  rule(7, 'Một khóa trên nhiều mạng', 'Partner key across networks', 'POST /quotes', [key], {
    when: header(key),
    budget: 100,
  }),
  rule(8, 'Tách theo IP và khóa', 'Separate each IP and key pair', 'POST /quotes', [ip, key], {
    when: header(key),
    budget: 40,
  }),
  rule(
    9,
    'Tệp tải về theo khách hàng',
    'Downloads by client and path',
    'GET /files/*',
    [client, 'http.request.uri.path'],
    { when: header(client), seconds: 600 },
  ),
  rule(10, 'Báo cáo theo người dùng JWT', 'Reports by JWT subject', 'POST /reports', [subject], {
    plan: jwt,
    when: present(subject),
    budget: 5,
  }),
  rule(11, 'Hạn mức cho tài khoản miễn phí', 'Free tier by verified user', 'POST /summary', [subject], {
    plan: jwt,
    when: present(subject) + ' and lookup_json_string(' + claims + ', "tier") eq "free"',
    budget: 5,
  }),
  rule(12, 'Tách người dùng theo tổ chức', 'Subjects within an organization', 'GET /statements', [org, subject], {
    plan: jwt,
    when: present(org) + ' and ' + present(subject),
  }),
  rule(13, 'Giữ chỗ khi đổi mạng', 'Mobile holds across IP changes', 'POST /holds', [mobile], {
    when: header(mobile),
  }),
  rule(14, 'Tra giá theo phiên', 'Price checks per session', 'GET /price', [session], {
    when: one(session),
    seconds: 120,
  }),
  rule(15, 'Mã giảm giá bị từ chối', 'Coupon failures per cart', 'POST /coupon', [cart], {
    when: one(cart),
    count: 'http.response.code in {400 422}',
    budget: 5,
    seconds: 180,
  }),
  rule(16, 'Thanh toán theo UUID', 'Checkout by clearance UUID', 'GET /checkout', [clearance], {
    when: clearance + ' ne ""',
    count: clearance + ' ne ""',
    budget: 100,
    seconds: 600,
  }),
  rule(17, 'Thiếu cookie hợp lệ', 'Missing clearance fallback', 'GET /checkout', [ip], {
    when: clearance + ' eq ""',
  }),
  rule(18, 'Danh mục theo JA3', 'Automated catalog visits by JA3', 'GET /catalog', [ja3], {
    plan: tls,
    when: bot + ja3 + ' ne ""',
  }),
  rule(19, 'Tìm kiếm theo JA4', 'Automated searches by JA4', 'GET /search', [ja4], {
    plan: tls,
    when: bot + ja4 + ' ne ""',
  }),
  rule(20, 'Tách JA4 theo địa chỉ', 'Separate a shared JA4 by IP', 'GET /search', [ip, ja4], {
    plan: tls,
    when: bot + ja4 + ' ne ""',
  }),
  rule(21, 'Mã hàng trong truy vấn', 'Product in query string', 'GET /price', [sku], {
    when: one(sku),
    seconds: 10,
    budget: 50,
  }),
  rule(22, 'Mã hàng trong JSON', 'Product in JSON body', 'POST /price', [product], {
    plan: inspect,
    when: body + product + ' gt 0',
    seconds: 10,
    budget: 50,
  }),
  rule(23, 'Thao tác GraphQL trong phiên', 'GraphQL operation per session', 'POST /graphql', [session, op], {
    plan: inspect,
    when: body + one(session) + ' and ' + present(op),
    seconds: 3600,
    budget: 100,
  }),
  rule(24, 'Khung giờ đặt lịch và IP', 'Form slot and visitor IP', 'POST /book', [slot, ip], {
    plan: inspect,
    when: body + one(slot),
  }),
  rule(25, 'Trang đăng nhập theo host', 'Login page views per tenant host', 'GET /login', ['http.host', ip], {
    host: 'http.host in {"a.example.com" "b.example.com"}',
    seconds: 600,
  }),
  rule(
    26,
    'Đăng ký dùng thử theo mạng',
    'Trials by country and ASN',
    'POST /trial',
    ['ip.src.country', 'ip.src.asnum'],
    { budget: 100 },
  ),
  rule(
    27,
    'Đường dẫn không phân biệt hoa thường',
    'Case-folded document paths',
    'GET /docs/*',
    [ip, 'lower(http.request.uri.path)'],
    { seconds: 600, foldPath: true },
  ),
  rule(
    28,
    'Nội dung xem trước lặp lại',
    'Repeated preview bodies',
    'POST /preview',
    [ip, 'http.request.body.raw'],
    { plan: inspect, when: body + size + ' in {1..4096}', seconds: 120 },
  ),
  rule(29, 'Tệp trùng kích thước', 'Repeated sizes, not total bytes', 'POST /upload', [ip, size], {
    plan: inspect,
    when: size + ' ge 1048576',
  }),
  rule(30, 'Chi phí GraphQL theo khóa', 'GraphQL cost per key', 'POST /graphql', [key], {
    when: header(key),
    cost: 'x-query-cost',
  }),
  rule(31, 'Chi phí theo phiên mua sắm', 'GraphQL cost per cart session', 'POST /graphql', [session], {
    when: one(session),
    cost: 'x-query-cost',
    seconds: 3600,
    budget: 1000,
  }),
  rule(32, 'Chi phí xuất dữ liệu theo tổ chức', 'Export cost by JWT tenant', 'POST /exports', [org], {
    plan: jwt,
    when: present(org),
    cost: 'x-export-cost',
  }),
  rule(33, 'Chi phí dựng ảnh theo IP', 'Anonymous rendering cost by IP', 'POST /render', [ip], {
    cost: 'x-render-cost',
  }),
];
