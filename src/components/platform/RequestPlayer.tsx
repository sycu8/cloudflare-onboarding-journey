import { useEffect, useState } from 'react';
import { sectors, type Sector } from '../../data/platform';
import type { traceRequest, Mode } from './requestTrace';
import { Icon } from './common';

export default function RequestPlayer({
  request,
  sector,
  mode,
  lang,
  onStep,
}: {
  request: ReturnType<typeof traceRequest>;
  sector: Sector;
  mode: Mode;
  lang: 'vi' | 'en';
  onStep: (id: string) => void;
}) {
  const vi = lang === 'vi';
  const { hops, http } = request;
  const [at, setAt] = useState(0);
  const [playing, play] = useState(false);
  const current = hops[at];
  const last = at === hops.length - 1;
  const reply = hops.findIndex((h) => h.id === 'reply');
  const queue = hops.findIndex((h) => h.id === 'queue');
  const isJob = queue !== -1 && at >= queue;
  function go(i: number, auto = false) {
    setAt(i);
    play(auto && i < hops.length - 1);
    const id = hops[i].id;
    onStep(id === 'reply' ? hops[i - 1].id : id === 'connect' ? hops[1].id : id);
  }
  useEffect(() => {
    if (!playing || last) return;
    const timer = window.setTimeout(() => go(at + 1, true), 4000);
    return () => window.clearTimeout(timer);
  }, [playing, at, last]);
  return (
    <section className="request-player" data-trace={mode} data-hop={current.id}>
      <div className="lab-row">
        <h2>{vi ? 'Theo dấu một yêu cầu' : 'Follow one request'}</h2>
        <span className="lab-kicker">{vi ? 'Mô phỏng' : 'Simulation'}</span>
      </div>
      <p className="minor">
        {vi
          ? 'Chọn từng chặng hoặc bấm Chạy để theo dõi. Các mã phản hồi minh họa cách ứng dụng mẫu xử lý yêu cầu.'
          : 'Select a hop or press Play. Response codes illustrate the sample application’s behavior.'}
      </p>
      <ol className="hop-line">
        {hops.map((h, i) => (
          <li key={h.id} className={i === queue ? 'hop-async' : ''}>
            <button
              data-hop-id={h.id}
              aria-current={i === at ? 'step' : undefined}
              data-seen={i < at}
              onClick={() => go(i)}
            >
              <span>{i < at ? <Icon name="check" /> : i + 1}</span>
              {h.label[lang]}
            </button>
          </li>
        ))}
      </ol>
      <div className="trace-summary" aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
        <div className="lab-row">
          <b>
            {at + 1}/{hops.length} · {current.label[lang]}
          </b>
          <code>{isJob ? sectors[sector].event[lang] : current.tag}</code>
        </div>
        <p>{current.message[lang]}</p>
      </div>
      <div className="trace-controls">
        <button
          className="lab-action"
          data-play
          onClick={() => {
            if (last) go(0, true);
            else play(!playing);
          }}
        >
          {playing ? (vi ? 'Tạm dừng' : 'Pause') : last ? (vi ? 'Chạy lại' : 'Replay') : vi ? 'Chạy' : 'Play'}
        </button>
        <button className="quiet" data-prev disabled={!at} onClick={() => go(at - 1)}>
          ← {vi ? 'Trước' : 'Back'}
        </button>
        <button className="quiet" data-next-hop disabled={last} onClick={() => go(at + 1)}>
          {vi ? 'Tiếp' : 'Next'} →
        </button>
        <button className="quiet" data-restart aria-label={vi ? 'Về đầu' : 'Restart'} onClick={() => go(0)}>
          <Icon name="reset" />
        </button>
      </div>
      <div className="trace-readout">
        <span>
          {vi ? 'Phản hồi' : 'Response'} <strong data-response>{at >= reply ? 'HTTP ' + http : '—'}</strong>
        </span>
        <span>
          {vi ? 'Đến máy chủ gốc' : 'Origin reached'}{' '}
          <strong data-origin>
            {hops.slice(0, at + 1).some((h) => h.id === 'origin')
              ? vi
                ? 'Có'
                : 'Yes'
              : vi
                ? at >= reply
                  ? 'Không'
                  : 'Chưa'
                : 'No'}
          </strong>
        </span>
        <span>
          {vi ? 'Tác vụ nền' : 'Background job'}{' '}
          <strong data-job>
            {isJob
              ? last
                ? vi
                  ? 'Đã xử lý'
                  : 'Processed'
                : vi
                  ? 'Đã xếp hàng'
                  : 'Queued'
              : queue === -1 && at >= reply
                ? vi
                  ? 'Không tạo'
                  : 'None'
                : '—'}
          </strong>
        </span>
      </div>
    </section>
  );
}
