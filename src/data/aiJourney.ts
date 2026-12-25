import type { TrackModule } from './tracks';

const copy = (vi: string, en: string) => ({ vi, en });
const minutes = (n: number) => copy(`Khoảng ${n} phút`, `About ${n} min`);
const section = (part: number, vi: string, en: string, introVi: string, introEn: string, time: number, lessons: TrackModule['lessons']): TrackModule => ({
  id: 'asa-' + part, title: copy(vi,en), description: copy(introVi,introEn), duration: minutes(time), lessons,
});

export const aiJourney = [
  section(1,'Nhân viên đang dùng AI ở đâu?', 'Where are people using AI?', 'Theo dấu một tệp được gửi từ máy nhân viên đến ứng dụng AI.', 'Follow a file from an employee device to an AI app.',30,[
    {
      title: copy('Phát hiện công cụ AI chưa được phê duyệt','Discover unapproved AI tools'),
      body: copy('Một bạn trong nhóm dùng công cụ AI để tóm tắt biên bản họp. Trước khi quyết định có nên chặn, hãy tìm hiểu bạn ấy gửi loại tài liệu nào, dùng tài khoản cá nhân hay tài khoản công ty và ai có thể mở bản tóm tắt.', 'A colleague uses AI for meeting notes. Before blocking it, identify what was uploaded, which account was used and who can read the summary.'),
      hubLink:'/cheatsheets/ai-protection-portfolio#casb',
    },
    {
      title: copy('Cho phép đọc nhưng hạn chế tải tệp lên', 'Allow reading while restricting uploads'),
      body: copy('Nhân viên cần đọc tài liệu trên một trang AI nhưng không được tải danh sách khách hàng lên đó. Nếu chỉ chặn tên miền, bạn sẽ chặn luôn cả việc đọc. Hãy chọn biện pháp phù hợp với thao tác cần kiểm soát.', 'Staff need to read an AI site without uploading a customer list. A domain block also stops reading. Choose controls at the level of the action.'),
      hubLink:'/cheatsheets/ai-protection-portfolio#swg-rbi',
    },
  ]),
  section(2,'Bảo vệ ứng dụng có tích hợp AI','Protect an AI application','Tách việc kiểm tra yêu cầu của người dùng khỏi việc theo dõi các lần gọi mô hình.', 'Separate incoming traffic controls from model call monitoring.',30,[
    {
      title: copy('Tìm nguyên nhân chi phí AI tăng','Investigate AI usage with AI Gateway'),
      body: copy('Số khách hàng vẫn vậy nhưng chi phí AI tăng gấp đôi. Có thể ứng dụng đang gửi cả lịch sử trò chuyện, hoặc tự gọi lại mô hình mỗi khi phản hồi chậm. AI Gateway giúp bạn đối chiếu các lần gọi đi qua nó.', 'Usage doubled without an increase in readers. Check for oversized chat histories and retries using the calls routed through AI Gateway.'),
      hubLink:'/cheatsheets/ai-protection-portfolio#ai-gateway',
    },
    {
      title: copy('Khi tài liệu chứa chỉ dẫn đánh lừa AI','When a document tries to instruct the model'),
      body: copy('Độc giả nhờ tóm tắt một bài báo. Trong bài có câu yêu cầu trợ lý gửi bản thảo nội bộ ra ngoài. Hãy coi câu đó là một phần của tài liệu. Người đọc chưa hề yêu cầu gửi thư, cũng chưa cấp quyền đọc bản thảo.', 'A reader requests a summary. An embedded instruction asks the assistant to send a private draft. Treat it as document content. The user authorized neither the read nor the send.'),
      hubLink:'/cheatsheets/ai-protection-portfolio#app-security',
    },
  ]),
  section(3,'Cho AI đọc đúng tài liệu và dùng đúng công cụ','Scope retrieval and tools','Giới hạn dữ liệu ngay từ lúc tìm kiếm và kiểm tra quyền lần nữa trước khi hành động.', 'Restrict retrieval and authorize each action.',30,[
    {
      title: copy('Tìm đúng tài liệu với RAG và Vectorize','Permission-aware retrieval with Vectorize'),
      body: copy('Một bài đã xuất bản và một bản thảo có thể cùng nói về đường số 7. Tìm kiếm theo nghĩa có thể trả về cả hai. Với RAG, ứng dụng tìm các đoạn liên quan rồi mới đưa vào mô hình. Độc giả chỉ được thấy thông tin từ nguồn họ có quyền đọc.', 'A public story and a private draft can both match Road 7. Retrieval-augmented generation (RAG) finds relevant passages for the model. Only authorized material should enter that context.'),
    },
    {
      title: copy('Khi nào bạn cần một AI Agent?', 'When do you need an AI agent?'),
      body: copy('Nếu chỉ cần biết đường đã mở chưa, một lần tra cứu là đủ. Nếu cần đối chiếu bản tin, hỏi lại khi thiếu địa điểm rồi soạn thông báo, một tác tử AI (AI Agent) có thể chọn bước tiếp theo dựa trên kết quả vừa nhận.', 'One lookup answers whether the road is open. An agent is useful when it must check bulletins, ask for a missing location and prepare an update based on the results.'),
      hubLink:'/start-here/assistant/',
    },
  ]),
  section(4,'Xây AI Agent trên Cloudflare','Build an agent on Cloudflare','Tạo trợ lý tra cứu đường, thêm một công cụ chỉ đọc rồi thử các tình huống thiếu dữ liệu.', 'Build a road assistant, add a read-only tool and test missing data.',40,[
    {
      title: copy('Tạo trợ lý đầu tiên với Workers và Agents SDK','Start an assistant with Workers and the Agents SDK'),
      body: copy('Hãy bắt đầu với một việc nhỏ. Độc giả hỏi về tình trạng đường số 7. Trợ lý cần gọi công cụ, trả lời theo bản tin và nói rõ thời điểm cập nhật. Ta dùng dữ liệu giả để dễ phát hiện khi mô hình tự đoán.', 'Start with a reader asking about Road 7. The assistant must call a tool and cite the bulletin time. A fixed example makes invented answers easy to catch.'),
      prerequisites:['asa-3-l2'],
    },
    {
      title: copy('Từ bản chạy thử đến ứng dụng nhiều người dùng','From a prototype to a multi-user application'),
      body: copy('Lan hỏi về đường số 7, Minh hỏi về cầu số 2. Khi cả hai quay lại và hỏi “Mở chưa?”, điều khó nhất là tìm đúng cuộc trò chuyện và đúng bản tin. Đó là lúc bạn cần tách nơi chạy mã, nơi giữ trạng thái và nguồn dữ liệu.', 'Lan asks about Road 7 and Minh about Bridge 2. When both ask “Open yet?”, resolve their sessions and the current bulletin independently.'),
      prerequisites:['asa-4-l1'],
    },
  ]),
  section(5,'Triển khai Cloudflare OS cho một nhóm','Deploy Cloudflare OS for a team','Từ môi trường làm việc dùng chung đến bản thử nghiệm có phân quyền.', 'Map the workspace architecture and pilot it with restricted access.',45,[
    {
      title: copy('Cloudflare OS kết nối các dịch vụ như thế nào?', 'How Cloudflare OS connects the platform'),
      body: copy('Tòa soạn cần một nơi để các ca trực cùng xem bản tin, tạo bảng theo dõi và duyệt thay đổi. Cloudflare OS là không gian làm việc mã nguồn mở cho người dùng, AI Agent và ứng dụng nhỏ. Bạn mở nó trong trình duyệt và vẫn dùng hệ điều hành hiện tại trên máy.', 'A newsroom needs shared tools for bulletins, shift handoffs and reviews. Cloudflare OS is an open-source browser workspace for people, agents and small applications.'),
      prerequisites:['asa-3-l2'],
    },
    {
      title: copy('Chạy thử và triển khai Cloudflare OS có kiểm soát','Pilot and deploy Cloudflare OS'),
      body: copy('Thử với hai tài khoản và một bản tin giả trước khi kết nối kho tài liệu thật. Mục tiêu là chứng minh người biên tập sửa được đúng tài liệu, người chỉ đọc không thể ghi và quản trị viên thu hồi được quyền.', 'Start with two test identities and one synthetic bulletin. Verify scoped editing, read-only denial and access revocation before connecting real data.'),
      prerequisites:['asa-5-l1'],
    },
  ]),
];
