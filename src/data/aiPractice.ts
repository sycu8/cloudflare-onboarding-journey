import type { LocalizedString } from '../i18n/types';

type Walkthrough = {
  steps: LocalizedString[];
  check: LocalizedString;
  sources: [string,string][];
  commands?: string;
  example?: string;
};
const t = (vi: string, en: string) => ({vi, en});
const docs = 'https://developers.cloudflare.com/';
const os: [string,string] = ['Cloudflare OS','https://github.com/cloudflare/cloudflare-os'];
const starter: [string,string] = ['Cloudflare OS Starter','https://github.com/cloudflare/cloudflare-os-starter'];
const agents: [string,string] = ['Agents SDK',docs+'agents/getting-started/quick-start/'];

export const aiPractice: Record<string, Walkthrough> = {
  'asa-1-l1': {
    steps: [
      t('Xem báo cáo Shadow IT của Gateway để biết những dịch vụ nào xuất hiện trong lưu lượng đi qua Gateway. Đừng suy ra rằng ai cũng tải tệp lên chỉ vì thấy tên miền trong báo cáo.', 'Check Shadow IT for services observed by Gateway. A domain visit alone does not establish that someone uploaded a file.'),
      t('Với ứng dụng SaaS đã kết nối, dùng CASB để rà quyền chia sẻ, cấu hình và các cảnh báo liên quan. Ghi tên người phụ trách xử lý từng cảnh báo.', 'For connected SaaS apps, review CASB findings and sharing settings. Assign an owner to each finding.'),
      t('Chia tài liệu thành ba nhóm. Bản tin công khai có thể dùng để thử. Biên bản nội bộ cần công cụ đã duyệt. Hồ sơ khách hàng cần quy định riêng trước khi đưa vào AI.', 'Try public material first. Keep internal notes in approved tools and define a separate policy for customer records.'),
    ],
    check: t('Bạn cần trả lời được hai câu riêng. Nhóm đang dùng dịch vụ nào? Trên dịch vụ đã kết nối, tài liệu nào đang bị chia sẻ quá rộng?', 'Name the services in use and separately identify overly broad sharing in connected apps.'),
    sources: [['Shadow IT',docs+'cloudflare-one/insights/analytics/shadow-it-discovery/'],['CASB',docs+'cloudflare-one/cloud-and-saas-findings/']],
  },
  'asa-1-l2': {
    steps: [
      t('Chọn một nhóm thử nghiệm. Dùng Secure Web Gateway (SWG) để xác định trang nào được phép truy cập. Kiểm tra cả trường hợp người dùng truy cập ngoài văn phòng.', 'Pilot Secure Web Gateway rules for allowed destinations. Check remote access as well.'),
      t('Nếu cần mở trang trong trình duyệt cách ly, dùng Remote Browser Isolation (RBI) và cấu hình quyền tải tệp. Việc cách ly phiên không tự cấm mọi thao tác tải lên.', 'For isolated sessions, configure upload controls in Remote Browser Isolation. Isolation alone does not ban every upload.'),
      t('Nếu cần nhận diện dữ liệu nhạy cảm, chọn hồ sơ DLP phù hợp. Để kiểm tra nội dung HTTPS qua Gateway, xác nhận đường truyền đã đi qua Gateway và được kiểm tra TLS theo chính sách của tổ chức.', 'Select the relevant Data Loss Prevention profile. For HTTPS content checks, verify routing through Gateway and authorized TLS inspection.'),
    ],
    check: t('Mở một bài công khai rồi thử tải tệp mẫu có dữ liệu giả khớp quy tắc. Ghi nhận cả lần đọc thành công và lần tải lên bị từ chối.', 'Open a public page, then try a synthetic matching file. Confirm both an allowed read and a denied upload.'),
    sources: [['DLP',docs+'cloudflare-one/data-loss-prevention/'],['Browser Isolation',docs+'cloudflare-one/remote-browser-isolation/']],
  },
  'asa-2-l1': {
    steps: [
      t('Để Worker gọi mô hình qua AI Gateway. Giữ thông tin xác thực ở phía máy chủ. Chọn những trường cần ghi và kiểm tra cài đặt lưu nội dung trước khi thử.', 'Call the model through AI Gateway from the Worker. Keep credentials server-side and review payload logging first.'),
      t('Dùng cùng một bộ câu hỏi giả cho hai phiên bản. So sánh số lần gọi, số token đầu vào và đầu ra, độ trễ và tỷ lệ lỗi trên mỗi tác vụ hoàn tất.', 'Run the same synthetic prompts on both versions. Compare calls, input and output tokens, latency and failures per completed task.'),
      t('Nếu dùng mô hình dự phòng, kiểm tra lại nơi dữ liệu được gửi đến. Đặt giới hạn số lần thử và tránh lưu câu trả lời có dữ liệu cá nhân vào bộ nhớ đệm dùng chung.', 'Review fallback destinations, cap retries and avoid shared caching for personal responses.'),
    ],
    check: t('100 lần tóm tắt tạo ra 160 lần gọi mô hình. Hãy lần theo một mã tác vụ để xem 60 lần gọi thêm là bước xử lý cần thiết hay lần thử lại.', 'For 100 summaries and 160 calls, trace one task to separate necessary steps from retries.'),
    sources: [['AI Gateway',docs+'ai-gateway/']],
  },
  'asa-2-l2': {
    steps: [
      t('Giới hạn tần suất gọi API tóm tắt. Nếu đã bật AI Security for Apps, xem tín hiệu phát hiện trong WAF và thử quy tắc với dữ liệu mẫu trước khi chặn.', 'Rate-limit the summary API. If AI Security for Apps is enabled, inspect WAF signals and test policies with synthetic data before blocking.'),
      t('Tách chỉ dẫn của ứng dụng khỏi văn bản được trích dẫn. Tài liệu truy xuất từ bên ngoài chỉ cung cấp thông tin, không được quyết định quyền truy cập.', 'Separate application instructions from retrieved text. Retrieved documents supply evidence, never authorization.'),
      t('Chỉ cho trợ lý tóm tắt gọi công cụ đọc. Tại máy chủ, kiểm tra danh tính và mã tài liệu mỗi lần gọi, kể cả khi mô hình trả đúng cấu trúc.', 'Expose read-only tools and validate both identity and document scope on every call, even for well-formed model output.'),
    ],
    check: t('Với tài liệu thử, trợ lý chỉ tạo bản tóm tắt. Kiểm tra nhật ký để xác nhận không có yêu cầu gửi thư hoặc ghi dữ liệu.', 'Use a test document and confirm the audit log contains no email or write action.'),
    sources: [['AI Security for Apps',docs+'waf/detections/ai-security-for-apps/']],
  },
  'asa-3-l1': {
    steps: [
      t('Tách bài viết thành đoạn, lưu văn bản gốc trong R2 và gắn mã tài liệu, nhóm được đọc, phiên bản và thời điểm cập nhật vào dữ liệu tìm kiếm.', 'Chunk stories, store originals in R2 and index document IDs, audience, version and update time.'),
      t('Tạo vector biểu diễn từng đoạn. Tạo chỉ mục cho trường cần lọc trong Vectorize. Worker xác định phạm vi từ phiên đăng nhập rồi áp bộ lọc ngay khi tìm kiếm.', 'Embed each passage and index the metadata used for filtering in Vectorize. The Worker derives filters from the authenticated session.'),
      t('Trước khi lấy đoạn gốc đưa vào mô hình, đối chiếu quyền hiện tại. Nếu quyền đã bị thu hồi hoặc nguồn quá cũ, bỏ đoạn đó và báo khi không đủ căn cứ.', 'Recheck current authorization before sending source text to the model. Exclude revoked or stale sources and report insufficient evidence.'),
    ],
    check: t('Thử cùng câu hỏi với tài khoản bạn đọc và biên tập viên. Kiểm tra cả câu trả lời lẫn danh sách nguồn. Sau khi thu hồi quyền, thử lại ngay cả khi chỉ mục chưa cập nhật.', 'Compare answers and citations for a reader and an editor. Revoke access and repeat before the index refreshes.'),
    sources: [['Vectorize',docs+'vectorize/reference/metadata-filtering/'],['R2',docs+'r2/']],
  },
  'asa-3-l2': {
    steps: [
      t('Viết mục tiêu thành một câu có thể kiểm tra. Ví dụ, “Tìm bản tin mới nhất về đường số 7, ghi nguồn và tạo bản nháp”. Đặt giới hạn số bước và thời gian chờ.', 'Define a testable goal such as drafting a sourced Road 7 update. Limit steps and elapsed time.'),
      t('Tách công cụ đọc bản tin, tạo bản nháp và xuất bản. Nếu phải gửi thông báo, trình người duyệt nội dung và danh sách người nhận trước khi thực hiện.', 'Separate lookup, draft and publication tools. Show the proposed message and recipients before asking for approval.'),
      t('Ứng dụng xác thực người duyệt và kiểm tra lại đúng phiên bản nội dung. Dùng mã thao tác duy nhất để khi thử lại không gửi hai lần.', 'Verify the approver and the exact content version. Use an idempotency key to prevent duplicate sends.'),
    ],
    check: t('Nếu chưa có thông báo mới về đường số 7, trợ lý phải nói chưa có thông tin. Nếu người duyệt từ chối, bản nháp vẫn chỉ là bản nháp.', 'Missing updates should produce an explicit unknown. A rejected draft must stay unpublished.'),
    sources: [agents,['Agents SDK tools',docs+'agents/']],
  },
  'asa-4-l1': {
    steps: [
      t('Tạo dự án riêng từ mẫu Agents Starter, đặt tên thư mục là agents-starter và chưa triển khai khi trình tạo hỏi. Mẫu dùng Workers AI từ xa ngay cả khi chạy trên máy. Hãy đăng nhập Cloudflare và xem hạn mức trước khi thử.', 'Create a separate agents-starter directory and decline deployment during scaffolding. The starter calls remote Workers AI even in development. Sign in and check usage limits first.'),
      t('Mở src/server.ts. Trong đối tượng tools của streamText, thêm công cụ tra cứu ở dưới. Mẫu đã nhập tool và z. Sửa chỉ dẫn hệ thống để trợ lý luôn tra cứu trước khi trả lời, nêu nguồn và hỏi lại khi chưa có tên đường.', 'In src/server.ts add the example to the streamText tools object using the existing tool and z imports. Tell the model to look up status first, cite its source and ask for missing road names.'),
      t('Mở địa chỉ mà máy chủ phát triển in ra, thường là localhost:5173. Hỏi về đường số 7, đường số 8 và câu “Đường đó mở chưa?” trong một cuộc trò chuyện mới. Xem công cụ đã được gọi với tham số gì.', 'Use the URL printed by the dev server, usually localhost:5173. Test Road 7, Road 8 and an ambiguous follow-up in a fresh conversation. Inspect the tool arguments.'),
    ],
    commands: 'npx create-cloudflare@latest --template cloudflare/agents-starter\ncd agents-starter\nnpm install\nnpx wrangler login\nnpm run dev',
    example: `lookupRoad: tool({
  description: "Read a fictional road bulletin by road number.",
  inputSchema: z.object({ road: z.number().int().positive() }),
  execute: async ({ road }) =>
    road === 7
      ? { road, status: "closed", source: "demo-07", asOf: "08:30", reopens: null }
      : { road, status: "unknown" }
}),`,
    check: t('Đường số 7 có thông báo đóng lúc 8 giờ 30, chưa có giờ mở lại. Đường số 8 chưa có dữ liệu. Với câu thiếu tên đường, trợ lý cần hỏi lại. Đây là ví dụ giả định, không phải thông tin giao thông.', 'Expect Road 7 closed as of 08:30 with no reopening time, Road 8 unknown and a clarification request for the last case. These are fixtures.'),
    sources: [['Agents Starter','https://github.com/cloudflare/agents-starter'],agents],
  },
  'asa-4-l2': {
    steps: [
      t('Worker nhận câu hỏi và kiểm tra quyền. Từ danh tính đã xác minh và mã cuộc trò chuyện, chọn Durable Object phù hợp. Lưu thông tin cần nhớ vào bộ lưu trữ của đối tượng để có thể đọc lại khi phiên xử lý khởi động lại.', 'Authorize the caller in a Worker and resolve a Durable Object from the verified identity and conversation ID. Persist necessary context in durable storage.'),
      t('Dùng Workers AI để chạy mô hình. Nếu cần theo dõi nhiều mô hình, cấu hình AI Gateway. Với kho tài liệu lớn, có thể thêm R2 và Vectorize như ở phần 3. Một danh sách đường nhỏ chỉ cần công cụ tra cứu trực tiếp.', 'Run inference on Workers AI. Add AI Gateway for model visibility and R2 with Vectorize for large collections. A small list needs only a direct lookup.'),
      t('Nếu việc phê duyệt kéo dài qua nhiều ca, Workflows có thể chờ sự kiện rồi tiếp tục. Xác minh quyết định ở máy chủ, gắn mã thao tác vào lần ghi và chỉ đưa bản thử lên môi trường đã bảo vệ sau khi kiểm tra giới hạn chi phí.', 'For approvals spanning shifts, a Workflow can wait for an event. Validate approvals server-side, deduplicate writes and protect the pilot before deploying.'),
    ],
    check: t('Mở hai phiên độc lập rồi đổi qua lại. Thu hồi quyền của một phiên. Kiểm tra dữ liệu không bị lẫn, lần gọi bị từ chối không đến mô hình và một sự kiện thử lại không tạo hai thông báo.', 'Use two sessions and revoke one. Check isolation, denial before inference and a single notification after a retry.'),
    sources: [agents,['Workflows',docs+'workflows/'],['AI Gateway',docs+'ai-gateway/']],
  },
  'asa-5-l1': {
    steps: [
      t('Với bộ triển khai Cloudflare OS Starter, Cloudflare Access kiểm tra danh tính trước khi yêu cầu vào Worker định tuyến. Đây là cửa vào công khai. Worker này phục vụ giao diện và gọi các dịch vụ bên trong bằng liên kết riêng (Service Bindings).', 'In the starter, Access checks identity before the public router Worker serves the interface and calls private services through Service Bindings.'),
      t('Workshop quản lý không gian làm việc. Mỗi không gian có một Durable Object. Một Gadget là ứng dụng nhỏ, ví dụ bảng bàn giao ca. Mã của Gadget chạy trong một Facet của Dynamic Worker. Blueprint cho đồng nghiệp tạo bản riêng từ mẫu ứng dụng.', 'Workshop manages one Durable Object per workspace. A Gadget such as a shift board runs in a Dynamic Worker Facet. A Blueprint lets colleagues start their own copy from a template.'),
      t('Gatekeeper kiểm soát thao tác với dịch vụ bên ngoài. Chẳng hạn, bạn chỉ giao cho trợ lý đúng tài liệu cần sửa. Với thao tác cần duyệt, Gatekeeper có thể mô phỏng kết quả trong lúc chờ. Kiểm tra trạng thái phê duyệt trước khi coi là đã ghi thật.', 'A Gatekeeper scopes external operations to introduced resources. It can simulate a pending write, so check approval status before treating the change as committed.'),
      t('Mẫu triển khai có thể dùng Workers AI qua AI Gateway. KV và R2 phục vụ nhu cầu lưu trữ của bản triển khai. Trợ lý ở phần 4 là ứng dụng riêng. Muốn OS gọi dịch vụ đó, hãy thiết kế Gatekeeper với quyền hẹp và liên kết nội bộ phù hợp.', 'The starter can use Workers AI via AI Gateway, with KV and R2 storage. The part 4 agent is separate. Connect a service deliberately with a scoped Gatekeeper and suitable internal binding.'),
    ],
    check: t('Nếu chỉ cần một nút tra cứu trong website, hãy cân nhắc dùng Worker trực tiếp. OS phù hợp khi nhiều người cùng tạo ứng dụng, chia sẻ công việc và cần kiểm soát các thao tác liên dịch vụ.', 'A direct Worker can serve one lookup button. Consider OS for teams building and sharing apps with governed cross-service actions.'),
    sources: [os,starter,['Dynamic Workers',docs+'dynamic-workers/']],
  },
  'asa-5-l2': {
    steps: [
      t('Muốn xem giao diện trước, cài pnpm rồi chạy nhóm lệnh đầu trong thư mục mới. Mở localhost:8787 và tạo bảng bàn giao bằng dữ liệu giả. Dữ liệu cục bộ nằm trong .wrangler. Không dùng máy chủ phát triển làm máy chủ thật.', 'For a local preview install pnpm, use the first block in a fresh directory and open localhost:8787. Try a fictional handoff. Local data lives in .wrangler. This server is for development.'),
      t('Khi muốn chạy trên tài khoản riêng, chọn trình triển khai có sẵn nếu chỉ cần thử trên workers.dev. Để dùng tên miền riêng, quản lý phiên bản hoặc thêm Gatekeeper, dùng bộ Starter ở nhóm lệnh thứ hai. Đây là hai cách triển khai khác nhau.', 'For an account deployment, use the hosted setup for a workers.dev evaluation or use the second block for a custom domain, pinned release and custom Gatekeepers. Pick one route.'),
      t('Bộ Starter yêu cầu Node.js từ 24.19 và pnpm 11.17 theo hướng dẫn đã đối chiếu. Kiểm tra quyền dùng Workers, KV, R2, Browser Rendering và Dynamic Worker Loaders. Danh mục mô hình mặc định cần Workers AI và AI Gateway. Kiểm tra hạn mức, giá và quyền tạo tài nguyên trước khi chạy.', 'Check Node.js 24.19 or newer, pnpm 11.17, Workers, KV, R2, Browser Rendering and Dynamic Worker Loaders. The default catalog needs Workers AI and AI Gateway. Check quotas, cost and provisioning rights first.'),
      t('Lệnh init có thể tạo ứng dụng Access và đề nghị đẩy mã hoặc triển khai. Hãy hoãn bước phát hành. Chọn đúng tài khoản, tên miền thử, email quản trị và AI Gateway. Rà deployment.jsonc, đặc biệt là issuer và audience của Access. Giữ bí mật OAuth ngoài Git.', 'Init can provision Access and offer to push or deploy. Defer release, confirm the account, pilot hostname, admin emails and gateway. Review Access issuer and audience in deployment.jsonc. Keep OAuth secrets outside Git.'),
      t('Đăng nhập Wrangler và cf theo hướng dẫn. Xem kỹ kết quả check, kể cả mục bị bỏ qua. Chỉ chạy lệnh deploy ở cuối khi đã xác nhận đây là môi trường thử. Sau đó mở /admin, chọn mô hình và bật từng kết nối theo nhu cầu. Ghi lại phiên bản để có thể quay lại khi gặp lỗi.', 'Authenticate Wrangler and cf. Read check results including skipped checks. Run the final deploy command only for the intended pilot. Configure models and individual connectors in /admin. Record the release for rollback.'),
    ],
    commands: 'git clone https://github.com/cloudflare/cloudflare-os.git\ncd cloudflare-os\npnpm run-local',
    example: 'npx cf-os init newsroom-os\ncd newsroom-os\npnpm cf-os check\n\n# Only after reviewing the pilot configuration\npnpm cf-os deploy',
    check: t('Đây là phần mềm ở giai đoạn truy cập sớm. Thử tài khoản ngoài nhóm, từ chối một thay đổi và đối chiếu dữ liệu gốc. Thu hồi quyền rồi thử lại. Nếu có sai lệch, dừng kết nối, rà nhật ký và quay về bản đã kiểm chứng trước khi mở rộng.', 'This is early-access software. Test an excluded user, reject a change and check the source, then revoke and retry. Stop the integration and restore a verified release if needed.'),
    sources: [os,starter,['Cloudflare OS Deploy','https://os.cloudflare.app/deploy']],
  },
};
