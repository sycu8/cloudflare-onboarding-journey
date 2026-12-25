/** Vietnamese overlay for imported Developer Labs copy. Missing keys fall back to English. */

const LAB_VI: Record<string, string> = {
  // Context labels
  "What we're building": 'Bạn sẽ làm gì trong bài này?',
  'Why this matters': 'Bước này giúp ích gì?',
  'Try It Yourself': 'Tự làm thử',
  Challenge: 'Thử thách',

  // Lab titles
  'Getting Started': 'Bắt đầu',
  'Add Routes and CRUD Endpoints': 'Thêm route và CRUD',
  'Persistent Storage with KV': 'Lưu dữ liệu để dùng lại với KV',
  'D1 Database with KV Caching': 'D1 kèm cache KV',
  'AI-Powered Summaries': 'Tóm tắt bằng Workers AI',
  'AI Gateway': 'AI Gateway',
  'Deploy to Production': 'Đưa ứng dụng vào sử dụng',
  'Getting Started with MCP Server': 'Bắt đầu với máy chủ MCP',
  'Adding Custom Tools': 'Thêm công cụ tùy chỉnh',
  'External API Integration': 'Tích hợp API ngoài',
  'Deploy to Cloudflare Workers': 'Triển khai trên Cloudflare Workers',
  'Cloudflare KV Storage': 'Lưu trữ Cloudflare KV',
  'Building a Persistent Todo App': 'Lưu danh sách việc cần làm trong KV',
  "You're an MCP Builder Now": 'Bạn vừa tạo xong máy chủ MCP',
  'Getting Started with the Agent Starter': 'Bắt đầu với Agent Starter',
  'Exploring the Agents Repo': 'Khám phá repo Agents',
  'Getting Started with Sandbox SDK': 'Bắt đầu với Sandbox SDK',
  'Core Commands & Files': 'Lệnh lõi và tệp',
  'Building a Code Executor': 'Xây code executor',
  'AI-Powered Code Generation': 'Sinh code bằng Workers AI',
  'Live App Preview': 'Preview ứng dụng trực tiếp',
  'Security Best Practices': 'Thực hành bảo mật',

  // Headings
  'Watch: Cloudflare Workers 101': 'Xem: Cloudflare Workers 101',
  'Watch: Cloudflare Workers AI': 'Xem: Cloudflare Workers AI',
  'Step 1: Authenticate with Cloudflare': 'Bước 1: Đăng nhập Cloudflare',
  'Step 2: Create the Bookmark API Project': 'Bước 2: Tạo project Bookmark API',
  'Step 3: Understand the Code': 'Bước 3: Đọc code',
  'Step 4: Test and Modify': 'Bước 4: Test và sửa',
  'Test in the browser': 'Test trên trình duyệt',
  'Make a change': 'Sửa một chỗ',
  'Step 1: Define the Bookmark Type': 'Bước 1: Định nghĩa type Bookmark',
  'Step 2: Add the Router': 'Bước 2: Thêm router',
  'Step 3: Implement the Handlers': 'Bước 3: Viết handler',
  'Step 4: Test Your API': 'Bước 4: Test API',
  'Create bookmarks': 'Tạo bookmark',
  'List all bookmarks': 'Liệt kê bookmark',
  'Get a single bookmark': 'Lấy một bookmark',
  'Delete a bookmark': 'Xóa bookmark',
  'Test error cases': 'Test trường hợp lỗi',
  'The Complete File': 'File hoàn chỉnh',
  'Step 1: Create a KV Namespace': 'Bước 1: Tạo namespace KV',
  'Step 2: Update the Handlers to Use KV': 'Bước 2: Đổi handler sang KV',
  'Step 3: Test Persistent Storage': 'Bước 3: Test lưu bền',
  'Create and verify persistence': 'Tạo và kiểm tra persistence',
  'Test all operations': 'Test mọi thao tác',
  'Step 1: Create the D1 Database': 'Bước 1: Tạo cơ sở dữ liệu D1',
  'Step 2: Define the Schema': 'Bước 2: Định nghĩa schema',
  'Step 3: Update the Worker': 'Bước 3: Cập nhật Worker',
  'Step 4: Test D1 + KV Caching': 'Bước 4: Test D1 + cache KV',
  'Create bookmarks with tags': 'Tạo bookmark có tag',
  'Filter by tag': 'Lọc theo tag',
  'Verify caching': 'Kiểm tra cache',
  'Verify persistence': 'Kiểm tra persistence',
  'Step 1: Add the AI Binding': 'Bước 1: Thêm AI binding',
  'Step 2: Add a Summary Column to D1': 'Bước 2: Thêm cột summary trên D1',
  'Step 4: Test AI Summaries': 'Bước 4: Test tóm tắt AI',
  'Create a bookmark and check the summary': 'Tạo bookmark và xem summary',
  'Verify summaries are stored in D1': 'Kiểm tra summary đã lưu trong D1',
  'Step 1: Create the AI Gateway': 'Bước 1: Tạo AI Gateway',
  'Step 2: Update the AI Calls': 'Bước 2: Sửa lời gọi AI',
  'Update generateSummary': 'Cập nhật generateSummary',
  'Step 3: Test Gateway Caching': 'Bước 3: Test cache Gateway',
  'Test gateway caching with bookmarks': 'Test cache Gateway với bookmark',
  'Step 4: View Analytics in the Dashboard': 'Bước 4: Xem analytics trên bảng điều khiển',
  'Configure rate limiting': 'Cấu hình giới hạn tần suất',
  'Step 1: Prepare Remote Resources': 'Bước 1: Chuẩn bị resource remote',
  'Step 2: Deploy Your Worker': 'Bước 2: Deploy Worker',
  'Step 3: Monitor and Roll Back': 'Bước 3: Monitor và khôi phục cấu hình cũ',
  'Stream live logs': 'Xem log trực tiếp',
  'Roll back a deployment': 'Rollback một bản triển khai',
  'You completed the Workers lab!': 'Bạn đã xong lab Workers!',
  'Step 1': 'Bước 1',
  'Step 3': 'Bước 3',
  'Create Your MCP Server': 'Tạo máy chủ MCP',
  'Step 2: Test with MCP Inspector': 'Bước 2: Test bằng MCP Inspector',
  'Inspector Connection Process:': 'Quy trình kết nối Inspector:',
  'Step 1: Add a Random Number Generator Tool': 'Bước 1: Thêm công cụ sinh số ngẫu nhiên',
  'Step 2: Test Your New Tool': 'Bước 2: Test công cụ mới',
  'Step 1: Enhance with the drand Randomness API': 'Bước 1: Gắn API ngẫu nhiên drand',
  'Step 2: Test the Enhanced Tool': 'Bước 2: Test công cụ đã nâng cấp',
  'Step 1: Deploy Your MCP Server': 'Bước 1: Deploy máy chủ MCP',
  'Step 2: Test with AI Playground': 'Bước 2: Test trên AI Playground',
  '🎮 AI Playground Testing:': '🎮 Test trên AI Playground:',
  'Step 1: Create and Configure KV Namespace': 'Bước 1: Tạo và cấu hình namespace KV',
  'Step 2: Add a Storage Tool': 'Bước 2: Thêm công cụ lưu trữ',
  'Step 1: Add Todo Management Tools': 'Bước 1: Thêm công cụ quản lý todo',
  'Step 2: Deploy and Test': 'Bước 2: Deploy và test',
  'What You Built': 'Bạn đã xây gì',
  'The Universal MCP Pattern': 'Pattern MCP dùng chung',
  'Go Build Your Next Tool': 'Đi xây công cụ tiếp theo',
  'Use AI to Accelerate': 'Dùng AI để đi nhanh hơn',
  'Ship It': 'Ship thôi',
  'Keep Going': 'Tiếp tục',
  "You're an MCP builder now!": 'Bạn đã là MCP builder!',
  'Create Your first Agent': 'Tạo Agent đầu tiên',
  'Step 2: Explore available tools': 'Bước 2: Xem công cụ có sẵn',
  'Explore the tools': 'Khám phá công cụ',
  'Step 3: Explore scheduling tasks': 'Bước 3: Xem schedule task',
  'Explore the implementation': 'Xem phần triển khai',
  'Clone the repo locally': 'Clone repo về máy',
  'Step 2: Install npm dependencies and build': 'Bước 2: npm install và build',
  "You're ready to build agents!": 'Bạn đã sẵn sàng xây agent!',
  'Step 1: Create Your First Sandbox Project': 'Bước 1: Tạo project sandbox đầu tiên',
  'Step 2: Explore the Project Structure': 'Bước 2: Xem cấu trúc project',
  'Step 3: Run Your Sandbox Locally': 'Bước 3: Chạy sandbox trên local',
  'Step 4: Execute Your First Command': 'Bước 4: Chạy lệnh đầu tiên',
  'Step 1: The exec() API': 'Bước 1: API exec()',
  'Step 2: File Operations': 'Bước 2: Thao tác tệp',
  'Step 3: Build a Custom Endpoint': 'Bước 3: Viết điểm cuối tùy chỉnh',
  'Step 4: Handle Errors from exec()': 'Bước 4: Xử lý lỗi từ exec()',
  'Step 1: Create a Code Context': 'Bước 1: Tạo code ngữ cảnh',
  'Step 2: Execute Code with runCode()': 'Bước 2: Chạy code bằng runCode()',
  'Step 3: Accept Dynamic Code Input': 'Bước 3: Nhận code động',
  'Step 4: Handle Execution Errors': 'Bước 4: Xử lý lỗi khi chạy',
  'Step 1: Add the Workers AI Binding': 'Bước 1: Thêm binding Workers AI',
  'Step 2: Create the /vibe Endpoint': 'Bước 2: Tạo điểm cuối /vibe',
  'Step 3: Test the Full Pipeline': 'Bước 3: Test cả pipeline',
  'Step 4: Add Robust Error Handling': 'Bước 4: Xử lý lỗi chắc chắn',
  'Step 1: Scaffold the Preview Endpoint': 'Bước 1: Scaffold điểm cuối preview',
  'Step 2: Install Dependencies': 'Bước 2: Cài dependencies',
  'Step 3: Start the Development Server': 'Bước 3: Start dev server',
  'Step 4: Expose Port and Proxy Requests': 'Bước 4: Expose port và proxy yêu cầu',
  'Step 5: Stream Process Logs': 'Bước 5: Stream log process',
  'Step 6: Make It Production-Ready': 'Bước 6: Sẵn sàng môi trường chính thức',
  'Step 1: Input Validation': 'Bước 1: Validate input',
  'Step 2: Per-User Sandbox Isolation': 'Bước 2: Cô lập sandbox theo người dùng',
  'Step 3: Environment Variable Management': 'Bước 3: Quản lý biến môi trường',
  'Step 4: Secret Management': 'Bước 4: Quản lý secret',
  'Step 5: Authentication Pattern': 'Bước 5: Pattern xác thực',
  'Step 6: What the Sandbox Isolates (and What It Doesn’t)': 'Bước 6: Sandbox cô lập gì (và không cô lập gì)',
  'Step 1: Deploy Your Application': 'Bước 1: Deploy ứng dụng',
  'Step 2: Implement Sandbox Cleanup': 'Bước 2: Cleanup sandbox',
  'Step 3: Manage Sandbox Lifecycle': 'Bước 3: Quản lý lifecycle sandbox',
  'Step 4: Production Configuration': 'Bước 4: Cấu hình môi trường chính thức',
  'Step 5: Monitor Your Deployment': 'Bước 5: Monitor bản triển khai',
  'You completed the Sandbox SDK lab!': 'Bạn đã xong lab Sandbox SDK!',

  // Callout titles
  "Don't Skip This": 'Đừng bỏ bước này',
  'What Was Created': 'Vừa tạo gì',
  'Other Handlers': 'Các handler khác',
  'Response.json()': 'Response.json()',
  'In-Memory Is Temporary': 'In-memory chỉ tạm',
  'crypto.randomUUID()': 'crypto.randomUUID()',
  'Always Wrap request.json()': 'Luôn bọc request.json()',
  'Data Does Not Persist': 'Data không bền',
  'What Changes in This Step': 'Bước này đổi gì',
  'What Is a Binding?': 'Binding là gì?',
  'N+1 Query Pattern': 'Pattern query N+1',
  'KV API Quick Reference': 'KV API — tham chiếu nhanh',
  'Eventual Consistency': 'Eventual consistency',
  'Re-running the Schema': 'Chạy lại schema',
  'no such table: bookmarks': 'no such table: bookmarks',
  'Cache-Aside Pattern': 'Pattern cache-aside',
  'When to Use KV vs D1': 'Khi nào dùng KV hay D1',
  'Workers AI Requires --remote': 'Workers AI cần --remote',
  'Migrations in Practice': 'Migration trên thực tế',
  'Graceful AI Failures': 'AI fail mà không sập API',
  'Free Tier Limits': 'Giới hạn hạn mức miễn phí',
  'Workers AI Models': 'Model Workers AI',
  'Gateway Options': 'Tùy chọn Gateway',
  'Gateway Caching Requires --remote or Deployment': 'Cache Gateway cần --remote hoặc đã triển khai',
  'Cache TTL Strategy': 'Chiến lược TTL cache',
  'Why Is This Needed?': 'Vì sao cần bước này?',
  'Remote Bindings': 'Binding remote',
  'Next Steps After This Workshop': 'Bước tiếp sau workshop',
  'Understanding MCP (Model Context Protocol)': 'Hiểu MCP (Model Context Protocol)',
  'What Just Happened?': 'Vừa xảy ra gì?',
  'What You Should See': 'Bạn sẽ thấy gì',
  'Understanding MCP Tool schema': 'Hiểu schema công cụ MCP',
  'Understanding the Code': 'Hiểu đoạn code',
  'Understanding External API Integration': 'Hiểu cách gắn API ngoài',
  'Test the Fallback': 'Test nhánh phương án dự phòng',
  'Global Deployment with Workers': 'Deploy toàn cầu bằng Workers',
  'Generate Types': 'Generate types',
  'Local vs Deployed Storage': 'Storage local và đã triển khai',
  'Understanding KV Operations': 'Hiểu thao tác KV',
  'Todo Application Architecture': 'Kiến trúc ứng dụng todo',
  "Remove the default 'add' and 'calculate' tools": "Gỡ công cụ mặc định 'add' và 'calculate'",
  'Data Structure Design': 'Thiết kế cấu trúc data',
  'Your Journey': 'Hành trình của bạn',
  'Tool Ideas': 'Gợi ý công cụ',
  'Prompt Template': 'Mẫu prompt',
  'Meet the Agent Framework': 'Làm quen Agent Framework',
  'What You Should Notice': 'Nên để ý điều gì',
  'Understanding Cloudflare Sandbox SDK': 'Hiểu Cloudflare Sandbox SDK',
  'What was created?': 'Vừa tạo gì?',
  'First Run Takes Longer': 'Lần chạy đầu lâu hơn',
  'Sandbox SDK Core APIs': 'API lõi Sandbox SDK',
  'The /workspace Directory': 'Thư mục /workspace',
  'Working Directory Shortcut': 'Shortcut working directory',
  'Always Check result.success': 'Luôn kiểm tra result.success',
  'exec() vs runCode()': 'exec() và runCode()',
  'Contexts Persist State': 'Context giữ trạng thái',
  'The AI Code Executor Pattern': 'Pattern AI code executor',
  'Workers AI in Local Dev': 'Workers AI khi dev local',
  'Security: AI-Generated Code is Untrusted Code': 'Bảo mật: code AI sinh ra là untrusted',
  'Building Live Development Environments': 'Dựng môi trường dev trực tiếp',
  'Alternative: Pre-clone in Dockerfile': 'Cách khác: clone sẵn trong Dockerfile',
  'Speeding Up npm install': 'Làm nhanh npm install',
  'Process Readiness Methods': 'Cách biết process đã sẵn sàng',
  'Port 3000 is Reserved': 'Port 3000 bị giữ',
  'How proxyToSandbox() Works': 'proxyToSandbox() hoạt động thế nào',
  'Preview URLs Require a Custom Domain': 'URL preview cần tên miền riêng',
  'Other Useful Port Methods': 'Method port hữu ích khác',
  'Security is Your Responsibility': 'Bảo mật là trách nhiệm của bạn',
  'What Sandbox IDs Guarantee': 'Sandbox ID đảm bảo gì',
  'First Deployment Uploads the Container': 'Deploy lần đầu upload container',
  'setKeepAlive() vs sleepAfter': 'setKeepAlive() và sleepAfter',

  // Common prereqs
  'Node.js v20+': 'Node.js v20+',
  'Cloudflare Account': 'Tài khoản Cloudflare',
  'Terminal/Command Line': 'Terminal / dòng lệnh',
  'Basic JavaScript knowledge': 'Biết JavaScript cơ bản',
  'Completed Step 1': 'Đã xong bước 1',
  'bookmark-api project running locally': 'Project bookmark-api đang chạy local',
  'Completed Step 2': 'Đã xong bước 2',
  'bookmark-api project with CRUD endpoints': 'bookmark-api đã có điểm cuối CRUD',
  'Completed Step 3': 'Đã xong bước 3',
  'bookmark-api with KV storage': 'bookmark-api đã dùng KV',
  'Completed Step 4': 'Đã xong bước 4',
  'bookmark-api with D1 and KV': 'bookmark-api đã có D1 và KV',
  'Completed Step 5': 'Đã xong bước 5',
  'bookmark-api with Workers AI': 'bookmark-api đã gắn Workers AI',
  'Completed Step 6': 'Đã xong bước 6',
  'Cloudflare account': 'Tài khoản Cloudflare',
  'Wrangler CLI installed': 'Đã cài Wrangler CLI',
  'MCP server running': 'máy chủ MCP đang chạy',
  'MCP Inspector connected': 'Đã nối MCP Inspector',
  'generate_random_number tool working': 'Tool generate_random_number đang chạy',
  'Understanding of HTTP requests': 'Hiểu HTTP yêu cầu',
  'Deployed to Cloudflare Workers': 'Đã triển khai lên Cloudflare Workers',
  'Understanding of key-value storage': 'Hiểu lưu khóa và giá trị',
  'KV storage configured': 'Đã cấu hình KV',
  'TODO_STORE namespace created': 'Đã tạo namespace TODO_STORE',
  'Completed Steps 1-6': 'Đã xong bước 1–6',
  'Docker installed and running': 'Docker đã cài và đang chạy',
  'Sandbox running locally': 'Sandbox đang chạy local',
  'Docker running': 'Docker đang chạy',
  'Understanding of exec() and file APIs': 'Hiểu exec() và API tệp',
  'Code executor working': 'Code executor đang chạy',
  'Basic understanding of LLMs': 'Hiểu LLM ở mức cơ bản',
  'Understanding of sandbox APIs': 'Hiểu API sandbox',
  'Basic security awareness': 'Có ý thức bảo mật cơ bản',
  'All previous steps working locally': 'Mọi bước trước đang chạy local',
  'Cloudflare account with Workers access': 'Tài khoản Cloudflare có quyền Workers',

  // High-traffic objectives (rest fall back to English)
  'Scaffold a Workers project and understand the generated file structure':
    'Scaffold project Workers và hiểu cấu trúc tệp được tạo',
  'Explain how the fetch handler receives and responds to HTTP requests':
    'Giải thích fetch handler nhận và trả HTTP yêu cầu',
  'Use Wrangler to run, test, and iterate on a Worker locally':
    'Dùng Wrangler để chạy, test, sửa Worker trên local',
  'Design a URL and method-based routing layer without external frameworks':
    'Thiết kế routing theo URL và method, không cần framework',
  'Parse request bodies, validate input, and return structured error responses':
    'Parse body, validate input, trả lỗi có cấu trúc',
  'Implement a full CRUD lifecycle for a REST resource':
    'Implement vòng đời CRUD cho một REST resource',
  'Connect an external resource to a Worker using bindings':
    'Nối resource ngoài vào Worker bằng binding',
  'Swap an in-memory data layer for persistent KV storage without changing the API contract':
    'Đổi tầng data in-memory sang KV mà không đổi contract API',
  'Reason about eventual consistency and when KV is the right storage choice':
    'Hiểu eventual consistency và khi nào KV là lựa chọn đúng',
  'Define a SQL schema and apply migrations with D1':
    'Định nghĩa schema SQL và chạy migration trên D1',
  'Implement the cache-aside pattern with D1 as the source of truth and KV as a read cache':
    'Làm cache-aside: D1 là nguồn sự thật, KV là cache đọc',
  'Ship a Worker to Cloudflare\'s global network and verify it is live':
    'Ship Worker lên mạng toàn cầu Cloudflare và kiểm tra live',
  'Set up a functional MCP server with Cloudflare Workers':
    'Dựng máy chủ MCP chạy được trên Cloudflare Workers',
  'Create a Sandbox SDK project from the official template':
    'Tạo project Sandbox SDK từ template chính thức',
  'Decide when to use relational storage vs key-value storage in the same application':
    'Quyết định khi nào dùng lưu trữ quan hệ hay khóa và giá trị trong cùng một ứng dụng',
  'Integrate a text generation model into an existing data pipeline':
    'Gắn mô hình sinh text vào pipeline data có sẵn',
  'Design AI calls that fail gracefully without blocking core operations':
    'Thiết kế lời gọi AI fail mà không chặn thao tác lõi',
  'Evaluate when to run inference inline vs as a background task':
    'Đánh giá khi nào infer ngay trong yêu cầu hay chạy nền',
  'Route AI inference through a managed gateway for observability and cost control':
    'Đưa suy luận AI qua gateway để quan sát và kiểm soát chi phí',
  'Choose cache TTLs based on response stability and freshness requirements':
    'Chọn TTL cache theo độ ổn định và độ mới của phản hồi',
  'Interpret gateway analytics to identify optimization opportunities':
    'Đọc analytics Gateway để thấy chỗ tối ưu',
  'Store sensitive configuration securely using Wrangler secrets':
    'Lưu cấu hình nhạy cảm bằng Wrangler secrets',
  'Monitor production traffic and roll back a bad deployment':
    'Monitor lưu lượng môi trường chính thức và khôi phục cấu hình cũ bản triển khai lỗi',
  'Understand MCP server basic structure and architecture':
    'Hiểu cấu trúc và kiến trúc cơ bản của máy chủ MCP',
  'Test MCP tools using the official inspector interface':
    'Test MCP công cụ bằng giao diện Inspector chính thức',
  'Troubleshoot common connection and setup issues':
    'Xử lý lỗi kết nối và setup thường gặp',
  'Understand MCP tool schema definition':
    'Hiểu cách định nghĩa schema công cụ MCP',
  'Implement custom tools with input validation':
    'Viết công cụ tùy chỉnh có validate input',
  'Test custom tools using the MCP Inspector':
    'Test công cụ tùy chỉnh bằng MCP Inspector',
  'Handle tool execution errors gracefully':
    'Xử lý lỗi khi chạy công cụ mà không sập',
  'Make HTTP requests from MCP tools':
    'Gọi HTTP từ MCP công cụ',
  'Handle external API responses and errors':
    'Xử lý phản hồi và lỗi từ API ngoài',
  'Implement fallback mechanisms for reliability':
    'Làm cơ chế phương án dự phòng cho độ tin cậy',
  'Process external data for AI consumption':
    'Xử lý data ngoài để AI dùng được',
  'Deploy MCP servers to Cloudflare Workers':
    'Deploy máy chủ MCP lên Cloudflare Workers',
  'Configure production environment settings':
    'Cấu hình môi trường chính thức',
  'Test deployed servers with AI Playground':
    'Test server đã triển khai trên AI Playground',
  'Monitor and debug production deployments':
    'Monitor và tìm lỗi bản triển khai môi trường chính thức',
  'Create and configure Cloudflare KV namespaces':
    'Tạo và cấu hình namespace Cloudflare KV',
  'Implement data persistence in MCP tools':
    'Làm persistence data trong MCP công cụ',
  'Handle storage operations and errors':
    'Xử lý thao tác lưu trữ và lỗi',
  'Build stateful applications with KV':
    'Xây ứng dụng có trạng thái bằng KV',
  'Implement full CRUD operations with KV storage':
    'Implement CRUD đầy đủ trên KV',
  'Design data structures for complex applications':
    'Thiết kế cấu trúc data cho ứng dụng phức tạp',
  'Handle concurrent operations and data consistency':
    'Xử lý thao tác đồng thời và tính nhất quán data',
  'Build user-friendly AI-accessible applications':
    'Xây ứng dụng thân thiện, AI gọi được',
  'Recognize the universal MCP tool pattern':
    'Nhận ra pattern công cụ MCP dùng chung',
  'Connect lab skills to real-world tool ideas':
    'Nối kỹ năng lab với ý tưởng công cụ thực tế',
  'Use AI assistants to accelerate MCP development':
    'Dùng AI assistant để làm MCP nhanh hơn',
  'Know where to go next in the MCP ecosystem':
    'Biết bước tiếp theo trong hệ sinh thái MCP',
  'Recall that the Agent Framework is model Agnostic':
    'Nhớ Agent Framework không phụ thuộc một mô hình',
  'Explore common chat use case':
    'Khám phá tình huống chat phổ biến',
  'Execute tools as defined in the AI SDK':
    'Chạy công cụ đúng như định nghĩa trong AI SDK',
  'Schedule an action for the future':
    'Schedule một hành động cho tương lai',
  'Recall that the Agent Framework is evolving fast':
    'Nhớ Agent Framework đang đổi rất nhanh',
  'Recall that there are great examples':
    'Nhớ là có nhiều ví dụ tốt',
  'Build and run examples':
    'Build và chạy các ví dụ',
  'Understand the project structure and architecture':
    'Hiểu cấu trúc và kiến trúc project',
  'Run your first sandbox locally with Docker':
    'Chạy sandbox đầu tiên trên local với Docker',
  'Execute commands in an isolated environment':
    'Chạy lệnh trong môi trường cô lập',
  'Execute shell commands using exec() with options':
    'Chạy lệnh shell bằng exec() kèm options',
  'Work with files using writeFile(), readFile(), and listFiles()':
    'Thao tác tệp bằng writeFile(), readFile(), listFiles()',
  'Understand the exec() result object':
    'Hiểu object kết quả của exec()',
  'Combine multiple APIs in a single endpoint':
    'Kết hợp nhiều API trong một điểm cuối',
  'Use createCodeContext() for language-specific execution environments':
    'Dùng createCodeContext() cho môi trường theo ngôn ngữ',
  'Execute code with runCode() and process structured output':
    'Chạy code bằng runCode() và xử lý output có cấu trúc',
  'Accept dynamic code input via POST requests':
    'Nhận code động qua yêu cầu POST',
  'Support multiple programming languages':
    'Hỗ trợ nhiều ngôn ngữ lập trình',
  'Handle code execution errors gracefully':
    'Xử lý lỗi khi chạy code mà không sập',
  'Add a Workers AI binding to your project':
    'Thêm binding Workers AI vào project',
  'Generate code from natural language using an LLM':
    'Sinh code từ ngôn ngữ tự nhiên bằng LLM',
  'Robustly extract code blocks from LLM responses':
    'Trích code block chắc chắn từ phản hồi LLM',
  'Chain AI generation with sandbox execution safely':
    'Nối sinh code AI với chạy sandbox một cách an toàn',
  'Handle AI failures gracefully':
    'Xử lý AI fail mà không sập luồng chính',
  'Clone repositories into the sandbox with gitCheckout()':
    'Clone repo vào sandbox bằng gitCheckout()',
  'Install dependencies and run setup commands':
    'Cài dependencies và chạy lệnh setup',
  'Start long-running background processes with startProcess()':
    'Start process chạy nền bằng startProcess()',
  'Expose container ports and proxy requests through your Worker':
    'Expose port container và proxy yêu cầu qua Worker',
  'Stream process logs for real-time debugging':
    'Stream log process để tìm lỗi realtime',
  'Validate and sanitize user input to prevent injection attacks':
    'Validate và sanitize input để chống injection',
  'Implement per-user sandbox isolation so users never share state':
    'Cô lập sandbox theo người dùng — không chia trạng thái',
  'Manage environment variables at sandbox, command, and session level':
    'Quản lý biến môi trường ở mức sandbox, lệnh và phiên',
  'Keep secrets in the Worker — never expose them to sandbox code':
    'Giữ secret trong Worker — không đưa vào code sandbox',
  'Implement an authentication pattern for production':
    'Làm pattern xác thực cho môi trường chính thức',
  'Deploy a sandbox application with wrangler deploy':
    'Deploy ứng dụng sandbox bằng wrangler deploy',
  'Implement sandbox cleanup using destroy() in try/finally':
    'Cleanup sandbox bằng destroy() trong try/finally',
  'Use setKeepAlive() for long-running operations':
    'Dùng setKeepAlive() cho thao tác chạy lâu',
  'Apply the production checklist before going live':
    'Chạy danh sách kiểm tra môi trường chính thức trước khi live',
  'Monitor your deployment from the Cloudflare dashboard':
    'Monitor bản triển khai trên bảng điều khiển Cloudflare',

  'Scaffold the Bookmark API project, understand the Workers runtime, and test your first Worker locally.':
    'Scaffold project Bookmark API, hiểu runtime Workers, và test Worker đầu tiên trên local.',
  'Add HTTP routing to your Bookmark API with endpoints for creating, listing, retrieving, and deleting bookmarks using an in-memory store.':
    'Thêm HTTP routing cho Bookmark API: tạo, liệt kê, lấy và xóa bookmark trên store trong bộ nhớ.',
  'Replace the in-memory bookmark store with Workers KV so bookmarks persist across restarts and deployments.':
    'Đổi store trong bộ nhớ sang Workers KV để bookmark còn sau restart và triển khai.',
  'Migrate bookmarks to a D1 SQL database for relational queries and tags, while keeping KV as a read cache for fast lookups.':
    'Chuyển bookmark sang D1 để truy vấn quan hệ và tag, giữ KV làm cache đọc.',
  'Add Workers AI to automatically generate a summary for each bookmark when it is saved, storing the result in D1.':
    'Gắn Workers AI để tự tóm tắt mỗi bookmark khi lưu, ghi kết quả vào D1.',
  'Route your Workers AI calls through AI Gateway for caching, monitoring, and cost control. A small configuration change with big operational benefits.':
    'Đưa lời gọi Workers AI qua AI Gateway để cache, giám sát và kiểm soát chi phí.',
  "Deploy your Bookmark API to Cloudflare's global network, verify the deployment, and learn how to monitor and roll back.":
    'Deploy Bookmark API lên mạng toàn cầu Cloudflare, kiểm tra, monitor và khôi phục cấu hình cũ.',
  'Set up a functional MCP server using Cloudflare Workers. Understand basic MCP server structure and test MCP tools using the inspector interface.':
    'Dựng máy chủ MCP trên Cloudflare Workers. Hiểu cấu trúc cơ bản và test công cụ bằng Inspector.',
  'Create custom MCP tools with defined parameter schemas. Implement a random number generator tool.':
    'Tạo MCP công cụ tùy chỉnh có schema tham số. Viết công cụ sinh số ngẫu nhiên.',
  'Integrate external APIs into MCP tools. Enhance the random number tool with the drand randomness beacon for true randomness.':
    'Gọi API ngoài từ MCP công cụ. Nâng công cụ số ngẫu nhiên bằng beacon drand.',
  'Deploy your MCP server to Cloudflare Workers for global availability and test it with AI Playground.':
    'Deploy máy chủ MCP lên Workers để dùng toàn cầu, rồi test trên AI Playground.',
  'Set up Cloudflare KV for persistent data storage. Create tools that can store and retrieve data across sessions.':
    'Cấu hình KV để lưu bền. Viết công cụ đọc/ghi data giữa các phiên.',
  'Create a complete CRUD todo application using KV storage. Build tools for adding, listing, completing, and deleting tasks.':
    'Làm ứng dụng todo CRUD trên KV: thêm, liệt kê, hoàn thành, xóa task.',
  'Celebrate what you built, understand the universal MCP pattern, and launch your next server with confidence.':
    'Nhìn lại những gì đã làm, nắm pattern MCP, và tự tin ship server tiếp theo.',
  'Create a new Agent using the Agent Starter and explore its functionality.':
    'Tạo Agent từ Agent Starter và xem công cụ / schedule đi kèm.',
  'The Agents repo has lots of examples.': 'Repo Agents có nhiều ví dụ — clone, cài và build.',
  'Set up your first Cloudflare Sandbox and execute commands in an isolated container environment. Learn the fundamentals of secure code execution at the edge.':
    'Dựng Sandbox Cloudflare đầu tiên và chạy lệnh trong container cô lập tại điểm biên.',
  "Master the Sandbox SDK's core commands and file operations. Learn exec(), writeFile(), readFile(), and listFiles() with hands-on examples.":
    'Nắm exec(), writeFile(), readFile(), listFiles() qua ví dụ thực hành.',
  'Create a code interpreter that safely executes JavaScript code. Use the runCode() and createCodeContext() APIs for language-aware execution with structured output.':
    'Viết code interpreter chạy JavaScript an toàn với runCode() và createCodeContext().',
  "Integrate Workers AI to generate and execute code from natural language prompts. Build the complete 'vibe coding' pattern: input → LLM → extract → sandbox → output.":
    'Gắn Workers AI để sinh và chạy code từ prompt — pattern vibe coding: input → LLM → extract → sandbox → output.',
  'Build a live development environment inside the sandbox. Clone a repo, install dependencies, start a dev server, and proxy the URL — all through a single endpoint.':
    'Dựng môi trường dev trong sandbox: clone repo, cài deps, start server, proxy URL — một điểm cuối.',
  'Implement production security patterns: input validation, per-user isolation, environment variable management, and secret protection. Keep untrusted code from doing damage.':
    'Bảo mật môi trường chính thức: validate input, isolate theo người dùng, quản lý env và secret — code untrusted không được phá.',
  "Deploy your sandbox application to Cloudflare's global network. Implement proper cleanup with destroy(), manage sandbox lifecycle, and apply the production checklist.":
    'Deploy sandbox lên mạng Cloudflare, cleanup bằng destroy(), quản lý lifecycle và danh sách kiểm tra môi trường chính thức.',
};

const STEP_PREFIX = /^Step (\d+):\s*/i;

export function tLab(en: string): string {
  if (!en) return en;
  if (LAB_VI[en]) return LAB_VI[en];
  const m = en.match(STEP_PREFIX);
  if (m) {
    const rest = en.slice(m[0].length);
    return `Bước ${m[1]}: ${LAB_VI[rest] ?? rest}`;
  }
  return en;
}
