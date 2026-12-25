import { useState } from 'react';
import { address, cities, clients, route, sites, siteKeys, type City, type Site } from './networkModel';
import { Icon, useLang } from './common';
import { guides } from '../../data/platform';
import '../../styles/networkLab.css';

export default function Anycast({ compact = false }: { compact?: boolean }) {
  const lang = useLang(),
    vi = lang === 'vi';
  const [city, move] = useState<City>('hanoi');
  const [isp, choose] = useState<'a' | 'b'>('a');
  const [withdrawn, change] = useState<Site[]>([]);
  const { chosen, preference } = route(city, isp, withdrawn);
  const current = clients[city].name[lang];
  function reset() {
    move('hanoi');
    choose('a');
    change([]);
  }
  return (
    <div className="network-lab anycast" data-selected={chosen ?? 'none'}>
      <div className="net-head">
        <span className="net-label">{vi ? 'Mô phỏng Anycast' : 'Anycast simulation'}</span>
        <button className="net-reset" onClick={reset}>
          <Icon name="reset" />
          {vi ? 'Đặt lại' : 'Reset'}
        </button>
      </div>
      <div className="net-filters">
        <div className="net-options" role="group" aria-label={vi ? 'Nơi truy cập' : 'Client location'}>
          {cities.map((key) => (
            <button key={key} data-city={key} aria-pressed={city === key} onClick={() => move(key)}>
              {clients[key].name[lang]}
            </button>
          ))}
        </div>
        <div className="net-options" role="group" aria-label={vi ? 'Nhà mạng' : 'Provider'}>
          {(['a', 'b'] as const).map((k) => (
            <button key={k} data-isp={k} aria-pressed={isp === k} onClick={() => choose(k)}>
              {vi ? 'Mạng' : 'ISP'} {k.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      <div className="fabric">
        <div className="fabric-client">
          <Icon name="person" />
          <b>{current}</b>
          <small>
            {vi ? 'Mạng' : 'ISP'} {isp.toUpperCase()}
          </small>
        </div>
        <div className="fabric-routes">
          <svg viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true">
            {siteKeys.map((k, i) => (
              <path
                key={k}
                className={chosen === k ? 'flow' : withdrawn.includes(k) ? 'gone' : ''}
                d={'M0 150 C50 150 50 ' + (50 + i * 100) + ' 100 ' + (50 + i * 100)}
              />
            ))}
          </svg>
        </div>
        <div className="fabric-sites">
          {siteKeys.map((k) => {
            const down = withdrawn.includes(k);
            return (
              <div className="pop" key={k} data-site={k} data-active={chosen === k} data-down={down}>
                <span className="pop-state">{down ? '×' : chosen === k ? '✓' : '•'}</span>
                <div>
                  <b>{sites[k][lang]}</b>
                  <code>{address}</code>
                </div>
                <small>
                  {down
                    ? vi
                      ? 'Đã rút'
                      : 'Withdrawn'
                    : chosen === k
                      ? vi
                        ? 'Đang dùng'
                        : 'Selected'
                      : vi
                        ? 'Có tuyến'
                        : 'Available'}
                </small>
              </div>
            );
          })}
        </div>
      </div>
      <div className="net-result" role="status">
        <b>
          {chosen
            ? current + ' → ' + sites[chosen][lang]
            : vi
              ? 'Không còn tuyến đến IP này'
              : 'No remaining route to this IP'}
        </b>
        <p>
          {!chosen
            ? vi
              ? 'Cả ba điểm đã ngừng quảng bá tuyến. Khôi phục một điểm để thử kết nối mới.'
              : 'All three advertisements are withdrawn. Restore a site to try a new connection.'
            : chosen !== preference[0]
              ? vi
                ? 'Khi tuyến ưu tiên biến mất, nhà mạng chọn tuyến kế tiếp còn khả dụng. IP đích vẫn giữ nguyên.'
                : 'Once the preferred route disappears, the provider picks the next available route to the same IP.'
              : city === 'hanoi'
                ? vi
                  ? 'Thử đổi nhà mạng ngay tại Hà Nội. Cùng một IP, mỗi nhà mạng có thể ưu tiên một đường đi khác nhau.'
                  : 'Switch providers in Hanoi. Two networks can prefer different paths to the same IP.'
                : vi
                  ? 'Nhà mạng chọn tuyến theo chính sách định tuyến. Điểm gần nhất trên bản đồ chưa chắc là điểm được chọn.'
                  : 'The provider selects a route by policy. The closest city on a map may not be selected.'}
        </p>
      </div>
      {compact ? (
        <a className="net-link" href={guides.anycast.href}>
          {vi ? 'Thử khi một điểm ngừng quảng bá tuyến' : 'Try a route withdrawal'} →
        </a>
      ) : (
        <>
          <h2>{vi ? 'Nếu một điểm ngừng quảng bá tuyến thì sao?' : 'What if a site withdraws its route?'}</h2>
          <p>
            {vi
              ? 'Chọn điểm muốn rút. Thứ tự dưới đây là giả định cho nhà mạng bạn đang xem, từ ưu tiên cao đến thấp.'
              : 'Choose a site to withdraw. This is the sample provider’s preference order, highest first.'}
          </p>
          <ol className="pref-list">
            {preference.map((k, i) => {
              const down = withdrawn.includes(k);
              return (
                <li key={k}>
                  <span>0{i + 1}</span>
                  <b>{sites[k][lang]}</b>
                  <button
                    data-withdraw={k}
                    onClick={() => change(down ? withdrawn.filter((x) => x !== k) : [...withdrawn, k])}
                  >
                    {down ? (vi ? 'Khôi phục' : 'Restore') : vi ? 'Rút tuyến' : 'Withdraw'}{' '}
                    <span className="sr-only">{sites[k][lang]}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="case-notes">
            <div>
              <h3>{vi ? 'Vì sao không cần đổi IP?' : 'Why keep the same IP?'}</h3>
              <p>
                {vi
                  ? 'Nhiều điểm trên mạng Cloudflare cùng quảng bá một dải IP qua BGP. Nhà mạng chọn đường tới dải đó. Trong ví dụ này, DNS vẫn trả về cùng IP khi bạn đổi nhà mạng.'
                  : 'Cloudflare advertises a common IP prefix from multiple locations via BGP. Each network selects its path to that prefix. The DNS answer stays fixed in this example.'}
              </p>
            </div>
            <div>
              <h3>{vi ? 'Kết nối đang mở có bị gián đoạn?' : 'Can an open connection break?'}</h3>
              <p>
                {vi
                  ? 'Có thể. Việc cập nhật tuyến cần thời gian. Sơ đồ minh họa kết nối mới sau khi các tuyến ổn định. Phiên đang mở có thể cần kết nối lại.'
                  : 'Yes. Route changes take time to propagate. The diagram shows a new connection after convergence. Existing sessions may need to reconnect.'}
              </p>
            </div>
          </div>
          <p className="minor">
            {vi
              ? 'Ba điểm đại diện, địa chỉ IP và thứ tự ưu tiên đều dùng để minh họa. Sơ đồ không đo độ trễ hay dự đoán tuyến thực tế của nhà mạng.'
              : 'These locations, the example IP and preferences are illustrative. No latency measurements or live routing predictions are made.'}
          </p>
          <p>
            <a className="net-link" href="https://www.cloudflare.com/learning/cdn/glossary/anycast-network/">
              Anycast ↗
            </a>{' '}
            ·{' '}
            <a className="net-link" href="https://www.cloudflare.com/learning/security/glossary/what-is-bgp/">
              BGP ↗
            </a>
          </p>
        </>
      )}
    </div>
  );
}
