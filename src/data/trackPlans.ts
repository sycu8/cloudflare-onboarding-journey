import type { LocalizedString } from '../i18n/types';

type Text = LocalizedString | string;
const t = (vi: string, en: string): LocalizedString => ({ vi, en });
const local = (s: Text) => (typeof s === 'string' ? { vi: s, en: s } : s);
const yes = t('Có', 'Yes');
const no = t('Không', 'No');
const extra = t('Mua thêm', 'Add-on');
const separate = t('Đăng ký riêng', 'Separate subscription');

// Each tuple contains a feature, its documentation path and exactly one value per plan.
function comparison<const C extends readonly string[]>(
  columns: C,
  note: LocalizedString,
  rows: [Text, string, ...{ [K in keyof C]: Text }][],
) {
  return {
    columns,
    note,
    rows: rows.map(([feature, path, ...values]) => ({
      feature: local(feature),
      href: path.startsWith('https://') ? path : 'https://developers.cloudflare.com/' + path + '/',
      values: values.map(local),
    })),
  };
}

const basic = t('1 phòng cơ bản', '1 basic room');
const managed = 'Cloudflare Managed Ruleset';
const superBot = 'Super Bot Fight Mode';
const argo = 'Smart Shield + Argo';
const active = t('Luôn bật', 'Always on');

export const websitePlans = comparison(
  ['Free', 'Pro', 'Business', 'Enterprise'],
  t(
    'Mỗi tên miền có một gói riêng. Chọn tên tính năng để xem tài liệu, nhất là khi cần mua thêm hoặc kiểm tra hạn mức trong hợp đồng.',
    'Plans apply per domain. Select a feature for details on add-ons and contract limits.',
  ),
  [
    [
      t('Full setup và Universal SSL cho tên miền qua proxy', 'Full setup and Universal SSL for proxied domains'),
      'ssl/edge-certificates/universal-ssl',
      yes,
      yes,
      yes,
      yes,
    ],
    ['CNAME setup (partial)', 'dns/zone-setups/partial-setup', no, no, yes, yes],
    ['WAF Managed Rules', 'waf/managed-rules', 'Free Managed Ruleset', managed, managed, managed],
    [t('Số quy tắc WAF tùy chỉnh', 'WAF custom rules'), 'waf/custom-rules', '5', '20', '100', t('1.000', '1,000')],
    [
      t('Số quy tắc giới hạn tần suất', 'Rate limiting rules'),
      'waf/rate-limiting-rules',
      t('1 quy tắc, đếm trong 10 giây', '1 rule, 10-second window'),
      '2',
      '5',
      t('100 khi có Application Security, tùy hợp đồng', '100 with Application Security, subject to contract'),
    ],
    [
      t('Kiểm soát bot', 'Bot protection'),
      'bots/get-started/super-bot-fight-mode',
      'Bot Fight Mode',
      superBot,
      superBot,
      t('Super Bot Fight Mode hoặc mua thêm Bot Management', 'Super Bot Fight Mode or Bot Management add-on'),
    ],
    ['Cache Rules', 'cache/how-to/cache-rules', '10', '25', '50', '300'],
    [
      'Argo Smart Routing',
      'smart-shield/configuration/argo',
      argo,
      argo,
      argo,
      t('Theo gói Smart Shield', 'Depends on Smart Shield plan'),
    ],
    ['Cloudflare Images', 'images/pricing', separate, separate, separate, separate],
    [t('API Shield đầy đủ', 'Full API Shield suite'), 'api-shield/plans', no, no, no, extra],
    [
      t('mTLS với CA do Cloudflare quản lý', 'mTLS with a Cloudflare-managed CA'),
      'api-shield/security/mtls',
      yes,
      yes,
      yes,
      yes,
    ],
    ['Load Balancing', 'load-balancing/get-started/enable-load-balancing', extra, extra, extra, extra],
    [
      'Waiting Room',
      'waiting-room/plans',
      no,
      no,
      basic,
      t('1 phòng cơ bản, có thể mua thêm tính năng', '1 basic room, upgrades available'),
    ],
    [
      t('Chống DDoS cho lưu lượng qua proxy', 'DDoS protection for proxied traffic'),
      'ddos-protection/about',
      active,
      active,
      active,
      active,
    ],
  ],
);

export const developerPlans = comparison(
  ['Workers Free', 'Workers Paid'],
  t(
    'Workers tính theo tài khoản. Nâng gói tên miền lên Pro hay Business không tự nâng gói Workers. Riêng R2 tính theo dung lượng và số thao tác. Chọn tên dịch vụ để xem hạn mức.',
    'Workers is billed per account, independently of your domain plan. R2 is metered separately by storage and operations. Select a service to check its limits.',
  ),
  [
    [
      'Workers',
      'workers/platform/limits',
      t('100.000 yêu cầu mỗi ngày, 10 ms CPU mỗi yêu cầu', '100,000 requests a day, 10 ms CPU per request'),
      t(
        'Không giới hạn số yêu cầu mỗi ngày. Có thể đặt tối đa 5 phút CPU mỗi yêu cầu HTTP.',
        'No daily request cap. Set up to 5 minutes of CPU per HTTP request.',
      ),
    ],
    [
      'KV',
      'kv/platform/limits',
      t(
        '100.000 lượt đọc và 1.000 lượt ghi mỗi ngày, 1 GB lưu trữ',
        '100,000 reads and 1,000 writes a day, 1 GB storage',
      ),
      t('Không giới hạn lượt đọc theo ngày. Tính phí theo mức sử dụng.', 'No daily read limit. Billed by usage.'),
    ],
    [
      'D1',
      'd1/platform/pricing',
      t(
        'Mỗi ngày đọc 5 triệu dòng, ghi 100.000 dòng. Lưu trữ 5 GB.',
        '5 million rows read and 100,000 written daily. 5 GB storage.',
      ),
      t(
        'Mỗi tháng gồm 25 tỷ dòng đọc và 50 triệu dòng ghi. Phần vượt tính riêng.',
        '25 billion rows read and 50 million written per month included. Overage billed separately.',
      ),
    ],
    [
      'R2 Standard',
      'r2/pricing',
      t(
        'Đăng ký riêng. Mỗi tháng miễn phí 10 GB-tháng, 1 triệu thao tác loại A và 10 triệu loại B.',
        'Separate subscription. Monthly free tier of 10 GB-months, 1 million Class A and 10 million Class B operations.',
      ),
      t('Cùng hạn mức R2 miễn phí. Phần vượt tính riêng.', 'Same R2 free tier. Overage billed separately.'),
    ],
    [
      'Pages Functions',
      'pages/functions/pricing',
      t(
        'Dùng chung hạn mức yêu cầu của Workers. Tệp tĩnh không tính vào đây.',
        'Shares the Workers request allowance. Static assets are excluded.',
      ),
      t('Tính theo Workers Paid', 'Metered as Workers Paid'),
    ],
    [
      'Workers AI',
      'workers-ai/platform/pricing',
      t('10.000 Neurons mỗi ngày', '10,000 Neurons per day'),
      t('Gồm 10.000 Neurons mỗi ngày, tính phí phần vượt', '10,000 Neurons per day included, then metered'),
    ],
    [
      'AI Gateway',
      'ai-gateway/reference/pricing',
      t(
        'Các tính năng cơ bản như phân tích, cache và giới hạn tần suất được miễn phí.',
        'Core analytics, caching and rate limiting are free.',
      ),
      t(
        'Cùng tính năng cơ bản. Chi phí lưu log tùy cách cấu hình.',
        'Same core features. Logging costs depend on configuration.',
      ),
    ],
    [
      'Durable Objects',
      'durable-objects/platform/pricing',
      t('Dùng SQLite. 100.000 yêu cầu mỗi ngày.', 'SQLite storage. 100,000 requests per day.'),
      t(
        'Gồm 1 triệu yêu cầu mỗi tháng. Thời gian chạy và lưu trữ tính riêng.',
        '1 million requests per month included. Duration and storage metered separately.',
      ),
    ],
    [
      'Queues',
      'queues/platform/pricing',
      t('10.000 thao tác mỗi ngày, giữ tin 24 giờ', '10,000 operations per day, 24-hour retention'),
      t(
        'Gồm 1 triệu thao tác mỗi tháng, có thể giữ tin đến 14 ngày',
        '1 million operations per month included, up to 14 days of retention',
      ),
    ],
    [
      'Workflows',
      'workflows/reference/pricing',
      t('3.000 bước mỗi ngày', '3,000 steps per day'),
      t('Gồm 500.000 bước mỗi tháng', '500,000 steps per month included'),
    ],
    [
      'Hyperdrive',
      'hyperdrive/platform/pricing',
      t('100.000 truy vấn mỗi ngày', '100,000 queries per day'),
      t('Không giới hạn số truy vấn', 'Unlimited queries'),
    ],
    [
      'Vectorize',
      'vectorize/platform/pricing',
      t(
        'Truy vấn 30 triệu chiều vector mỗi tháng, lưu 5 triệu chiều',
        '30 million queried dimensions per month, 5 million stored',
      ),
      t(
        'Gồm 50 triệu chiều truy vấn mỗi tháng và 10 triệu chiều lưu trữ',
        '50 million queried dimensions per month and 10 million stored included',
      ),
    ],
  ],
);

const profiles = t(
  'Hai mẫu có sẵn cho dữ liệu tài chính và mã định danh',
  'Two predefined profiles for financial and identity data',
);
export const onePlans = comparison(
  ['Free', 'Pay-as-you-go', 'Enterprise'],
  t(
    'Cloudflare One tính theo người dùng. Chọn tên tính năng để xem điều kiện của từng gói Zero Trust và các dịch vụ mua thêm.',
    'Cloudflare One is licensed per user. Select a feature to check Zero Trust plan requirements and add-ons.',
  ),
  [
    [
      t('Tổ chức Zero Trust', 'Zero Trust organization'),
      'cloudflare-one/setup',
      t('Miễn phí', 'Free'),
      t('Trả theo số người dùng', 'Pay per user'),
      t('Theo hợp đồng', 'By contract'),
    ],
    [
      'DLP',
      'cloudflare-one/data-loss-prevention',
      profiles,
      profiles,
      t('Mua thêm bộ DLP đầy đủ', 'Full DLP available as an add-on'),
    ],
    ['Browser Isolation', 'cloudflare-one/remote-browser-isolation', no, extra, extra],
    ['Cloudflare WAN', 'cloudflare-wan/get-started', no, no, t('Cần có trong hợp đồng', 'Requires entitlement')],
    [
      t('Số người dùng', 'Users'),
      'https://www.cloudflare.com/plans/zero-trust-services/',
      t('Tối đa 50', 'Up to 50'),
      t('Theo số chỗ đăng ký', 'Subscribed seats'),
      t('Theo hợp đồng', 'By contract'),
    ],
  ],
);
