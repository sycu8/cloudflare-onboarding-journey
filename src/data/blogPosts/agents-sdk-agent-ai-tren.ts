import type { BlogPost } from '../blog';

/** Intermediate · AI — rewritten from Cloudflare Agents SDK / Workers AI blog themes */
export const postAgentsSdkAgentAiTrenCloudflare: BlogPost = {
  slug: 'agents-sdk-agent-ai-tren-cloudflare',
  date: '2026-09-02',
  topic: 'ai',
  level: 'intermediate',
  readingMinutes: 3,
  title: {
    vi: 'Trợ lý AI nhớ cuộc trò chuyện và gọi công cụ ra sao?',
    en: 'AI Agents on Cloudflare: more than one chatbot call',
  },
  description: {
    vi: 'Muốn trả lời câu sau, trợ lý phải nhớ đúng đơn hàng, kiểm tra người hỏi có quyền sửa và chờ xác nhận trước khi ghi thay đổi.',
    en: 'Explain why AI agents need memory and tools, the Agents SDK, and Durable Objects / Workflows at a concept level — rewritten from blog.cloudflare.com for intermediate learners.',
  },
  excerpt: {
    vi: 'Khách hỏi “Đơn của tôi đến đâu rồi?” rồi nhắn tiếp “Đổi địa chỉ được không?”.',
    en: 'A one-shot Q&A chatbot differs from an agent: agents remember context, call APIs, and run multi-step flows. Cloudflare combines Workers AI, Durable Objects, and an SDK to build at the edge.',
  },
  keywords: {
    vi: 'Cloudflare Agents SDK, trợ lý AI, Durable Objects, Workers AI, phân quyền công cụ',
    en: 'Cloudflare Agents SDK, edge AI agent, Durable Objects agent, Workers AI agent, intermediate AI learning',
  },
  sections: [
    {
      heading: {
        vi: 'Một câu hỏi tiếp theo cần thêm thông tin gì?',
        en: 'How is an agent different from a one-shot chatbot?',
      },
      paragraphs: [
        {
          vi: 'Khách hỏi “Đơn của tôi đến đâu rồi?” rồi nhắn tiếp “Đổi địa chỉ được không?”. Muốn trả lời câu sau, trợ lý phải nhớ đúng đơn hàng, kiểm tra người hỏi có quyền sửa và chờ xác nhận trước khi ghi thay đổi.',
          en: 'A simple chatbot: user sends a prompt → model replies → session ends. An agent: the same “persona” may remember prior turns, decide to call tools (internal search, create a ticket, read D1), and loop “think → act → observe” until the task is done.',
        },
        {
          vi: 'Mô hình có thể nhận ra khách muốn đổi địa chỉ. Để biết có còn đổi được hay không, ứng dụng cần hỏi hệ thống quản lý đơn hàng. Đây là lúc trợ lý cần một công cụ tra cứu.',
          en: 'Cloudflare Blog posts on agents stress that inference (Workers AI) is only one piece. You need state (conversation status), orchestration (step coordination), and guardrails (tool limits) — like a real support agent needs a playbook and process, not only eloquence.',
        },
        {
          vi: 'Hãy bắt đầu với quyền đọc. Nếu khách chỉ hỏi về tình trạng giao hàng, trợ lý không cần quyền sửa địa chỉ hay hủy đơn.',
          en: 'On this hub, the AI Security & Adoption track places agents after Workers AI and AI Gateway: first call models safely, then expand into tool-using agents — avoiding an “autonomous” agent hitting sensitive APIs without control.',
        },
      ],
      diagramSlug: 'ai-composable',
    },
    {
      heading: {
        vi: 'Giữ đúng ngữ cảnh khi khách nhắn lại',
        en: 'Agents SDK and Durable Objects: memory tied to a session',
      },
      paragraphs: [
        {
          vi: 'Hai tin nhắn có thể do hai phiên Worker khác nhau xử lý. Với Agents SDK, bạn có thể gắn mỗi cuộc trò chuyện với một Durable Object và lưu mã đơn hàng đã xác minh ở đó.',
          en: 'Workers are stateless — each request may land on a different machine. Agents need a stable place for conversation and internal variables. Durable Objects (DO) provide a named instance (e.g. by `userId` or `roomId`) that runs logic and holds state in one place.',
        },
        {
          vi: 'Khi có tin nhắn mới, máy chủ kiểm tra quyền của người gửi trước khi mở lại cuộc trò chuyện. Dữ liệu cần dùng lâu dài phải được ghi vào bộ lưu trữ vì bộ nhớ tạm có thể mất khi đối tượng ngừng chạy.',
          en: 'Cloudflare’s Agents SDK wraps common patterns: extend an Agent class, hook `onRequest`, wire Workers AI bindings, define tools the model may call. You write less of a raw ReAct loop — and focus on business rules and allowed data.',
        },
        {
          vi: 'Hãy thử mở hai tài khoản ở hai cửa sổ. Nếu khách thứ hai hỏi “Đơn vừa rồi thì sao?”, trợ lý phải hỏi lại thay vì lấy mã đơn từ cửa sổ thứ nhất.',
          en: 'Picture it: the DO is a “room” for one chat; Workers AI is the “brain” in the room; tools are an “internal phone” that only dials whitelisted numbers. No whitelist — the agent cannot dial, even if the model wants to.',
        },
      ],
    },
    {
      heading: {
        vi: 'Khi việc đổi địa chỉ cần người duyệt',
        en: 'Workflows and long chains: when agents need a “process”',
      },
      paragraphs: [
        {
          vi: 'Đơn đã giao cho đơn vị vận chuyển có thể cần nhân viên xác nhận. Với Workflows, ứng dụng có thể ghi nhận đề nghị, chờ quyết định rồi thực hiện bước tiếp theo mà khách không phải giữ trang đang mở.',
          en: 'Some agent tasks last minutes or hours: reviewing large docs, waiting for human approval, retrying third-party APIs. Workflows (a Developer Platform concept) describe durable step chains — separate from a single HTTP request — instead of holding a connection open or losing state on Worker timeout.',
        },
        {
          vi: 'Nếu dịch vụ vận chuyển phản hồi chậm, một lần thử lại có thể gửi yêu cầu đổi địa chỉ lần thứ hai. Dùng cùng một mã thao tác để hệ thống nhận ra yêu cầu đã xử lý.',
          en: 'You do not need Workflows on day one. A sensible order: (1) call Workers AI from a Worker, (2) add AI Gateway for logging and rate limits, (3) move conversation into Agent + DO, (4) when flows get complex, explore Workflows. blog.cloudflare.com often ships features in layers — the hub helps you avoid skipping steps.',
        },
      ],
    },
    {
      heading: {
        vi: 'Ai có quyền thay đổi đơn hàng?',
        en: 'Securing agents: tool scope, logs, and WAF for public endpoints',
      },
      paragraphs: [
        {
          vi: 'Tách công cụ tra cứu khỏi công cụ cập nhật. Ngay trước khi ghi, máy chủ kiểm tra lại chủ đơn, trạng thái giao hàng và địa chỉ khách đã xác nhận. Chỉ lưu thông tin cần thiết để tra soát.',
          en: 'Each tool needs a clear description, minimal parameters, and authorization that checks identity before reading D1/KV. Log prompts and tool calls through AI Gateway (redact PII when needed). Public agent endpoints (`/api/chat`) deserve WAF, rate limiting, and — for forms — Turnstile against bots.',
        },
        {
          vi: 'Thử tình huống khách yêu cầu đổi địa chỉ của một đơn thuộc tài khoản khác. Kết quả đúng là hệ thống từ chối thao tác, giữ nguyên đơn và không tiết lộ địa chỉ hiện tại.',
          en: 'Pre-ship self-check: “Which tools can this agent call that the current user should not access?” If unsure, narrow the tool list and add tests. Read Workers AI and AI Gateway posts on this hub, then open the agents tag on blog.cloudflare.com for the latest SDK examples.',
        },
      ],
    },
  ],
  faq: [
    {
      question: {
        vi: 'Vì sao Agents SDK dùng Durable Objects?',
        en: 'Does the Agents SDK require Durable Objects?',
      },
      answer: {
        vi: 'Mỗi phiên bản của trợ lý có một nơi xử lý và lưu trạng thái riêng. Nhờ vậy, ứng dụng có thể tìm lại đúng cuộc trò chuyện khi khách quay về.',
        en: 'Stateful agent patterns on Cloudflare typically use Durable Objects for session consistency. You can prototype simple stateless logic first, but multi-turn chat usually needs DO.',
      },
    },
    {
      question: {
        vi: 'Workers AI đảm nhiệm phần nào?',
        en: 'Do agents replace Workers AI?',
      },
      answer: {
        vi: 'Workers AI chạy mô hình để xử lý câu hỏi. Mã ứng dụng và Agents SDK quản lý cuộc trò chuyện, các công cụ được phép gọi và kết quả trả về.',
        en: 'No. Workers AI provides inference. The Agents SDK orchestrates multiple model calls, memory, and tools. They complement each other.',
      },
    },
    {
      question: {
        vi: 'Khi nào nên thêm AI Gateway?',
        en: 'Do you need AI Gateway for agents?',
      },
      answer: {
        vi: 'Khi cần theo dõi thời gian chờ, lỗi hoặc chi phí gọi mô hình, bạn có thể đưa các lượt gọi qua AI Gateway. Hãy xem lại chế độ ghi nhật ký trước khi dùng dữ liệu đơn hàng thật.',
        en: 'Not mandatory for a prototype, but production should use it: logs, cache, rate limits, and provider policies. The hub recommends Gateway before exposing agents to the internet.',
      },
    },
  ],
  sources: [
    { title: 'Agents · Build Agents on Cloudflare', href: 'https://developers.cloudflare.com/agents/' },
    { title: 'Agents · What are agents?', href: 'https://developers.cloudflare.com/agents/concepts/what-are-agents/' },
    { title: 'Workflows · Cloudflare Workflows', href: 'https://developers.cloudflare.com/workflows/' },
    { title: 'Workflows · Workers API', href: 'https://developers.cloudflare.com/workflows/build/workers-api/' },
    { title: 'Workers AI · Cloudflare Workers AI', href: 'https://developers.cloudflare.com/workers-ai/' },
  ],
  relatedTrack: 'ai-security-adoption',
  relatedProductSlugs: ['agents', 'workers-ai', 'durable-objects'],
  relatedPostSlugs: [
    'workers-ai-chay-mo-hinh-ai-khong-can-tu-quan-ly-gpu',
    'ai-gateway-kiem-soat-va-bao-ve-traffic-ai',
    'waf-bao-ve-website-cho-nguoi-moi',
  ],
  hubLinks: [
    { href: '/products/agents/', label: { vi: 'Agents (trang sản phẩm)', en: 'Agents (product page)' } },
    { href: '/products/workers-ai/', label: { vi: 'Chạy mô hình với Workers AI', en: 'Workers AI — inference for agents' } },
    { href: '/products/ai-gateway/', label: { vi: 'Theo dõi lượt gọi với AI Gateway', en: 'AI Gateway — logging and control' } },
    { href: '/tracks/ai-security-adoption/', label: { vi: 'Lộ trình AI Security & Adoption', en: 'AI Security & Adoption track' } },
    { href: '/use-cases/govern-enterprise-ai/', label: { vi: 'Quản lý việc dùng AI trong doanh nghiệp', en: 'Use case: govern AI' } },
  ],
  diagramSlugs: ['ai-composable', 'ai-multivendor-observability-control'],
};
