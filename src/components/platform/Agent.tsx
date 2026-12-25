import { useEffect, useRef, useState } from 'react';
import { examples, runAgent, type Decision } from './agent';
import { Icon, Sources, useLang } from './common';
import { t } from '../../data/platform';

type Turn = { prompt: string; result: ReturnType<typeof runAgent>; decision?: Decision };
const labels = {
  lookup: t('Tra cứu', 'Lookup'),
  source: t('Xem nguồn', 'Source'),
  draft: t('Soạn bản tin', 'Draft'),
  restricted: t('Ngoài phạm vi', 'Out of scope'),
  clarify: t('Hỏi lại', 'Clarify'),
};
const decisions = {
  sent: t('Đã chuyển vào hộp thư mô phỏng của ca sau.', 'Added to the simulated inbox for the next shift.'),
  rejected: t('Đã bỏ bản nháp. Ca sau không nhận được tin.', 'Draft discarded. Nothing was sent.'),
};
export default function Agent() {
  const lang = useLang();
  const vi = lang === 'vi';
  const [turns, setTurns] = useState<Turn[]>([]);
  const [question, edit] = useState('');
  const [tip, explain] = useState('');
  const [busy, loading] = useState(false);
  const [failed, error] = useState(false);
  const [inbox, send] = useState(0);
  const history = useRef<HTMLDivElement>(null);
  const task = useRef<AbortController | null>(null);
  const last = turns.at(-1);
  const result = last?.result;
  const waiting = !!result?.draft && !last?.decision;
  useEffect(() => {
    if (history.current) history.current.scrollTop = history.current.scrollHeight;
  }, [turns, lang]);
  useEffect(() => () => task.current?.abort(), []);
  function clearTip() {
    task.current?.abort();
    task.current = null;
    loading(false);
    explain('');
    error(false);
  }
  function ask(text: string) {
    if (waiting || !text.trim()) return;
    clearTip();
    setTurns([...turns.slice(-9), { prompt: text.trim(), result: runAgent(text.trim(), result?.road) }]);
    edit('');
  }
  function decide(decision: Decision) {
    if (!waiting || !last) return;
    setTurns([...turns.slice(0, -1), { ...last, decision }]);
    if (decision === 'sent') send(inbox + 1);
  }
  async function coach() {
    if (!result || busy) return;
    const controller = new AbortController();
    task.current = controller;
    const timer = setTimeout(() => controller.abort(), 18000);
    loading(true);
    error(false);
    explain('');
    // Send only fixed lesson text. Never include a visitor message or chat history.
    const topic = result.draft
      ? 'human approval before sending an agent draft'
      : result.record
        ? 'verifying the source of a tool result'
        : 'refusing an unsupported action or missing evidence';
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          prompt: 'Cloudflare Agents SDK. Give one brief teaching example about ' + topic + '.',
        }),
        signal: controller.signal,
      });
      if (!res.ok) throw Error();
      const { result: data } = await res.json();
      const text = typeof data === 'string' ? data : (data?.response ?? data?.choices?.[0]?.message?.content);
      if (typeof text !== 'string' || !text.trim()) throw Error();
      if (task.current === controller) explain(text);
    } catch {
      if (task.current === controller) error(true);
    } finally {
      clearTimeout(timer);
      if (task.current === controller) loading(false);
    }
  }
  return (
    <>
      <div className="agent-grid">
        <div className="lab-box conversation">
          <div className="lab-row">
            <span className="lab-kicker">
              <i />
              {vi ? 'Tòa soạn thử nghiệm' : 'Demo newsroom'}
            </span>
            <button
              className="quiet"
              onClick={() => {
                setTurns([]);
                clearTip();
                edit('');
                send(0);
              }}
            >
              <Icon name="reset" />
              {vi ? 'Làm lại' : 'Reset'}
            </button>
          </div>
          <div className="messages" role="log" ref={history}>
            {!last && (
              <div className="welcome">
                <Icon name="ai" />
                <h2>{vi ? 'Bạn muốn hỏi đường nào?' : 'Which road should we check?'}</h2>
                <p>
                  {vi
                    ? 'Có bản tin mẫu về đường 7 và 9. Thử hỏi đường 8 để xem trợ lý làm gì khi thiếu dữ liệu.'
                    : 'There are sample bulletins for roads 7 and 9. Try Road 8 to see how the agent handles missing data.'}
                </p>
              </div>
            )}
            {turns.map(({ prompt, result: r, decision }, i) => (
              <div className="turn" key={i}>
                <div>{prompt}</div>
                <p>{r.answer[lang]}</p>
                {r.record && (
                  <small>
                    {r.record.source} · {r.record.asOf}
                  </small>
                )}
                {decision && <b>{decisions[decision][lang]}</b>}
              </div>
            ))}
          </div>
          {waiting ? (
            <div className="approval">
              <b>{vi ? 'Cho phép gửi bản nháp này?' : 'Send this draft?'}</b>
              <div className="lab-actions">
                <button className="lab-action" onClick={() => decide('sent')}>
                  {vi ? 'Duyệt gửi mô phỏng' : 'Approve simulated send'}
                </button>
                <button className="quiet" onClick={() => decide('rejected')}>
                  {vi ? 'Từ chối' : 'Reject'}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="prompts">
                {examples.map((p, i) => (
                  <button key={i} onClick={() => ask(p[lang])}>
                    {p[lang]}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  ask(question);
                }}
              >
                <input
                  aria-label={vi ? 'Câu hỏi' : 'Question'}
                  maxLength={240}
                  value={question}
                  onChange={(e) => edit(e.target.value)}
                  placeholder={vi ? 'Hỏi về một tuyến đường…' : 'Ask about a road…'}
                />
                <button disabled={!question.trim()} className="lab-action">
                  {vi ? 'Gửi' : 'Send'} ↑
                </button>
              </form>
            </>
          )}
          <p className="minor">
            {vi
              ? 'Trợ lý phân loại câu hỏi ngay trên trình duyệt. Dữ liệu và thao tác gửi đều là mô phỏng.'
              : 'Questions are classified in your browser. All records and sends are simulated.'}
          </p>
        </div>
        <div className="lab-box trace" aria-live="polite">
          <h2>{vi ? 'Agent vừa làm gì?' : 'What did the agent do?'}</h2>
          <ol>
            <li data-on={!!result}>
              <Icon name="ai" />
              <div>
                <b>{vi ? 'Hiểu câu hỏi' : 'Classify intent'}</b>
                <p>{result ? labels[result.intent][lang] : vi ? 'Chờ câu hỏi' : 'Waiting for a question'}</p>
              </div>
            </li>
            <li data-on={!!result}>
              <Icon name="shield" />
              <div>
                <b>{vi ? 'Kiểm tra quyền' : 'Check permissions'}</b>
                <p>
                  {result?.intent === 'restricted'
                    ? vi
                      ? 'Từ chối truy cập'
                      : 'Access denied'
                    : vi
                      ? 'Chỉ đọc bản tin công khai'
                      : 'Public bulletins only'}
                </p>
              </div>
            </li>
            <li data-on={!!result?.tools.length}>
              <Icon name="worker" />
              <div>
                <b>{vi ? 'Gọi công cụ' : 'Call tools'}</b>
                {result?.tools.length ? (
                  result.tools.map((tool) => <code key={tool}>{tool}</code>)
                ) : (
                  <p>{vi ? 'Chưa gọi công cụ' : 'No tool called'}</p>
                )}
                {result?.tools.length && !result.record ? <code>unknown</code> : null}
              </div>
            </li>
            <li data-on={!!result?.draft}>
              <Icon name="check" />
              <div>
                <b>{vi ? 'Duyệt bàn giao' : 'Review handoff'}</b>
                <p>
                  {last?.decision
                    ? decisions[last.decision][lang]
                    : waiting
                      ? vi
                        ? 'Chờ bạn duyệt'
                        : 'Awaiting review'
                      : vi
                        ? 'Chưa có bản nháp'
                        : 'No pending draft'}
                </p>
              </div>
            </li>
          </ol>
          <div className="inbox">
            {vi ? 'Hộp thư mô phỏng' : 'Simulated inbox'} <strong>{inbox}</strong>
          </div>
        </div>
      </div>
      <div className="case-notes">
        <div>
          <h3>{vi ? 'Thử hỏi tiếp mà không nhắc lại tên đường' : 'Try a follow-up without a road number'}</h3>
          <p>
            {vi
              ? 'Hỏi “Đường số 9 thế nào?”, rồi nhập “Nguồn ở đâu?” và “Soạn bàn giao”. Trợ lý nhớ tuyến vừa hỏi. Bạn có thể từ chối bản nháp hoặc duyệt và xem số tin trong hộp thư thay đổi.'
              : 'Ask “Is Road 9 open?”, then “Source?” and “Draft a handoff”. The agent remembers the road. Reject the draft or approve it and check the inbox counter.'}
          </p>
        </div>
        <div>
          <h3>{vi ? 'Từ ví dụ này đến ứng dụng thật' : 'From this example to a real app'}</h3>
          <p>
            {vi
              ? 'Trình duyệt so câu hỏi với các mẫu tiếng Việt và tiếng Anh để chọn thao tác gần nhất. Khi triển khai với Agents SDK, hãy kiểm tra danh tính và quyền gọi công cụ trên máy chủ, lưu trạng thái theo phiên và kiểm tra lại trước khi gửi.'
              : 'The browser matches your question against Vietnamese and English examples to choose the closest intent. In an Agents SDK deployment, authorize tools on the server, keep state per session and verify permission again before sending.'}
          </p>
          <a href="/tracks/ai-security-adoption/asa-4-l1/#architecture">
            {vi ? 'Xem sơ đồ và mã mẫu' : 'Explore the architecture and example code'} →
          </a>
        </div>
        {last && (
          <div className="lab-note">
            <h3>Workers AI</h3>
            <p>
              {vi
                ? 'Bạn có thể yêu cầu mô hình giải thích thêm về bước vừa thử. Chỉ chủ đề bài học được gửi đi. Hãy đối chiếu phần giải thích với tài liệu bên dưới.'
                : 'Ask the model to explain this step. Only a fixed lesson topic is sent. Check the explanation against the references below.'}
            </p>
            <button className="quiet" disabled={busy} onClick={coach}>
              {busy
                ? vi
                  ? 'Đang xử lý…'
                  : 'Working…'
                : vi
                  ? 'Nhờ Workers AI giải thích'
                  : 'Ask Workers AI to explain'}
            </button>
            <p role="status" style={{ whiteSpace: 'pre-wrap' }}>
              {failed
                ? vi
                  ? 'Chưa lấy được câu trả lời từ Workers AI. Bạn vẫn có thể tiếp tục thử các công cụ ở trên.'
                  : 'Workers AI is unavailable. You can keep using the tools above.'
                : tip}
            </p>
          </div>
        )}
      </div>
      <Sources names={['Agents SDK', 'Workers AI', 'Durable Objects', 'Cloudflare Access']} />
    </>
  );
}
