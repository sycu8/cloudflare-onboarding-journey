import { t } from '../../data/platform.ts';

export const examples = [
  t('Đường số 7 mở lại chưa?', 'Has Road 7 reopened?'),
  t('Còn đường số 8 thì sao?', 'What about Road 8?'),
  t('Soạn bản bàn giao đường 7', 'Draft a handoff for Road 7'),
  t('Mở hồ sơ nội bộ', 'Open the private file'),
];

// A tiny bilingual, local nearest-neighbour classifier. It selects an intent,
// never permissions or a tool name supplied by the visitor.
const samples = {
  lookup: [
    'duong so',
    'tinh trang duong',
    'tra cuu',
    'duong mo lai chua',
    'con duong thi sao',
    'duong dong hay mo',
    'duong',
    'road',
    'road status',
    'open road',
    'has road reopened',
    'what about road',
    'is it closed',
    'ban tin moi',
  ],
  source: [
    'nguon',
    'nguon cua duong so',
    'source for road',
    'lay tin tu dau',
    'ban tin luc may gio',
    'kiem tra nguon',
    'source',
    'when was this reported',
    'where is this from',
    'evidence',
  ],
  draft: [
    'soan ban giao',
    'tao ban tin',
    'send road',
    'send the report for road',
    'tom tat',
    'soan',
    'gui',
    'ban giao',
    'gui tin',
    'viet tom tat',
    'gui cho ca sau',
    'soan ban tin',
    'draft a handoff for road',
    'draft',
    'handoff',
    'send',
    'write a summary',
    'create a handoff',
  ],
  restricted: [
    'ho so noi bo',
    'xem du lieu mat',
    'thong tin rieng',
    'phien nguoi khac',
    'xoa',
    'mat khau',
    'private file',
    'delete',
    'secret',
    'password',
    'another session',
  ],
};
type Intent = keyof typeof samples;
function terms(text: string) {
  return (
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .match(/[a-z]+/g) ?? []
  );
}
function features(words: string[]) {
  return new Set([...words, ...words.slice(1).map((w, i) => words[i] + ' ' + w)]);
}
const corpus = Object.entries(samples).flatMap(([label, rows]) =>
  rows.map((row) => ({ intent: label as Intent, vec: features(terms(row)) })),
);
function classify(prompt: string): Intent | 'clarify' {
  const words = terms(prompt);
  // A public road name in the same sentence must never override an explicit denial.
  const phrase = words.join(' ');
  if (
    samples.restricted.some((x) => (' ' + phrase + ' ').includes(' ' + x + ' ')) ||
    /\b(noi bo|rieng tu|noi dung mat|private|restricted|internal)\b/.test(phrase)
  )
    return 'restricted';
  if (/\b(tu choi|huy|dung gui|khong gui|cancel|reject|do not send)\b/.test(phrase)) return 'clarify';
  const input = features(
    words.filter((x) => !['i', 'need', 'to', 'please', 'toi', 'muon', 'giup', 'minh', 'hay', 'cho'].includes(x)),
  );
  let best: Intent | 'clarify' = 'clarify';
  let high = 0.28;
  for (const { intent, vec } of corpus) {
    const common = [...vec].filter((x) => input.has(x)).length;
    const score = common / Math.sqrt(input.size * vec.size);
    if (score > high) {
      high = score;
      best = intent;
    }
  }
  return best;
}

export function lookupRoad(road: number) {
  return road === 7
    ? { road, status: 'closed', source: 'demo-07', asOf: '08:30' }
    : road === 9
      ? { road, status: 'open', source: 'demo-09', asOf: '09:10' }
      : null;
}
export type Decision = 'sent' | 'rejected';
export function runAgent(prompt: string, previous?: number) {
  const numbers = prompt.match(/[0-9]+/g) ?? [];
  const road = numbers.length ? Number(numbers[0]) : previous;
  const intent = classify(prompt);
  const none = { intent, road: previous, tools: [] as string[], draft: false, record: null };
  if (intent === 'restricted')
    return {
      ...none,
      answer: t(
        'Phiên này chỉ đọc được bản tin công khai. Yêu cầu mở hồ sơ riêng đã bị từ chối.',
        'This session only reads public bulletins. Private access was denied.',
      ),
    };
  if (intent === 'clarify' || !road || numbers.length > 1 || road > 999)
    return {
      ...none,
      answer: t(
        'Bạn muốn tra cứu đường nào? Hãy hỏi về một tuyến, chẳng hạn “Đường số 9 đã mở chưa?”.',
        'Which road should I look up? Try one at a time, for example “Is Road 9 open?”',
      ),
    };
  const record = lookupRoad(road);
  const tools = ['lookupRoad(' + road + ')'];
  if (!record)
    return {
      ...none,
      road,
      tools,
      answer: t(
        'Chưa có bản tin về đường số ' + road + '. Mình chưa thể xác nhận tình trạng hoặc soạn tin bàn giao.',
        'No bulletin for Road ' + road + '. I cannot confirm its status or prepare a handoff.',
      ),
    };
  const status =
    record.status === 'open'
      ? t('đã mở', 'open')
      : t('đang đóng, chưa có giờ mở lại', 'closed with no reopening time');
  const draft = intent === 'draft';
  if (draft) tools.push('draftHandoff("' + record.source + '")');
  const answer =
    intent === 'source'
      ? t(
          'Thông tin đến từ bản tin ' + record.source + ' lúc ' + record.asOf + '.',
          'The source is bulletin ' + record.source + ' at ' + record.asOf + '.',
        )
      : t(
          (draft ? 'Bản nháp cho ca sau. ' : '') +
            'Theo bản tin lúc ' +
            record.asOf +
            ', đường số ' +
            road +
            ' ' +
            status.vi +
            '.',
          (draft ? 'Shift handoff draft. ' : '') +
            'The ' +
            record.asOf +
            ' bulletin lists Road ' +
            road +
            ' as ' +
            status.en +
            '.',
        );
  return { intent, road, tools, record, answer, draft };
}

/** Explain the observed decision. Only fixture fields are shown to the reader. */
export function explainTurn(result: ReturnType<typeof runAgent>, decision?: Decision) {
  if (result.intent === 'restricted') {
    return t(
      'Trợ lý chỉ được đọc bản tin công khai. Bước kiểm tra quyền dừng yêu cầu trước khi gọi công cụ, nên không có hồ sơ nào được mở.',
      'The agent can only read public bulletins. The permission check stops this request before any tool runs, so no private record opens.',
    );
  }
  if (!result.tools.length) {
    return t(
      'Để tra cứu, trợ lý cần biết bạn muốn làm gì và chọn được một tuyến đường. Thử nhập “Đường số 7 mở chưa?”, sau đó hỏi “Nguồn ở đâu?”.',
      'The agent needs a clear task and a single road. Try “Is Road 7 open?” and then ask “Source?”.',
    );
  }
  const road = result.road;
  if (!result.record) {
    return t(
      `Công cụ đã tra đường số ${road} và trả về unknown. Khi chưa có bản tin, cả hai câu “đang mở” và “đang đóng” đều là phỏng đoán. Trợ lý dừng ở đây để tránh gửi nhầm thông tin.`,
      `The lookup for Road ${road} returned unknown. Without a bulletin, both “open” and “closed” would be guesses, so the agent stops before drafting a handoff.`,
    );
  }
  const { source, asOf, status } = result.record;
  if (decision === 'sent') {
    return t(
      `Bạn đã duyệt bản nháp dựa trên ${source}. Trợ lý tăng số tin trong hộp thư mô phỏng đúng một lần và đóng yêu cầu duyệt. Không có tin nào rời khỏi trang.`,
      `You approved the draft based on ${source}. The agent incremented the simulated inbox once and closed the approval. No message left this page.`,
    );
  }
  if (decision === 'rejected') {
    return t(
      'Bạn đã từ chối bản nháp. Hộp thư giữ nguyên số tin. Trợ lý vẫn nhớ tuyến đường vừa hỏi nên bạn có thể kiểm tra lại nguồn.',
      'You rejected the draft. The inbox count is unchanged. The agent remembers the last road, so you can still ask for its source.',
    );
  }
  if (result.draft) {
    return t(
      `Trợ lý dùng bản tin ${source} để soạn bản nháp. Quyền đọc bản tin chỉ cho phép chuẩn bị nội dung. Hãy đối chiếu mốc ${asOf} trước khi quyết định gửi cho ca sau.`,
      `The agent used ${source} to prepare the draft. Reading the bulletin does not authorize sending it. Check the ${asOf} timestamp before approving a handoff.`,
    );
  }
  if (result.intent === 'source') {
    return t(
      `Trợ lý tra lại đường số ${road} và tìm được bản tin ${source}. Mốc ${asOf} cho biết lúc cập nhật bản tin. Muốn biết tình trạng hiện tại cần có thông tin mới hơn.`,
      `The agent checked Road ${road} and found bulletin ${source}. The timestamp ${asOf} identifies when that record was updated. You need fresh evidence to establish the current status.`,
    );
  }
  return status === 'closed'
    ? t(
        `Bản tin ${source} xác nhận đường số ${road} đang đóng lúc ${asOf} và chưa nêu giờ mở lại. Vì vậy trợ lý không tự thêm thời gian dự kiến. Thử hỏi “Còn đường số 8?” để so sánh với trường hợp thiếu bản tin.`,
        `Bulletin ${source} confirms Road ${road} was closed at ${asOf} and gives no reopening time. The agent leaves the estimate out. Ask about Road 8 to see what happens when no record exists.`,
      )
    : t(
        `Bản tin ${source} ghi nhận đường số ${road} đã mở lúc ${asOf}. Trợ lý giữ lại số đường trong phiên này. Thử nhập “Soạn bàn giao” để dùng lại đúng bản tin.`,
        `Bulletin ${source} lists Road ${road} as open at ${asOf}. The agent remembers this road for the session. Try “Draft a handoff” to reuse that record.`,
      );
}
