import { t } from './guide';

// Editorial cross-references to supporting examples. An empty list means the guide
// has no direct example for this control, even if a related feature exists.
function goal(
  id: string,
  label: ReturnType<typeof t>,
  note: ReturnType<typeof t>,
  recipes: string[] = [],
  link?: string,
) {
  return { id, label, note, recipes, link };
}

const payment =
  'https://blog.pcisecuritystandards.org/coffee-with-the-council-podcast-guidance-for-pci-dss-e-commerce-requirements-effective-after-31-march-2025';
const definitions = [
  {
    id: 'pci',
    shortName: 'PCI DSS v4.0.1',
    name: 'PCI DSS v4.0.1',
    source: 'PCI SSC',
    link: 'https://www.pcisecuritystandards.org/faqs/1593/',
    note: t(
      'Ba yêu cầu liên quan đến ứng dụng web và trang thanh toán. Xác định phạm vi áp dụng và thu thập bằng chứng vận hành cho từng yêu cầu.',
      'Three requirements for web applications and payment pages. Determine applicability and collect operating evidence for each requirement.',
    ),
    goals: [
      goal(
        'pci-6.4.2',
        t('Bảo vệ ứng dụng web', 'Web application protection'),
        t(
          'Với ứng dụng web công khai, duy trì biện pháp tự động phát hiện và ngăn chặn tấn công. Kiểm tra cập nhật, nhật ký và cách chặn hoặc xử lý ngay cảnh báo. Chỉ ghi nhật ký là chưa đủ.',
          'Keep automated attack detection and prevention active for public web applications. Verify updates, audit logs and blocking or immediate alert response. Logging alone is insufficient.',
        ),
        ['F-04', 'F-04B', 'E-01', 'E-02', 'E-03', 'E-07', 'E-09'],
      ),
      goal(
        'pci-6.4.3',
        t('Script trên trang thanh toán', 'Payment page scripts'),
        t(
          'Kiểm kê từng script chạy trên trình duyệt ở trang thanh toán, ghi lý do cần dùng, xác nhận phê duyệt và kiểm tra tính toàn vẹn. CSP ở chế độ báo cáo chỉ giúp quan sát.',
          'Inventory each payment page script executed by the browser. Record why it is needed, confirm authorization and verify integrity. Report-only CSP provides visibility only.',
        ),
        ['A-12'],
      ),
      goal(
        'pci-11.6.1',
        t('Phát hiện thay đổi trái phép', 'Tamper detection'),
        t(
          'Theo dõi nội dung trang thanh toán và các tiêu đề HTTP liên quan đến bảo mật mà trình duyệt nhận được. Cảnh báo cho đội phụ trách khi phát hiện thay đổi trái phép và kiểm thử quy trình phản hồi.',
          'Monitor payment page content and security-related HTTP headers as received by the browser. Alert the responsible team to unauthorized changes and test the response process.',
        ),
      ),
    ],
  },
  {
    id: 'owasp',
    shortName: 'OWASP API 2023',
    name: 'OWASP API Security Top 10 (2023)',
    source: 'OWASP',
    link: 'https://api-security.owasp.org/editions/2023/en/0x11-t10/',
    note: t(
      'Chọn một trong 10 nhóm rủi ro để xem phần cần kiểm tra trong ứng dụng. Các mẫu tại biên chỉ hỗ trợ một số nhóm.',
      'Select one of the ten risk categories for application checks. Edge examples address parts of selected categories.',
    ),
    goals: [
      goal(
        'api1',
        t('Quyền trên từng đối tượng', 'Object authorization'),
        t(
          'Mỗi lần đọc hoặc sửa dữ liệu, máy chủ phải kiểm tra người gọi có quyền thực hiện thao tác trên đúng đối tượng đó. Thử với hai tài khoản thuộc hai tổ chức khác nhau.',
          'Check the caller’s permission for each operation on the specific object at the server. Test with accounts from two different tenants.',
        ),
      ),
      goal(
        'api2',
        t('Xác thực', 'Authentication'),
        t(
          'Kiểm tra chữ ký, bên phát hành, đối tượng nhận và thời hạn của JWT. Bảo vệ cả đăng nhập, khôi phục tài khoản và xác minh OTP.',
          'Verify JWT signatures, issuer, audience and expiry. Protect sign-in, account recovery and OTP verification.',
        ),
        ['F-02', 'F-13', 'E-04', 'E-05', 'A-11', 'A-16'],
      ),
      goal(
        'api3',
        t('Quyền trên từng trường', 'Property authorization'),
        t(
          'Quy định riêng các trường được đọc và được sửa theo vai trò. Kiểm tra cả dữ liệu gửi lên và các trường trả về.',
          'Define readable and writable fields separately for each role. Check both submitted properties and response fields.',
        ),
      ),
      goal(
        'api4',
        t('Tiêu thụ tài nguyên', 'Resource consumption'),
        t(
          'Giới hạn kích thước, thời gian xử lý và chi phí mỗi yêu cầu. Áp hạn mức theo người dùng ở máy chủ, kể cả khi đã giới hạn tốc độ tại biên.',
          'Bound request size, processing time and cost. Enforce per-user quotas on the server even with edge rate limits.',
        ),
        [
          'A-05',
          'A-07',
          'A-19',
          'A-21',
          'RL-04',
          'RL-05',
          'RL-06',
          'RL-07',
          'RL-08',
          'RL-09',
          'RL-10',
          'RL-11',
          'RL-12',
          'RL-23',
          'RL-27',
          'RL-28',
          'RL-29',
          'RL-30',
          'RL-31',
          'RL-32',
          'RL-33',
        ],
      ),
      goal(
        'api5',
        t('Quyền theo chức năng', 'Function authorization'),
        t(
          'Mặc định từ chối truy cập. Kiểm tra vai trò và quyền cho từng chức năng và phương thức HTTP, kể cả khi người dùng gọi trực tiếp API quản trị.',
          'Deny access by default. Check roles and privileges for each function and HTTP method, including direct requests to administrative APIs.',
        ),
      ),
      goal(
        'api6',
        t('Luồng nghiệp vụ nhạy cảm', 'Sensitive business flows'),
        t(
          'Đặt giới hạn theo nghiệp vụ cho các lượt giữ chỗ, mua hàng và dùng mã giảm giá. Kiểm tra thứ tự thao tác và quyền lợi còn lại trong ứng dụng.',
          'Set business limits for reservations, purchases and coupon use. Validate step order and remaining entitlements in the application.',
        ),
        ['RL-01', 'RL-02', 'RL-13', 'RL-14', 'RL-15', 'RL-16', 'RL-21', 'RL-22', 'RL-24', 'RL-26'],
      ),
      goal(
        'api7',
        t('Yêu cầu giả mạo từ máy chủ', 'Server-side request forgery'),
        t(
          'Khi máy chủ tải tài nguyên theo URL do người dùng cung cấp, chỉ cho phép đích đã duyệt. Kiểm soát kết nối đi và tắt chuyển hướng không cần thiết.',
          'When fetching user-supplied URLs, restrict destinations to an allowlist. Control outbound connections and disable unnecessary redirects.',
        ),
      ),
      goal(
        'api8',
        t('Cấu hình bảo mật', 'Security configuration'),
        t(
          'Giới hạn phương thức HTTP và kiểu nội dung theo hợp đồng API. Kiểm tra thêm cấu hình CORS, lỗi trả về và chế độ gỡ lỗi.',
          'Restrict HTTP methods and content types to the API contract. Also review CORS, error responses and debug settings.',
        ),
        ['F-12', 'A-10', 'A-17', 'A-18'],
      ),
      goal(
        'api9',
        t('Kiểm kê API', 'API inventory'),
        t(
          'Đối chiếu máy chủ, điểm cuối và phiên bản đang hoạt động với danh mục API. Ghi rõ người phụ trách và thời điểm ngừng phiên bản cũ. OpenAPI chỉ mô tả các điểm cuối đã biết.',
          'Reconcile running hosts, endpoints and versions with the API inventory. Record owners and retirement dates. OpenAPI only describes known endpoints.',
        ),
        ['A-10'],
      ),
      goal(
        'api10',
        t('Dữ liệu từ API bên thứ ba', 'Third-party API consumption'),
        t(
          'Xác thực dữ liệu từ API bên thứ ba trước khi sử dụng. Giới hạn kích thước phản hồi và thời gian chờ, kiểm tra đích chuyển hướng.',
          'Validate third-party API data before use. Limit response size and timeouts, and check redirect destinations.',
        ),
      ),
    ],
  },
  {
    id: 'web',
    name: 'OWASP Top 10 (2025) · Web',
    shortName: 'OWASP Web 2025',
    source: 'OWASP',
    link: 'https://top10.owasp.org/2025/',
    note: t(
      'Chọn một nhóm rủi ro ứng dụng web để xem cách kiểm tra tại ứng dụng và các mẫu Cloudflare liên quan. Mã A01–A10 thuộc phiên bản Web 2025.',
      'Select a web application risk for application checks and related Cloudflare examples. Codes A01–A10 refer to the 2025 Web edition.',
    ),
    goals: [
      goal(
        'a01',
        t('Kiểm soát truy cập', 'Broken access control'),
        t(
          'Kiểm tra quyền tại máy chủ cho từng thao tác và đối tượng. Giới hạn mạng cho trang quản trị chỉ là lớp bổ sung.',
          'Enforce authorization on the server for each action and object. Network restrictions on admin routes add a secondary layer.',
        ),
        ['A-13', 'A-15'],
        'https://top10.owasp.org/2025/A01_2025-Broken_Access_Control/',
      ),
      goal(
        'a02',
        t('Cấu hình bảo mật', 'Security misconfiguration'),
        t(
          'Loại bỏ tệp cấu hình khỏi thư mục công khai. Tắt chức năng không dùng và chỉ cho phép phương thức HTTP cần thiết.',
          'Remove configuration files from public directories. Disable unused features and allow only the HTTP methods required.',
        ),
        ['F-01', 'F-12', 'A-17'],
        'https://top10.owasp.org/2025/A02_2025-Security_Misconfiguration/',
      ),
      goal(
        'a03',
        t('Chuỗi cung ứng phần mềm', 'Software supply chain failures'),
        t(
          'Kiểm kê thư viện trực tiếp và gián tiếp, theo dõi cảnh báo cùng phiên bản đã vá. Kiểm soát nguồn gói và quyền thay đổi quy trình phát hành.',
          'Inventory direct and transitive dependencies, track advisories and patched versions, and restrict package sources and changes to the release pipeline.',
        ),
        [],
        'https://top10.owasp.org/2025/A03_2025-Software_Supply_Chain_Failures/',
      ),
      goal(
        'a04',
        t('Bảo vệ dữ liệu bằng mật mã', 'Cryptographic failures'),
        t(
          'Xác định dữ liệu nhạy cảm, kiểm tra mã hóa khi truyền và lưu trữ. Giới hạn quyền truy cập khóa và kiểm thử quy trình thay khóa.',
          'Identify sensitive data and verify protection in transit and at rest. Restrict key access and test key rotation procedures.',
        ),
        [],
        'https://top10.owasp.org/2025/A04_2025-Cryptographic_Failures/',
      ),
      goal(
        'a05',
        t('Chèn mã hoặc câu lệnh', 'Injection'),
        t(
          'Dùng truy vấn có tham số và mã hóa đầu ra theo ngữ cảnh. Các mẫu WAF giúp phát hiện yêu cầu đáng ngờ trong khi đội phát triển sửa mã nguồn.',
          'Use parameterized queries and context-aware output encoding. WAF examples help identify suspicious requests while developers address the underlying code.',
        ),
        ['F-04', 'F-04B', 'E-01', 'E-03', 'E-07'],
        'https://top10.owasp.org/2025/A05_2025-Injection/',
      ),
      goal(
        'a06',
        t('Thiết kế thiếu an toàn', 'Insecure design'),
        t(
          'Mô hình hóa các cách lạm dụng luồng mua hàng. Kiểm tra hạn mức và thứ tự giao dịch ở máy chủ, kể cả khi có nhiều yêu cầu đồng thời.',
          'Model abuse of checkout flows. Enforce limits and transaction ordering on the server, including under concurrent requests.',
        ),
        ['RL-01', 'RL-13', 'RL-15'],
        'https://top10.owasp.org/2025/A06_2025-Insecure_Design/',
      ),
      goal(
        'a07',
        t('Lỗi xác thực', 'Authentication failures'),
        t(
          'Kiểm tra đăng nhập, khôi phục tài khoản, xác thực đa yếu tố và việc vô hiệu hóa phiên. Giới hạn số lần thử theo tài khoản tại ứng dụng.',
          'Review sign-in, account recovery, multifactor authentication and session invalidation. Limit attempts per account in the application.',
        ),
        ['F-02', 'F-13', 'E-04', 'E-05', 'A-11'],
        'https://top10.owasp.org/2025/A07_2025-Authentication_Failures/',
      ),
      goal(
        'a08',
        t('Tính toàn vẹn của phần mềm và dữ liệu', 'Software or data integrity failures'),
        t(
          'Xác minh chữ ký và nguồn gốc bản cập nhật trước khi cài đặt. Kiểm tra tính toàn vẹn của dữ liệu trước khi ứng dụng giải tuần tự.',
          'Verify update signatures and provenance before installation. Check data integrity before deserialization.',
        ),
        [],
        'https://top10.owasp.org/2025/A08_2025-Software_or_Data_Integrity_Failures/',
      ),
      goal(
        'a09',
        t('Nhật ký và cảnh báo', 'Security logging and alerting failures'),
        t(
          'Ghi nhận lỗi xác thực và truy cập bị từ chối, loại dữ liệu nhạy cảm khỏi nhật ký. Thử gửi cảnh báo và xác nhận đội trực nhận được.',
          'Log authentication failures and access denials without sensitive data. Trigger a test alert and verify delivery to the on-call team.',
        ),
        [],
        'https://top10.owasp.org/2025/A09_2025-Security_Logging_and_Alerting_Failures/',
      ),
      goal(
        'a10',
        t('Xử lý tình huống bất thường', 'Mishandling of exceptional conditions'),
        t(
          'Thử trường hợp hết thời gian chờ hoặc kiểm tra tệp không hoàn tất. Cách ly tệp chờ xử lý, hoàn tác thao tác dở dang và tránh lộ chi tiết nội bộ.',
          'Test timeouts and incomplete scans. Quarantine pending files, roll back partial changes and keep internal error details out of responses.',
        ),
        ['A-09'],
        'https://top10.owasp.org/2025/A10_2025-Mishandling_of_Exceptional_Conditions/',
      ),
    ],
  },
];

export const frameworks = definitions.map((framework) => ({
  ...framework,
  goals: framework.goals.map((item) => ({
    ...item,
    framework: framework.id,
    code: item.id.replace('pci-', 'PCI ').toUpperCase(),
    link: item.link ?? (['pci-6.4.3', 'pci-11.6.1'].includes(item.id) ? payment : framework.link),
  })),
}));

export const goals = frameworks.flatMap((framework) => framework.goals);

export function recipeGoals(id: string) {
  const matches = goals.filter((item) => item.recipes.includes(id));
  return {
    keys: [...new Set(matches.flatMap((item) => [item.framework, item.id]))].join(' '),
    labels: matches.map((item) => item.code).join(' · '),
  };
}
