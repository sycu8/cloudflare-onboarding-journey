import type { LocalizedString } from '../i18n/types';

type NewsroomExample = {
  id: keyof typeof import('./newsroomChapters').chapters;
  title: Required<LocalizedString>;
  explanation: Required<LocalizedString>;
  question: Required<LocalizedString>;
  answer: Required<LocalizedString>;
  reference: string;
  docs: string;
};

export const newsroomExamples: NewsroomExample[] = [
  {
    id: 'photo',
    title: {
      vi: 'Một bức ảnh, hàng nghìn lượt xem',
      en: 'One photo, thousands of readers',
      km: 'រូបថតមួយ អ្នកអានរាប់ពាន់នាក់',
    },
    explanation: {
      vi: 'Cloudflare kết nối trực tiếp với nhiều nhà mạng, giúp rút ngắn đường đi đến mạng biên. Tại đây, Cloudflare có thể kiểm tra yêu cầu bằng tường lửa ứng dụng web (WAF) rồi trả ảnh từ bộ nhớ đệm (cache). Mỗi lần tìm thấy bản sao còn hiệu lực, Cloudflare bớt được một lượt đi và về giữa mạng biên và máy chủ gốc của tòa soạn.',
      en: 'Direct connections to Internet providers can shorten the path to Cloudflare’s edge. There, a web application firewall (WAF) can check a request and the cache can serve the photo. Each cache hit saves a round trip to the newsroom’s own server, called the origin.',
      km: 'ការតភ្ជាប់ផ្ទាល់ជាមួយអ្នកផ្តល់សេវាអ៊ីនធឺណិតអាចកាត់បន្ថយចម្ងាយទៅកាន់បណ្តាញគែមរបស់ Cloudflare។ នៅទីនោះ ជញ្ជាំងភ្លើងកម្មវិធីវេប (WAF) អាចពិនិត្យសំណើ ហើយ cache អាចផ្ញើរូបថតទៅអ្នកអាន។ បើច្បាប់ចម្លងនៅមានសុពលភាព ម៉ាស៊ីនមេដើមមិនចាំបាច់ផ្ញើរូបដដែលទៅអ្នកអានម្នាក់ៗទេ។',
    },
    question: {
      vi: 'Làm sao biết ảnh được trả từ cache?',
      en: 'How can you tell whether the cache served the photo?',
      km: 'តើធ្វើដូចម្តេចទើបដឹងថារូបថតមកពី cache?',
    },
    answer: {
      vi: 'Trong thẻ Network của trình duyệt, chọn yêu cầu tải ảnh và xem phần Response Headers. CF-Cache-Status: HIT nghĩa là Cloudflare đã trả bản lưu. Trang bài viết và ảnh là hai yêu cầu riêng, nên kết quả có thể khác nhau.',
      en: 'In the browser’s Network tab, select the image request and inspect its response headers. CF-Cache-Status: HIT means Cloudflare served a cached copy. Check the article separately. The HTML and photo can have different results.',
      km: 'ក្នុងផ្ទាំង Network របស់កម្មវិធីរុករក សូមជ្រើសសំណើរូបថត ហើយមើល Response Headers។ CF-Cache-Status: HIT មានន័យថា Cloudflare បានផ្ញើច្បាប់ចម្លងពី cache។ សូមពិនិត្យអត្ថបទដាច់ដោយឡែក ព្រោះ HTML និងរូបថតអាចមានលទ្ធផលខុសគ្នា។',
    },
    reference: 'CF-Cache-Status',
    docs: 'https://developers.cloudflare.com/cache/concepts/cache-responses/',
  },
  {
    id: 'assistant',
    title: {
      vi: 'Trợ lý AI nhớ cuộc trò chuyện nào?',
      en: 'Which conversation should the AI assistant remember?',
      km: 'តើជំនួយការ AI គួរចងចាំការសន្ទនាមួយណា?',
    },
    explanation: {
      vi: 'Độc giả hỏi “Đường nào đang đóng?” rồi hỏi tiếp “Khi nào mở lại?”. Một Worker chạy trong môi trường JavaScript nhẹ, tách biệt, để nhận câu hỏi và gọi mô hình AI. Ứng dụng có thể dùng một Durable Object cho mỗi cuộc trò chuyện để lưu tên đường và đọc lại khi có câu hỏi tiếp theo.',
      en: 'A reader asks “Which road is closed?” and then “When will it reopen?” A Worker runs in a lightweight, isolated JavaScript environment and calls the AI model. The app can give each conversation its own Durable Object to store the road name and retrieve it for the follow-up.',
      km: 'អ្នកអានសួរថា «ផ្លូវណាត្រូវបានបិទ?» រួចសួរបន្តថា «ពេលណាបើកវិញ?»។ Worker ដំណើរការក្នុងបរិស្ថាន JavaScript ស្រាល និងដាច់ដោយឡែក ហើយហៅម៉ូដែល AI។ កម្មវិធីអាចប្រើ Durable Object មួយសម្រាប់ការសន្ទនានីមួយៗ ដើម្បីរក្សាឈ្មោះផ្លូវ និងអានវាវិញពេលមានសំណួរបន្ទាប់។',
    },
    question: {
      vi: 'Nếu lần sau một Worker khác nhận câu hỏi thì sao?',
      en: 'What if a different Worker instance handles the next question?',
      km: 'ចុះបើ Worker ផ្សេងទទួលសំណួរបន្ទាប់?',
    },
    answer: {
      vi: 'Sau khi kiểm tra quyền truy cập, ứng dụng dùng lại mã cuộc trò chuyện để tìm đúng Durable Object. Dữ liệu đã ghi vào bộ lưu trữ của đối tượng vẫn còn ngay cả khi bộ nhớ tạm của Worker đã mất.',
      en: 'After checking access, the app uses the same conversation ID to reach the same object. Data written to its durable storage survives even when the Worker’s temporary memory is gone.',
      km: 'ក្រោយពិនិត្យសិទ្ធិ កម្មវិធីប្រើលេខសម្គាល់ការសន្ទនាដដែលដើម្បីរក Durable Object ដដែល។ ទិន្នន័យដែលបានរក្សាទុកជាអចិន្ត្រៃយ៍ក្នុងវានៅតែមាន ទោះបីអង្គចងចាំបណ្តោះអាសន្នរបស់ Worker ត្រូវបានសម្អាតក៏ដោយ។',
    },
    reference: 'Durable Objects',
    docs: 'https://developers.cloudflare.com/workers/platform/storage-options/',
  },
  {
    id: 'crawlers',
    title: {
      vi: 'Bot nào được đọc kho bài viết?',
      en: 'Which bots can read the archive?',
      km: 'តើ bot ណាខ្លះអាចអានបណ្ណសារបាន?',
    },
    explanation: {
      vi: 'Tòa soạn muốn bài viết xuất hiện trên công cụ tìm kiếm nhưng thấy một bot AI liên tục tải cả kho bài. Với AI Crawl Control, tòa soạn có thể xem hoạt động của từng bot đã nhận diện, cho phép bot tìm kiếm và chặn bot tải hàng loạt ngay tại mạng biên.',
      en: 'The newsroom wants readers to find articles through search. Meanwhile, an AI crawler keeps downloading the archive. AI Crawl Control shows activity by recognized crawler, so the team can allow the search crawler and block the bulk downloads at the edge.',
      km: 'ក្រុមព័ត៌មានចង់ឱ្យអ្នកអានរកឃើញអត្ថបទតាមម៉ាស៊ីនស្វែងរក ប៉ុន្តែមាន bot AI មួយទាញយកបណ្ណសារម្តងហើយម្តងទៀត។ AI Crawl Control បង្ហាញសកម្មភាពរបស់ bot ដែលស្គាល់នីមួយៗ។ ក្រុមអាចអនុញ្ញាតឱ្យ bot ស្វែងរកចូល និងទប់ស្កាត់ការទាញយកទ្រង់ទ្រាយធំនៅបណ្តាញគែម។',
    },
    question: {
      vi: 'Ghi quy định trong robots.txt đã đủ chưa?',
      en: 'Would a robots.txt rule alone stop the downloads?',
      km: 'តើដាក់ច្បាប់ក្នុង robots.txt ប៉ុណ្ណោះអាចបញ្ឈប់ការទាញយកបានទេ?',
    },
    answer: {
      vi: 'Bot có thể bỏ qua robots.txt. Quy tắc chặn có thể từ chối yêu cầu khớp với điều kiện. Với bot tham gia Pay Per Crawl, tòa soạn còn có thể yêu cầu trả phí truy cập. Các lựa chọn này không kiểm soát được bản sao đã tải trước đó.',
      en: 'A crawler can ignore robots.txt. A block rule can refuse matching requests. For participating crawlers, Pay Per Crawl also lets publishers request payment for access. None of these choices can recall a copy already downloaded.',
      km: 'Bot អាចមិនគោរព robots.txt។ ច្បាប់ទប់ស្កាត់អាចបដិសេធសំណើដែលត្រូវនឹងលក្ខខណ្ឌ។ សម្រាប់ bot ដែលចូលរួមក្នុង Pay Per Crawl អ្នកបោះពុម្ពក៏អាចទាមទារកម្រៃចូលអានបានដែរ។ ជម្រើសទាំងនេះមិនអាចយកច្បាប់ចម្លងដែលបានទាញយករួចមកវិញបានទេ។',
    },
    reference: 'AI Crawl Control',
    docs: 'https://developers.cloudflare.com/ai-crawl-control/features/manage-ai-crawlers/',
  },
  {
    id: 'editor',
    title: {
      vi: 'Biên tập viên làm việc ngoài tòa soạn',
      en: 'An editor signs in from the field',
      km: 'អ្នកកែសម្រួលចូលប្រើប្រព័ន្ធពីខាងក្រៅការិយាល័យ',
    },
    explanation: {
      vi: 'Từ quán cà phê, biên tập viên cần mở trang duyệt bài nội bộ. Cloudflare Access có thể kiểm tra thành viên nhóm biên tập và tình trạng thiết bị trước khi cho vào ứng dụng. Tòa soạn có thể cấp quyền cho riêng trang duyệt bài mà không cần mở cả mạng nội bộ.',
      en: 'An editor at a café needs to review a draft. Cloudflare Access can check editorial group membership and device health before allowing a connection to the review app. The newsroom can grant access to that app alone, keeping the rest of its private network out of reach.',
      km: 'អ្នកកែសម្រួលនៅហាងកាហ្វេត្រូវពិនិត្យអត្ថបទព្រាង។ Cloudflare Access អាចពិនិត្យសមាជិកភាពក្រុម និងស្ថានភាពឧបករណ៍ មុនពេលអនុញ្ញាតឱ្យចូលកម្មវិធីពិនិត្យអត្ថបទ។ ក្រុមព័ត៌មានអាចផ្តល់សិទ្ធិចូលតែកម្មវិធីនេះ ហើយរក្សាផ្នែកផ្សេងទៀតនៃបណ្តាញឯកជនឱ្យនៅដាច់ដោយឡែក។',
    },
    question: {
      vi: 'Đăng nhập được thì có quyền đăng bài không?',
      en: 'Can anyone who signs in publish the story?',
      km: 'តើអ្នកដែលចូលបានគ្រប់គ្នាអាចផ្សាយអត្ថបទបានទេ?',
    },
    answer: {
      vi: 'Ứng dụng vẫn phải kiểm tra ai được xem, sửa hay đăng bài. Hãy thử bằng tài khoản chỉ có quyền đọc và xác nhận ứng dụng từ chối thao tác đăng bài.',
      en: 'The app still decides who can read, edit or publish. Try a read-only test account and confirm that the app refuses to publish the draft.',
      km: 'កម្មវិធីនៅតែត្រូវកំណត់ថាអ្នកណាអាចអាន កែប្រែ ឬផ្សាយបាន។ សាកល្បងដោយប្រើគណនីដែលអាចត្រឹមតែអាន ហើយផ្ទៀងផ្ទាត់ថាកម្មវិធីបដិសេធការផ្សាយ។',
    },
    reference: 'Cloudflare Access',
    docs: 'https://developers.cloudflare.com/cloudflare-one/access-controls/policies/',
  },
  {
    id: 'traffic',
    title: {
      vi: 'Tin nóng hay tấn công DDoS?',
      en: 'Breaking news or a DDoS attack?',
      km: 'ព័ត៌មានទាន់ហេតុការណ៍ ឬការវាយប្រហារ DDoS?',
    },
    explanation: {
      vi: 'Khi có tin mới, lượng truy cập tăng vọt. Hệ thống chống tấn công từ chối dịch vụ phân tán (DDoS) của Cloudflare phân tích mẫu lưu lượng tại từng điểm biên và trên toàn mạng. Khi phát hiện một đợt tấn công, hệ thống có thể tự động lọc các yêu cầu có đặc điểm chung trước khi chúng đến máy chủ gốc.',
      en: 'Traffic surges as a story breaks. Cloudflare’s distributed denial-of-service (DDoS) protection analyzes traffic samples both locally and across its network. When it detects an attack, it can automatically filter requests that share the attack’s distinctive features before they reach the newsroom’s server.',
      km: 'ពេលមានព័ត៌មានថ្មី ចំនួនអ្នកចូលមើលកើនឡើងយ៉ាងលឿន។ ប្រព័ន្ធការពារការវាយប្រហារបដិសេធសេវាបែបចែកចាយ (DDoS) របស់ Cloudflare វិភាគគំរូចរាចរណ៍នៅតាមទីតាំងនីមួយៗ និងទូទាំងបណ្តាញ។ ពេលរកឃើញការវាយប្រហារ វាអាចច្រោះសំណើដែលមានលក្ខណៈដូចការវាយប្រហារដោយស្វ័យប្រវត្តិ មុនពេលទៅដល់ម៉ាស៊ីនមេដើម។',
    },
    question: {
      vi: 'Ít yêu cầu đến máy chủ gốc có nghĩa là đã chặn đúng?',
      en: 'Do fewer requests at the server prove the filter worked?',
      km: 'តើសំណើទៅដល់ម៉ាស៊ីនមេតិចជាងមុនបញ្ជាក់ថាច្រោះបានត្រឹមត្រូវទេ?',
    },
    answer: {
      vi: 'Cache cũng có thể làm giảm số yêu cầu đến máy chủ gốc. Hãy đối chiếu sự kiện DDoS với nhật ký máy chủ cùng thời điểm và kiểm tra xem độc giả có còn mở được bài hay không.',
      en: 'Cache hits can also reduce server traffic. Compare DDoS events with the server logs for the same time window and check whether readers can still open the article.',
      km: 'ការប្រើច្បាប់ចម្លងពី cache ក៏អាចបន្ថយចរាចរណ៍ទៅម៉ាស៊ីនមេដែរ។ ប្រៀបធៀបព្រឹត្តិការណ៍ DDoS ជាមួយកំណត់ហេតុម៉ាស៊ីនមេក្នុងពេលតែមួយ ហើយពិនិត្យថាអ្នកអាននៅតែអាចបើកអត្ថបទបាន។',
    },
    reference: 'DDoS Protection',
    docs: 'https://developers.cloudflare.com/ddos-protection/about/how-ddos-protection-works/',
  },
  {
    id: 'region',
    title: {
      vi: 'Bản thảo được giải mã ở đâu?',
      en: 'Where is the draft decrypted?',
      km: 'តើអត្ថបទព្រាងត្រូវបានឌិគ្រីបនៅឯណា?',
    },
    explanation: {
      vi: 'Giả sử tòa soạn yêu cầu Cloudflare chỉ giải mã lưu lượng HTTPS của trang duyệt bài trong Liên minh châu Âu (EU). Khi bật Regional Services cho tên miền đó và chọn EU, một điểm biên ngoài EU vẫn có thể nhận kết nối và chuyển tiếp dữ liệu còn mã hóa đến EU để xử lý.',
      en: 'Suppose the newsroom requires Cloudflare to decrypt review traffic only in the European Union (EU). With Regional Services set to the EU for the review hostname, an edge location outside the EU can accept the connection and forward the encrypted traffic to the EU for processing.',
      km: 'ឧបមាថាក្រុមព័ត៌មានតម្រូវឱ្យ Cloudflare ឌិគ្រីបចរាចរណ៍ HTTPS របស់កម្មវិធីពិនិត្យអត្ថបទតែក្នុងសហភាពអឺរ៉ុប (EU)។ នៅពេលកំណត់ Regional Services ជា EU សម្រាប់ឈ្មោះម៉ាស៊ីននេះ ទីតាំងគែមក្រៅ EU អាចទទួលការតភ្ជាប់ ហើយបញ្ជូនទិន្នន័យដែលនៅអ៊ិនគ្រីបទៅ EU ដើម្បីដំណើរការ។',
    },
    question: {
      vi: 'Vậy mọi bản sao và nhật ký đều nằm trong EU?',
      en: 'Does that put every copy and log in the EU?',
      km: 'តើច្បាប់ចម្លង និងកំណត់ហេតុទាំងអស់ស្ថិតនៅក្នុង EU ដែរឬទេ?',
    },
    answer: {
      vi: 'Cần kiểm tra riêng nơi lưu bản thảo, bản sao lưu và nhật ký. Việc ai giữ khóa riêng TLS cũng là một quyết định khác. Với Keyless SSL, tòa soạn có thể giữ khóa trên máy chủ của mình trong khi Cloudflare vẫn xử lý kết nối HTTPS.',
      en: 'Check the locations of the original draft, backups and logs separately. Who holds the TLS private key is another decision. With Keyless SSL, the newsroom can keep that key on its own server while Cloudflare still handles the HTTPS connection.',
      km: 'សូមពិនិត្យទីតាំងអត្ថបទដើម ច្បាប់ចម្លងបម្រុង និងកំណត់ហេតុដោយឡែកពីគ្នា។ អ្នកណារក្សាសោឯកជន TLS ក៏ជាសំណួរផ្សេងដែរ។ ជាមួយ Keyless SSL ក្រុមព័ត៌មានអាចរក្សាសោនៅលើម៉ាស៊ីនមេរបស់ខ្លួន ខណៈ Cloudflare នៅតែគ្រប់គ្រងការតភ្ជាប់ HTTPS។',
    },
    reference: 'Regional Services',
    docs: 'https://developers.cloudflare.com/data-localization/regional-services/',
  },
];

export const chapterPath = (id: NewsroomExample['id']) => `/start-here/${id}/`;
