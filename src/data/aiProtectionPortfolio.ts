import type { LocalizedString } from '../i18n/types';

export type AiProtectionPillar = {
  id: string;
  title: LocalizedString;
  summary: LocalizedString;
  controls: LocalizedString[];
  risks: LocalizedString[];
  productSlugs: string[];
  docsHref: string;
};

export const aiProtectionIntro: LocalizedString = {
  vi: 'Khi một nhân viên đưa tài liệu vào công cụ AI, dữ liệu đi đâu và ai có thể xem lại? Hãy lần theo đường đi của tài liệu để chọn đúng nơi cần kiểm soát.',
  en: 'This cheatsheet maps AI risks to Cloudflare One, Developer Platform, and Application Security controls. It is defense in depth, not a single product or a guarantee that every AI risk is eliminated.',
};

export const aiProtectionMentalModel: LocalizedString = {
  vi: 'Bắt đầu từ thiết bị của nhân viên. Nếu họ mở một dịch vụ AI trên web, hãy xem chính sách truy cập. Nếu ứng dụng của bạn gọi mô hình, hãy kiểm tra thêm quyền của ứng dụng, đường gọi API và dữ liệu được ghi lại.',
  en: 'Users & devices → Zero Trust controls → sanctioned AI/SaaS → AI Gateway / application controls → model providers. Enforce policy at multiple layers: identity, web egress, SaaS posture, prompt/response, API, and bot traffic.',
};

export const aiProtectionPillars: AiProtectionPillar[] = [
  {
    id: 'casb',
    title: { vi: 'Ứng dụng nào đang giữ dữ liệu của công ty?', en: 'CASB: AI security posture and Shadow AI' },
    summary: { vi: 'Dùng nhật ký Gateway để tìm dịch vụ AI ngoài danh sách đã duyệt. Với ứng dụng SaaS đã kết nối, CASB giúp phát hiện tệp chia sẻ quá rộng hoặc cấu hình thiếu an toàn.', en: 'Use CASB to discover unsanctioned SaaS/AI, assess posture, and find user or access-token risks. Pair it with DLP for sensitive-content detection.' },
    controls: [{ vi: 'Đối chiếu ứng dụng nhân viên đang dùng với danh sách đã duyệt', en: 'Inventory applications, Shadow AI, and security findings' }, { vi: 'Rà lại cấu hình và quyền chia sẻ tài liệu nhạy cảm', en: 'Scan misconfiguration, sensitive-data exposure, and compliance posture' }, { vi: 'Tra nhật ký để xác định ai đã thực hiện thay đổi', en: 'Review activity and logs to support incident investigation' }],
    risks: [{ vi: 'Dữ liệu công ty lọt vào dịch vụ chưa được kiểm tra', en: 'Data loss or misuse through unsanctioned AI' }, { vi: 'Khóa truy cập còn hiệu lực sau khi người dùng đổi vai trò', en: 'Weak key/token hygiene and compliance gaps' }],
    productSlugs: ['casb', 'dlp'],
    docsHref: 'https://developers.cloudflare.com/cloudflare-one/applications/configure-apps/saas-apps/',
  },
  {
    id: 'swg-rbi',
    title: { vi: 'Nhân viên được dùng AI trên web như thế nào?', en: 'SWG and RBI: control AI use on the web' },
    summary: { vi: 'Khi lưu lượng đi qua Secure Web Gateway, bạn có thể xem những dịch vụ AI nào được truy cập. Với phiên duyệt web cần kiểm soát chặt hơn, cân nhắc dùng Remote Browser Isolation (RBI).', en: 'Secure Web Gateway provides visibility into AI tools in web traffic and can steer users from unsanctioned services to approved alternatives. Remote Browser Isolation reduces the risk of file uploads to AI web apps.' },
    controls: [{ vi: 'Xem tên miền trong nhật ký DNS và đường dẫn trong nhật ký HTTP khi đã cấu hình kiểm tra phù hợp', en: 'Discover and inventory AI destinations through DNS and HTTP policy' }, { vi: 'Cho phép, chặn hoặc hướng người dùng đến dịch vụ đã duyệt theo nhóm', en: 'Block, allow, or redirect by policy and identity' }, { vi: 'Giới hạn việc tải tệp trong phiên duyệt web cách ly', en: 'Use RBI for high-risk browsing and uploads' }],
    risks: [{ vi: 'Khó xác định bộ phận nào cần hỗ trợ sử dụng AI', en: 'Missing visibility for AI adoption governance' }, { vi: 'Nhân viên vô tình tải tài liệu nội bộ lên công cụ bên ngoài', en: 'Data loss from Shadow AI and file uploads' }],
    productSlugs: ['swg', 'gateway', 'browser-isolation', 'warp'],
    docsHref: 'https://developers.cloudflare.com/cloudflare-one/policies/gateway/',
  },
  {
    id: 'ai-gateway',
    title: { vi: 'Điều gì xảy ra khi ứng dụng gọi mô hình qua AI Gateway?', en: 'AI Gateway: routing, guardrails, and audit' },
    summary: { vi: 'AI Gateway giúp nhóm vận hành theo dõi các lượt gọi mô hình. Nếu dịch vụ chính gặp sự cố, chỉ chuyển sang mô hình dự phòng đã được phép xử lý loại dữ liệu đó.', en: 'Place AI Gateway between an application and providers for dynamic model routing, request visibility, appropriate caching, and guardrails. The gateway does not replace application authorization or a WAF.' },
    controls: [{ vi: 'Thử đường dự phòng khi mô hình chính quá tải', en: 'Dynamic routing and fallback to reduce failed requests from provider capacity' }, { vi: 'Ghi mã yêu cầu, lỗi và thời gian chờ. Hạn chế lưu nội dung hội thoại', en: 'Logs, analytics, and audit metadata; avoid logging sensitive prompts unnecessarily' }, { vi: 'Kiểm tra bộ lọc và khả năng ngăn thất thoát dữ liệu mà gói đang dùng hỗ trợ', en: 'Guardrails and DLP policy subject to configuration and plan' }],
    risks: [{ vi: 'Người dùng phải chờ lâu hoặc không nhận được câu trả lời', en: 'Service exhaustion and failed LLM requests' }, { vi: 'Thông tin riêng tư xuất hiện trong nhật ký hoặc bị gửi nhầm nhà cung cấp', en: 'Data misuse and missing audit visibility' }],
    productSlugs: ['ai-gateway'],
    docsHref: 'https://developers.cloudflare.com/ai-gateway/',
  },
  {
    id: 'app-security',
    title: { vi: 'Bảo vệ ứng dụng AI trước yêu cầu bất thường', en: 'Application Security: WAF, Firewall for AI, and bots' },
    summary: { vi: 'Một trợ lý công khai có thể bị gọi liên tục hoặc nhận chỉ dẫn nhằm đánh lừa mô hình. Kết hợp WAF với kiểm tra quyền tại máy chủ trước mỗi lần trợ lý gọi công cụ.', en: 'Protect AI application endpoints from malicious automation and prompt/response risk. Firewall for AI is a WAF layer; Bot Management and AI Crawl Control protect content and public endpoints, subject to plan.' },
    controls: [{ vi: 'Dùng AI Security for Apps để nhận diện chỉ dẫn đáng ngờ trên các đường dẫn đã cấu hình', en: 'Detect, block, or moderate unsafe prompts, prompt injection, and sensitive responses by policy' }, { vi: 'Xem hành vi của bot và quyết định nhóm nào được đọc nội dung', en: 'Bot Analytics, AI Labyrinth, and controls for verified or unverified AI bots' }, { vi: 'Giới hạn tần suất gọi API và kiểm tra dữ liệu đầu vào tại máy chủ', en: 'Rate-limit public AI endpoints and verify user input server-side' }],
    risks: [{ vi: 'Trợ lý tiết lộ thông tin cá nhân hoặc làm theo chỉ dẫn ẩn trong tài liệu', en: 'PII leaks, harmful prompts, and prompt injection' }, { vi: 'Bot tải hàng loạt nội dung làm tăng tải và chi phí xử lý', en: 'Unauthorized AI crawling, bot abuse, and export cost' }],
    productSlugs: ['waf', 'bots', 'rate-limiting', 'turnstile'],
    docsHref: 'https://developers.cloudflare.com/waf/detections/firewall-for-ai/',
  },
  {
    id: 'radar-sase',
    title: { vi: 'Từ xu hướng trên Radar đến chính sách của công ty', en: 'Radar and Cloudflare One (SASE) foundation' },
    summary: { vi: 'Radar cho biết xu hướng hoạt động của bot trên Internet. Để quyết định có cần thay đổi chính sách, hãy đối chiếu với lưu lượng và nhu cầu thực tế của tổ chức.', en: 'Radar is a threat-intelligence reference for AI crawler awareness, not an enforcement control. Cloudflare One combines Access (ZTNA), Gateway/SWG, Tunnel, WARP, DLP, RBI, and CASB to apply policy by identity, device, and traffic.' },
    controls: [{ vi: 'Xem xu hướng bot AI trên Radar rồi kiểm tra nhật ký website', en: 'Use Radar to understand AI crawler trends and security context' }, { vi: 'Thử Access với một nhóm nhỏ trước khi mở rộng chính sách web và dữ liệu', en: 'Start with Access and identity, then roll out SWG, DLP, and CASB according to risk' }],
    risks: [{ vi: 'Áp dụng một xu hướng chung cho tình huống chưa được kiểm chứng', en: 'Missing situation awareness and policy foundation' }, { vi: 'Các bộ phận áp dụng quy định về AI khác nhau', en: 'Inconsistent rollout of AI controls' }],
    productSlugs: ['access', 'ztna', 'tunnel', 'warp', 'dlp', 'casb'],
    docsHref: 'https://radar.cloudflare.com/',
  },
];

export const aiProtectionChecklist: LocalizedString[] = [
  { vi: 'Liệt kê công cụ AI đang dùng và loại dữ liệu được phép gửi đến từng công cụ', en: 'Inventory sanctioned and unsanctioned AI tools and data classifications' },
  { vi: 'Xác minh danh tính và chỉ cấp quyền cần thiết cho từng thao tác', en: 'Apply identity and least privilege before exposing an AI app or tool' },
  { vi: 'Chọn dịch vụ được phép dùng và hướng dẫn nhân viên khi một dịch vụ bị chặn', en: 'Choose egress policy: allow, block, or steer AI destinations' },
  { vi: 'Giữ khóa gọi mô hình và công cụ ở phía máy chủ', en: 'Keep model and tool credentials in server-side secrets' },
  { vi: 'Xác định cần ghi gì, ai được đọc và khi nào phải xóa nhật ký', en: 'Log and audit with purpose; review retention and sensitive data' },
];
