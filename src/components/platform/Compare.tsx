import { useState } from 'react';
import { workloads, workloadsList, compare, type Workload } from './networkModel';
import { useLang, Icon } from './common';
import '../../styles/networkLab.css';

export default function Compare() {
  const lang = useLang(),
    vi = lang === 'vi';
  const [key, pick] = useState<Workload>('image');
  const [total, count] = useState(1000);
  const [pct, adjust] = useState(80);
  const [enabled, toggle] = useState(true);
  const w = workloads[key];
  const { before, handled, after } = compare(total, pct, enabled);
  const format = (n: number) => n.toLocaleString(vi ? 'vi-VN' : 'en-US');
  function load(k: Workload) {
    pick(k);
    adjust(workloads[k].example);
    toggle(true);
  }
  const outcome =
    key === 'image'
      ? vi
        ? 'Trả ảnh từ cache'
        : 'Served from cache'
      : key === 'staff'
        ? vi
          ? 'Từ chối truy cập'
          : 'Access denied'
        : vi
          ? 'Chặn tại WAF'
          : 'Blocked by WAF';
  const details = {
    image: vi
      ? 'Ảnh công khai còn hạn có thể được trả ngay tại biên. Khi chưa có bản sao, Cloudflare cần lấy ảnh từ máy chủ. Giỏ hàng và trang tài khoản cần chính sách cache riêng.'
      : 'Fresh public images can be served at the edge. Misses reach the origin. Use separate cache policies for carts and account pages.',
    api: vi
      ? 'WAF loại yêu cầu khớp quy tắc chặn. Ứng dụng vẫn phải kiểm tra quyền, giá trị đơn hàng và chống xử lý trùng. Kiểm tra yêu cầu hợp lệ bị chặn nhầm trước khi áp dụng.'
      : 'The WAF blocks matches. Application authorization, order validation and duplicate handling remain necessary. Check for false positives before enforcing a rule.',
    staff: vi
      ? 'Access kiểm tra danh tính và chính sách trước khi chuyển tiếp. Trong ví dụ này, cloudflared mở kết nối từ mạng riêng ra Cloudflare. Ứng dụng vẫn quyết định nhân viên được xem dữ liệu nào.'
      : 'Access checks identity and policy before forwarding. Here cloudflared connects out from the private network. The application still controls which records a user can read.',
  };
  return (
    <div className="network-lab compare" data-workload={key}>
      <div className="net-head">
        <span className="net-label">{vi ? 'Chọn tình huống' : 'Choose a workload'}</span>
        <button
          className="net-reset"
          onClick={() => {
            load('image');
            count(1000);
          }}
        >
          <Icon name="reset" />
          {vi ? 'Đặt lại' : 'Reset'}
        </button>
      </div>
      <div className="net-options">
        {workloadsList.map((k) => (
          <button key={k} data-example={k} aria-pressed={key === k} onClick={() => load(k)}>
            {workloads[k].name[lang]}
          </button>
        ))}
      </div>
      <div className="model-settings">
        <label>
          {vi ? 'Tổng số yêu cầu' : 'Total requests'}
          <b>{format(total)}</b>
          <input
            data-total
            type="range"
            min="100"
            max="10000"
            step="100"
            value={total}
            onChange={(e) => count(+e.currentTarget.value)}
          />
        </label>
        <label>
          {w.label[lang]}
          <b>{pct}%</b>
          <input
            data-pct
            type="range"
            min="0"
            max="100"
            value={pct}
            disabled={!enabled}
            onChange={(e) => adjust(+e.currentTarget.value)}
          />
        </label>
      </div>
      <label className="net-check">
        <input type="checkbox" checked={enabled} onChange={(e) => toggle(e.currentTarget.checked)} />
        {vi ? 'Bật' : 'Enable'} {key === 'staff' ? 'Access + Tunnel' : w.edge} · <code>{w.path}</code>
      </label>
      <div className="compare-rows">
        {[false, true].map((using) => {
          const via = using && enabled;
          return (
            <section className="compare-row" key={String(using)}>
              <h3>
                {using
                  ? vi
                    ? 'Sau khi thay đổi'
                    : 'After changes'
                  : vi
                    ? 'Trước khi thay đổi'
                    : 'Before changes'}
              </h3>
              <div className="request-row">
                <div>
                  <Icon name="person" />
                  <b>{format(total)}</b>
                  {vi ? 'yêu cầu' : 'requests'}
                </div>
                <span aria-hidden="true">→</span>
                <div className={via ? 'via' : ''}>
                  <Icon name={via ? 'shield' : 'route'} />
                  <b>{via ? (key === 'staff' ? 'Access + Tunnel' : w.edge) : key === 'staff' ? 'VPN' : 'HTTPS'}</b>
                  {via ? outcome + ' · ' + format(handled) : vi ? 'Chuyển tiếp toàn bộ' : 'Forward all'}
                </div>
                <span aria-hidden="true">{via && after === 0 ? '×' : '→'}</span>
                <div>
                  <Icon name="database" />
                  <b data-origin-count={using ? 'after' : 'before'}>{format(via ? after : before)}</b>
                  {w.origin[lang]}
                </div>
              </div>
              <div className="origin-load">
                <i style={{ width: (via ? (after / total) * 100 : 100) + '%' }} />
              </div>
            </section>
          );
        })}
      </div>
      <div className="net-result" role="status">
        <b>
          {vi ? 'Yêu cầu đến máy chủ gốc' : 'Requests reaching the origin'} · {format(before)} → {format(after)}
        </b>
        <p>
          {enabled
            ? outcome + ' · ' + format(handled) + ' (' + pct + '%). ' + details[key]
            : vi
              ? 'Khi tắt lớp xử lý mới, cả hai kiến trúc đều chuyển toàn bộ yêu cầu đến ứng dụng.'
              : 'With the new layer disabled, both paths forward every request to the application.'}
        </p>
      </div>
      <h2>{vi ? 'Đọc kết quả thế nào?' : 'How to read the comparison'}</h2>
      <p>
        {vi
          ? 'Thanh màu cam cho biết tỷ lệ yêu cầu đến máy chủ gốc. Mốc ban đầu giả định mỗi yêu cầu đến ứng dụng đúng một lần. Bạn có thể kéo tỷ lệ về 0% để xem trường hợp không giảm được tải.'
          : 'The orange bar shows the share of requests reaching the origin. The baseline assumes one origin request per incoming request. Set the rate to zero to see when origin traffic does not decrease.'}
      </p>
      <p className="minor">
        {vi
          ? 'Số liệu do bạn chọn, không phải kết quả đo. Mô hình bỏ qua lần thử lại, xác thực lại cache và các yêu cầu phụ. Giảm số yêu cầu chưa đủ để kết luận chi phí hoặc độ trễ giảm tương ứng.'
          : 'Inputs are illustrative. Retries, revalidation and subrequests are excluded. Lower request counts do not imply proportional cost or latency savings.'}
      </p>
      <a href="/unified-platform/commerce/" className="net-link">
        {vi ? 'Theo dõi một yêu cầu đặt hàng' : 'Follow a reservation request'} →
      </a>
      <p className="minor">
        <a href="https://developers.cloudflare.com/cache/concepts/cache-responses/">Cache ↗</a> ·{' '}
        <a href="https://developers.cloudflare.com/waf/custom-rules/">WAF ↗</a> ·{' '}
        <a href="https://developers.cloudflare.com/cloudflare-one/access-controls/">Access ↗</a>
      </p>
    </div>
  );
}
