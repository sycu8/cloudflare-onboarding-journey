import { tr } from './newsroomChapters';
import type { chapters } from './newsroomChapters';

type Copy = ReturnType<typeof tr>;
type Task = {
  goal: Copy;
  switches: [Copy, Copy, Copy];
  target: string;
  hints: [Copy, Copy, Copy];
  success: Copy;
  question: Copy;
  options: [Copy, Copy, Copy];
  correct: number;
  why: Copy;
};

// Each bit describes one independent setting in the simulator, in display order.
export const practice = {
  photo: {
    goal: tr('Giúp ảnh bìa tải nhanh khi có tin nóng. Giữ bản thảo riêng tư và vẫn kiểm tra các yêu cầu tải ảnh.', 'Speed up the public cover photo, keep drafts private and inspect image requests.', 'ពន្លឿនរូបថតសាធារណៈ រក្សាឯកជនភាពសេចក្តីព្រាង និងពិនិត្យសំណើរូបថត។'),
    switches: [tr('Lưu ảnh bìa vào cache', 'Cache the cover photo', 'រក្សារូបគម្របក្នុង cache'), tr('Dùng chung cache cho bản thảo', 'Share cached drafts', 'ប្រើ cache រួមសម្រាប់សេចក្តីព្រាង'), tr('Kiểm tra ảnh qua WAF', 'Inspect with WAF', 'ពិនិត្យដោយ WAF')],
    target: '101',
    hints: [tr('Mỗi lần tải ảnh vẫn phải gọi về máy chủ gốc.', 'Every image still needs the origin.', 'រាល់រូបត្រូវការម៉ាស៊ីនមេដើម។'), tr('Bản thảo có thể đến nhầm người đọc.', 'Drafts could reach another reader.', 'សេចក្តីព្រាងអាចទៅដល់អ្នកផ្សេង។'), tr('Yêu cầu tải ảnh chưa qua WAF.', 'The WAF check is missing.', 'ខ្វះការពិនិត្យ WAF។')],
    success: tr('Lượt đầu lấy ảnh từ máy chủ gốc. Khi ảnh còn hạn, lượt sau qua WAF rồi nhận ảnh ngay tại biên.', 'First fetch from origin, then a fresh hit after the WAF check.', 'លើកដំបូងយកពីម៉ាស៊ីនមេដើម បន្ទាប់មកយកពី cache ក្រោយ WAF។'),
    question: tr('Ảnh báo HIT nhưng bài viết vẫn mở chậm. Bạn kiểm tra gì trước?', 'The photo is a HIT but the article is slow. What do you inspect first?', 'រូបថត HIT ប៉ុន្តែអត្ថបទយឺត។ តើពិនិត្យអ្វីមុន?'),
    options: [tr('Đổi tên ảnh', 'Rename the photo', 'ប្តូរឈ្មោះរូប'), tr('Thời gian tải HTML và API', 'HTML and API timings', 'ពេលផ្ទុក HTML និង API'), tr('Xóa toàn bộ cache', 'Purge every cache', 'លុប cache ទាំងអស់')],
    correct: 1,
    why: tr('HIT chỉ mô tả lần tải ảnh đó. Trang còn phải lấy nội dung và dữ liệu khác.', 'A hit describes one image request. HTML and data have separate timings.', 'HIT សម្រាប់តែរូបនោះ។ HTML និងទិន្នន័យមានពេលផ្ទុកផ្សេងគ្នា។'),
  },
  assistant: {
    goal: tr('Cho phép hỏi tiếp về đường số 7 sau khi Worker khởi động lại. Giữ riêng từng cuộc trò chuyện và dùng giờ mở đường mới nhất.', 'Remember Road 7 after a restart, isolate chats and check the latest reopening time.', 'ចងចាំផ្លូវលេខ ៧ ក្រោយចាប់ផ្តើមឡើងវិញ បំបែកសន្ទនា និងពិនិត្យព័ត៌មានថ្មី។'),
    switches: [tr('Dùng một mã chung cho mọi người', 'One shared chat ID', 'ប្រើលេខសន្ទនារួម'), tr('Lưu tên đường vào Durable Object của cuộc trò chuyện', 'Persist the road in the chat’s Durable Object', 'រក្សាឈ្មោះផ្លូវក្នុង Durable Object របស់សន្ទនា'), tr('Đọc lại bản tin khi trả lời', 'Refresh the bulletin', 'អានព័ត៌មានថ្មី')],
    target: '011',
    hints: [tr('Hai người có thể đọc nhầm lịch sử của nhau.', 'Readers could see another chat.', 'អ្នកអានអាចឃើញសន្ទនាផ្សេង។'), tr('Sau khi khởi động lại, tên đường đã mất.', 'The restart erased the road name.', 'ឈ្មោះផ្លូវបានបាត់។'), tr('Giờ mở đường có thể đã thay đổi.', 'The time could be stale.', 'ម៉ោងអាចហួសសុពលភាព។')],
    success: tr('Trợ lý tìm đúng tên đường trong cuộc trò chuyện rồi đối chiếu với bản tin vừa cập nhật.', 'The assistant recovers the right road and checks the new bulletin.', 'ជំនួយការរកផ្លូវត្រឹមត្រូវ និងពិនិត្យដំណឹងថ្មី។'),
    question: tr('Trước khi đọc cuộc trò chuyện theo mã, Worker phải làm gì?', 'Before opening a conversation by ID, what should the Worker do?', 'មុនបើកសន្ទនាតាមលេខ តើ Worker ត្រូវធ្វើអ្វី?'),
    options: [tr('Kiểm tra người hỏi có quyền đọc', 'Verify the reader’s permission', 'ពិនិត្យសិទ្ធិអ្នកអាន'), tr('Tin mã do trình duyệt gửi', 'Trust the ID alone', 'ទុកចិត្តលេខតែប៉ុណ្ណោះ'), tr('Gửi cả lịch sử cho mô hình', 'Send every chat to the model', 'ផ្ញើគ្រប់សន្ទនាទៅម៉ូដែល')],
    correct: 0,
    why: tr('Mã giúp tìm cuộc trò chuyện. Ứng dụng vẫn phải xác minh ai có quyền mở nó.', 'An ID locates a chat. The app must authorize the reader.', 'លេខសម្គាល់រកសន្ទនា។ កម្មវិធីត្រូវពិនិត្យសិទ្ធិ។'),
  },
  crawlers: {
    goal: tr('Giữ bài báo trên công cụ tìm kiếm. Chặn bot đã nhận diện đang tải cả kho, kể cả khi nó bỏ qua robots.txt.', 'Keep search indexing and stop a known bulk crawler even if it ignores robots.txt.', 'រក្សាការស្វែងរក និងទប់ bot ចម្លងដែលមិនគោរព robots.txt។'),
    switches: [tr('Cho bot tìm kiếm vào', 'Allow search crawler', 'អនុញ្ញាត bot ស្វែងរក'), tr('Chặn bot tải kho tại biên', 'Block bulk crawler at edge', 'ទប់ bot ចម្លងនៅគែម'), tr('Chặn mọi bot', 'Block all bots', 'ទប់ bot ទាំងអស់')],
    target: '110',
    hints: [tr('Bot tìm kiếm chưa được phép đọc.', 'Search is still restricted.', 'Bot ស្វែងរកមិនទាន់បានអនុញ្ញាត។'), tr('Bot tải kho vẫn lấy được bài.', 'Bulk downloads still pass.', 'ការចម្លងនៅតែអាចធ្វើបាន។'), tr('Quy tắc chung chặn luôn bot tìm kiếm.', 'The blanket rule blocks search too.', 'ច្បាប់ទូទៅទប់ការស្វែងរកដែរ។')],
    success: tr('Bot tìm kiếm tiếp tục đọc bài công khai. Lượt tải của bot còn lại bị từ chối.', 'Search continues. The other crawler is denied.', 'ការស្វែងរកបន្ត។ Bot មួយទៀតត្រូវបដិសេធ។'),
    question: tr('Chặn một bot hôm nay có xóa được bài nó đã tải hôm qua?', 'What happens to yesterday’s copies when you block a bot today?', 'ពេលទប់ bot ថ្ងៃនេះ តើច្បាប់ចម្លងពីម្សិលមិញយ៉ាងណា?'),
    options: [tr('Xóa ngay', 'Deleted immediately', 'លុបភ្លាម'), tr('Xóa khi cache hết hạn', 'Deleted at cache expiry', 'លុបពេល cache ផុតកំណត់'), tr('Bản đã tải vẫn có thể tồn tại', 'Past copies can remain', 'ច្បាប់ចម្លងអាចនៅសល់')],
    correct: 2,
    why: tr('Quy tắc chỉ xử lý các yêu cầu tiếp theo đi qua mạng.', 'The rule acts on future requests through the network.', 'ច្បាប់អនុវត្តលើសំណើបន្ទាប់តាមបណ្តាញ។'),
  },
  editor: {
    goal: tr('Lan cần đọc bản thảo trên máy của tòa soạn. Chỉ nhóm biên tập được vào và Lan chưa được đăng bài.', 'Give Lan read-only access on a managed device, restricted to editors.', 'ឱ្យ Lan អានតែប៉ុណ្ណោះលើឧបករណ៍គ្រប់គ្រង សម្រាប់ក្រុមកែសម្រួល។'),
    switches: [tr('Yêu cầu thuộc nhóm biên tập', 'Require editorial group', 'ទាមទារក្រុមកែសម្រួល'), tr('Cấp quyền đăng bài', 'Grant publishing rights', 'ផ្តល់សិទ្ធិផ្សាយ'), tr('Kiểm tra thiết bị', 'Check the device', 'ពិនិត្យឧបករណ៍')],
    target: '101',
    hints: [tr('Người ngoài nhóm cũng có thể vào.', 'Group membership is missing.', 'ខ្វះលក្ខខណ្ឌក្រុម។'), tr('Lan có quyền vượt quá nhu cầu.', 'Lan has excess privileges.', 'Lan មានសិទ្ធិលើស។'), tr('Máy cá nhân cũng có thể vào.', 'A personal device might pass.', 'ឧបករណ៍ផ្ទាល់ខ្លួនអាចចូល។')],
    success: tr('Lan qua được hai bước kiểm tra. Ứng dụng cho đọc nhưng từ chối đăng.', 'Both checks pass. The app allows reading and denies publishing.', 'ឆ្លងការពិនិត្យទាំងពីរ។ កម្មវិធីអនុញ្ញាតអាន តែបដិសេធផ្សាយ។'),
    question: tr('Lan đã mở được bài nhưng không đăng được. Xem gì trước?', 'Lan can read but cannot publish. Check what first?', 'Lan អានបានតែផ្សាយមិនបាន។ តើពិនិត្យអ្វីមុន?'),
    options: [tr('Quyền trong ứng dụng', 'Application roles', 'តួនាទីក្នុងកម្មវិធី'), tr('Thời hạn cache', 'Cache lifetime', 'អាយុ cache'), tr('Vị trí máy chủ', 'Server location', 'ទីតាំងម៉ាស៊ីនមេ')],
    correct: 0,
    why: tr('Access quyết định ai được vào. Ứng dụng quyết định ai được xuất bản.', 'Access controls entry. The app authorizes publication.', 'Access គ្រប់គ្រងការចូល។ កម្មវិធីផ្តល់សិទ្ធិផ្សាយ។'),
  },
  traffic: {
    goal: tr('Có 900 lượt đọc hợp lệ và 100 yêu cầu khớp mẫu tấn công. Giữ đủ 900 lượt đọc và kiểm tra kết quả từ phía độc giả.', 'Keep 900 real visits, filter 100 attack matches and verify the reader experience.', 'រក្សាអ្នកអាន ៩០០ ទប់សំណើវាយប្រហារ ១០០ និងពិនិត្យលទ្ធផល។'),
    switches: [tr('Chặn cả trang', 'Block the whole page', 'ទប់ទំព័រទាំងមូល'), tr('Chỉ lọc yêu cầu khớp mẫu', 'Filter matching requests', 'ច្រោះតែសំណើត្រូវគំរូ'), tr('Đo tỷ lệ mở bài thành công', 'Measure successful reads', 'វាស់អត្រាអានបាន')],
    target: '011',
    hints: [tr('Cả 900 độc giả đều bị chặn.', 'All 900 readers are blocked.', 'អ្នកអាន ៩០០ ត្រូវបានទប់។'), tr('100 yêu cầu bất thường vẫn đi tiếp.', '100 suspicious requests pass.', 'សំណើសង្ស័យ ១០០ នៅតែឆ្លង។'), tr('Chưa có số liệu từ phía người đọc.', 'Reader-side evidence is missing.', 'ខ្វះទិន្នន័យពីអ្នកអាន។')],
    success: tr('Trong mô phỏng, 900 lượt đọc thành công và 100 yêu cầu bị lọc. Khi vận hành thật, nhớ kiểm tra cả trường hợp chặn nhầm.', 'The simulation serves 900 and filters 100. Check false positives in real traffic.', 'ក្នុងការសាកល្បង អានបាន ៩០០ និងទប់ ១០០។ ពិនិត្យការទប់ច្រឡំផង។'),
    question: tr('Máy chủ gốc nhận ít yêu cầu hơn. Điều gì có thể giải thích ngoài việc lọc DDoS?', 'Besides DDoS filtering, what can reduce origin requests?', 'ក្រៅពីការទប់ DDoS តើអ្វីអាចបន្ថយសំណើទៅម៉ាស៊ីនមេដើម?'),
    options: [tr('Đổi tên nhóm biên tập', 'Renaming the editorial group', 'ប្តូរឈ្មោះក្រុម'), tr('Cache trả nhiều ảnh hơn', 'More cache hits', 'cache HIT ច្រើនឡើង'), tr('Đổi màu giao diện', 'Changing theme', 'ប្តូរពណ៌')],
    correct: 1,
    why: tr('Đối chiếu số lượt HIT, sự kiện chặn và tỷ lệ lỗi trong cùng khoảng thời gian.', 'Compare cache hits, blocks and errors for the same interval.', 'ប្រៀបធៀប HIT ការទប់ និងកំហុសក្នុងពេលដូចគ្នា។'),
  },
  region: {
    goal: tr('Tòa soạn muốn xử lý HTTPS, giữ nhật ký thuộc phạm vi hỗ trợ và sao lưu bản thảo trong EU. Chọn đủ ba nơi cần kiểm soát.', 'Keep HTTPS processing, covered logs and application backups in the EU. Choose all necessary controls.', 'កំណត់ HTTPS កំណត់ហេតុដែលគាំទ្រ និងច្បាប់បម្រុងក្នុង EU។'),
    switches: [tr('Regional Services tại EU', 'EU Regional Services', 'Regional Services នៅ EU'), tr('Customer Metadata Boundary tại EU', 'EU Customer Metadata Boundary', 'Customer Metadata Boundary នៅ EU'), tr('Đặt kho sao lưu ứng dụng tại EU', 'Use EU backup storage', 'រក្សាច្បាប់បម្រុងនៅ EU')],
    target: '111',
    hints: [tr('Chưa giới hạn nơi giải mã HTTPS.', 'HTTPS processing is unrestricted.', 'ទីតាំងឌិគ្រីបមិនទាន់កំណត់។'), tr('Chưa chọn vùng cho nhật ký Cloudflare.', 'The log region is unset.', 'តំបន់កំណត់ហេតុមិនទាន់កំណត់។'), tr('Bản sao của ứng dụng vẫn ở Singapore.', 'The app backup remains in Singapore.', 'ច្បាប់បម្រុងនៅសិង្ហបុរី។')],
    success: tr('Cả ba lựa chọn đã khớp với yêu cầu giả định. Khi triển khai, hãy kiểm tra thêm phạm vi dịch vụ và nơi xuất dữ liệu.', 'The three settings match this scenario. Check product coverage and exports in a real deployment.', 'ការកំណត់ទាំងបីត្រូវនឹងលក្ខខណ្ឌ។ ពិនិត្យវិសាលភាព និងការនាំចេញ។'),
    question: tr('Ai quyết định nơi lưu bản sao do ứng dụng tự tạo?', 'Who controls the app’s own backup destination?', 'អ្នកណាកំណត់ទីតាំងច្បាប់បម្រុងរបស់កម្មវិធី?'),
    options: [tr('Regional Services', 'Regional Services', 'Regional Services'), tr('Trình duyệt', 'Browser', 'កម្មវិធីរុករក'), tr('Đội vận hành ứng dụng', 'Application operators', 'ក្រុមប្រតិបត្តិការ')],
    correct: 2,
    why: tr('Nơi giải mã, nơi ghi nhật ký và nơi sao lưu là ba quyết định riêng.', 'Decryption, logging and backups are separate decisions.', 'ការឌិគ្រីប កំណត់ហេតុ និងច្បាប់បម្រុងមានការកំណត់ផ្សេងគ្នា។'),
  },
} satisfies Record<keyof typeof chapters, Task>;
