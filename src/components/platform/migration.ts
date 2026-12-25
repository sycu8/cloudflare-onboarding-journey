import { t } from '../../data/platform.ts';
import type { Config } from './architecture';

export const clouds = {
  aws: {
    name: 'AWS',
    edge: 'CloudFront',
    origin: 'Application Load Balancer',
    url: 'https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html',
    note: t(
      'Kiểm tra quy tắc chọn dịch vụ theo Host trên ALB. Nếu ứng dụng từng kiểm tra header riêng của CloudFront, hãy chuẩn bị cách xác thực đường mới trước khi thử.',
      'Check host-based routing on the ALB. If the app requires a CloudFront header, arrange authentication for the new path before testing.',
    ),
  },
  azure: {
    name: 'Azure',
    edge: 'Front Door',
    origin: 'App Service',
    url: 'https://learn.microsoft.com/en-us/azure/frontdoor/front-door-overview',
    note: t(
      'Kiểm tra tên miền mà App Service chấp nhận và địa chỉ quay về sau đăng nhập. Thử một phiên đăng nhập từ đầu đến cuối.',
      'Check accepted App Service hostnames and the sign-in redirect URL. Test an entire login session.',
    ),
  },
  gcp: {
    name: 'Google Cloud (GCP)',
    edge: 'Cloud CDN + LB',
    origin: 'Backend service',
    url: 'https://docs.cloud.google.com/cdn/docs/overview',
    note: t(
      'Cloud CDN gắn với dịch vụ phía sau bộ cân bằng tải (LB). Dùng đường thử riêng và kiểm tra cả hai lớp cache trước khi đổi tuyến chính.',
      'Cloud CDN is enabled on the load balancer’s backend service. Use a separate test route and inspect both cache layers before switching the main route.',
    ),
  },
};
export const phases = {
  current: t('Hiện tại', 'Current'),
  pilot: t('Chạy thử', 'Pilot'),
  live: t('Chuyển lưu lượng', 'Cutover'),
  rollback: t('Quay lại', 'Rollback'),
};
export type Cloud = keyof typeof clouds;
export type Phase = keyof typeof phases;
export const providers = Object.keys(clouds) as Cloud[];
export const stages = Object.keys(phases) as Phase[];
export function migration({ cloud, phase = 'current', enabled, sector }: Config, lang: 'vi' | 'en') {
  if (!cloud) return;
  const c = clouds[cloud];
  const vi = lang === 'vi';
  const privateOrigin = enabled.includes('private');
  const old = ['app.example.com', c.edge, c.origin];
  const next = [
    phase === 'pilot' ? 'pilot.example.com' : 'app.example.com',
    'Cloudflare',
    ...(privateOrigin ? ['Tunnel'] : []),
    ...(cloud === 'gcp' && !privateOrigin ? ['HTTPS LB'] : []),
    c.origin,
  ];
  const routes = phase === 'pilot' ? [old, next] : [phase === 'live' ? next : old];
  const instructions = {
    current: t(
      'Ghi lại tuyến DNS hiện tại, độ trễ p95 và tỷ lệ lỗi trước khi đổi. Ứng dụng và dữ liệu vẫn ở ' +
        c.name +
        '.',
      'Record DNS, p95 latency and error rates before making changes. The application and data stay on ' +
        c.name +
        '.',
    ),
    pilot: t(
      'Giữ tên miền chính trên đường cũ. Cho nhóm thử nghiệm dùng tên miền phụ qua Cloudflare và so sánh kết quả với cùng bộ dữ liệu mẫu.',
      'Keep the main hostname on its original path. Test a second hostname through Cloudflare with the same sample data.',
    ),
    live: t(
      'Khi đã kiểm tra xong, đổi tuyến cho tên miền chính. Giữ đường cũ hoạt động trong lúc DNS cập nhật và theo dõi lỗi theo từng tuyến.',
      'After validation, switch the main hostname. Keep the old route available during DNS propagation and monitor errors by route.',
    ),
    rollback: t(
      'Nếu tỷ lệ lỗi vượt ngưỡng đã thống nhất, khôi phục bản ghi DNS cũ. Đợi bộ nhớ đệm DNS hết hạn và kiểm tra lại giao dịch trên cả hai đường.',
      'If errors exceed the agreed threshold, restore the previous DNS records. Allow cached DNS answers to expire and verify transactions on both paths.',
    ),
  };
  const checks = [
    (privateOrigin
      ? t(
          'Kiểm tra kết nối từ cloudflared tới địa chỉ nội bộ và xác minh chứng chỉ HTTPS của máy chủ gốc.',
          'Test private reachability from cloudflared and validate the HTTPS origin certificate.',
        )
      : t(
          'Kiểm tra Host, SNI và chứng chỉ máy chủ gốc với Full (strict). Chỉ cho phép các đường truy cập đã xác thực.',
          'Check Host, SNI and origin certificate with Full (strict). Allow only authenticated origin paths.',
        ))[lang],
    t(
      'Thử hai tài khoản riêng biệt. Bỏ qua cache cho dữ liệu cá nhân và kiểm tra nội dung công khai sau khi cập nhật.',
      'Use two separate accounts. Bypass cache for private data and verify refreshed public content.',
    )[lang],
    t(
      'So sánh p95, lỗi 4xx/5xx và tỷ lệ thành công. Ghi lại TTL, ngưỡng dừng và người có quyền khôi phục DNS.',
      'Compare p95, 4xx/5xx and success rates. Document TTL, stop thresholds and who can restore DNS.',
    )[lang],
  ];
  const scenario = {
    banking: t(
      'Dùng lệnh chuyển tiền giả lập để tránh ghi nợ hai lần.',
      'Use simulated transfers to avoid duplicate debits.',
    ),
    commerce: t('Thử đặt một đơn mẫu và đếm số lần trừ kho.', 'Place a test order and count stock deductions.'),
    saas: t(
      'Kiểm tra xem hai khách hàng có nhìn thấy dữ liệu của nhau không.',
      'Check for cross-tenant data exposure.',
    ),
  }[sector][lang];
  const note = instructions[phase][lang] + ' ' + scenario;
  const link = privateOrigin
    ? 'https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/'
    : 'https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/full-strict/';
  return {
    c,
    routes,
    note,
    checks,
    link,
    report: [
      '',
      '## ' + c.name + ' · ' + phases[phase][lang],
      ...routes.map((row) => row.join(' → ')),
      note,
      c.note[lang],
      c.url,
      link,
    ],
  };
}
