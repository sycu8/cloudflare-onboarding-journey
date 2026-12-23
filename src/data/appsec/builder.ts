import { t, type Source } from './guide';
import { supports, type Plan } from './plans';

type Preset = {
  name: ReturnType<typeof t>;
  tier: Plan;
  path: string;
  source: Source;
  advice: ReturnType<typeof t>;
  action: 'Block' | 'Managed Challenge';
  condition: (value: string) => string;
};

export const presets = {
  admin: {
    name: t('Giới hạn quản trị theo IP', 'Restrict admin access by IP'),
    tier: 'Free',
    path: '/admin',
    source: 'admin',
    advice: t(
      'Tạo danh sách IP trước. Kiểm tra VPN chính và dự phòng, rồi thử cả địa chỉ trong và ngoài danh sách. Vẫn yêu cầu đăng nhập và MFA.',
      'Create the IP list first. Test both VPN exits and addresses inside and outside the list. Keep sign-in and MFA enabled.',
    ),
    action: 'Block',
    condition: (list: string) => 'not (ip.src in $' + list + ')',
  },
  readonly: {
    name: t('API chỉ đọc', 'Read-only API'),
    tier: 'Free',
    path: '/api/catalog',
    source: 'custom',
    advice: t(
      'Xác nhận API chỉ cần GET, HEAD và OPTIONS. Kiểm tra CORS và quyền tại ứng dụng trước khi chặn ghi.',
      'Confirm only GET, HEAD and OPTIONS are needed. Test CORS and application authorization before blocking writes.',
    ),
    action: 'Block',
    condition: () => 'not (http.request.method in {"GET" "HEAD" "OPTIONS"})',
  },
  leaked: {
    name: t('Đăng nhập web bị rò rỉ', 'Leaked browser sign-ins'),
    tier: 'Pro',
    path: '/login',
    source: 'credentials',
    advice: t(
      'Bật phát hiện thông tin bị lộ. Chỉ thử thách biểu mẫu điều hướng trên trình duyệt. Loại trừ ứng dụng di động, API và AJAX.',
      'Enable leaked credential detection. Challenge only browser form navigation. Keep mobile, API and AJAX traffic separate.',
    ),
    action: 'Managed Challenge',
    condition: () => 'http.request.method eq "POST" and cf.waf.credential_check.username_and_password_leaked',
  },
  attack: {
    name: t('Nhóm điểm tấn công', 'Attack score class'),
    tier: 'Business',
    path: '/api/orders',
    source: 'score',
    advice: t(
      'Nhóm attack gồm điểm 1–20. Kiểm tra yêu cầu hợp lệ theo đường dẫn và loại máy khách trước khi chặn.',
      'The attack class covers scores 1–20. Review legitimate matches by path and client type before blocking.',
    ),
    action: 'Block',
    condition: () => 'cf.waf.score.class eq "attack"',
  },
  score: {
    name: t('Ngưỡng điểm WAF', 'Numeric WAF threshold'),
    tier: 'Enterprise',
    path: '/api/orders',
    source: 'score',
    advice: t(
      'Dùng 20 làm mốc thử nghiệm. Ngưỡng thấp hơn thu hẹp tập điểm khớp. Kiểm tra mẫu trong Security Events.',
      'Trial 20 first. A lower cutoff matches a narrower range. Review samples in Security Events.',
    ),
    action: 'Block',
    condition: (value: string) => 'cf.waf.score le ' + value,
  },
  sqli: {
    name: t('Ngưỡng SQLi', 'SQLi threshold'),
    tier: 'Enterprise',
    path: '/api/reports',
    source: 'score',
    advice: t(
      '15 là ví dụ cho SQLi. Đo riêng tỷ lệ chặn nhầm cho API này trước khi áp dụng. Điểm tổng hợp dùng mô hình khác.',
      '15 is an example for SQLi. Measure false positives on this API independently of the combined WAF score.',
    ),
    action: 'Block',
    condition: (value: string) => 'cf.waf.score.sqli le ' + value,
  },
  bot: {
    name: t('Bot Management · trang web', 'Bot Management · browser page'),
    tier: 'Enterprise',
    path: '/checkout',
    source: 'bots',
    advice: t(
      'Cần Bot Management. Kiểm tra từng nhóm điểm 1 và 2–29, giữ luồng thanh toán API tách biệt. Không dùng thử thách cho webhook.',
      'Requires Bot Management. Review scores 1 and 2–29 separately. Separate payment APIs and keep challenges off webhooks.',
    ),
    action: 'Managed Challenge',
    condition: () =>
      'http.request.method eq "GET" and cf.bot_management.score in {1..29} and not cf.bot_management.verified_bot and not cf.bot_management.static_resource',
  },
  upload: {
    name: t('Quét tệp độc hại', 'Malicious uploads'),
    tier: 'Enterprise',
    path: '/upload',
    source: 'uploads',
    advice: t(
      'Cần tiện ích Malicious uploads. Tính năng quét áp dụng cho toàn zone. Tạo chính sách riêng cho tệp mã hóa, lỗi quét hoặc vượt giới hạn 50 MB.',
      'Requires the Malicious uploads add-on. Scanning is zone-wide. Cover encrypted files, failed scans and bodies exceeding 50 MB separately.',
    ),
    action: 'Block',
    condition: () => 'cf.waf.content_scan.has_malicious_obj',
  },
} satisfies Record<string, Preset>;
export type PresetId = keyof typeof presets;

export function validateScope(host: string, path: string, subtree = false) {
  if (
    host.length > 253 ||
    !host.includes('.') ||
    !/^[a-z0-9.-]+$/i.test(host) ||
    host.split('.').some((part) => !part || part.length > 63 || part.startsWith('-') || part.endsWith('-')) ||
    /^\d+$/.test(host.split('.').at(-1)!)
  )
    return t(
      'Nhập hostname đầy đủ, không gồm giao thức, cổng hoặc đường dẫn.',
      'Use a full hostname without a scheme, port or path.',
    );
  if (
    !/^\/[A-Za-z0-9_.~/-]*$/.test(path) ||
    path.includes('//') ||
    /(?:^|\/)\.{1,2}(?:\/|$)/.test(path) ||
    path.length > 512 ||
    (subtree && path === '/')
  )
    return t(
      'Dùng đường dẫn đơn giản bắt đầu bằng /. Bỏ tham số, ký tự đặc biệt và phạm vi toàn website.',
      'Use a simple path starting with /. Omit query strings, special characters and site-wide subtrees.',
    );
}

export function buildRule(
  id: PresetId,
  plan: string,
  hostname: string,
  path: string,
  subtree: boolean,
  value: string,
) {
  const preset = presets[id];
  const host = hostname.trim().toLowerCase();
  if (!preset || !supports(plan, preset.tier))
    return { error: t('Chọn mẫu phù hợp với gói.', 'Choose a preset supported by the plan.') };
  const error = validateScope(host, path, subtree);
  if (error) return { error };
  if (id === 'admin' && !/^[a-z][a-z0-9_]{0,49}$/.test(value))
    return {
      error: t(
        'Tên danh sách bắt đầu bằng chữ thường, chỉ dùng a–z, 0–9 và dấu gạch dưới.',
        'Start the list name with a lowercase letter and use only a–z, 0–9 and underscores.',
      ),
    };
  if ((id === 'score' || id === 'sqli') && !/^(?:[1-9]|1\d|20)$/.test(value))
    return {
      error: t(
        'Công cụ này giới hạn ngưỡng thử nghiệm từ 1 đến 20.',
        'This builder limits trial thresholds to integers from 1 to 20.',
      ),
    };
  const base = subtree ? path.replace(/\/$/, '') : path;
  const exact = 'http.request.uri.path eq "' + base + '"';
  const route = subtree ? '(' + exact + ' or starts_with(http.request.uri.path, "' + base + '/"))' : exact;
  return {
    id,
    host,
    base,
    subtree,
    value,
    expression: ['http.host eq "' + host + '"', route, preset.condition(value)].join('\nand '),
  };
}
