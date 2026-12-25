import RequestPlayer from './RequestPlayer';
import { traceRequest, type Mode } from './requestTrace';
import Migration from './MigrationPanel';
import { migration } from './migration';
import { Fragment, useEffect, useState } from 'react';
import { builderPath, guides, sectorKeys, sectorPath, sectors, type Sector, type docs } from '../../data/platform';
import { design, keys, options, parseConfig, preset, query, type Config } from './architecture';
import { Icon, Sources, useLang } from './common';

export default function Architecture({ industry }: { industry?: Sector }) {
  const lang = useLang();
  const vi = lang === 'vi';
  const [config, setConfig] = useState<Config>(() => preset(industry ?? 'banking'));
  const [active, select] = useState(industry ? 'client' : 'worker');
  const [mode, simulate] = useState<Mode>('normal');
  const [checks, mark] = useState<string[]>([]);
  const [share, setShare] = useState<'ok' | 'manual' | ''>('');
  const [url, setUrl] = useState('');
  const { sector, enabled } = config;
  const s = sectors[sector];
  const lanes = design(config);
  const nodes = lanes.flatMap((l) => l.nodes);
  const focus = nodes.find((n) => n.id === active) ?? nodes[0];
  const request = industry ? traceRequest(sector, mode) : undefined;
  const failurePoint = request?.stop;
  const fault = mode === 'exception' || mode === 'edge';
  const stop = lanes[0].nodes.findIndex((n) => n.id === failurePoint);
  const refs = nodes.flatMap((n) => (n.source ? [n.source] : [])) as (keyof typeof docs)[];
  if (sector === 'saas') refs.push('Workers for Platforms');
  if (enabled.includes('private')) refs.push('Cloudflare Access');

  useEffect(() => {
    if (industry) return;
    const restore = () => {
      setConfig(parseConfig(location.search));
      select('worker');
      mark([]);
      setShare('');
    };
    restore();
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [industry]);

  function change(next: Config) {
    setConfig(next);
    mark([]);
    setShare('');
    const before = design(config).flatMap((l) => l.nodes);
    const revised = design(next).flatMap((l) => l.nodes);
    select(revised.find((n) => !before.some((old) => old.id === n.id))?.id ?? 'worker');
    history.replaceState(null, '', guides.builder.href + query(next));
  }
  function toggle(key: (typeof keys)[number]) {
    const add = !enabled.includes(key);
    const next = add ? [...enabled, key] : enabled.filter((k) => k !== key);
    change({ ...config, enabled: next });
  }
  const plan = migration(config, lang);
  const checklist = [...new Set(nodes.map((n) => n.check[lang])), ...(plan?.checks ?? [])];
  function exportDesign() {
    const report = [
      '# ' + s.label[lang] + ' · Cloudflare',
      s.story[lang],
      s.insight[lang],
      ...(plan?.report ?? []),
      ...lanes.flatMap((l) => [
        '',
        '## ' + l.title[lang],
        l.nodes.map((n) => n.title[lang]).join(' → '),
        ...l.nodes.map((n) => '- ' + n.title[lang] + ' — ' + n.detail[lang]),
      ]),
      '',
      vi ? '## Kiểm tra trước triển khai' : '## Pre-deployment tests',
      ...checklist.map((c, i) => '- [' + (checks.includes(String(i)) ? 'x' : ' ') + '] ' + c),
      '',
      s.metric[lang],
      location.origin + guides.builder.href + query(config),
    ].join('\n');
    const a = document.createElement('a');
    a.download = 'cloudflare-' + sector + '.md';
    a.href = URL.createObjectURL(new Blob([report], { type: 'text/markdown;charset=utf-8' }));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async function copy() {
    const value = location.origin + guides.builder.href + query(config);
    setUrl(value);
    try {
      await navigator.clipboard.writeText(value);
      setShare('ok');
    } catch {
      setShare('manual');
    }
  }
  return (
    <>
      <div className="industry-pick">
        {sectorKeys.map((k, i) => {
          const label = (
            <>
              <small>0{i + 1}</small> {sectors[k].label[lang]}
            </>
          );
          return industry ? (
            <a key={k} href={sectorPath(k)} aria-current={sector === k ? 'page' : undefined}>
              {label}
            </a>
          ) : (
            <button key={k} aria-pressed={sector === k} onClick={() => change({ ...config, ...preset(k) })}>
              {label}
            </button>
          );
        })}
      </div>
      {industry ? (
        <div className="case-intro">
          <div>
            <h2>{s.title[lang]}</h2>
            <p>{s.story[lang]}</p>
          </div>
          <a className="lab-action" href={builderPath(sector)}>
            {vi ? 'Tùy chỉnh kiến trúc' : 'Customize design'} →
          </a>
        </div>
      ) : (
        <div className="lab-box requirements">
          <div className="lab-row">
            <h2>{vi ? 'Ứng dụng cần gì?' : 'What does your app need?'}</h2>
            <button className="quiet" onClick={() => change(preset(sector))}>
              <Icon name="reset" />
              {vi ? 'Về mẫu gốc' : 'Reset'}
            </button>
          </div>
          <div className="flags">
            {keys.map((key) => (
              <label key={key}>
                <input type="checkbox" value={key} checked={enabled.includes(key)} onChange={() => toggle(key)} />
                {options[key][lang]}
              </label>
            ))}
          </div>
          <p className="minor">
            {enabled.includes('ai') && !enabled.includes('staff')
              ? vi
                ? 'Trợ lý dùng dữ liệu nội bộ nên sơ đồ tự thêm bước xác thực nhân viên.'
                : 'The AI assistant needs a staff sign-in even without the admin console.'
              : vi
                ? 'Đổi ngành để bắt đầu từ mẫu khác. Mỗi lần đổi cấu hình sẽ đặt lại danh sách kiểm tra.'
                : 'Choose another sector for a fresh template. Changing the design resets the checklist.'}
          </p>
        </div>
      )}
      {!industry && <Migration config={config} change={change} lang={lang} />}
      <div className="lab-box map-box">
        <div className="lab-row">
          <span className="lab-kicker">
            <i /> {vi ? 'Sơ đồ tham khảo' : 'Reference design'} · {lanes.length} {vi ? 'luồng' : 'flows'}
          </span>
          <code>{request ? request.path : s.path}</code>
        </div>
        {industry && (
          <>
            <div className="lab-switch">
              {(
                ['normal', 'edge', ...(sector === 'commerce' ? ['image' as const] : []), 'exception'] as const
              ).map((k) => (
                <button
                  key={k}
                  data-mode={k}
                  aria-pressed={mode === k}
                  onClick={() => {
                    if (mode === k) return;
                    simulate(k);
                    select(k === 'image' ? 'asset' : 'client');
                  }}
                >
                  {k === 'normal'
                    ? vi
                      ? 'Bình thường'
                      : 'Normal flow'
                    : k === 'edge'
                      ? vi
                        ? 'Chặn tại biên'
                        : 'Edge block'
                      : k === 'image'
                        ? vi
                          ? 'Ảnh có sẵn trong cache'
                          : 'Image cache hit'
                        : s.failure[lang]}
                </button>
              ))}
            </div>
            <RequestPlayer key={mode} request={request!} sector={sector} lang={lang} mode={mode} onStep={select} />
            <h2 className="trace-overview">
              {vi ? 'Xem từng dịch vụ trong kiến trúc' : 'Inspect the architecture'}
            </h2>
          </>
        )}
        <div className="network" data-design="">
          {lanes.map(({ title, nodes: row }, r) => (
            <div className="lane" key={row[0].id}>
              <span>{title[lang]}</span>
              <div className="route">
                {row.map((n, i) => {
                  const blocked =
                    mode === 'image'
                      ? row[0].id !== 'asset' || n.id === 'assets'
                      : fault && (r === 0 ? i > stop : row[0].id === 'confirmed');
                  return (
                    <Fragment key={n.id}>
                      <button
                        data-step={n.id}
                        disabled={blocked}
                        aria-pressed={focus.id === n.id}
                        className={fault && n.id === failurePoint ? 'stop' : ''}
                        onClick={() => select(n.id)}
                      >
                        <Icon name={n.icon} />
                        <span>{n.title[lang]}</span>
                      </button>
                      {focus.id === n.id && (
                        <div className="mobile-detail" aria-live="polite">
                          <p>{n.detail[lang]}</p>
                          <b>{vi ? 'Cách kiểm tra' : 'How to test'}</b>
                          <p>{n.check[lang]}</p>
                        </div>
                      )}
                    </Fragment>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="step-detail" aria-live="polite">
          <div>
            <span className="lab-kicker">{vi ? 'Chọn một nút để xem vai trò' : 'Select a node to inspect'}</span>
            <h3>{focus.title[lang]}</h3>
            <p>{focus.detail[lang]}</p>
          </div>
          <div>
            <span className="lab-kicker">{vi ? 'Cách kiểm tra' : 'How to test'}</span>
            <p>{focus.check[lang]}</p>
          </div>
        </div>
      </div>
      {industry ? (
        <div className="case-notes">
          <div>
            <h3>{vi ? 'Cloudflare xử lý phần nào?' : 'What does Cloudflare handle?'}</h3>
            <p>{s.insight[lang]}</p>
          </div>
          <div>
            <h3>{vi ? 'Thử nghiệm trước khi triển khai' : 'Test before rollout'}</h3>
            <p>
              {s.check[lang]} {s.metric[lang]}
            </p>
          </div>
          <details>
            <summary>{s.lab[lang]}</summary>
            <p>{s.answer[lang]}</p>
          </details>
        </div>
      ) : (
        <>
          <div className="lab-row lab-actions">
            <button className="lab-action" onClick={exportDesign}>
              {vi ? 'Tải thiết kế' : 'Download design'} (.md) ↓
            </button>
            <button className="quiet" onClick={copy}>
              {share === 'ok' ? (vi ? 'Đã sao chép' : 'Copied') : vi ? 'Sao chép liên kết' : 'Copy link'}
            </button>
            <button className="quiet" onClick={() => window.print()}>
              {vi ? 'In sơ đồ' : 'Print diagram'}
            </button>
          </div>
          {share === 'manual' && (
            <input
              className="share-url"
              aria-label="URL"
              readOnly
              value={url}
              onFocus={(e) => e.target.select()}
            />
          )}
          <div className="lab-box tests">
            <div className="lab-row">
              <h2>{vi ? 'Trước khi triển khai' : 'Before deployment'}</h2>
              <b aria-live="polite">
                {checks.length} / {checklist.length}
              </b>
            </div>
            <progress value={checks.length} max={checklist.length} />
            {checklist.map((line, i) => (
              <label key={i}>
                <input
                  type="checkbox"
                  checked={checks.includes(String(i))}
                  onChange={(e) =>
                    mark(e.target.checked ? [...checks, String(i)] : checks.filter((id) => id !== String(i)))
                  }
                />
                {line}
              </label>
            ))}
            <p>{s.metric[lang]}</p>
            <a href={sectorPath(sector)}>{vi ? 'Đọc tình huống mẫu' : 'Read the case study'} →</a>
          </div>
        </>
      )}
      <p className="minor">
        {vi
          ? 'Đây là ví dụ thiết kế. Hãy kiểm tra tính năng theo gói, yêu cầu lưu trữ dữ liệu và chính sách của tổ chức trước khi áp dụng. Công cụ không tạo tài nguyên.'
          : 'This example does not provision resources. Check plan availability, data residency and organizational requirements before adoption.'}
      </p>
      <Sources names={refs} />
    </>
  );
}
