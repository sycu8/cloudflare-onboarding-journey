import { providers, stages, type Cloud, type Phase } from './migration.ts';
import { sectors, sectorFrom, t, type Sector, type Text, type docs } from '../../data/platform.ts';
import type { IconName } from './common';

export const options = {
  private: t('Máy chủ gốc nằm trong mạng riêng', 'Private origin'),
  static: t('Có ảnh hoặc tài liệu công khai', 'Public images or documents'),
  jobs: t('Có việc có thể xử lý sau', 'Background work'),
  staff: t('Có trang quản trị nội bộ', 'Internal admin console'),
  ai: t('Cần trợ lý tóm tắt cho nhân viên', 'Staff need AI summaries'),
};
export type Option = keyof typeof options;
export const keys = Object.keys(options) as Option[];
export interface Config {
  cloud?: Cloud;
  phase?: Phase;
  sector: Sector;
  enabled: Option[];
}
export const defaults: Record<Sector, Option[]> = {
  banking: ['private', 'jobs', 'staff'],
  commerce: ['static', 'jobs'],
  saas: ['private', 'staff', 'jobs'],
};
export const preset = (sector: Sector): Config => ({ sector, enabled: defaults[sector] });
export function parseConfig(search: string): Config {
  const params = new URLSearchParams(search);
  const sector = sectorFrom(params.get('sector'));
  const cloud = providers.find((k) => k === params.get('cloud'));
  const phase = stages.find((k) => k === params.get('phase')) ?? 'current';
  const extra = cloud ? { cloud, phase } : {};
  if (!params.has('with')) return { ...preset(sector), ...extra };
  const chosen = params.get('with')!.split(',');
  return { ...extra, sector, enabled: keys.filter((k) => chosen.includes(k)) };
}
export const query = (config: Config) =>
  '?sector=' +
  config.sector +
  '&with=' +
  keys.filter((k) => config.enabled.includes(k)).join(',') +
  (config.cloud ? '&cloud=' + config.cloud + '&phase=' + (config.phase ?? 'current') : '');
export interface Step {
  id: string;
  icon: IconName;
  title: Text;
  detail: Text;
  check: Text;
  source?: keyof typeof docs;
}
export interface Lane {
  title: Text;
  nodes: Step[];
}
export function design({ sector, enabled }: Config) {
  const s = sectors[sector];
  const lanes: Lane[] = [];
  const step = (
    id: string,
    icon: IconName,
    title: Text,
    detail: Text,
    check: Text,
    source?: keyof typeof docs,
  ): Step => ({ id, icon, title, detail, check, source });
  const entry = step(
    'client',
    'person',
    s.actor,
    t(
      'Người gọi gửi yêu cầu đến ' + s.path + '. Giữ mã yêu cầu để tra cứu khi có lỗi.',
      'The client calls ' + s.path + '. Keep a request ID to correlate errors.',
    ),
    t('Dùng tài khoản và dữ liệu thử nghiệm.', 'Use test accounts and synthetic data.'),
  );
  const edge =
    sector === 'banking'
      ? step(
          'edge',
          'shield',
          t('API Shield · mTLS', 'API Shield · mTLS'),
          t(
            'Xác minh chứng thư máy khách bằng mTLS và từ chối kết nối không hợp lệ theo chính sách API.',
            'Validate client certificates with mTLS and enforce the API policy for invalid clients.',
          ),
          t('Thử chứng thư hợp lệ và chứng thư đã hết hạn.', 'Test valid and expired certificates.'),
          'API Shield',
        )
      : step(
          'edge',
          'shield',
          t('WAF · Giới hạn tần suất', 'WAF · Rate limits'),
          t(
            'Đặt quy tắc cho đường dẫn API. Đo lưu lượng hợp lệ trước khi chọn ngưỡng để tránh chặn nhầm.',
            'Scope rules to the API path. Measure normal bursts before choosing a threshold.',
          ),
          t('Thử nhiều người dùng chung một IP.', 'Test multiple users sharing an IP.'),
          'WAF',
        );
  const worker = step(
    'worker',
    'worker',
    t('Workers', 'Workers'),
    sector === 'saas'
      ? t(
          'Đọc danh tính đã xác minh và kiểm tra quyền trên tổ chức cùng mã báo cáo trước khi truy vấn.',
          'Use verified identity to authorize the tenant and report before querying.',
        )
      : sector === 'banking'
        ? t(
            'Kiểm tra định dạng yêu cầu và chuyển mã chống xử lý trùng đến dịch vụ giao dịch.',
            'Validate input and forward the idempotency key to the transaction service.',
          )
        : t(
            'Kiểm tra phiên và số lượng. Chọn Durable Object theo mã hàng để các lượt giữ cùng sản phẩm đến cùng nơi.',
            'Validate session and quantity. Route holds for the same SKU to one Durable Object.',
          ),
    t('Yêu cầu thiếu quyền phải dừng trước khi đọc dữ liệu.', 'Reject unauthorized requests before reading data.'),
    'Workers',
  );
  const main = [entry, edge, worker];
  if (sector === 'commerce')
    main.push(
      step(
        'stock',
        'database',
        t('Durable Objects', 'Durable Objects'),
        t(
          'Mỗi mã hàng có một đối tượng điều phối. Lưu lượt giữ bằng thao tác nguyên tử và đặt thời hạn.',
          'Coordinate each SKU in its own object. Record holds atomically with an expiry.',
        ),
        s.check,
        'Durable Objects',
      ),
    );
  if (enabled.includes('private'))
    main.push(
      step(
        'tunnel',
        'cloud',
        t('Cloudflare Tunnel', 'Cloudflare Tunnel'),
        t(
          'Trong ví dụ này Worker gọi một hostname được Access bảo vệ bằng thông tin xác thực dịch vụ. Kết nối cloudflared đi ra từ mạng riêng của máy chủ.',
          'Here the Worker calls an Access-protected hostname using service credentials. A cloudflared connector initiates outbound connections from the private origin.',
        ),
        t(
          'Chỉ cho phép dịch vụ đã xác thực. Thử khi một máy chạy kết nối dừng.',
          'Allow only the authorized service. Test a connector outage.',
        ),
        'Cloudflare Tunnel',
      ),
    );
  main.push(
    step(
      'origin',
      'database',
      s.core,
      t(
        'Ứng dụng nghiệp vụ kiểm tra quyền lần cuối và trả kết quả. ' +
          (enabled.includes('private')
            ? 'Chỉ nhận yêu cầu qua đường kết nối đã chọn.'
            : 'Bảo vệ đường đến máy chủ bằng TLS và xác thực bên gọi, kể cả khi biết IP máy chủ.'),
        'The application checks permissions again and returns the result. ' +
          (enabled.includes('private')
            ? 'Accept only the designated connection.'
            : 'Use TLS and authenticate callers even when the origin IP is known.'),
      ),
      s.check,
    ),
  );
  lanes.push({ title: t('Yêu cầu chính', 'Main request'), nodes: main });
  if (enabled.includes('static'))
    lanes.push({
      title: t('Nhánh tệp công khai', 'Public asset path'),
      nodes: [
        step(
          'asset',
          'person',
          t('Trình duyệt', 'Browser'),
          t('Tải ảnh từ đường dẫn công khai riêng.', 'Load images from a dedicated public path.'),
          t('Không đưa thông tin người dùng vào URL.', 'Keep user data out of URLs.'),
        ),
        step(
          'cache',
          'cloud',
          t('CDN · Cache Rules', 'CDN · Cache Rules'),
          t(
            'Khi đã có bản sao còn hạn, CDN trả ảnh ngay. Khi chưa có, CDN lấy ảnh từ máy chủ tệp.',
            'Serve a fresh cached copy on a hit. Fetch from the asset origin on a miss.',
          ),
          t(
            'Bỏ qua bộ nhớ đệm cho API riêng, giỏ hàng và trang đăng nhập.',
            'Bypass shared cache for private APIs, carts and sign-in.',
          ),
          'Cache Rules',
        ),
        step(
          'assets',
          'database',
          t('Kho ảnh khi cần', 'Asset origin on miss'),
          t('Lưu tệp gốc và dùng tên phiên bản khi thay ảnh.', 'Store original assets and version image names.'),
          t('Đổi ảnh và kiểm tra phiên bản hiển thị.', 'Replace an image and verify the served version.'),
        ),
      ],
    });
  if (enabled.includes('jobs'))
    lanes.push({
      title: s.event,
      nodes: [
        step(
          'confirmed',
          'check',
          t('Sau khi xác nhận', 'After confirmation'),
          t(
            'Chỉ tạo công việc từ một kết quả đã lưu. Gắn mã công việc duy nhất để đối soát.',
            'Create a job from a committed result with a unique ID for reconciliation.',
          ),
          t('Thử lỗi giữa bước ghi dữ liệu và gửi tin.', 'Test failure between commit and enqueue.'),
        ),
        step(
          'queue',
          'queue',
          t('Queues', 'Queues'),
          t(
            'Hàng đợi tách việc xử lý nền khỏi thời gian người dùng chờ. Một tin có thể được giao nhiều lần.',
            'The queue decouples background work from the response. A message can be delivered more than once.',
          ),
          t('Gửi thử cùng một tin hai lần.', 'Deliver the same message twice.'),
          'Queues',
        ),
        step(
          'consumer',
          'worker',
          t('Worker xử lý', 'Consumer Worker'),
          t(
            'Kiểm tra mã công việc trước khi thực hiện. Chuyển lỗi lặp lại sang hàng đợi riêng để xử lý.',
            'Check the job ID before acting. Route persistent failures to a dead letter queue.',
          ),
          t('Đảm bảo thử lại không tạo thêm kết quả.', 'Verify retries do not duplicate output.'),
          'Workers',
        ),
      ],
    });
  if (enabled.includes('staff') || enabled.includes('ai')) {
    const ops = [
      step(
        'staff',
        'person',
        t('Nhân viên', 'Staff'),
        t(
          'Nhân viên vào một ứng dụng riêng để xử lý yêu cầu.',
          'Staff use a separate application to handle requests.',
        ),
        t('Thử bằng tài khoản đã bị thu hồi quyền.', 'Test a revoked account.'),
      ),
      step(
        'access',
        'shield',
        t('Cloudflare Access', 'Cloudflare Access'),
        t(
          'Kiểm tra danh tính và chính sách truy cập cho ứng dụng nội bộ.',
          'Apply identity policy to the staff application.',
        ),
        t(
          'Kiểm tra token Access tại ứng dụng và giới hạn đường truy cập trực tiếp.',
          'Validate Access tokens at the application and restrict direct paths.',
        ),
        'Cloudflare Access',
      ),
      step(
        'admin',
        'worker',
        t('Worker nội bộ', 'Staff Worker'),
        t(
          'Xác minh vai trò, chọn hồ sơ được phép xem và loại bỏ dữ liệu nhạy cảm.',
          'Check roles, select authorized records and remove sensitive fields.',
        ),
        t('Không đưa thông tin tài khoản vào nhật ký.', 'Keep account details out of logs.'),
        'Workers',
      ),
    ];
    if (enabled.includes('ai'))
      ops.push(
        step(
          'ai',
          'ai',
          t('Workers AI', 'Workers AI'),
          t(
            'Chỉ tóm tắt dữ liệu đã lọc. Nhân viên đối chiếu với nguồn trước khi sử dụng.',
            'Only summarize filtered data. A staff member reviews the source before using the draft.',
          ),
          t(
            'Kiểm tra dữ liệu gửi đi và xử lý khi mô hình không trả lời.',
            'Inspect model inputs and test unavailability.',
          ),
          'Workers AI',
        ),
      );
    lanes.push({ title: t('Lối vào nội bộ', 'Staff access'), nodes: ops });
  }
  return lanes;
}
