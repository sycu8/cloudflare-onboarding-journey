import { useState } from 'react';
import { actions, advance, initial, roles, scenarios, workspace, type Scenario } from './os';
import { Icon, useLang } from './common';

export default function OsWorkspace() {
  const lang = useLang();
  const vi = lang === 'vi';
  const [state, set] = useState(() => initial());
  const { scenario, stage } = state;
  const { sources, log, brief, blocked } = workspace(state, lang);
  const action = stage === 'blocked' || stage === 'sent' || stage === 'rejected' ? null : stage;
  const restart = () => set(initial(scenario));
  return (
    <div data-os={stage}>
      <section className="lab-box os-desk">
        <div className="lab-row">
          <span className="lab-kicker">
            <i />
            {vi ? 'Ca sáng · Tòa soạn mô phỏng' : 'Morning shift · Simulated newsroom'}
          </span>
          <button className="quiet" onClick={restart}>
            <Icon name="reset" />
            {vi ? 'Làm lại' : 'Restart'}
          </button>
        </div>
        <h2>{vi ? 'Đường số 7 đã mở lại chưa?' : 'Has Road 7 reopened?'}</h2>
        <p>
          {vi
            ? 'Bạn phụ trách bàn giao cho ca sau. Chọn một tình huống rồi giao việc lần lượt cho ba agent. Mỗi agent sẽ dùng kết quả của bước trước.'
            : 'You run the shift handoff. Choose a scenario and give three agents a task in turn. Each uses the previous result.'}
        </p>
        <div className="lab-switch">
          {(Object.keys(scenarios) as Scenario[]).map((key) => (
            <button key={key} data-case={key} aria-pressed={key === scenario} onClick={() => set(initial(key))}>
              {scenarios[key][lang]}
            </button>
          ))}
        </div>
        <ol className="cloud-path">
          {roles.map(({ name, tool }, i) => (
            <li
              key={tool}
              aria-current={i === log.length && action ? 'step' : undefined}
              className={blocked && i === log.length - 1 ? 'denied' : i === log.length && action ? 'edge' : ''}
            >
              <Icon
                name={
                  i < log.length
                    ? blocked && i === log.length - 1
                      ? 'shield'
                      : stage === 'rejected' && i === 3
                        ? 'reset'
                        : 'check'
                    : (['database', 'shield', 'worker', 'person'] as const)[i]
                }
              />
              {name[lang]}
              <small>{tool}</small>
            </li>
          ))}
        </ol>
        <div className="os-grid">
          <div>
            <h3>{vi ? 'Nguồn tin giả lập' : 'Sample sources'}</h3>
            {sources.map((source) => (
              <p key={source}>{source}</p>
            ))}
          </div>
          <div>
            <h3>Gadget · {vi ? 'Sổ bàn giao' : 'Shift notes'}</h3>
            <p data-brief>
              {brief ??
                (vi
                  ? 'Chưa có bản nháp. Hai nguồn cần xác nhận cùng một thông tin.'
                  : 'No draft yet. Two sources must agree first.')}
            </p>
            <strong>
              {vi ? 'Hộp thư ca sau' : 'Next shift inbox'} · <span data-inbox>{stage === 'sent' ? 1 : 0}</span>
            </strong>
          </div>
        </div>
        <div className="lab-note" role="status">
          <b>
            {blocked
              ? vi
                ? 'Dừng để kiểm tra'
                : 'Stopped for review'
              : action
                ? roles[log.length].name[lang]
                : vi
                  ? 'Kết thúc ca'
                  : 'Shift complete'}
          </b>
          <p>
            {log.at(-1) ??
              (vi
                ? 'Gatekeeper kiểm tra quyền đọc trước khi agent mở tài liệu.'
                : 'Gatekeeper checks access before the agent opens a document.')}
          </p>
        </div>
        <div className="lab-row">
          {action ? (
            <button className="lab-action" data-next onClick={() => set(advance(state, action))}>
              {actions[action][lang]} →
            </button>
          ) : (
            <button
              className="lab-action"
              onClick={() => set(initial(scenario === 'match' ? 'conflict' : 'match'))}
            >
              {vi ? 'Thử tình huống khác' : 'Try another scenario'} →
            </button>
          )}
          {stage === 'review' && (
            <button className="quiet" data-reject onClick={() => set(advance(state, 'reject'))}>
              {vi ? 'Giữ lại bản nháp' : 'Hold draft'}
            </button>
          )}
        </div>
        {log.length > 0 && (
          <details>
            <summary>
              {vi ? 'Nhật ký phối hợp' : 'Activity log'} · {log.length}
            </summary>
            <ol>
              {log.map((entry, i) => (
                <li key={i}>
                  <code>{roles[i].tool}</code> · {entry}
                </li>
              ))}
            </ol>
          </details>
        )}
      </section>
      <p className="minor">
        {vi
          ? 'Mô phỏng chạy ngay trong trình duyệt bằng dữ liệu mẫu và quy tắc có sẵn. Không gọi mô hình AI, không tính phí AI. Tải lại trang sẽ xóa phiên.'
          : 'This simulation runs locally with sample data and fixed rules. No AI calls or AI charges. Reloading clears the session.'}
      </p>
      <section className="case-notes">
        <div>
          <h3>{vi ? 'Vì sao cần vùng làm việc chung?' : 'Why share a workspace?'}</h3>
          <p>
            {vi
              ? 'Trong ví dụ này, agent đối chiếu đọc lại đúng hai bản tin mà agent đầu tiên đã chọn. Sổ bàn giao là một Gadget mẫu để bạn xem kết quả mà không phải đọc lại cả cuộc trò chuyện.'
              : 'The verifier reads the same two reports the researcher selected. The handoff Gadget lets you review the result without reading the entire conversation.'}
          </p>
        </div>
        <div>
          <h3>{vi ? 'Ai được làm gì?' : 'Who can do what?'}</h3>
          <p>
            {vi
              ? 'Trong bài tập này, Gatekeeper giới hạn quyền đọc. Tòa soạn tự đặt thêm hai quy tắc là phải có hai nguồn khớp nhau và phải có người duyệt trước khi bàn giao.'
              : 'Here Gatekeeper limits read access. Two matching sources and human approval are editorial rules for this exercise.'}
          </p>
        </div>
      </section>
      <p>
        <a href="/tracks/ai-security-adoption/asa-5-l1/#architecture">
          {vi ? 'Xem kiến trúc Cloudflare OS' : 'Explore Cloudflare OS architecture'} →
        </a>
      </p>
      <p className="minor">
        <a href="https://github.com/cloudflare/cloudflare-os">Cloudflare OS ↗</a> ·{' '}
        <a href="https://github.com/cloudflare/cloudflare-os-starter">Cloudflare OS Starter ↗</a>
      </p>
    </div>
  );
}
