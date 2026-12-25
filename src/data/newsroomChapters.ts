import type { LocalizedString } from '../i18n/types';

type Copy = Required<LocalizedString>;
export type SymbolName = 'reader' | 'shield' | 'store' | 'page' | 'stop' | 'code' | 'key' | 'globe' | 'bot' | 'server';
type Step = { icon: SymbolName; label: Copy };
type Route = { choice: Copy; steps: Step[]; outcome: Copy };
type Chapter = {
  topic: Copy;
  principle: Copy;
  routes: [Route, Route];
  exercise: Copy;
  reasoning: Copy;
  more: [string, string];
};

export const tr = (vi: string, en: string, km: string): Copy => ({ vi, en, km });
const step = (icon: SymbolName, vi: string, en = vi, km = en): Step => ({ icon, label: tr(vi, en, km) });
const reader = step('reader', 'Độc giả', 'Reader', 'អ្នកអាន');
const origin = step('server', 'Máy chủ gốc', 'Origin', 'ម៉ាស៊ីនមេដើម');
const photo = step('page', 'Nhận ảnh', 'Photo delivered', 'ទទួលរូបថត');
const waf = step('shield', 'WAF kiểm tra', 'WAF check', 'WAF ពិនិត្យ');
const worker = step('code', 'Worker kiểm tra quyền', 'Worker checks access', 'Worker ពិនិត្យសិទ្ធិ');
const editor = step('reader', 'Biên tập viên', 'Editor', 'អ្នកកែសម្រួល');
const access = step('shield', 'Cloudflare Access');
const review = step('page', 'Trang duyệt bài', 'Review app', 'កម្មវិធីពិនិត្យអត្ថបទ');
const incoming = step('globe', 'Lưu lượng đến', 'Incoming traffic', 'ចរាចរណ៍ចូល');
const edge = step('shield', 'Lọc tại biên', 'Edge filter', 'តម្រងនៅគែម');
const eu = step('key', 'Giải mã tại EU', 'Decrypt in EU', 'ឌិគ្រីបនៅ EU');

export const chapters = {
  photo: {
    topic: tr('Hiệu năng và bảo mật tại biên', 'Performance and security at the edge', 'ល្បឿន និងសុវត្ថិភាពនៅគែមបណ្តាញ'),
    principle: tr(
      'Giả sử ảnh công khai được phép lưu vào cache. Lần đầu, điểm biên chưa có ảnh nên phải lấy từ máy chủ gốc. Lần sau, nếu yêu cầu có cùng khóa cache và bản sao còn hạn, điểm biên có thể trả ảnh ngay. Cả hai lượt đều qua WAF. Phần thời gian tiết kiệm được là hành trình đến máy chủ gốc và quay lại.',
      'Imagine a public photo that the cache may store. The first request reaches an edge location with no copy, so it fetches the image from the origin. A later request with the same cache key can reuse a fresh copy there. Both requests pass through the WAF. The time saved comes from skipping the round trip to the origin.',
      'ឧបមាថា cache អាចរក្សាទុករូបថតសាធារណៈមួយ។ នៅលើកដំបូង ទីតាំងគែមមិនទាន់មានច្បាប់ចម្លងទេ ដូច្នេះវាត្រូវយករូបពីម៉ាស៊ីនមេដើម។ សំណើបន្ទាប់ដែលមានសោ cache ដូចគ្នាអាចប្រើច្បាប់ចម្លងដែលនៅមានសុពលភាព។ សំណើទាំងពីរឆ្លងកាត់ WAF។ ពេលដែលចំណេញបានគឺពេលធ្វើដំណើរទៅមកម៉ាស៊ីនមេដើម។',
    ),
    routes: [
      {
        choice: tr('Chưa có ảnh', 'Empty cache', 'cache ទទេ'),
        steps: [reader, waf, step('store', 'MISS'), origin, photo],
        outcome: tr('Máy chủ gốc gửi ảnh. Điểm biên có thể giữ một bản cho lần sau.', 'The origin sends the image. The edge can keep a copy for the next request.', 'ម៉ាស៊ីនមេដើមផ្ញើរូបថត។ គែមអាចរក្សាច្បាប់ចម្លងសម្រាប់សំណើបន្ទាប់។'),
      },
      {
        choice: tr('Ảnh còn hạn', 'Fresh copy', 'ច្បាប់ចម្លងនៅមានសុពលភាព'),
        steps: [reader, waf, step('store', 'HIT'), photo],
        outcome: tr('Ảnh được trả ngay tại biên. Máy chủ gốc không nhận yêu cầu tải ảnh này.', 'The edge serves the photo. This image request never reaches the origin.', 'គែមផ្ញើរូបថតដោយផ្ទាល់។ សំណើនេះមិនទៅដល់ម៉ាស៊ីនមេដើមទេ។'),
      },
    ],
    exercise: tr(
      'Một điểm biên nhận 100 yêu cầu tải cùng ảnh. Có 94 HIT và 6 MISS. Giả sử mỗi MISS gọi máy chủ gốc một lần. Máy chủ gốc nhận bao nhiêu yêu cầu? Nếu ảnh là bản thảo riêng tư, bạn sẽ thay đổi gì?',
      'One edge location handles 100 requests for the same photo, with 94 hits and 6 misses. Assume one origin fetch per miss. How many reach the origin? What would you change for a private draft?',
      'ទីតាំងគែមមួយទទួលសំណើរូបថតដូចគ្នា ១០០ ដង ដោយមាន HIT ៩៤ និង MISS ៦។ បើ MISS មួយហៅម៉ាស៊ីនមេដើមម្តង តើមានសំណើប៉ុន្មានទៅដល់វា? បើជាអត្ថបទព្រាងឯកជន តើអ្នកនឹងកែអ្វី?',
    ),
    reasoning: tr(
      'Sáu yêu cầu. Với bản thảo, hãy kiểm tra quyền đọc, loại đường dẫn khỏi cache dùng chung và đặt Cache-Control: private, no-store. Kiểm tra bằng hai tài khoản thử nghiệm. Tỷ lệ HIT cao không phải mục tiêu cho nội dung riêng tư.',
      'Six requests. For a draft, check authorization, bypass shared caching for that path and send Cache-Control: private, no-store. Test with two accounts. A high hit rate would be the wrong goal for private content.',
      'សំណើចំនួនប្រាំមួយ។ ចំពោះអត្ថបទព្រាង ត្រូវពិនិត្យសិទ្ធិ បិទ cache រួមសម្រាប់ផ្លូវនោះ និងផ្ញើ Cache-Control: private, no-store។ សាកល្បងជាមួយគណនីពីរ។ អត្រា HIT ខ្ពស់មិនសមសម្រាប់មាតិកាឯកជនទេ។',
    ),
    more: ['Cache-Control', 'cache/concepts/cache-control/'],
  },
  assistant: {
    topic: tr('Trợ lý AI và bộ nhớ hội thoại', 'AI assistants and conversation state', 'ជំនួយការ AI និងស្ថានភាពសន្ទនា'),
    principle: tr(
      'Worker có thể xử lý nhiều yêu cầu ngắn mà không cần dành riêng một máy chủ cho từng độc giả. Ứng dụng kiểm tra người dùng, tìm mã cuộc trò chuyện và chuyển yêu cầu đến Durable Object tương ứng. Đối tượng lưu dữ kiện cần nhớ. Mỗi cuộc trò chuyện có thể tiến triển độc lập, còn những câu hỏi trong cùng một cuộc trò chuyện có chung nơi cập nhật dữ liệu.',
      'A Worker can handle short requests without reserving a server per reader. The app verifies the reader, resolves the conversation ID and routes the request to its Durable Object. That object stores the facts worth remembering. Separate conversations can progress independently while updates to one conversation have a single place to coordinate.',
      'Worker អាចដំណើរការសំណើខ្លីៗដោយមិនចាំបាច់ទុកម៉ាស៊ីនមេមួយសម្រាប់អ្នកអានម្នាក់ៗ។ កម្មវិធីផ្ទៀងផ្ទាត់អ្នកអាន រកលេខសម្គាល់សន្ទនា រួចបញ្ជូនសំណើទៅ Durable Object ដែលត្រូវគ្នា។ វារក្សាទុកព័ត៌មានចាំបាច់។ ការសន្ទនាផ្សេងៗអាចបន្តរៀងខ្លួន ខណៈការកែប្រែក្នុងសន្ទនាតែមួយមានកន្លែងសម្របសម្រួលរួម។',
    ),
    routes: [
      {
        choice: tr('Hỏi tiếp trong A', 'Continue chat A', 'បន្តសន្ទនា A'),
        steps: [reader, worker, step('store', 'A · Đường số 7', 'A · Road 7', 'A · ផ្លូវលេខ ៧'), step('bot', 'Tra cứu đường số 7', 'Look up Road 7', 'ស្វែងរកផ្លូវលេខ ៧')],
        outcome: tr('Trợ lý biết “đường đó” là đường số 7. Để trả lời giờ mở lại, nó vẫn cần tra bản tin mới nhất.', 'The assistant can resolve “it” to Road 7. It still needs the latest bulletin to give a reopening time.', 'ជំនួយការដឹងថាអ្នកអានសំដៅលើផ្លូវលេខ ៧។ វានៅតែត្រូវអានព័ត៌មានថ្មីបំផុតដើម្បីប្រាប់ម៉ោងបើកវិញ។'),
      },
      {
        choice: tr('Mở cuộc trò chuyện B', 'Start chat B', 'បើកសន្ទនា B'),
        steps: [reader, worker, step('store', 'B · Chưa có dữ liệu', 'B · Empty', 'B · ទទេ'), step('bot', 'Hỏi tên đường', 'Ask which road', 'សួរឈ្មោះផ្លូវ')],
        outcome: tr('Cuộc trò chuyện B chưa có tên đường. Trợ lý cần hỏi lại thay vì dùng ngữ cảnh từ A.', 'Chat B has no road name. The assistant asks for clarification and leaves chat A’s context alone.', 'សន្ទនា B មិនមានឈ្មោះផ្លូវទេ។ ជំនួយការសួរបញ្ជាក់ដោយមិនប្រើព័ត៌មានពីសន្ទនា A។'),
      },
    ],
    exercise: tr(
      'Nếu tiến trình xử lý bị dừng giữa hai câu hỏi, điều gì còn lại? Tên đường lưu trong biến tạm, tên đường đã ghi vào kho lưu trữ hay giờ mở đường trong một bản tin cũ?',
      'The runtime stops between questions. Which information survives and which can you trust? Consider a temporary variable, a road name written to storage and a reopening time in an old bulletin.',
      'បើកម្មវិធីឈប់រវាងសំណួរពីរ តើព័ត៌មានអ្វីនៅសល់ ហើយអាចទុកចិត្តអ្វីបាន? ពិចារណាអថេរបណ្តោះអាសន្ន ឈ្មោះផ្លូវដែលបានរក្សាទុក និងម៉ោងបើកផ្លូវក្នុងដំណឹងចាស់។',
    ),
    reasoning: tr(
      'Biến tạm có thể mất. Tên đường đã ghi vào bộ lưu trữ bền vững có thể đọc lại. Dù còn lưu giờ mở đường cũ, hãy kiểm tra thời điểm cập nhật trước khi trả lời. Chỉ lưu dữ liệu cần thiết và đặt thời hạn xóa.',
      'Temporary variables can disappear. The persisted road name can be read again. An old time can survive too, so check when the source was updated. Keep only the context you need and decide when to delete it.',
      'អថេរបណ្តោះអាសន្នអាចបាត់។ ឈ្មោះផ្លូវដែលបានរក្សាទុកអាចអានវិញបាន។ ម៉ោងចាស់ក៏អាចនៅសល់ដែរ ដូច្នេះត្រូវពិនិត្យពេលធ្វើបច្ចុប្បន្នភាពប្រភព។ រក្សាទុកតែព័ត៌មានចាំបាច់ និងកំណត់ពេលលុបវា។',
    ),
    more: ['Durable Object storage', 'durable-objects/examples/durable-object-in-memory-state/'],
  },
  crawlers: {
    topic: tr('Quyền truy cập kho bài viết', 'Controlling access to published work', 'ការគ្រប់គ្រងការចូលអានមាតិកា'),
    principle: tr(
      'Hai bot có thể cùng tải một bài báo. Một bot lập chỉ mục để độc giả tìm thấy bài, bot kia thu thập cả kho. Tòa soạn xem hoạt động theo từng bot đã nhận diện, đối chiếu số lượt tải với lượt đọc được giới thiệu rồi chọn chính sách cho từng bot. Việc kiểm tra diễn ra ngay trên đường phân phối bài viết, kể cả khi bài đã có trong cache.',
      'Two crawlers may fetch the same article. One indexes it for search, the other copies the archive. The newsroom compares requests from each identified crawler with visits referred to the site before choosing a policy. Cloudflare can enforce that choice on the delivery path, even when a cached article is available.',
      'Bot ពីរអាចទាញយកអត្ថបទតែមួយ។ មួយធ្វើលិបិក្រមសម្រាប់ការស្វែងរក ឯមួយទៀតចម្លងបណ្ណសារ។ ក្រុមព័ត៌មានប្រៀបធៀបចំនួនសំណើរបស់ bot នីមួយៗដែលបានស្គាល់ ជាមួយចំនួនអ្នកអានដែលចូលតាមតំណ មុនជ្រើសគោលការណ៍។ Cloudflare អាចអនុវត្តវាពេលចែកចាយអត្ថបទ ទោះមានច្បាប់ចម្លងក្នុង cache ក៏ដោយ។',
    ),
    routes: [
      {
        choice: tr('Cho phép lập chỉ mục', 'Allow indexing', 'អនុញ្ញាតឱ្យធ្វើលិបិក្រម'),
        steps: [step('bot', 'Bot tìm kiếm', 'Search crawler', 'Bot ស្វែងរក'), step('shield', 'AI Crawl Control'), step('page', 'Bài công khai', 'Public article', 'អត្ថបទសាធារណៈ')],
        outcome: tr('Yêu cầu tiếp tục qua các lớp kiểm tra còn lại. Bot có thể đọc bài công khai nếu những quy tắc khác cũng cho phép.', 'The request continues through the remaining checks. The crawler can read the public article if the other rules also allow it.', 'សំណើបន្តឆ្លងកាត់ការត្រួតពិនិត្យផ្សេងទៀត។ Bot អាចអានអត្ថបទសាធារណៈបើច្បាប់ផ្សេងទៀតអនុញ្ញាត។'),
      },
      {
        choice: tr('Chặn bot tải hàng loạt', 'Block archive crawler', 'ទប់ស្កាត់ bot ចម្លងបណ្ណសារ'),
        steps: [step('bot', 'Bot thu thập', 'Archive crawler', 'Bot បណ្ណសារ'), step('shield', 'AI Crawl Control'), step('stop', 'Dừng tại biên', 'Blocked at edge', 'ទប់ស្កាត់នៅគែម')],
        outcome: tr('Yêu cầu khớp quy tắc chặn. Cloudflare từ chối gửi nội dung và máy chủ gốc không phải xử lý lượt tải này.', 'The request matches the block rule. Cloudflare withholds the article and the origin avoids this fetch.', 'សំណើត្រូវនឹងច្បាប់ទប់ស្កាត់។ Cloudflare មិនផ្ញើអត្ថបទ ហើយម៉ាស៊ីនមេដើមមិនចាំបាច់ដំណើរការសំណើនេះទេ។'),
      },
    ],
    exercise: tr(
      'Bot A gửi 10.000 yêu cầu và giới thiệu 500 lượt đọc. Bot B gửi 50.000 yêu cầu và giới thiệu 50 lượt đọc. Với mỗi 1.000 yêu cầu, nguồn nào dẫn nhiều người đọc hơn? Có nên chặn ngay bot còn lại?',
      'Crawler A makes 10,000 requests and refers 500 visits. B makes 50,000 and refers 50. Which source brings more readers per 1,000 requests? Is that enough evidence to block the other one?',
      'Bot A ផ្ញើសំណើ ១០ ០០០ និងនាំមកការចូលអាន ៥០០ ដង។ B ផ្ញើសំណើ ៥០ ០០០ និងនាំមកការចូលអាន ៥០ ដង។ តើមួយណានាំអ្នកអានមកច្រើនជាងក្នុងសំណើ ១ ០០០? តើគួរទប់ស្កាត់មួយទៀតភ្លាមទេ?',
    ),
    reasoning: tr(
      'A mang lại 50 lượt đọc trên 1.000 yêu cầu, B mang lại 1. Hãy kiểm tra thêm quyền sử dụng nội dung, chi phí tải và độ đầy đủ của dữ liệu giới thiệu. Nếu một bot phục vụ nhiều mục đích, chặn nó có thể làm mất cả lượt đọc mà bạn muốn giữ.',
      'A refers 50 visits per 1,000 requests and B refers one. Check licensing, delivery costs and gaps in referral data. If one crawler serves several purposes, blocking it could also remove referrals you want to keep.',
      'A នាំមក ៥០ ដងក្នុងសំណើ ១ ០០០ ហើយ B នាំមកមួយដង។ ពិនិត្យសិទ្ធិប្រើមាតិកា ចំណាយ និងទិន្នន័យតំណដែលខ្វះ។ បើ bot មួយមានតួនាទីច្រើន ការទប់ស្កាត់វាអាចធ្វើឱ្យបាត់អ្នកអានដែលអ្នកចង់រក្សា។',
    ),
    more: ['AI Crawl Control', 'ai-crawl-control/'],
  },
  editor: {
    topic: tr('Quyền truy cập theo người và thiết bị', 'Access by identity and device', 'សិទ្ធិតាមអត្តសញ្ញាណ និងឧបករណ៍'),
    principle: tr(
      'Tòa soạn đặt điều kiện cho riêng trang duyệt bài. Người dùng phải thuộc nhóm biên tập và dùng thiết bị đạt yêu cầu. Cloudflare Access lấy thông tin nhóm từ hệ thống danh tính và đối chiếu với kết quả kiểm tra thiết bị đã cấu hình. Nhờ vậy, người làm việc từ xa có thể vào đúng ứng dụng mà không cần quyền truy cập toàn mạng.',
      'The newsroom sets a rule for one app. A user must belong to the editorial group and pass a configured device check. Cloudflare Access combines group information from the identity provider with the device result. A remote editor can reach the review app without gaining a route to the whole private network.',
      'ក្រុមព័ត៌មានកំណត់ច្បាប់សម្រាប់កម្មវិធីមួយ។ អ្នកប្រើត្រូវជាសមាជិកក្រុមកែសម្រួល និងប្រើឧបករណ៍ដែលឆ្លងការត្រួតពិនិត្យ។ Cloudflare Access ផ្គូផ្គងព័ត៌មានក្រុមពីអ្នកផ្តល់អត្តសញ្ញាណជាមួយលទ្ធផលពិនិត្យឧបករណ៍។ អ្នកកែសម្រួលពីចម្ងាយអាចចូលកម្មវិធីដោយមិនចាំបាច់មានសិទ្ធិលើបណ្តាញឯកជនទាំងមូល។',
    ),
    routes: [
      {
        choice: tr('Thiết bị đạt yêu cầu', 'Device passes', 'ឧបករណ៍ឆ្លងការពិនិត្យ'),
        steps: [editor, access, step('key', 'Đủ hai điều kiện', 'Both checks pass', 'ឆ្លងទាំងពីរ'), review],
        outcome: tr('Biên tập viên vào được ứng dụng. Ứng dụng kiểm tra tiếp quyền xem từng bản thảo.', 'The editor reaches the app. The app checks permission to read each draft.', 'អ្នកកែសម្រួលចូលដល់កម្មវិធី។ កម្មវិធីពិនិត្យសិទ្ធិអានអត្ថបទព្រាងនីមួយៗ។'),
      },
      {
        choice: tr('Thiết bị không đạt', 'Device fails', 'ឧបករណ៍មិនឆ្លង'),
        steps: [editor, access, step('stop', 'Từ chối truy cập', 'Access denied', 'បដិសេធការចូល')],
        outcome: tr('Cùng một người, nhưng thiết bị không đạt điều kiện bắt buộc. Theo chính sách này, yêu cầu dừng trước trang duyệt bài.', 'The same editor fails the required device check. Under this policy, the request stops before the review app.', 'អ្នកកែសម្រួលដដែលប្រើឧបករណ៍ដែលមិនឆ្លងលក្ខខណ្ឌចាំបាច់។ តាមគោលការណ៍នេះ សំណើឈប់មុនទៅដល់កម្មវិធី។'),
      },
    ],
    exercise: tr(
      'Lan bị từ chối trước khi thấy danh sách bài. Minh mở được bản thảo nhưng không thể đăng. Bạn sẽ xem nhật ký nào trước trong từng trường hợp?',
      'Lan is denied before the article list appears. Minh opens a draft but cannot publish it. Which log would you check first in each case?',
      'Lan ត្រូវបានបដិសេធមុនពេលឃើញបញ្ជីអត្ថបទ។ Minh បើកអត្ថបទព្រាងបាន ប៉ុន្តែផ្សាយមិនបាន។ តើអ្នកពិនិត្យកំណត់ហេតុណាមុនក្នុងករណីនីមួយៗ?',
    ),
    reasoning: tr(
      'Với Lan, xem quyết định của Access cùng nhóm và trạng thái thiết bị lúc đăng nhập. Với Minh, xem vai trò và nhật ký thao tác trong ứng dụng. Mở rộng quyền truy cập mạng không giải quyết được việc thiếu quyền đăng bài.',
      'For Lan, inspect the Access decision, group and device result at sign-in. For Minh, check the app’s role assignments and audit log. Granting broader network access cannot supply a missing publishing permission.',
      'ចំពោះ Lan ពិនិត្យការសម្រេចរបស់ Access ក្រុម និងលទ្ធផលឧបករណ៍ពេលចូល។ ចំពោះ Minh ពិនិត្យតួនាទី និងកំណត់ហេតុក្នុងកម្មវិធី។ ការបន្ថែមសិទ្ធិលើបណ្តាញមិនអាចផ្តល់សិទ្ធិផ្សាយដែលខ្វះបានទេ។',
    ),
    more: ['Device posture', 'cloudflare-one/access-controls/policies/common-policies/'],
  },
  traffic: {
    topic: tr('Phân biệt lượng truy cập tăng với DDoS', 'Distinguishing a crowd from a DDoS attack', 'បែងចែកអ្នកអានច្រើនពីការវាយប្រហារ DDoS'),
    principle: tr(
      'Một đợt mưa lớn có thể khiến hàng nghìn người cùng mở bản đồ đường ngập. Hệ thống phân tích mẫu lưu lượng và tín hiệu như tỷ lệ lỗi từ máy chủ gốc để nhận diện mẫu tấn công. Khi xác định được đặc điểm chung, Cloudflare có thể áp dụng biện pháp giảm thiểu tại biên. Điều quan trọng là độc giả thật vẫn đọc được tin.',
      'Heavy rain sends thousands of readers to the flood map. Cloudflare analyzes traffic samples and signals such as origin error rates to identify attack patterns. Once a pattern emerges, the network can apply a mitigation at the edge. The practical test is whether readers can still load the map.',
      'ភ្លៀងខ្លាំងធ្វើឱ្យមនុស្សរាប់ពាន់នាក់បើកផែនទីទឹកជំនន់។ Cloudflare វិភាគគំរូចរាចរណ៍ និងសញ្ញាដូចជាអត្រាកំហុសរបស់ម៉ាស៊ីនមេដើម ដើម្បីស្គាល់លំនាំវាយប្រហារ។ ពេលរកឃើញលំនាំ បណ្តាញអាចទប់ទល់នៅគែម។ ចំណុចសំខាន់គឺអ្នកអាននៅតែអាចបើកផែនទីបាន។',
    ),
    routes: [
      {
        choice: tr('Độc giả xem bản đồ', 'Readers open map', 'អ្នកអានបើកផែនទី'),
        steps: [incoming, edge, step('store', 'Bản đồ trong cache', 'Cached map', 'ផែនទីក្នុង cache'), reader],
        outcome: tr('Yêu cầu hợp lệ trong ví dụ này nhận bản đồ từ cache. Máy chủ gốc có thể ít bận hơn dù lượng truy cập tăng.', 'Here the legitimate request gets a cached map. The origin can stay quiet even as more people visit.', 'សំណើស្របច្បាប់នេះទទួលផែនទីពី cache។ ម៉ាស៊ីនមេដើមអាចមានការងារតិច ទោះអ្នកអានកើនឡើងក្តី។'),
      },
      {
        choice: tr('Khớp mẫu tấn công', 'Attack pattern matches', 'ត្រូវនឹងលំនាំវាយប្រហារ'),
        steps: [incoming, edge, step('stop', 'Chặn yêu cầu khớp', 'Matching request blocked', 'ទប់សំណើដែលត្រូវនឹងលំនាំ')],
        outcome: tr('Trong ví dụ này, quy tắc chặn yêu cầu khớp mẫu. Các yêu cầu khác vẫn đi qua những bước kiểm tra còn lại.', 'In this example, the mitigation blocks a matching request. Other requests continue through their usual checks.', 'ក្នុងឧទាហរណ៍នេះ តម្រងទប់ស្កាត់សំណើដែលត្រូវនឹងលំនាំ។ សំណើផ្សេងទៀតបន្តឆ្លងការត្រួតពិនិត្យធម្មតា។'),
      },
    ],
    exercise: tr(
      'Trong một phút, hệ thống ghi nhận 12.000 yêu cầu. Trong đó 8.000 bị chặn, 3.500 nhận bản đồ từ cache, còn lại đến máy chủ gốc. Ba nhóm không trùng nhau. Có bao nhiêu yêu cầu đến máy chủ gốc? Con số đó có chứng minh bản đồ vẫn hoạt động tốt?',
      'In one minute 12,000 requests arrive. Of these, 8,000 are blocked, 3,500 get a cached map and the rest reach the origin. The groups do not overlap. How many reach the origin? Does that prove the map works?',
      'ក្នុងមួយនាទី មានសំណើ ១២ ០០០។ ក្នុងនោះ ៨ ០០០ ត្រូវបានទប់ស្កាត់ ៣ ៥០០ ទទួលផែនទីពី cache ហើយសល់ទៅម៉ាស៊ីនមេដើម។ ក្រុមទាំងបីមិនជាន់គ្នាទេ។ តើមានប៉ុន្មានទៅដល់ម៉ាស៊ីនមេដើម? តើវាបញ្ជាក់ថាផែនទីដំណើរការល្អឬទេ?',
    ),
    reasoning: tr(
      'Còn 500 yêu cầu. Đối chiếu tỷ lệ lỗi, thời gian tải và phản hồi của độc giả trong cùng một phút. Nếu người dùng hợp lệ bị chặn, lượng tải thấp ở máy chủ gốc có thể che giấu sự cố.',
      '500 requests reach the origin. Compare error rates, load times and reader reports over that same minute. A quiet origin can hide an outage if the filter is blocking legitimate readers.',
      'សល់សំណើ ៥០០។ ប្រៀបធៀបអត្រាកំហុស រយៈពេលផ្ទុក និងមតិអ្នកអានក្នុងនាទីដដែល។ បើតម្រងទប់អ្នកអានពិត ចរាចរណ៍ទាបនៅម៉ាស៊ីនមេដើមអាចលាក់បញ្ហាបាន។',
    ),
    more: ['DDoS analytics', 'ddos-protection/reference/analytics/'],
  },
  region: {
    topic: tr('Vị trí xử lý và lưu dữ liệu', 'Where data is processed and stored', 'ទីតាំងដំណើរការ និងរក្សាទិន្នន័យ'),
    principle: tr(
      'Tách ba câu hỏi khi vẽ sơ đồ. Kết nối đến mạng Cloudflare ở đâu? Cloudflare mở lớp mã hóa TLS ở đâu để kiểm tra nội dung? Hệ thống nào lưu lại thông tin sau đó? Regional Services có thể giới hạn bước thứ hai theo tên miền. Đường đi có thể dài hơn khi biên tập viên ở xa vùng đã chọn.',
      'Separate three decisions. Where does the connection enter Cloudflare? Where does Cloudflare terminate TLS to inspect the content? Which systems keep records afterwards? Regional Services can constrain the second step for a hostname. That can add distance when the editor is far from the selected region.',
      'បែងចែកសំណួរបី។ តើការតភ្ជាប់ចូលបណ្តាញ Cloudflare នៅឯណា? តើ Cloudflare បញ្ចប់ TLS ដើម្បីពិនិត្យមាតិកានៅឯណា? តើប្រព័ន្ធណារក្សាកំណត់ត្រាក្រោយមក? Regional Services អាចកំណត់ជំហានទីពីរសម្រាប់ឈ្មោះម៉ាស៊ីនមួយ។ ផ្លូវអាចវែងជាងមុន បើអ្នកកែសម្រួលនៅឆ្ងាយពីតំបន់ដែលបានជ្រើស។',
    ),
    routes: [
      {
        choice: tr('Điểm vào ngoài EU', 'Entry outside the EU', 'ចូលក្រៅ EU'),
        steps: [editor, step('globe', 'Điểm biên ngoài EU', 'Edge outside EU', 'គែមក្រៅ EU'), step('shield', 'Chuyển tiếp mã hóa', 'Encrypted transit', 'បញ្ជូនទិន្នន័យអ៊ិនគ្រីប'), eu, review],
        outcome: tr('Với cấu hình EU này, dữ liệu đi qua điểm vào ngoài EU vẫn ở dạng mã hóa cho đến khi Cloudflare xử lý HTTPS trong EU.', 'Under this EU policy, the payload stays encrypted through the first location until Cloudflare processes HTTPS inside the EU.', 'តាមគោលការណ៍នេះ ទិន្នន័យនៅតែអ៊ិនគ្រីបនៅចំណុចចូលដំបូង រហូតដល់ Cloudflare ដំណើរការ HTTPS ក្នុង EU។'),
      },
      {
        choice: tr('Điểm vào đủ điều kiện tại EU', 'Eligible EU entry', 'ចូលតាមទីតាំង EU ដែលអនុញ្ញាត'),
        steps: [editor, step('globe', 'Điểm biên tại EU', 'Eligible EU edge', 'គែមក្នុង EU'), eu, review],
        outcome: tr('Điểm vào này đã nằm trong vùng cho phép nên có thể xử lý HTTPS ngay tại đó. Vùng giải mã giữ nguyên trong cả hai trường hợp.', 'This entry location is already eligible to process HTTPS. The decryption region stays the same in both examples.', 'ទីតាំងចូលនេះមានសិទ្ធិដំណើរការ HTTPS ស្រាប់។ តំបន់ឌិគ្រីបនៅដដែលក្នុងករណីទាំងពីរ។'),
      },
    ],
    exercise: tr(
      'Một biên tập viên ở TP.HCM mở bản thảo. HTTPS được xử lý tại EU, nhưng ứng dụng sao lưu ở Singapore. Có thể kết luận mọi bản sao đều ở EU không? Còn nhật ký truy cập thì sao?',
      'An editor in Ho Chi Minh City opens a draft. Cloudflare processes HTTPS in the EU, but the app backs up to Singapore. Are all copies in the EU? What about access logs?',
      'អ្នកកែសម្រួលនៅហូជីមិញបើកអត្ថបទព្រាង។ Cloudflare ដំណើរការ HTTPS ក្នុង EU ប៉ុន្តែកម្មវិធីបម្រុងទុកនៅសិង្ហបុរី។ តើច្បាប់ចម្លងទាំងអស់នៅ EU ឬទេ? ចុះកំណត់ហេតុចូលប្រើវិញ?',
    ),
    reasoning: tr(
      'Bản sao ở Singapore nằm ngoài EU. Cần kiểm tra riêng nhật ký của ứng dụng và nơi xuất dữ liệu. Với nhật ký Cloudflare thuộc phạm vi hỗ trợ, Customer Metadata Boundary có cấu hình vùng riêng. Sơ đồ đường truyền không đủ để kết luận tuân thủ.',
      'The Singapore backup is outside the EU. Check application logs and export destinations separately. For supported Cloudflare logs, Customer Metadata Boundary has its own region setting. A traffic diagram alone cannot establish compliance.',
      'ច្បាប់ចម្លងនៅសិង្ហបុរីស្ថិតក្រៅ EU។ ពិនិត្យកំណត់ហេតុកម្មវិធី និងគោលដៅនាំចេញដោយឡែក។ សម្រាប់កំណត់ហេតុ Cloudflare ដែលគាំទ្រ Customer Metadata Boundary មានការកំណត់តំបន់ផ្ទាល់ខ្លួន។ ដ្យាក្រាមចរាចរណ៍តែមួយមិនអាចបញ្ជាក់ការអនុលោមបានទេ។',
    ),
    more: ['Customer Metadata Boundary', 'data-localization/metadata-boundary/'],
  },
} satisfies Record<string, Chapter>;
