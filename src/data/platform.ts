export const t = (vi: string, en: string) => ({ vi, en });
export type Text = ReturnType<typeof t>;

export const guides = {
  anycast: {
    name: t('Mạng Anycast', 'Anycast network'),
    title: t('Một IP, nhiều đường đi', 'One IP, many routes'),
    href: '/anycast/',
    description: t(
      'Đổi nhà mạng hoặc rút một tuyến để xem yêu cầu mới đến điểm nào trên mạng Cloudflare.',
      'Switch providers or withdraw a route to see which Cloudflare location receives a new request.',
    ),
  },
  compare: {
    name: t('So sánh kiến trúc', 'Compare architectures'),
    title: t('Bao nhiêu yêu cầu đến máy chủ gốc?', 'How many requests reach the origin?'),
    href: '/architecture-compare/',
    description: t(
      'Đặt hai kiến trúc cạnh nhau và thay đổi tỷ lệ xử lý tại biên để xem phần việc còn lại ở máy chủ gốc.',
      'Compare two paths and vary the share handled at the edge to see what reaches the origin.',
    ),
  },
  agent: {
    name: t('AI Agent Playground', 'AI Agent Playground'),
    title: t('Thử làm việc cùng AI Agent', 'Try an AI agent'),
    href: '/agent-playground/',
    description: t(
      'Hỏi về một tuyến đường, xem nguồn mà trợ lý tìm được rồi quyết định có gửi bản tin cho ca sau hay không.',
      'Ask about a road, inspect the source the agent finds and decide whether to send a shift handoff.',
    ),
  },
  os: {
    name: t('Cloudflare OS Playground', 'Cloudflare OS Playground'),
    title: t('Ba agent cùng trực một ca', 'Three agents, one shift'),
    href: '/cloudflare-os-playground/',
    description: t(
      'Thử giao việc cho ba agent, kiểm tra nguồn tin và duyệt bản bàn giao ngay trên trình duyệt.',
      'Run a browser simulation where three agents gather evidence, verify it and prepare a handoff for your approval.',
    ),
  },
  platform: {
    name: t('Unified Platform', 'Unified Platform'),
    title: t('Một nền tảng, ba bài toán', 'One platform, three workloads'),
    href: '/unified-platform/',
    description: t(
      'Theo dõi một giao dịch ngân hàng, một đơn hàng và một yêu cầu của khách hàng SaaS qua từng lớp của Cloudflare.',
      'Follow a banking transaction, a store order and a SaaS request through Cloudflare.',
    ),
  },
  builder: {
    name: t('Thiết kế kiến trúc', 'Architecture builder'),
    title: t('Vẽ kiến trúc cho ứng dụng của bạn', 'Map your application architecture'),
    href: '/architecture-builder/',
    description: t(
      'Chọn nhu cầu của đội mình để xem cách kết nối từng dịch vụ, những điểm cần kiểm tra và bản thiết kế có thể chia sẻ.',
      'Select your requirements to see the connections, test plan and a design you can share.',
    ),
  },
};
export type Page = keyof typeof guides;

export const sectors = {
  banking: {
    label: t('Ngân hàng', 'Banking'),
    title: t('Đối tác gửi lệnh chuyển tiền hai lần', 'A partner submits a transfer twice'),
    story: t(
      'Đối tác gửi lệnh, chờ mãi chưa thấy phản hồi nên gửi lại. Làm sao biết đây là một lần thử lại hay một giao dịch mới?',
      'A partner times out while waiting for confirmation and submits again. Is this a retry or a new payment?',
    ),
    path: '/v1/transfers',
    actor: t('API đối tác', 'Partner API'),
    core: t('Hệ thống giao dịch', 'Transaction service'),
    event: t('Gửi biên nhận', 'Send receipt'),
    success: t(
      'Đối tác có chứng thư hợp lệ và được phép dùng tài khoản. Hệ thống giao dịch ghi nhận lệnh và mã yêu cầu trong cùng một giao dịch dữ liệu rồi trả về mã tham chiếu.',
      'The partner presents a valid certificate and has account permission. The transaction service commits the instruction and request key atomically, then returns a reference.',
    ),
    failure: t('Dùng lại mã yêu cầu', 'Reuse request key'),
    result: t(
      'Với cùng đối tác, cùng mã và cùng nội dung, hệ thống trả lại kết quả đã ghi. Nếu số tiền thay đổi, hệ thống từ chối và yêu cầu đối soát. Chỉ hệ thống giao dịch mới xác nhận đã ghi nợ.',
      'For the same partner, key and payload, return the stored result. Reject a changed amount for reconciliation. Only the transaction system confirms a debit.',
    ),
    insight: t(
      'Cloudflare có thể xác thực chứng thư của bên gọi và lọc yêu cầu trước khi chuyển đến API. Ngân hàng vẫn quyết định hạn mức, quyền trên từng tài khoản và cách chống ghi nợ trùng.',
      'Cloudflare can validate the caller certificate and filter the request before it reaches the API. The bank still enforces account permissions, limits and duplicate prevention.',
    ),
    check: t(
      'Gửi đồng thời hai lệnh thử có cùng mã. Đối chiếu số bút toán và biên nhận với một lần xử lý thành công.',
      'Submit two concurrent test instructions with the same key. Compare ledger entries and receipts with a single successful submission.',
    ),
    metric: t(
      'Đếm lệnh bị ghi trùng và thời gian trả mã tham chiếu ở phân vị 95.',
      'Measure duplicate postings and the 95th percentile of time to a reference.',
    ),
    lab: t('Chứng thư còn hạn có đủ để cho phép chuyển tiền?', 'Does a valid certificate authorize the transfer?'),
    answer: t(
      'Chưa đủ. Chứng thư nhận diện bên gọi. Ứng dụng phải kiểm tra tài khoản, hạn mức và quyền ký trước khi ghi nhận giao dịch.',
      'No. The certificate identifies the caller. The application checks account access, spending limits and signing authority.',
    ),
  },
  commerce: {
    label: t('Thương mại điện tử', 'E-commerce'),
    title: t('Hai người cùng mua sản phẩm cuối', 'Two shoppers want the last item'),
    story: t(
      'Nhiều người mở cùng một trang sản phẩm. Ảnh có thể dùng chung, nhưng chiếc áo cuối cùng chỉ có thể thuộc về một người.',
      'Shoppers load the same product page. They can share a cached photo, but only one can reserve the last shirt.',
    ),
    path: '/api/reservations',
    actor: t('Khách mua hàng', 'Shopper'),
    core: t('Dịch vụ đơn hàng', 'Order service'),
    event: t('Gửi xác nhận đơn', 'Send order confirmation'),
    success: t(
      'Yêu cầu giữ hàng đến đúng đối tượng quản lý mã hàng. Đối tượng ghi nhận lượt giữ còn hiệu lực rồi dịch vụ đơn hàng xác nhận với kho. Hệ thống chỉ gửi thông báo khi có kết quả.',
      'The request reaches the object coordinating this SKU. It records the hold and the order service confirms inventory. A notification follows the confirmed result.',
    ),
    failure: t('Thêm người mua cùng lúc', 'Add a second shopper'),
    result: t(
      'Khi lượt giữ đầu còn hiệu lực và không còn hàng, yêu cầu sau nhận thông báo hết hàng. Cần quy định thời gian giữ và trả lại hàng khi thanh toán thất bại.',
      'While the first hold is active and no stock remains, the next shopper sees sold out. Define expiry and release the hold if payment fails.',
    ),
    insight: t(
      'Trên cùng tên miền, Cache Rules có thể phục vụ ảnh công khai từ bộ nhớ đệm. Đường dẫn đặt hàng đi qua Worker để phối hợp lượt giữ. Nếu còn kênh bán tại cửa hàng, tất cả kênh phải kiểm tra cùng nguồn tồn kho.',
      'On one hostname, Cache Rules can serve public images while a Worker coordinates reservations. Every sales channel, including the physical store, must consult the same inventory authority.',
    ),
    check: t(
      'Đặt mua đồng thời món cuối, sau đó giả lập thanh toán thất bại. Kiểm tra lượt giữ được trả lại đúng một lần.',
      'Reserve the last item concurrently, then simulate a failed payment. Confirm that the hold is released exactly once.',
    ),
    metric: t(
      'Đo thời gian phản hồi khi giữ hàng, số đơn vượt tồn kho và tỷ lệ ảnh lấy từ bộ nhớ đệm.',
      'Measure reservation latency, oversold orders and the image cache hit ratio.',
    ),
    lab: t(
      'Có thể lưu chung phản hồi giỏ hàng để trang nhanh hơn không?',
      'Can the shared cache store cart responses?',
    ),
    answer: t(
      'Hãy tách ảnh công khai khỏi giỏ hàng. Đặt quy tắc bỏ qua bộ nhớ đệm cho dữ liệu riêng và kiểm tra với hai tài khoản.',
      'Separate public images from carts. Bypass shared caching for private data and verify with two accounts.',
    ),
  },
  saas: {
    label: t('SaaS', 'SaaS'),
    title: t('Một đường dẫn, hai công ty', 'One link, two organizations'),
    story: t(
      'Nhân viên công ty A mở liên kết báo cáo mà đồng nghiệp ở công ty B gửi nhầm. Mọi người đều đã đăng nhập. Ai được xem?',
      'An employee at company A opens a report link mistakenly shared by someone at company B. Both have signed in. Who can read the report?',
    ),
    path: '/api/reports/42',
    actor: t('Người dùng SaaS', 'SaaS user'),
    core: t('Kho báo cáo', 'Report store'),
    event: t('Xuất báo cáo', 'Export report'),
    success: t(
      'Worker kiểm tra phiên, đối chiếu tổ chức với quyền xem báo cáo. Dịch vụ dữ liệu chỉ truy vấn trong phạm vi tổ chức đã xác minh.',
      'The Worker validates the session and checks organization membership and report permissions. The data service queries only the verified tenant scope.',
    ),
    failure: t('Mở liên kết của công ty khác', 'Open another tenant’s link'),
    result: t(
      'Ứng dụng từ chối trước khi đọc báo cáo. Nhật ký chỉ lưu mã yêu cầu và lý do từ chối. Đường dẫn hay mã tổ chức do trình duyệt gửi lên không thể tự cấp quyền.',
      'The application rejects the request before reading the report. Log only a request ID and reason. A client-supplied link or tenant ID cannot grant access.',
    ),
    insight: t(
      'Worker có thể kiểm tra ngữ cảnh tổ chức ngay tại nơi tiếp nhận yêu cầu. Nếu cho phép khách hàng chạy mã riêng, Workers for Platforms bổ sung cơ chế điều phối đến Worker của từng khách. Ứng dụng vẫn kiểm soát dữ liệu mà mã đó được dùng.',
      'A Worker can check organization context at ingress. If customers can run custom code, Workers for Platforms adds dispatch to customer Workers. The application still controls which data is available to that code.',
    ),
    check: t(
      'Đăng nhập bằng hai tổ chức, mở cùng liên kết báo cáo và thử xuất tệp. Xác nhận cả lượt đọc và lượt tải xuống đều kiểm tra quyền.',
      'Sign in under two tenants, open the same report link and try an export. Verify authorization at both read and download time.',
    ),
    metric: t(
      'Theo dõi yêu cầu bị từ chối theo tổ chức và thời gian tạo báo cáo. Không ghi nội dung báo cáo vào nhật ký.',
      'Track denied requests by tenant and report generation time. Keep report content out of logs.',
    ),
    lab: t(
      'Đã kiểm tra quyền khi tạo tệp, có cần kiểm tra lại khi tải xuống?',
      'Should a download be authorized again after an export?',
    ),
    answer: t(
      'Có. Quyền có thể thay đổi trong lúc tạo tệp. Kiểm tra người dùng và tổ chức tại thời điểm cấp quyền tải.',
      'Yes. Membership can change during an export. Check the user and tenant when granting download access.',
    ),
  },
};
export type Sector = keyof typeof sectors;
export const sectorKeys = Object.keys(sectors) as Sector[];
export const sectorFrom = (raw: string | null): Sector => sectorKeys.find((key) => key === raw) ?? 'banking';
export const sectorPath = (key: Sector) =>
  key === 'banking' ? guides.platform.href : guides.platform.href + key + '/';
export const builderPath = (key: Sector) => guides.builder.href + '?sector=' + key;
export const docs = {
  'API Shield': 'api-shield/security/mtls/',
  WAF: 'waf/rate-limiting-rules/',
  Workers: 'workers/',
  'Cloudflare Access': 'cloudflare-one/access-controls/',
  'Cloudflare Tunnel': 'cloudflare-one/networks/connectors/cloudflare-tunnel/',
  'Durable Objects': 'durable-objects/',
  'Cache Rules': 'cache/how-to/cache-rules/',
  'Workers for Platforms': 'cloudflare-for-platforms/workers-for-platforms/',
  Queues: 'queues/reference/delivery-guarantees/',
  'Workers AI': 'workers-ai/features/function-calling/',
  'Agents SDK': 'agents/',
};
export const docUrl = (name: keyof typeof docs) => 'https://developers.cloudflare.com/' + docs[name];
