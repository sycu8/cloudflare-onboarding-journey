import { sectors, t, type Sector, type Text } from '../../data/platform.ts';
import { design, preset } from './architecture.ts';

export type Mode = 'normal' | 'edge' | 'exception' | 'image';
export interface Hop {
  id: string;
  label: Text;
  message: Text;
  tag: string;
}
const response = {
  banking: t(
    'Đối tác nhận mã giao dịch. Nếu kết nối bị ngắt, họ có thể tra lại bằng cùng mã yêu cầu.',
    'The partner receives a transaction reference. After a disconnect, it can look up the result with the same key.',
  ),
  commerce: t(
    'Khách nhận mã giữ hàng và thời điểm hết hạn. Giữ hàng thành công chưa có nghĩa là đã thanh toán.',
    'The shopper sees a hold ID and expiry. Payment is still pending.',
  ),
  saas: t(
    'Người dùng xem báo cáo của tổ chức mình. Ví dụ này giả định họ cũng đã yêu cầu xuất tệp.',
    'The user sees their own organization’s report. In this example they also requested an export.',
  ),
};
const exception = {
  banking: t(
    'Mã yêu cầu và nội dung đều khớp. Ngân hàng trả lại mã giao dịch cũ, không ghi nợ hay tạo biên nhận lần nữa.',
    'The key and payload match. The bank returns the saved reference without another debit or receipt.',
  ),
  commerce: t(
    'Mặt hàng cuối cùng đã được giữ. Ứng dụng báo hết hàng trước khi tạo đơn mới.',
    'The last item is already held. The application reports a conflict before creating another order.',
  ),
  saas: t(
    'Tài khoản không có quyền xem báo cáo này. Worker trả lỗi trước khi kết nối tới kho dữ liệu.',
    'The account lacks access. The Worker denies this request before connecting to the report store.',
  ),
};
export function traceRequest(sector: Sector, mode: Mode) {
  const s = sectors[sector];
  const image = mode === 'image' && sector === 'commerce';
  const failure = sector === 'banking' ? 'origin' : sector === 'commerce' ? 'stock' : 'worker';
  const stop = mode === 'exception' ? failure : mode === 'edge' ? 'edge' : image ? 'cache' : undefined;
  const lanes = design(preset(sector));
  const route = image ? lanes.find((row) => row.nodes[0].id === 'asset')! : lanes[0];
  const path = image ? 'GET /images/shirt.webp' : (sector === 'saas' ? 'GET ' : 'POST ') + s.path;
  const http =
    mode === 'edge'
      ? '403'
      : mode !== 'exception'
        ? '200'
        : { banking: '200', commerce: '409', saas: '403' }[sector];
  const hops: Hop[] = [];
  const add = (id: string, label: Text, message: Text, tag: string) => hops.push({ id, label, message, tag });
  add(
    'connect',
    t('DNS và TLS', 'DNS and TLS'),
    t(
      'Tên miền đã bật proxy. Trình duyệt hoặc ứng dụng tìm địa chỉ Cloudflare rồi thiết lập kết nối HTTPS.',
      'The hostname is proxied. The client resolves a Cloudflare address and opens an HTTPS connection.',
    ),
    'HTTPS',
  );
  for (const node of route.nodes) {
    let message = node.detail;
    if (node.id === 'origin' && !stop) message = s.success;
    if (node.id === 'client' && mode === 'exception')
      message = {
        banking: t(
          'Đối tác chưa nhận được phản hồi nên gửi lại đúng lệnh cũ, cùng mã yêu cầu.',
          'A partner did not receive a reply and retries with the same request key and payload.',
        ),
        commerce: t(
          'Hai người cùng chọn sản phẩm cuối cùng. Ta theo dõi yêu cầu đến sau.',
          'Two shoppers want the final item. Follow the second request.',
        ),
        saas: t(
          'Người dùng đã đăng nhập nhưng mở đường dẫn báo cáo của tổ chức khác.',
          'A signed-in user follows a report link belonging to another organization.',
        ),
      }[sector];
    if (node.id === 'edge' && mode === 'edge')
      message = t(
        'Một quy tắc chặn tại biên khớp với yêu cầu mẫu. Cloudflare trả lỗi ngay, Worker và máy chủ gốc chưa xử lý yêu cầu.',
        'An edge block rule matches the sample request. Cloudflare returns an error before the Worker or the origin runs.',
      );
    if (node.id === 'asset')
      message = t(
        'Trình duyệt tải ảnh sản phẩm công khai qua một yêu cầu riêng.',
        'The browser requests a public product image separately.',
      );
    if (node.id === 'cache')
      message = t(
        'Bản sao ảnh còn hạn. CDN trả ảnh ngay tại biên. Tuyến đặt hàng không dùng bản sao này.',
        'The cached image is fresh. The CDN serves it at the edge. The reservation route does not use this copy.',
      );
    if (node.id === stop && mode === 'exception') message = s.result;
    add(
      node.id,
      node.title,
      message,
      node.id === 'client' || node.id === 'asset'
        ? path
        : node.id === 'cache'
          ? 'CF-Cache-Status: HIT'
          : node.id === stop
            ? http
            : node.id === 'origin'
              ? 'OK'
              : node.id === 'tunnel'
                ? 'cloudflared'
                : '→',
    );
    if (node.id === stop) break;
  }
  const result = image
    ? t(
        'Trình duyệt nhận ảnh từ cache. Không có lượt đọc ở máy chủ ảnh.',
        'The browser receives the cached image without an asset origin read.',
      )
    : mode === 'edge'
      ? t(
          'Ứng dụng nhận mã 403. Kiểm tra sự kiện bảo mật trước khi tìm lỗi ở máy chủ gốc.',
          'The client receives a 403. Review security events before checking origin logs.',
        )
      : mode === 'exception'
        ? exception[sector]
        : response[sector];
  add('reply', t('Phản hồi', 'Response'), result, image ? 'CF-Cache-Status: HIT' : 'HTTP ' + http);
  if (!stop) {
    const jobs = lanes.find((l) => l.nodes[0].id === 'confirmed')!;
    for (const job of jobs.nodes.slice(1))
      add(
        job.id,
        job.title,
        job.id === 'queue'
          ? t(
              'Trong ví dụ này, ứng dụng đã lưu kết quả và yêu cầu xử lý nền. Việc tiếp theo là đưa tác vụ vào hàng đợi.',
              'In this example the app saved the result and a work item. The pending item is now enqueued.',
            )
          : job.detail,
        '',
      );
  }
  return { hops, stop, path, http };
}
