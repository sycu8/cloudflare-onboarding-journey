import { aiJourney } from './aiJourney';
import type { LocalizedString } from '../i18n/types';
import type { LessonKind } from './lessonKind';
import {
  asApiLesson,
  asArchitectureLesson,
  asCacheLesson,
  asDnsLesson,
  asSslLesson,
  asTrafficLesson,
  asWafLesson,
} from './asKnowledgeLessons';
import {
  dpAiLesson,
  dpArchitectureLesson,
  dpOperateLesson,
  dpPagesLesson,
  dpStatefulLesson,
  dpStorageLesson,
  dpWorkerLesson,
} from './dpKnowledgeLessons';
import {
  c1AccessLesson,
  c1AccountLesson,
  c1AiLesson,
  c1ArchitectureLesson,
  c1BestPracticeLesson,
  c1DeviceLesson,
  c1DlpLesson,
  c1GatewayLesson,
  c1IdentityLesson,
  c1RunbookLesson,
  c1WanLesson,
} from './c1KnowledgeLessons';

export type { LessonKind };

export type TrackLesson = {
  title: LocalizedString;
  body: LocalizedString;
  tip?: LocalizedString;
  hubLink?: string;
  /** Stable URL id. When omitted, the id is `{moduleId}-l{n}` among lessons that also omit it. */
  id?: string;
  /**
   * knowledge | reference | lab-hub | lab-official.
   * Omit to use the temporary module tags in `inferLessonKind`.
   */
  kind?: LessonKind;
  /** Structured sections for a knowledge lesson. */
  guide?: {
    how: LocalizedString;
    architecture: LocalizedString;
    whenToUse: LocalizedString;
    whenNot: LocalizedString;
    planNotes: LocalizedString;
    terms: { term: string | LocalizedString; detail: LocalizedString }[];
  };
  /** Estimated time for this lesson. Hub labs fall back to the follow-along time. */
  duration?: LocalizedString;
  /** Lesson ids the reader should finish first. */
  prerequisites?: string[];
  /** Lesson ids this item depends on. Labs should point at knowledge lessons. */
  dependsOn?: string[];
};

export type TrackModuleRole = 'required' | 'recommended' | 'optional' | 'deep-dive' | 'reference';

export type TrackModule = {
  id: string;
  title: LocalizedString;
  description: LocalizedString;
  duration?: LocalizedString;
  /** Follow-along spine label — Required / Recommended / Optional / Reference */
  role?: TrackModuleRole;
  lessons: TrackLesson[];
};

export type TrackStartHere = {
  intro: LocalizedString;
  checklistTitle: LocalizedString;
  checklist: { vi: string[]; en: string[]; km?: string[] };
  planNote: LocalizedString;
  /** Shown under the plan table. Not a price quote. */
  planFootnote?: LocalizedString;
  planRows: {
    capability: LocalizedString;
    free: LocalizedString;
    paid: LocalizedString;
  }[];
};

export type TrackTool = {
  title: LocalizedString;
  description: LocalizedString;
  href: string;
};

export type Track = {
  slug:
    | 'application-services'
    | 'developer-platform'
    | 'cloudflare-one'
    | 'ai-security-adoption'
    | 'operational-excellence';
  title: LocalizedString;
  headline: LocalizedString;
  promise: LocalizedString;
  description: LocalizedString;
  whoIsThisFor: LocalizedString;
  mentalModel: LocalizedString;
  outcomes: { vi: string[]; en: string[]; km?: string[] };
  keyConcepts: string[];
  tools?: TrackTool[];
  startHere?: TrackStartHere;
  modules: TrackModule[];
  recommendedSequence: { vi: string[]; en: string[]; km?: string[] };
  relatedUseCases: { href: string; label: LocalizedString }[];
  cta: { href: string; label: LocalizedString };
  commonMistakes?: {
    vi: { title: string; detail: string }[];
    en: { title: string; detail: string }[];
    km?: { title: string; detail: string }[];
  };
};

export const tracks: Track[] = [
  {
    slug: 'application-services',
    title: { vi: 'Application Services', en: 'Application Services', km: 'Application Services' },
    headline: {
      vi: 'Một lượt mở trang đi qua những đâu?',
      en: 'DNS, proxy, SSL, WAF, then cache — learn the idea, then do the lab',
      km: 'DNS, proxy, SSL, WAF then cache — learn the idea, then do the lab',
    },
    promise: {
      vi: 'Theo dõi một lượt truy cập từ lúc trình duyệt tìm địa chỉ website đến khi ảnh hiện lên. Sau mỗi bài, bạn có thể thử lại ngay trên bảng điều khiển.',
      en: 'A path for a live website or API: the architecture, when to use each layer, then a dashboard lab.',
      km: 'A path for a live website or API: the architecture, when to use each layer, then a dashboard lab.',
    },
    description: {
      vi: 'Bạn đang vận hành website hoặc API? Hãy chọn một tên miền thử, xem Cloudflare nhận được những yêu cầu nào rồi lần lượt cấu hình HTTPS, tường lửa và bộ nhớ đệm.',
      en: 'A path for teams with a live website, web app, or public API. Read the knowledge lesson, then do that part’s lab. Stopping after a required part still leaves something useful. API Shield and Load Balancing are later branches, not the first step.',
      km: 'ផ្លូវ follow-along សម្រាប់ team ដែលមាន website, web app ឬ API សាធារណៈ កំពុងដំណើរការ។ ធ្វើតាមលំដាប់ — ផ្នែកនីមួយៗសង់លើផ្នែកមុន។ បញ្ឈប់បន្ទាប់ពីផ្នែកចាំបាច់ណាមួយ នៅតែទុកអ្វីដែលមានប្រយោជន៍។ ករណីប្រើប្រាស់ (ការពារ site / API / DDoS) គឺជាច្រកចូល; track នេះគឺរបៀបធ្វើ។',
    },
    whoIsThisFor: {
      vi: 'Dành cho người quản lý website, lập trình viên và nhóm phụ trách hạ tầng hoặc bảo mật.',
      en: 'A good fit if you are IT, Security, DevOps, a developer operating production, or a business owner with a live website or app.',
      km: 'សមស្រប ប្រសិនបើអ្នកជា IT, Security, DevOps, developer ដែលដំណើរការ production ឬម្ចាស់អាជីវកម្មដែលមាន website ឬ app កំពុងដំណើរការ។',
    },
    mentalModel: {
      vi: 'Trình duyệt hỏi DNS để tìm địa chỉ. Khi bật proxy, yêu cầu web đi qua Cloudflare. Tại đây, WAF có thể kiểm tra yêu cầu và bộ nhớ đệm có thể trả nội dung mà không cần gọi máy chủ gốc.',
      en: 'Visitor → DNS (NS or CNAME) → Proxy (orange cloud) → SSL/TLS → WAF / Bot / Rate limit → Cache / Speed → Origin. Proxy off = DNS only, no WAF/cache.',
      km: 'Visitor → DNS (NS ឬ CNAME) → Proxy (orange cloud) → SSL/TLS → WAF / Bot / Rate limit → Cache / Speed → Origin។ Proxy បិទ = DNS តែប៉ុណ្ណោះ, គ្មាន WAF/cache។',
    },
    outcomes: {
      vi: [
        'Zone Active, MX/TXT còn nguyên, screenshot khôi phục cấu hình cũ',
        'Hostname public Proxied — curl thấy CF-Ray',
        'Full (strict) + Always Use HTTPS; máy chủ gốc không bị bypass IP',
        'WAF managed Simulate 24–48h rồi Block; giới hạn tần suất /login 10 req/phút/IP',
        'Cache Rules: bypass /admin /checkout, TTL /assets; báo cáo hit ratio + LCP',
        'Biết khi nào mới cần API Shield, Load Balancing hoặc Waiting Room',
      ],
      en: [
        'Zone Active, MX/TXT intact, rollback screenshot saved',
        'Public hostnames Proxied — curl shows CF-Ray',
        'Full (strict) + Always Use HTTPS; origin not bypassable by IP',
        'WAF managed Simulate 24–48h then Block; /login rate limit 10 req/min/IP',
        'Cache Rules: bypass /admin /checkout, TTL /assets; hit ratio + LCP report',
        'Know when you actually need API Shield, Load Balancing, or Waiting Room',
      ],
      km: [
        'Zone Active, MX/TXT intact, rollback screenshot saved',
        'Public hostnames Proxied — curl shows CF-Ray',
        'Full (strict) + Always Use HTTPS; origin not bypassable by IP',
        'WAF managed Simulate 24–48h then Block; /login rate limit 10 req/min/IP',
        'Cache Rules: bypass /admin /checkout, TTL /assets; hit ratio + LCP report',
        'Know when you actually need API Shield, Load Balancing, or Waiting Room',
      ],
    },
    keyConcepts: ['DNS', 'Proxy', 'SSL/TLS', 'CDN/cache', 'WAF', 'DDoS protection', 'Bot protection', 'Rate limiting', 'API security'],
    tools: [
      {
        title: { vi: 'Add a site (official)', en: 'Add a site (official)', km: 'Add a site (ផ្លូវការ)' },
        description: {
          vi: 'Onboard tên miền, máy chủ DNS và CNAME setup — nguồn sự thật dashboard.',
          en: 'Onboard a domain, nameservers, and CNAME setup — dashboard source of truth.',
          km: 'Onboard domain, nameserver និង CNAME setup — ប្រភពពិតនៅ dashboard។',
        },
        href: 'https://developers.cloudflare.com/fundamentals/setup/manage-domains/add-site/',
      },
      {
        title: { vi: 'Application security learning path', en: 'Application security learning path', km: 'Application security learning path' },
        description: {
          vi: 'Thứ tự chính thức: account → default traffic → WAF.',
          en: 'Official order: account → default traffic → WAF.',
          km: 'លំដាប់ផ្លូវការ៖ account → default traffic → WAF។',
        },
        href: 'https://developers.cloudflare.com/learning-paths/application-security/',
      },
      {
        title: { vi: 'DNS best practices', en: 'DNS best practices', km: 'DNS best practices' },
        description: {
          vi: 'TTL, DNSSEC, cutover — đọc trước khi đổi máy chủ DNS môi trường chính thức.',
          en: 'TTL, DNSSEC, cutover — read before changing production nameservers.',
          km: 'TTL, DNSSEC, cutover — អានមុនពេលផ្លាស់ប្តូរ nameserver production។',
        },
        href: 'https://developers.cloudflare.com/learning-paths/',
      },
    ],
    startHere: {
      intro: {
        vi: 'Đọc cách từng tính năng hoạt động rồi thử trên một tên miền phụ. Ghi lại trạng thái ban đầu để có thể khôi phục nếu cần.',
        en: 'Read each part’s knowledge lesson, then do the lab. Menu labels change — pick the closest match. Do not branch into API Shield or Load Balancing before the proxy, SSL, and WAF are in place.',
        km: 'នេះជាមគ្គុទេសក៍ follow-along។ ធ្វើតាមពិតប្រាកដនូវអ្វីដែលជំហាននីមួយៗនិយាយ៖ click, type, checkpoint។ ស្លាក menu អាចផ្លាស់ប្តូរ — តាមគោលដៅសមមូលជិតបំផុត។ ករណីប្រើប្រាស់នៅ hub ជួយអ្នកជ្រើសរើសផ្លូវ; កុំបែកផ្លូវទៅ API Shield ឬ Load Balancing មុនពេល proxy + SSL + WAF log មានស្ថិរភាព។',
      },
      checklistTitle: { vi: 'Trước khi Add a website', en: 'Before you Add a site', km: 'មុនពេលអ្នក Add a site' },
      checklist: {
        vi: [
          'Domain đang chạy (hoặc môi trường thử nghiệm) và quyền đổi máy chủ DNS tại nhà đăng ký tên miền',
          'Screenshot hoặc zone tệp DNS hiện tại (MX, TXT, SPF/DKIM, verification)',
          'Quyền SSH/firewall máy chủ gốc nếu sẽ lockdown IP',
          'Ghi: tên máy đang dùng (www vs apex), đường dẫn nhạy cảm đầu tiên (/login hoặc /api), gói đang dùng',
          'Quyết định: full setup (đổi máy chủ DNS) hay CNAME setup (chỉ Business hoặc Enterprise — không phải Custom Hostnames)',
        ],
        en: [
          'A live domain (or staging) and permission to change nameservers at the registrar',
          'Screenshot or zone file of current DNS (MX, TXT, SPF/DKIM, verification)',
          'SSH/firewall access to origin if you will lock down IPs',
          'Write down: production hostname (www vs apex), first sensitive path (/login or /api), current plan',
          'Decide: full setup (change nameservers) or CNAME setup (Business or Enterprise only — not Custom Hostnames)',
        ],
      km: [
        'A live domain (or staging) and permission to change nameservers at the registrar',
        'Screenshot or zone file of current DNS (MX, TXT, SPF/DKIM, verification)',
        'SSH/firewall access to origin if you will lock down IPs',
        'Write down: production hostname (www vs apex), first sensitive path (/login or /api), current plan',
        'Decide: full setup (change nameservers) or CNAME setup (Business or Enterprise only — not Custom Hostnames)',
      ],
      },
      planNote: {
        vi: 'Số trong bảng lấy từ tài liệu ngày 2026-11-11. Mỗi dòng là một sản phẩm. Giá add-on xem trên bảng điều khiển, không chép ở đây.',
        en: 'The numbers in the table are from the docs on 2026-11-11. Each row is one product. Add-on prices are on the dashboard, not copied here.',
        km: 'The numbers in the table are from the docs on 2026-11-11. Each row is one product. Add-on prices are on the dashboard, not copied here.',
      },
      planFootnote: {
        vi: 'Không phải báo giá; đối chiếu Cloudflare Plans / product tài liệu và dashboard. Kiểm tra lần cuối: 2026-11-11.',
        en: 'Not a price quote; check Cloudflare Plans / product docs and the dashboard. Last checked: 2026-11-11.',
      },
      planRows: [
        { capability: { vi: 'Full setup (đổi máy chủ DNS), proxy, Universal SSL cho tên máy Proxied', en: 'Full setup (nameserver change), proxy, Universal SSL for Proxied hostnames' }, free: { vi: 'Có', en: 'Yes' }, paid: { vi: 'Có', en: 'Yes' } },
        { capability: { vi: 'CNAME setup (partial)', en: 'CNAME setup (partial)' }, free: { vi: 'Không. Free và Pro chỉ full setup', en: 'No. Free and Pro are full setup only' }, paid: { vi: 'Business và Enterprise', en: 'Business and Enterprise' } },
        { capability: { vi: 'WAF managed rules', en: 'WAF managed rules' }, free: { vi: 'Chỉ Free Managed Ruleset', en: 'Free Managed Ruleset only' }, paid: { vi: 'Pro trở lên: Cloudflare Managed Ruleset', en: 'Pro and above: Cloudflare Managed Ruleset' } },
        { capability: { vi: 'Custom rules (số luật)', en: 'Custom rules (count)' }, free: { vi: '5', en: '5' }, paid: { vi: 'Pro 20, Business 100, Enterprise 1.000', en: 'Pro 20, Business 100, Enterprise 1,000' } },
        { capability: { vi: 'Rate limiting rules (số luật)', en: 'Rate limiting rules (count)' }, free: { vi: '1 luật, kỳ đếm 10 giây. Action xem dashboard — bảng tài liệu không ghi Block là action duy nhất', en: '1 rule, 10-second counting period. Check the action in the dashboard — the docs table does not list Block as the only action' }, paid: { vi: 'Pro 2, Business 5. Enterprise: bảng tài liệu ghi 100 nếu hợp đồng có ứng dụng security; footnote nói số phụ thuộc hợp đồng', en: 'Pro 2, Business 5. Enterprise: the docs table shows 100 when the contract includes application security; a footnote says the count depends on the contract' } },
        { capability: { vi: 'Bot', en: 'Bots' }, free: { vi: 'Bot Fight Mode', en: 'Bot Fight Mode' }, paid: { vi: 'Super Bot Fight Mode trên Pro/Business/Enterprise. Bot Management là add-on Enterprise', en: 'Super Bot Fight Mode on Pro/Business/Enterprise. Bot Management is an Enterprise add-on' } },
        { capability: { vi: 'Cache Rules (số rule)', en: 'Cache Rules (count)' }, free: { vi: '10', en: '10' }, paid: { vi: 'Pro 25, Business 50, Enterprise 300', en: 'Pro 25, Business 50, Enterprise 300' } },
        { capability: { vi: 'Argo Smart Routing', en: 'Argo Smart Routing' }, free: { vi: 'Add-on, không nằm trong gói zone. Giá trên bảng điều khiển', en: 'Add-on, not part of the zone plan. Price on the dashboard' }, paid: { vi: 'Cùng vậy (nay gắn với Smart Shield)', en: 'Same (now offered with Smart Shield)' } },
        { capability: { vi: 'Cloudflare Images', en: 'Cloudflare Images' }, free: { vi: 'Sản phẩm riêng. Xem tài liệu và dashboard, bài này không kết luận gói', en: 'A separate product. See the docs and dashboard; this table does not assign a plan' }, paid: { vi: 'Xem tài liệu Images và dashboard', en: 'See the Images docs and the dashboard' } },
        { capability: { vi: 'API Shield', en: 'API Shield' }, free: { vi: 'Bộ sản phẩm API Security là Enterprise. Bộ đầy đủ là add-on', en: 'API Security products are Enterprise. The full suite is an add-on' }, paid: { vi: 'Enterprise add-on. Xem trang plans trước khi làm', en: 'Enterprise add-on. Read the plans page before you build' } },
        { capability: { vi: 'mTLS (CA do Cloudflare quản lý)', en: 'mTLS (Cloudflare-managed CA)' }, free: { vi: 'Docs nói ai cũng dựng được. Đối chiếu trang API Shield', en: 'Docs say anyone can set it up. Check the API Shield page' }, paid: { vi: 'Cùng câu đó. Không suy ra từ gói zone', en: 'Same sentence. Do not infer it from the zone plan' } },
        { capability: { vi: 'Load Balancing', en: 'Load Balancing' }, free: { vi: 'Add-on, không nằm trong gói zone', en: 'Add-on, not part of the zone plan' }, paid: { vi: 'Add-on. Giá trên bảng điều khiển', en: 'Add-on. Price on the dashboard' } },
        { capability: { vi: 'Waiting Room', en: 'Waiting Room' }, free: { vi: 'Không', en: 'No' }, paid: { vi: 'Không trên Pro. Business và Enterprise: 1 phòng cơ bản. Nâng cao là add-on Enterprise', en: 'Not on Pro. Business and Enterprise: 1 basic room. Advanced is an Enterprise add-on' } },
        { capability: { vi: 'DDoS (HTTP và mạng) khi đã proxy', en: 'DDoS (HTTP and network) once proxied' }, free: { vi: 'Luôn bật, mọi gói', en: 'Always on, every plan' }, paid: { vi: 'Luôn bật. DDoS cho DNS authoritative chỉ có ở full setup', en: 'Always on. Authoritative DNS DDoS is full setup only' } },
      ],
    },
    modules: [
      {
        id: 'as-0',
        title: { vi: 'Phần 0: Kiến trúc và quy trình', en: 'Part 0: Architecture and workflow', km: 'Part 0: Architecture and workflow' },
        description: {
          vi: 'Bức tranh Visitor → proxy → SSL → WAF → cache → Origin và thứ tự xây. Đọc trước khi đổi máy chủ DNS.',
          en: 'The picture Visitor → proxy → SSL → WAF → cache → Origin and the build order. Read before changing nameservers.',
          km: 'រូបភាព Visitor → proxy → SSL → WAF → cache → Origin និងលំដាប់សង់។ អានមុនពេលផ្លាស់ប្តូរ nameserver។',
        },
        duration: { vi: '~15 phút', en: '~15 min', km: '~15 នាទី' },
        role: 'required',
        lessons: [asArchitectureLesson],
      },
      {
        id: 'as-1',
        title: { vi: 'Phần 1: Đưa tên miền lên Cloudflare', en: 'Part 1: Onboard your domain', km: 'ផ្នែក 1: Onboard domain របស់អ្នក' },
        description: {
          vi: 'Tạo zone, review DNS, đổi máy chủ DNS (hoặc CNAME setup), rồi bật proxy đúng bản ghi.',
          en: 'Create the zone, review DNS, change nameservers (or CNAME setup), then proxy the right records.',
          km: 'បង្កើត zone, ពិនិត្យ DNS, ផ្លាស់ប្តូរ nameserver (ឬ CNAME setup) បន្ទាប់មក proxy record ត្រឹមត្រូវ។',
        },
        duration: { vi: '~45 phút', en: '~45 min', km: '~45 នាទី' },
        role: 'required',
        lessons: [
          asDnsLesson,
          {
            dependsOn: ['as-k-dns'],
            kind: 'lab-hub',
            title: { vi: 'Thêm tên miền và review DNS bản ghi', en: 'Add domain and review DNS records', km: 'បន្ថែម domain និងពិនិត្យ DNS record' },
            body: {
              vi: 'Thêm tên miền rồi đối chiếu từng bản ghi A, AAAA, CNAME và MX với hệ thống đang dùng. Đánh dấu dịch vụ nào cần đi qua proxy.',
              en: 'Import or create a zone. List A/AAAA, CNAME, MX records and note which point to your real origin. Do not proxy MX or internal records that should not pass through Cloudflare.',
              km: 'Import ឬបង្កើត zone។ រាយ A/AAAA, CNAME, MX record ហើយកត់ត្រាថាតើមួយណាចង្អុលទៅ origin ពិត។ កុំ proxy MX ឬ record ខាងក្នុងដែលមិនគួរឆ្លងកាត់ Cloudflare។',
            },
            tip: {
              vi: 'Chụp screenshot bảng DNS trước khi đổi máy chủ DNS — tiện khi khôi phục cấu hình cũ.',
              en: 'Screenshot your DNS table before changing nameservers — useful for rollback.',
              km: 'Screenshot តារាង DNS មុនពេលផ្លាស់ប្តូរ nameserver — មានប្រយោជន៍សម្រាប់ rollback។',
            },
            hubLink: '/cloudflare-101',
          },
          {
            dependsOn: ['as-k-dns'],
            kind: 'lab-hub',
            title: { vi: 'Bật proxy (orange cloud) đúng bản ghi', en: 'Enable proxy on the right records', km: 'បើក proxy លើ record ត្រឹមត្រូវ' },
            body: {
              vi: 'Proxy các bản ghi phục vụ HTTP/HTTPS public (website, API gateway). Giữ DNS only cho bản ghi chỉ dùng nội bộ hoặc dịch vụ đặc biệt.',
              en: 'Proxy records serving public HTTP/HTTPS (website, API gateway). Keep DNS only for internal-only or special services.',
              km: 'Proxy record ដែលបម្រើ HTTP/HTTPS សាធារណៈ (website, API gateway)។ រក្សា DNS only សម្រាប់សេវាខាងក្នុងតែប៉ុណ្ណោះ ឬសេវាពិសេស។',
            },
            hubLink: '/glossary',
          },
        ],
      },
      {
        id: 'as-2',
        title: { vi: 'Phần 2: SSL/TLS và kết nối máy chủ gốc', en: 'Part 2: SSL/TLS and origin connection', km: 'ផ្នែក 2: SSL/TLS និងការតភ្ជាប់ origin' },
        description: {
          vi: 'Tránh lỗi chứng chỉ và đảm bảo lưu lượng mã hóa end-to-end phù hợp mô hình của bạn.',
          en: 'Avoid certificate errors and ensure encryption fits your architecture.',
          km: 'ជៀសវាងកំហុសវិញ្ញាបនបត្រ ហើយធានាថាការអ៊ិនគ្រីបសមនឹងស្ថាបត្យកម្មរបស់អ្នក។',
        },
        duration: { vi: '~45 phút', en: '~45 min', km: '~45 នាទី' },
        role: 'required',
        lessons: [
          asSslLesson,
          {
            dependsOn: ['as-k-ssl'],
            kind: 'lab-hub',
            title: { vi: 'Chọn SSL/TLS mode phù hợp', en: 'Choose the right SSL/TLS mode', km: 'ជ្រើសរើស SSL/TLS mode ត្រឹមត្រូវ' },
            body: {
              vi: 'Full (strict) khi máy chủ gốc có cert hợp lệ. Tránh Flexible nếu máy chủ gốc chỉ nhận HTTPS. Kiểm tra redirect HTTP→HTTPS.',
              en: 'Use Full (strict) when origin has a valid cert. Avoid Flexible if origin expects HTTPS. Verify HTTP→HTTPS redirects.',
              km: 'ប្រើ Full (strict) ពេល origin មាន cert ត្រឹមត្រូវ។ ជៀស Flexible បើ origin រំពឹង HTTPS។ ផ្ទៀងផ្ទាត់ HTTP→HTTPS redirect។',
            },
            tip: {
              vi: 'Test bằng curl hoặc browser incognito sau mỗi thay đổi mode.',
              en: 'Test with curl or an incognito browser after each mode change.',
              km: 'សាកល្បងដោយ curl ឬ browser incognito បន្ទាប់ពីផ្លាស់ប្តូរ mode នីមួយៗ។',
            },
          },
          {
            dependsOn: ['as-k-ssl'],
            kind: 'lab-hub',
            title: { vi: 'Origin certificate và bypass', en: 'Origin certificates and bypass', km: 'Origin certificate និង bypass' },
            body: {
              vi: 'Chặn truy cập trực tiếp IP máy chủ gốc nếu có thể (firewall chỉ cho phép Cloudflare). Điều này ngăn attacker bỏ qua WAF.',
              en: 'Block direct origin IP access when possible (firewall allow Cloudflare only). This prevents attackers from bypassing the WAF.',
              km: 'Block ការចូល origin IP ផ្ទាល់នៅពេលអាច (firewall អនុញ្ញាតតែ Cloudflare)។ នេះរារាំង attacker មិនឱ្យ bypass WAF។',
            },
          },
        ],
      },
      {
        id: 'as-3',
        title: { vi: 'Phần 3: Bảo mật baseline', en: 'Part 3: Baseline security', km: 'ផ្នែក 3: សុវត្ថិភាព baseline' },
        description: {
          vi: 'WAF, DDoS, bot và giới hạn tần suất cho đường dẫn quan trọng.',
          en: 'WAF, DDoS, bots, and rate limiting for critical paths.',
          km: 'WAF, DDoS, bot និង rate limiting សម្រាប់ path សំខាន់។',
        },
        duration: { vi: '~60 phút + 24–48h log', en: '~60 min + 24–48h log', km: '~60 នាទី + 24–48h log' },
        role: 'required',
        lessons: [
          asWafLesson,
          {
            dependsOn: ['as-k-waf'],
            kind: 'lab-hub',
            title: { vi: 'Bật WAF managed rules', en: 'Enable WAF managed rules', km: 'បើក WAF managed rules' },
            body: {
              vi: 'Nếu lo trường hợp chặn nhầm: trên Enterprise, bắt đầu ở Log rồi mới Block. Gói khác không có action Log — dùng Managed Challenge trên đường dẫn hẹp (đăng nhập, admin, API công khai) và xem Security Events trước khi Block.',
              en: 'If you worry about false positives: on Enterprise, start on Log and then Block. Other plans have no Log action — use Managed Challenge on a narrow path (login, admin, public API) and check Security Events before Block.',
              km: 'If you worry about false positives: on Enterprise, start on Log and then Block. Other plans have no Log action — use Managed Challenge on a narrow path and check Security Events before Block.',
            },
            hubLink: '/use-cases/secure-api',
          },
          {
            dependsOn: ['as-k-waf'],
            kind: 'lab-hub',
            title: { vi: 'Rate limiting cho đăng nhập và biểu mẫu', en: 'Rate limiting for login and forms', km: 'Rate limiting សម្រាប់ login និង form' },
            body: {
              vi: 'Giới hạn yêu cầu theo IP hoặc cookie cho /login, /signup, OTP, search. Giảm credential stuffing và abuse.',
              en: 'Limit requests per IP or cookie on /login, /signup, OTP, search. Reduces credential stuffing and abuse.',
              km: 'កំណត់ request តាម IP ឬ cookie លើ /login, /signup, OTP, search។ កាត់បន្ថយ credential stuffing និងការប្រើប្រាស់ខុស។',
            },
          },
          {
            dependsOn: ['as-k-waf'],
            kind: 'lab-hub',
            title: { vi: 'Bot protection cơ bản', en: 'Basic bot protection', km: 'ការពារ bot មូលដ្ឋាន' },
            body: {
              vi: 'Phân biệt bot xấu (scrape, spam) và lưu lượng hợp lệ. Kết hợp challenge hoặc block theo score.',
              en: 'Separate bad bots (scraping, spam) from legitimate traffic. Combine challenges or blocks by score.',
              km: 'បំបែក bot អាក្រក់ (scraping, spam) ពី traffic ស្របច្បាប់។ រួមបញ្ចូល challenge ឬ block តាម score។',
            },
            hubLink: '/demo-guides#application-security',
          },
        ],
      },
      {
        id: 'as-4',
        title: { vi: 'Phần 4: Content delivery & tăng tốc website', en: 'Part 4: Content delivery & website speed', km: 'ផ្នែក 4: Content delivery និងល្បឿន website' },
        description: {
          vi: 'CDN, cache rules, Speed, Argo/Tiered Cache và đo lường — giảm tải máy chủ gốc, cải thiện LCP.',
          en: 'CDN, cache rules, Speed, Argo/Tiered Cache, and measurement — less origin load, better LCP.',
          km: 'CDN, cache rules, Speed, Argo/Tiered Cache និងការវាស់ — កាត់បន្ថយទម្ងន់ origin, LCP ល្អជាង។',
        },
        duration: { vi: '~90 phút', en: '~90 min', km: '~90 នាទី' },
        role: 'recommended',
        lessons: [
          asCacheLesson,
          {
            dependsOn: ['as-k-cache'],
            kind: 'lab-hub',
            title: { vi: 'CDN & cache hit/miss', en: 'CDN & cache hit/miss', km: 'CDN និង cache hit/miss' },
            body: {
              vi: 'Hiểu HIT tại PoP vs MISS về máy chủ gốc. Cache tệp tĩnh; không cache HTML có phiên.',
              en: 'Understand PoP HIT vs MISS to origin. Cache static assets; do not cache HTML with sessions.',
              km: 'យល់ PoP HIT vs MISS ទៅ origin។ Cache static asset; កុំ cache HTML ដែលមាន session។',
            },
            hubLink: '/content-delivery#cdn-basics',
          },
          {
            dependsOn: ['as-k-cache'],
            kind: 'lab-hub',
            title: { vi: 'Cache Rules & purge', en: 'Cache Rules & purge', km: 'Cache Rules និង purge' },
            body: {
              vi: 'Bypass /admin, /checkout; TTL cho /assets/*; purge sau mỗi bản phát hành frontend.',
              en: 'Bypass /admin, /checkout; TTL for /assets/*; purge after each frontend release.',
              km: 'Bypass /admin, /checkout; TTL សម្រាប់ /assets/*; purge បន្ទាប់ពី frontend release នីមួយៗ។',
            },
            hubLink: '/content-delivery#cache-rules',
          },
          {
            dependsOn: ['as-k-cache'],
            kind: 'lab-hub',
            title: { vi: 'Speed & Images', en: 'Speed & Images', km: 'Speed & Images' },
            body: {
              vi: 'Brotli, Early Hints, HTTP/3; resize ảnh WebP/AVIF tại điểm biên. Marketing: thêm Zaraz & Cloudflare Fonts.',
              en: 'Brotli, Early Hints, HTTP/3; resize images to WebP/AVIF at the edge. Marketing: also Zaraz & Cloudflare Fonts.',
              km: 'Brotli, Early Hints, HTTP/3; ប្តូរទំហំរូបភាពទៅ WebP/AVIF នៅ edge។ Marketing: Zaraz & Cloudflare Fonts។',
            },
            hubLink: '/content-delivery#zaraz-tags',
          },
          {
            dependsOn: ['as-k-cache'],
            kind: 'lab-hub',
            title: { vi: 'Đo hit ratio & Core Web Vitals', en: 'Measure hit ratio & Core Web Vitals', km: 'វាស់ hit ratio និង Core Web Vitals' },
            body: {
              vi: 'Caching Analytics + Web Analytics — báo cáo trước/sau cho stakeholder.',
              en: 'Caching Analytics + Web Analytics — before/after reports for stakeholders.',
              km: 'Caching Analytics + Web Analytics — របាយការណ៍មុន/ក្រោយសម្រាប់ stakeholder។',
            },
            hubLink: '/content-delivery#measure',
          },
        ],
      },
      {
        id: 'as-5',
        title: { vi: 'Phần 5: API Shield (tùy chọn)', en: 'Part 5: API Shield (optional)', km: 'ផ្នែក 5: API Shield (ស្រេចចិត្ត)' },
        description: {
          vi: 'Sau nền zone: schema, mTLS, giới hạn tần suất /api — chỉ khi tình huống là API.',
          en: 'After the zone spine: schema, mTLS, /api rate limits — only when the use case is an API.',
          km: 'បន្ទាប់ពីគ្រឹះ zone៖ schema, mTLS, rate limit /api — តែពេលករណីប្រើប្រាស់គឺ API។',
        },
        duration: { vi: '~40 phút', en: '~40 min', km: '~40 នាទី' },
        role: 'optional',
        lessons: [
          asApiLesson,
          {
            dependsOn: ['as-k-api'],
            kind: 'lab-hub',
            title: { vi: 'Bảo vệ API sau khi proxy + WAF ổn', en: 'Protect APIs after proxy + WAF are stable', km: 'ការពារ API បន្ទាប់ពី proxy + WAF មានស្ថិរភាព' },
            body: {
              vi: 'Free/Pro: WAF + giới hạn tần suất /api + máy chủ gốc lockdown. mTLS với CA do Cloudflare quản lý dùng được trên mọi gói. Schema validation có hạn mức theo gói (Free: 100 điểm cuối, 5 schema, chỉ Block). Bộ API Shield đầy đủ (JWT và các tính năng còn lại) là add-on Enterprise.',
              en: 'Free/Pro: WAF + /api rate limit + origin lockdown. mTLS with a Cloudflare-managed CA works on every plan. Schema validation has a per-plan allowance (Free: 100 endpoints, 5 schemas, Block only). The full API Shield suite (JWT and the rest) is an Enterprise add-on.',
              km: 'Free/Pro: WAF + rate limit /api + origin lockdown។ mTLS ជាមួយ CA របស់ Cloudflare ប្រើបានលើគ្រប់ plan។ Schema validation មានដែនតាម plan (Free: 100 endpoint, 5 schema, Block តែប៉ុណ្ណោះ)។ API Shield ពេញ (JWT និងផ្សេងទៀត) គឺ add-on Enterprise។',
            },
            hubLink: '/use-cases/secure-api',
          },
        ],
      },
      {
        id: 'as-6',
        title: { vi: 'Phần 6: Load Balancing và DDoS (tùy chọn)', en: 'Part 6: Load Balancing and DDoS (optional)', km: 'ផ្នែក 6: Load Balancing និង DDoS (ស្រេចចិត្ត)' },
        description: {
          vi: 'Nhiều máy chủ gốc hoặc sự kiện lưu lượng — plan-gated. DDoS L3/L4 đã có khi Proxied.',
          en: 'Many origins or a traffic event — plan-gated. L3/L4 DDoS is already on when Proxied.',
          km: 'origin ច្រើន ឬព្រឹត្តិការណ៍ traffic — អាស្រ័យលើ plan។ DDoS L3/L4 បើករួចហើយពេល Proxied។',
        },
        duration: { vi: '~45 phút', en: '~45 min', km: '~45 នាទី' },
        role: 'optional',
        lessons: [
          asTrafficLesson,
          {
            dependsOn: ['as-k-traffic'],
            kind: 'lab-hub',
            title: { vi: 'Pool/monitor, DDoS khi proxied, Waiting Room cho event', en: 'Pools/monitors, DDoS when proxied, Waiting Room for events', km: 'Pool/monitor, DDoS ពេល proxied, Waiting Room សម្រាប់ព្រឹត្តិការណ៍' },
            body: {
              vi: 'LB: health /health 60s, failover lab. Waiting Room chỉ đúng đường dẫn sale/ticket. Một máy chủ gốc ổn — chưa cần mua LB.',
              en: 'LB: /health every 60s, fail over in a lab. Waiting Room only on the sale/ticket path. One stable origin — do not buy LB yet.',
              km: 'LB: /health រៀងរាល់ 60s, fail over ក្នុង lab។ Waiting Room តែនៅ path លក់/ticket។ origin ស្ថិរភាពមួយ — កុំទិញ LB នៅហ្លើយ។',
            },
            hubLink: '/use-cases/defend-ddos-attacks',
          },
        ],
      },
      {
        id: 'as-7',
        title: { vi: 'Phần 7: Tham chiếu — golden rules và sổ tay', en: 'Part 7: Reference — golden rules and runbook', km: 'ផ្នែក 7: ឯកសារយោង — golden rules និង runbook' },
        description: {
          vi: '10 rule triển khai và đường dẫn dashboard / giá trị mẫu khi đã hiểu luồng.',
          en: '10 rollout rules and dashboard paths / sample values once you know the flow.',
          km: '10 rule rollout និង path dashboard / តម្ល័លគំរូ នៅពេលអ្នកស្គាល់លំហូរហើយ។',
        },
        duration: { vi: 'Tham chiếu', en: 'Reference', km: 'ឯកសារយោង' },
        role: 'reference',
        lessons: [
          {
            title: { vi: '10 golden rules Application Services', en: '10 Application Services golden rules', km: '10 golden rules Application Services' },
            body: {
              vi: 'Rà lại DNS trước khi đổi máy chủ tên miền. Bật proxy cho dịch vụ web cần WAF, kiểm tra chứng chỉ với Full (strict) rồi giới hạn đường truy cập trực tiếp tới máy chủ gốc.',
              en: 'Proxy before WAF; review DNS before changing NS; Full (strict); lock down origin; on Enterprise use Log then Block, and on other plans use Managed Challenge on a narrow path and check Security Events before Block; no session cache; measure before celebrating.',
              km: 'Proxy before WAF; review DNS before changing NS; Full (strict); lock down origin; on Enterprise use Log then Block, and on other plans use Managed Challenge on a narrow path and check Security Events before Block; no session cache; measure before celebrating.',
            },
          },
          {
            title: { vi: 'Sổ tay cấu hình (dashboard quy trình xử lý)', en: 'Configuration runbook (dashboard)', km: 'runbook កំណត់រចនាសម្ព័ន្ធ (dashboard)' },
            duration: { vi: '~10 phút', en: '~10 min', km: '~10 នាទី' },
            body: {
              vi: 'Add site → DNS → Proxied → Full (strict) → Origin CA → WAF (Enterprise: Log rồi Block; gói khác: Managed Challenge trên đường dẫn hẹp, xem Security Events, rồi Block) → Cache Rules → Analytics.',
              en: 'Add site → DNS → Proxied → Full (strict) → Origin CA → WAF (Enterprise: Log then Block; other plans: Managed Challenge on a narrow path, check Security Events, then Block) → Cache Rules → Analytics.',
              km: 'Add site → DNS → Proxied → Full (strict) → Origin CA → WAF (Enterprise: Log then Block; other plans: Managed Challenge on a narrow path, check Security Events, then Block) → Cache Rules → Analytics.',
            },
          },
        ],
      },
    ],
    recommendedSequence: {
      vi: [
        'Đọc kiến trúc + danh sách kiểm tra (tên miền, MX/TXT, đường dẫn /login, plan)',
        'Add website, review DNS, đổi máy chủ DNS — zone Active',
        'Proxy hostname public; curl CF-Ray; MX grey-cloud',
        'Full (strict) + Always Use HTTPS; Origin CA + firewall Cloudflare IPs',
        'WAF managed Simulate 24–48h rồi Block; giới hạn tần suất /login',
        'Cache Rules bypass /admin /checkout; TTL /assets; đo hit ratio + LCP',
        'Chỉ khi cần: API Shield (tình huống API) hoặc Load Balancing / Waiting Room',
        'Review golden rules; dùng quy trình xử lý khi làm lại trên zone khác',
      ],
      en: [
        'Read architecture + checklist (domain, MX/TXT, /login path, plan)',
        'Add site, review DNS, change nameservers — zone Active',
        'Proxy public hostnames; curl CF-Ray; MX grey-cloud',
        'Full (strict) + Always Use HTTPS; Origin CA + Cloudflare IP firewall',
        'WAF managed Simulate 24–48h then Block; rate-limit /login',
        'Cache Rules bypass /admin /checkout; TTL /assets; measure hit ratio + LCP',
        'Only if needed: API Shield (API use case) or Load Balancing / Waiting Room',
        'Review golden rules; use the runbook when repeating on another zone',
      ],
      km: [
        'Read architecture + checklist (domain, MX/TXT, /login path, plan)',
        'Add site, review DNS, change nameservers — zone Active',
        'Proxy public hostnames; curl CF-Ray; MX grey-cloud',
        'Full (strict) + Always Use HTTPS; Origin CA + Cloudflare IP firewall',
        'WAF managed Simulate 24–48h then Block; rate-limit /login',
        'Cache Rules bypass /admin /checkout; TTL /assets; measure hit ratio + LCP',
        'Only if needed: API Shield (API use case) or Load Balancing / Waiting Room',
        'Review golden rules; use the runbook when repeating on another zone',
      ],
    },
    relatedUseCases: [
      { href: '/use-cases/protect-website/', label: { vi: 'Bảo vệ website', en: 'Protect a website', km: 'ការពារ website' } },
      { href: '/use-cases/secure-api/', label: { vi: 'Bảo vệ API', en: 'Secure an API', km: 'ការពារ API' } },
      { href: '/use-cases/defend-ddos-attacks/', label: { vi: 'Chống DDoS', en: 'Defend against DDoS', km: 'ការពារ DDoS' } },
      {
        href: '/use-cases/optimize-marketing-site/',
        label: {
          vi: 'Tối ưu landing marketing',
          en: 'Optimize marketing site',
          km: 'Optimize marketing site',
        },
      },
    ],
    commonMistakes: {
      vi: [
        {
          title: 'Đổi máy chủ DNS trước khi review MX/TXT/DNSSEC',
          detail: 'Email và xác thực tên miền gãy. Screenshot DNS cũ, gỡ DS nếu cần, rồi mới đổi NS.',
        },
        {
          title: 'Bật WAF/cache khi tên máy còn grey-cloud',
          detail: 'Không proxy = Cloudflare chỉ trả lời DNS. Cam trước, rồi mới rule.',
        },
        {
          title: 'Flexible khi máy chủ gốc chỉ nhận HTTPS',
          detail: 'Redirect loop. Dùng Full (strict) khi máy chủ gốc có cert hợp lệ hoặc Origin CA.',
        },
        {
          title: 'WAF Block ngày đầu không Simulate',
          detail: 'False positive trên checkout/API. Action Log chỉ có trên Enterprise. Gói khác: Managed Challenge trên đường dẫn hẹp, xem Security Events, rồi mới Block.',
        },
        {
          title: 'Cache Everything trên HTML có phiên',
          detail: 'User thấy giỏ hàng của nhau. Bypass /admin /checkout; cache /assets hashed.',
        },
        {
          title: 'Không lockdown máy chủ gốc',
          detail: 'Attacker gọi thẳng IP, bỏ qua WAF. Allowlist IP Cloudflare hoặc Authenticated Origin Pulls.',
        },
      ],
      en: [
        {
          title: 'Changing nameservers before reviewing MX/TXT/DNSSEC',
          detail: 'Email and domain verification break. Screenshot old DNS, remove DS if needed, then change NS.',
        },
        {
          title: 'Enabling WAF/cache while the hostname is grey-cloud',
          detail: 'No proxy = Cloudflare only answers DNS. Orange-cloud first, then rules.',
        },
        {
          title: 'Flexible when origin is HTTPS-only',
          detail: 'Redirect loops. Use Full (strict) when origin has a valid cert or Origin CA.',
        },
        {
          title: 'WAF Block on day one with no Simulate',
          detail: 'False positives on checkout/API. The Log action is Enterprise only. On other plans, use Managed Challenge on a narrow path, check Security Events, then Block.',
        },
        {
          title: 'Cache Everything on session HTML',
          detail: 'Users see each other’s carts. Bypass /admin /checkout; cache hashed /assets.',
        },
        {
          title: 'No origin lockdown',
          detail: 'Attackers hit the origin IP and skip the WAF. Allowlist Cloudflare IPs or use Authenticated Origin Pulls.',
        },
      ],
      km: [
        {
          title: 'Changing nameservers before reviewing MX/TXT/DNSSEC',
          detail: 'Email and domain verification break. Screenshot old DNS, remove DS if needed, then change NS.',
        },
        {
          title: 'Enabling WAF/cache while the hostname is grey-cloud',
          detail: 'No proxy = Cloudflare only answers DNS. Orange-cloud first, then rules.',
        },
        {
          title: 'Flexible when origin is HTTPS-only',
          detail: 'Redirect loops. Use Full (strict) when origin has a valid cert or Origin CA.',
        },
        {
          title: 'WAF Block on day one with no Simulate',
          detail: 'False positives on checkout/API. The Log action is Enterprise only. On other plans, use Managed Challenge on a narrow path, check Security Events, then Block.',
        },
        {
          title: 'Cache Everything on session HTML',
          detail: 'Users see each other’s carts. Bypass /admin /checkout; cache hashed /assets.',
        },
        {
          title: 'No origin lockdown',
          detail: 'Attackers hit the origin IP and skip the WAF. Allowlist Cloudflare IPs or use Authenticated Origin Pulls.',
        },
      ],
    },
    cta: { href: '/use-cases/application-services', label: { vi: 'Tình huống Application Services', en: 'Application Services use cases', km: 'ករណីប្រើប្រាស់ Application Services' } },
  },
  {
    slug: 'developer-platform',
    title: { vi: 'Developer Platform', en: 'Developer Platform', km: 'Developer Platform' },
    headline: {
      vi: 'Từ một Worker đầu tiên đến ứng dụng có dữ liệu và AI',
      en: 'Learn Workers, storage, and AI first, then do the lab',
      km: 'ស្វែងយល់ Worker, storage និង AI មុន រួចធ្វើ lab',
    },
    promise: {
      vi: 'Bạn muốn tạo API hoặc một công cụ nội bộ mà không phải quản lý máy chủ? Bắt đầu với ví dụ nhỏ, chạy trên máy của bạn rồi thử triển khai.',
      en: 'A path for people who want to ship an API or a tool without running a server. Read the knowledge lesson, do the hub lab, then the official lab when one exists.',
      km: 'ផ្លូវសម្រាប់អ្នកចង់ ship API ឬ tool ដោយមិនដំណើរការ server។ អានមេរៀនចំណេះដឹង រួចធ្វើ lab hub រួច lab ផ្លូវការ បើមាន។',
    },
    description: {
      vi: 'Bắt đầu bằng một Worker trả về lời chào. Khi ứng dụng cần ghi dữ liệu, xử lý tệp hoặc trả lời câu hỏi, hãy thêm từng dịch vụ và thử lại. Nếu đang dùng Pages, bạn có thể đi theo ví dụ dành cho dự án đã kết nối Git.',
      en: 'A new app starts with a Worker (C3 + Wrangler). Pages is for an existing Git site, like this hub. Stopping after the first Worker still leaves something useful. AI comes after secrets and storage are in place.',
      km: 'App ថ្មីចាប់ផ្តើមដោយ Worker (C3 + Wrangler)។ Pages សម្រាប់ Git site ដែលមានស្រាប់ ដូច hub នេះ។ បញ្ឈប់បន្ទាប់ពី Worker ដំបូង នៅតែមានប្រយោជន៍។ AI មកបន្ទាប់ពី secret និង storage រួចរាល់។',
    },
    whoIsThisFor: {
      vi: 'Dành cho lập trình viên muốn thử ý tưởng, tạo công cụ cho đồng nghiệp hoặc đưa ứng dụng web lên mạng.',
      en: 'Developers, full-stack engineers, or teams building internal tools, MVPs, or side projects who want to ship fast without managing servers.',
      km: 'Developer, full-stack engineer ឬ team ដែលបង្កើត internal tool, MVP ឬ side project ដែលចង់ ship លឿនដោយមិនគ្រប់គ្រង server។',
    },
    mentalModel: {
      vi: 'Yêu cầu đến Worker hoặc website Pages. Từ đây, mã ứng dụng có thể dùng liên kết tới KV, D1 hay R2 để đọc và ghi dữ liệu, hoặc gọi mô hình qua Workers AI.',
      en: 'User → Worker (default) or Pages (Git site) → KV / D1 / R2 bindings → (optional) AI Gateway → model. Secrets live on the Worker, not as plaintext variables in the config file.',
      km: 'User → Worker (លំនាំដើម) ឬ Pages (Git site) → binding KV / D1 / R2 → (ស្រេចចិត្ត) AI Gateway → model។ Secret នៅលើ Worker មិនសរសេរជាអថេរអក្សរធម្មតាក្នុងឯកសារ config។',
    },
    outcomes: {
      vi: [
        'C3 + wrangler login/dev/deploy — URL *.workers.dev sống',
        'wrangler.jsonc + wrangler secret — không key trong git',
        'Chọn KV vs D1 vs R2; migration D1 local và remote',
        'Pages Git + preview PR khi đó là website framework (compat)',
        'wrangler tail; Turnstile verify server-side trước INSERT D1',
        'Workers AI + AI Gateway; RAG có ACL; agent công cụ hẹp',
      ],
      en: [
        'C3 + wrangler login/dev/deploy — a live *.workers.dev URL',
        'wrangler.jsonc + wrangler secret — no keys in git',
        'Choose KV vs D1 vs R2; D1 migrations local and remote',
        'Pages Git + PR previews when that is a framework site (compat)',
        'wrangler tail; Turnstile verified server-side before D1 INSERT',
        'Workers AI + AI Gateway; RAG with ACL; narrow agent tools',
      ],
      km: [
        'C3 + wrangler login/dev/deploy — a live *.workers.dev URL',
        'wrangler.jsonc + wrangler secret — no keys in git',
        'Choose KV vs D1 vs R2; D1 migrations local and remote',
        'Pages Git + PR previews when that is a framework site (compat)',
        'wrangler tail; Turnstile verified server-side before D1 INSERT',
        'Workers AI + AI Gateway; RAG with ACL; narrow agent tools',
      ],
    },
    keyConcepts: ['Workers', 'C3', 'Wrangler', 'Pages', 'KV', 'D1', 'R2', 'Durable Objects', 'Workers AI', 'AI Gateway', 'Vectorize', 'MCP', 'Agents SDK', 'Sandbox SDK'],
    tools: [
      {
        title: { vi: 'Workers learning path', en: 'Workers learning path', km: 'Workers learning path' },
        description: {
          vi: 'On-ramp chính thức: C3, Wrangler, concepts.',
          en: 'Official on-ramp: C3, Wrangler, concepts.',
          km: 'on-ramp ផ្លូវការ៖ C3, Wrangler, concepts។',
        },
        href: 'https://developers.cloudflare.com/learning-paths/workers/',
      },
      {
        title: { vi: 'Workers get started', en: 'Workers get started', km: 'Workers get started' },
        description: {
          vi: 'Guide Hello World — account, deploy, wrangler dev.',
          en: 'Hello World guide — account, deploy, wrangler dev.',
          km: 'មគ្គុទេសក៍ Hello World — account, deploy, wrangler dev។',
        },
        href: 'https://developers.cloudflare.com/workers/get-started/guide/',
      },
      {
        title: { vi: 'Migrate from Pages', en: 'Migrate from Pages', km: 'Migrate from Pages' },
        description: {
          vi: 'Khi website Git sẵn sàng chuyển sang Workers + tệp tĩnh — đọc, không copy vội.',
          en: 'When a Git site is ready to move to Workers + static assets — read it; do not paste blindly.',
          km: 'ពេល Git site រួចរាល់ផ្លាស់ប្តូរទៅ Workers + static assets — អានវា; កុំចម្លងដោយមិនអាន។',
        },
        href: 'https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/',
      },
      {
        title: { vi: 'Developer Labs (hands-on)', en: 'Developer Labs (hands-on)', km: 'Developer Labs (hands-on)' },
        description: {
          vi: 'Bốn nhóm bài thực hành giúp bạn thử Workers, MCP, Agents SDK và Sandbox SDK ngay trong một dự án nhỏ.',
          en: 'Four guided tracks on this hub: Workers, MCP, Agents SDK, Sandbox SDK — ship a real project.',
          km: 'Four guided tracks on this hub: Workers, MCP, Agents SDK, Sandbox SDK — ship a real project.',
        },
        href: '/tracks/developer-platform/labs/',
      },
    ],
    startHere: {
      intro: {
        vi: 'Tạo bản chạy thử bằng Workers rồi triển khai bằng Wrangler. Nếu đã có website Pages, hãy dùng chính bản xem trước của dự án để thử các thay đổi.',
        en: 'Read each part’s knowledge lesson, then do the lab. A new app uses a Worker. Pages is only for an existing Git site. Do not call AI before the secret lives on the Worker.',
        km: 'អានមេរៀនចំណេះដឹងនៃផ្នែកនីមួយៗមុន រួចធ្វើ lab។ App ថ្មីប្រើ Worker។ Pages សម្រាប់តែ Git site ដែលមានស្រាប់។ កុំហៅ AI មុនពេល secret នៅលើ Worker។',
      },
      checklistTitle: { vi: 'Trước khi chạy C3', en: 'Before you run C3', km: 'មុនពេលអ្នករត់ C3' },
      checklist: {
        vi: [
          'Node.js bản Current, Active hoặc Maintenance (trang cài Wrangler) và npm',
          'Tài khoản Cloudflare (Workers & Pages)',
          'Quyết định: ứng dụng mới (Worker) hay Git website có sẵn (Pages)',
          'Không commit tệp .env có secret; chuẩn bị tên project (my-first-worker)',
          'Nếu sẽ gắn tên miền: zone đã có trên tài khoản (track Application Services)',
        ],
        en: [
          'A Current, Active, or Maintenance Node.js release (Wrangler install page) and npm',
          'A Cloudflare account (Workers & Pages)',
          'Decide: new app (Worker) or existing Git site (Pages)',
          'Do not commit .env secrets; pick a project name (my-first-worker)',
          'If you will attach a domain: a zone already on the account (Application Services track)',
        ],
      km: [
        'Node.js កំណែ Current, Active ឬ Maintenance (ទំព័រដំឡើង Wrangler) និង npm',
        'គណនី Cloudflare (Workers & Pages)',
        'សម្រេច៖ app ថ្មី (Worker) ឬ Git site មានស្រាប់ (Pages)',
        'កុំ commit secret ក្នុង .env; ជ្រើសឈ្មោះ project (my-first-worker)',
        'បើនឹងភ្ជាប់ domain៖ zone មានរួចលើ account (track Application Services)',
      ],
      },
      planNote: {
        vi: 'Số trong bảng lấy từ tài liệu ngày 2026-11-15. Mỗi dòng là một sản phẩm. Với phần lớn sản phẩm, vượt hạn Free thì lời gọi lỗi. R2 cần bật gói R2 qua checkout trong dashboard, và phần vượt hạn mức miễn phí bị tính phí. Giá gói Paid xem trang pricing, không chép ở đây.',
        en: 'The numbers in the table are from the docs on 2026-11-15. Each row is one product. For most products, past a Free cap the call fails. R2 is turned on through an R2 subscription checkout in the dashboard and bills usage above its free tier. Paid prices are on the pricing page, not copied here.',
        km: 'លេខក្នុងតារាងយកពី docs ថ្ងៃ 2026-11-15។ មួយជួរគឺផលិតផលមួយ។ សម្រាប់ផលិតផលភាគច្រើន លើសដែន Free នោះការហៅបរាជ័យ។ R2 ត្រូវបើកតាម checkout ជាវ R2 ក្នុង dashboard ហើយគិតថ្លៃផ្នែកលើស free tier។ តម្លៃ Paid មើលទំព័រ pricing មិនចម្លងនៅទីនេះ។',
      },
      planFootnote: {
        vi: 'Không phải báo giá; đối chiếu Cloudflare Plans / product tài liệu và dashboard. Kiểm tra lần cuối: 2026-11-15.',
        en: 'Not a price quote; check Cloudflare Plans / product docs and the dashboard. Last checked: 2026-11-15.',
        km: 'មិនមែនការដេញថ្លៃ។ ផ្ទៀង Cloudflare Plans / product docs និង dashboard។ ពិនិត្យចុងក្រោយ: 2026-11-15។',
      },
      planRows: [
        { capability: { vi: 'Workers (yêu cầu và CPU)', en: 'Workers (requests and CPU)' }, free: { vi: '100.000 request/ngày, 10 ms CPU', en: '100,000 requests/day, 10 ms CPU' }, paid: { vi: 'Bảng limits: không trần yêu cầu, CPU tới 5 phút. Mức phí trên trang pricing', en: 'Limits table: no request cap, CPU up to 5 min. The fee is on the pricing page' } },
        { capability: { vi: 'KV', en: 'KV' }, free: { vi: '100.000 đọc/ngày, 1.000 ghi/ngày, 1 GB', en: '100,000 reads/day, 1,000 writes/day, 1 GB' }, paid: { vi: 'Hạn mức tháng cao hơn, xem pricing', en: 'Higher monthly allowance, see pricing' } },
        { capability: { vi: 'D1', en: 'D1' }, free: { vi: '5 triệu dòng đọc/ngày, 100.000 dòng ghi/ngày, 5 GB, 10 cơ sở dữ liệu', en: '5 million rows read/day, 100,000 rows written/day, 5 GB, 10 databases' }, paid: { vi: 'Hạn mức tháng cao hơn, xem pricing', en: 'Higher monthly allowance, see pricing' } },
        { capability: { vi: 'R2', en: 'R2' }, free: { vi: '10 GB-tháng, 1 triệu Class A và 10 triệu Class B mỗi tháng. Bật qua checkout gói R2 trong dashboard', en: '10 GB-months, 1 million Class A and 10 million Class B per month. Turned on through the R2 subscription checkout in the dashboard' }, paid: { vi: 'Phần vượt hạn mức miễn phí tính theo dung lượng và thao tác. Xem pricing', en: 'Usage above the free tier is billed on storage and operations. See pricing' } },
        { capability: { vi: 'Pages Functions', en: 'Pages Functions' }, free: { vi: 'Tính vào 100.000 yêu cầu Workers/ngày. File tĩnh không tính', en: 'Counts toward 100,000 Worker requests/day. Static files do not count' }, paid: { vi: 'Cùng cách tính Workers Paid', en: 'Same meter as Workers Paid' } },
        { capability: { vi: 'Workers AI', en: 'Workers AI' }, free: { vi: '10.000 neuron/ngày. Vài mô hình lớn không có trên Free', en: '10,000 neurons/day. A few large models are not on Free' }, paid: { vi: 'Cùng 10.000 neuron/ngày, phần vượt tính phí. Xem pricing', en: 'Same 10,000 neurons/day, usage above that is billed. See pricing' } },
        { capability: { vi: 'AI Gateway', en: 'AI Gateway' }, free: { vi: 'Tính năng lõi (analytics, cache, giới hạn tần suất) miễn phí trên mọi gói', en: 'Core features (analytics, cache, rate limiting) are free on all plans' }, paid: { vi: 'Cùng tính năng lõi. Log theo Workers Logs hoặc Legacy Logs. Quét DLP miễn phí trên mọi gói', en: 'Same core features. Logs follow Workers Logs or Legacy Logs. DLP scanning is free on all plans' } },
        { capability: { vi: 'Durable Objects', en: 'Durable Objects' }, free: { vi: 'Có, chỉ SQLite. 5 triệu dòng đọc/ngày, 100.000 dòng ghi/ngày, 5 GB tổng. Một object ngừng ghi ở 1 GB', en: 'Yes, SQLite only. 5 million rows read/day, 100,000 rows written/day, 5 GB total. One object stops writes at 1 GB' }, paid: { vi: 'SQLite. Backend khóa và giá trị chỉ với tài khoản đã có sẵn. Xem pricing', en: 'SQLite. The key-value backend is only for accounts that already have one. See pricing' } },
        { capability: { vi: 'Queues', en: 'Queues' }, free: { vi: 'Pricing: 10.000 thao tác/ngày, giữ tin 24 giờ. Tutorial khác nói cần Paid để bật — xem dashboard', en: 'Pricing: 10,000 operations/day, 24-hour retention. Another tutorial says Paid is required to enable it. Check the dashboard' }, paid: { vi: '1 triệu thao tác/tháng rồi tính thêm. Giữ tin tới 14 ngày', en: '1 million operations/month, then more. Retention up to 14 days' } },
        { capability: { vi: 'Workflows', en: 'Workflows' }, free: { vi: 'Có. 3.000 step/ngày, CPU 10 ms, yêu cầu dùng chung Workers', en: 'Yes. 3,000 steps/day, 10 ms CPU, requests shared with Workers' }, paid: { vi: 'Hạn mức tháng cao hơn, xem pricing', en: 'Higher monthly allowance, see pricing' } },
        { capability: { vi: 'Hyperdrive', en: 'Hyperdrive' }, free: { vi: '100.000 query/ngày', en: '100,000 queries/day' }, paid: { vi: 'Không trần truy vấn trên bảng pricing', en: 'No query cap on the pricing table' } },
        { capability: { vi: 'Vectorize', en: 'Vectorize' }, free: { vi: 'Không gán gói: một câu nói chỉ Paid, một bảng có dòng Free', en: 'No plan assigned: one sentence says Paid only, a table still has a Free row' }, paid: { vi: 'Xem tài liệu Vectorize và dashboard', en: 'See the Vectorize docs and the dashboard' } },
      ],
    },
    modules: [
      {
        id: 'dp-0',
        title: { vi: 'Phần 0: Kiến trúc và quy trình', en: 'Part 0: Architecture and workflow', km: 'Part 0: Architecture and workflow' },
        description: {
          vi: 'Worker-first cho ứng dụng mới; Pages cho Git website; AI sau lưu trữ và secret.',
          en: 'Worker-first for new apps; Pages for Git sites; AI after storage and secrets.',
          km: 'Worker-first សម្រាប់ app ថ្មី; Pages សម្រាប់ Git site; AI បន្ទាប់ពី storage និង secret។',
        },
        duration: { vi: '~15 phút', en: '~15 min', km: '~15 នាទី' },
        role: 'required',
        lessons: [dpArchitectureLesson],
      },
      {
        id: 'dp-1',
        title: { vi: 'Phần 1: Worker đầu tiên với C3 và Wrangler', en: 'Part 1: First Worker with C3 and Wrangler', km: 'ផ្នែក 1: Worker ដំបូងជាមួយ C3 និង Wrangler' },
        description: {
          vi: 'Account, npm create cloudflare, wrangler login/dev/deploy, rồi secret và wrangler.jsonc.',
          en: 'Account, npm create cloudflare, wrangler login/dev/deploy, then secrets and wrangler.jsonc.',
          km: 'Account, npm create cloudflare, wrangler login/dev/deploy បន្ទាប់មក secret និង wrangler.jsonc។',
        },
        duration: { vi: '~55 phút', en: '~55 min', km: '~55 នាទី' },
        role: 'required',
        lessons: [
          dpWorkerLesson,
          {
            dependsOn: ['dp-k-worker'],
            kind: 'lab-hub',
            duration: { vi: '~25 phút', en: '~25 min' },
            title: { vi: 'C3, wrangler login và deploy Hello World', en: 'C3, wrangler login, and deploy Hello World', km: 'C3, wrangler login និង deploy Hello World' },
            body: {
              vi: 'Hello World, Worker only, TypeScript. Checkpoint: localhost:8787 và *.workers.dev.',
              en: 'Hello World, Worker only, TypeScript. Checkpoint: localhost:8787 and *.workers.dev.',
              km: 'Hello World, Worker only, TypeScript។ Checkpoint: localhost:8787 និង *.workers.dev។',
            },
            hubLink: '/use-cases/build-serverless-app',
          },
          {
            dependsOn: ['dp-k-worker'],
            kind: 'lab-hub',
            duration: { vi: '~30 phút', en: '~30 min' },
            title: { vi: 'wrangler.jsonc, vars và wrangler secret', en: 'wrangler.jsonc, vars, and wrangler secret', km: 'wrangler.jsonc, vars និង wrangler secret' },
            body: {
              vi: 'File config là nguồn sự thật. Đừng để secret trong vars dạng chữ thường. Dùng wrangler secret.',
              en: 'The config file is the source of truth. Do not put a secret in plaintext vars. Use wrangler secret.',
              km: 'ឯកសារ config គឺប្រភពពិត។ កុំដាក់ secret ក្នុង vars អក្សរធម្មតា។ ប្រើ wrangler secret។',
            },
          },
        ],
      },
      {
        id: 'dp-2',
        title: { vi: 'Phần 2: Pages (tương thích Git website)', en: 'Part 2: Pages (Git site compatibility)', km: 'ផ្នែក 2: Pages (ភាពត្រូវគ្នានែ Git site)' },
        description: {
          vi: 'Deploy framework từ Git, preview PR, Functions khi logic gắn website — không phải on-ramp mặc định.',
          en: 'Deploy a framework from Git, PR previews, Functions when logic belongs with the site — not the default on-ramp.',
          km: 'Deploy framework ពី Git, preview PR, Functions ពេល logic ស្ថិតជាមួយ site — មិនមែន on-ramp លំនំាដើម។',
        },
        duration: { vi: '~55 phút', en: '~55 min', km: '~55 នាទី' },
        role: 'recommended',
        lessons: [
          dpPagesLesson,
          {
            dependsOn: ['dp-k-pages'],
            kind: 'lab-hub',
            duration: { vi: '~30 phút', en: '~30 min' },
            title: { vi: 'Pages từ Git: build command và output dist', en: 'Pages from Git: build command and dist output', km: 'Pages ពី Git: build command និង output dist' },
            body: {
              vi: 'Connect Git, npm run build, output dist. Preview mỗi PR. Đọc guide migrate sang Workers khi sẵn sàng.',
              en: 'Connect Git, npm run build, output dist. Preview per PR. Read the migrate-to-Workers guide when ready.',
              km: 'Connect Git, npm run build, output dist។ Preview ក្នុងមួយ PR។ អានមគ្គុទេសក៍ migrate-to-Workers ពេលរួចរាល់។',
            },
            hubLink: '/use-cases/deploy-static-site',
          },
          {
            dependsOn: ['dp-k-pages'],
            kind: 'lab-hub',
            duration: { vi: '~25 phút', en: '~25 min' },
            title: { vi: 'Pages Functions /api/* và khi nào tách Worker', en: 'Pages Functions /api/* and when to split a Worker', km: 'Pages Functions /api/* និងពេលណាត្រូវបំបែក Worker' },
            body: {
              vi: 'Cùng Workers runtime. Tách Worker khi service không gắn UI tĩnh.',
              en: 'Same Workers runtime. Split a Worker when the service is not tied to static UI.',
              km: 'runtime Workers ដូចគ្នា។ បំបែក Worker ពេល service មិនចងភ្ជាប់នឹង UI ឋិតិវន្ត។',
            },
          },
        ],
      },
      {
        id: 'dp-3',
        title: { vi: 'Phần 3: Chọn lưu trữ đúng', en: 'Part 3: Pick the right storage', km: 'ផ្នែក 3: ជ្រើសរើស storage ត្រឹមត្រូវ' },
        description: {
          vi: 'KV, D1 và R2 — khi nào dùng cái nào.',
          en: 'KV, D1, and R2 — when to use each.',
          km: 'KV, D1 និង R2 — ពេលប្រើមួយណា។',
        },
        duration: { vi: '~75 phút', en: '~75 min', km: '~75 នាទី' },
        role: 'required',
        lessons: [
          dpStorageLesson,
          {
            dependsOn: ['dp-k-storage'],
            kind: 'lab-hub',
            duration: { vi: '~25 phút', en: '~25 min' },
            title: { vi: 'KV cho config và cache nhẹ', en: 'KV for config and light cache', km: 'KV សម្រាប់ config និង cache ស្រាល' },
            body: {
              vi: 'Lưu feature flags, phiên token ngắn, giới hạn tần suất counter. Không dùng KV cho giao dịch tài chính cần consistency cao.',
              en: 'Store feature flags, short session tokens, rate limit counters. Avoid KV for financial transactions needing strong consistency.',
              km: 'រក្សាទុក feature flag, session token ខ្លី, កុងទ័រ rate limit។ ជៀស KV សម្រាប់ប្រតិបត្តិការហិរញ្ញវត្ថុដែលត្រូវការ consistency រឹងមំា។',
            },
            hubLink: '/glossary',
          },
          {
            dependsOn: ['dp-k-storage'],
            kind: 'lab-hub',
            duration: { vi: '~30 phút', en: '~30 min' },
            title: { vi: 'D1 cho dữ liệu có schema', en: 'D1 for structured data', km: 'D1 សម្រាប់ទិន្នន័យមានរចនាសម្ព័ន្ធ' },
            body: {
              vi: 'Workshop signup, bài kiểm tra results, người dùng preferences — bảng SQL nhỏ. Chạy migration với `wrangler d1 migrations`.',
              en: 'Workshop signups, quiz results, user prefs — small SQL tables. Run migrations with `wrangler d1 migrations`.',
              km: 'ការចុះឈ្មោះ workshop, លទ្ធផល quiz, preference អ្នកប្រើ — តារាង SQL តូច។ រត់ migration ដោយ `wrangler d1 migrations`។',
            },
          },
          {
            dependsOn: ['dp-k-storage'],
            kind: 'lab-hub',
            duration: { vi: '~20 phút', en: '~20 min' },
            title: { vi: 'R2 cho tệp và tài liệu', en: 'R2 for files and assets', km: 'R2 សម្រាប់ឯកសារ និង asset' },
            body: {
              vi: 'PDF, slides, upload người dùng — kho lưu trữ đối tượng. Có thể phục vụ public hoặc signed URL sau này.',
              en: 'PDFs, slides, user uploads — object storage. Serve public or via signed URLs later.',
              km: 'PDF, slide, upload អ្នកប្រើ — object storage។ បម្រើសាធារណៈ ឬតាម signed URL ក្រោយ។',
            },
          },
        ],
      },
      {
        id: 'dp-4',
        title: { vi: 'Phần 4: Vận hành và bước tiếp', en: 'Part 4: Operate and level up', km: 'ផ្នែក 4: ដំណើរការ និង ឡើងកម្រិត' },
        description: {
          vi: 'Analytics, bảo vệ biểu mẫu, và hướng AI.',
          en: 'Analytics, form protection, and AI next steps.',
          km: 'Analytics, ការពារ form និងជំហាន AI ក្រោយ។',
        },
        duration: { vi: '~45 phút', en: '~45 min', km: '~45 នាទី' },
        role: 'recommended',
        lessons: [
          dpOperateLesson,
          {
            dependsOn: ['dp-k-operate'],
            kind: 'lab-hub',
            duration: { vi: '~20 phút', en: '~20 min' },
            title: { vi: 'Web Analytics và log Workers', en: 'Web Analytics and Worker logs', km: 'Web Analytics និង log Worker' },
            body: {
              vi: 'Bật Cloudflare Web Analytics cho lưu lượng. Dùng `wrangler tail` hoặc observability khi tìm lỗi API.',
              en: 'Enable Cloudflare Web Analytics for traffic. Use `wrangler tail` or observability when debugging APIs.',
              km: 'បើក Cloudflare Web Analytics សម្រាប់ traffic។ ប្រើ `wrangler tail` ឬ observability ពេល debug API។',
            },
          },
          {
            dependsOn: ['dp-k-operate'],
            kind: 'lab-hub',
            duration: { vi: '~25 phút', en: '~25 min' },
            title: { vi: 'Turnstile cho form public', en: 'Turnstile for public forms', km: 'Turnstile សម្រាប់ form សាធារណៈ' },
            body: {
              vi: 'Chống bot trên đăng ký workshop, contact biểu mẫu. Verify token phía máy chủ trước khi ghi D1.',
              en: 'Stop bots on workshop signup and contact forms. Verify tokens server-side before writing to D1.',
              km: 'បញ្ឈប់ bot លើការចុះឈ្មោះ workshop និង form ទំនាក់ទំនង។ ផ្ទៀងផ្ទាត់ token ខាង server មុនពេលសរសេរទៅ D1។',
            },
            hubLink: '/workshop',
          },
        ],
      },
      {
        id: 'dp-5',
        title: { vi: 'Phần 5: AI trên Developer Platform', en: 'Part 5: AI on the Developer Platform', km: 'ផ្នែក 5: AI លើ Developer Platform' },
        description: {
          vi: 'Từ suy luận đầu tiên đến AI security, RAG và agent có tools/skills.',
          en: 'From first inference to AI security, RAG, and agents with tools and skills.',
          km: 'ពី inference ដំបូងទៅសុវត្ថិភាព AI, RAG និង agent ដែលមាន tool និង skill។',
        },
        duration: { vi: '~110 phút', en: '~110 min', km: '~110 នាទី' },
        role: 'recommended',
        lessons: [
          dpAiLesson,
          {
            dependsOn: ['dp-k-ai'],
            kind: 'lab-hub',
            duration: { vi: '~25 phút', en: '~25 min' },
            title: { vi: 'Inference đầu tiên với Workers AI', en: 'First inference with Workers AI', km: 'inference ដំបូងជាមួយ Workers AI' },
            body: {
              vi: 'Thêm liên kết Workers AI vào Worker, gọi mô hình phía máy chủ rồi chỉ trả phần kết quả mà người dùng cần xem.',
              en: 'Add an AI binding to a Worker, call a model server-side, and return a minimal response. Start with one clear task before adding a chat UI or multiple providers.',
              km: 'បន្ថែម AI binding ទៅ Worker, ហៅ model ខាង server ហើយត្រឡប់ response តិចបំផុត។ ចាប់ផ្តើមដោយ task ច្បាស់មួយមុនពេលបន្ថែម chat UI ឬ provider ច្រើន។',
            },
            hubLink: '/use-cases/build-ai-applications',
          },
          {
            dependsOn: ['dp-k-ai'],
            kind: 'lab-hub',
            duration: { vi: '~25 phút', en: '~25 min' },
            title: { vi: 'Adopt AI có kiểm soát với AI Gateway', en: 'Adopt AI deliberately with AI Gateway', km: 'ប្រើ AI ដោយចេតនាជាមួយ AI Gateway' },
            body: {
              vi: 'Gọi mô hình qua AI Gateway để đo thời gian chờ và theo dõi lỗi. Chỉ dùng lại câu trả lời đã lưu khi nội dung và quyền truy cập cho phép.',
              en: 'Place AI Gateway between your app and model providers to observe requests, cache where appropriate, and change providers without exposing credentials in the client.',
              km: 'ដាក់ AI Gateway ចន្លោះ app និង model provider ដើម្បីសង្កេត request, cache នៅកន្លែងសមស្រប និងផ្លាស់ប្តូរ provider ដោយមិនលាតត្រដាង credential នៅ client។',
            },
          },
          {
            dependsOn: ['dp-k-ai'],
            kind: 'lab-hub',
            duration: { vi: '~20 phút', en: '~20 min' },
            title: { vi: 'Baseline bảo mật cho ứng dụng AI', en: 'AI application security baseline', km: 'baseline សុវត្ថិភាពកម្មវិធី AI' },
            body: {
              vi: 'Lưu khóa bằng Workers Secrets. Kiểm tra danh tính và giới hạn tần suất trước khi gọi mô hình để tránh phát sinh chi phí ngoài dự kiến.',
              en: 'Keep keys in Worker secrets, authenticate users before AI endpoints, rate-limit input, validate tool input, and apply guardrails to sensitive data and responses.',
              km: 'រក្សា key ក្នុង Worker secret, ផ្ទៀងផ្ទាត់អ្នកប្រើមុន endpoint AI, rate-limit input, validate tool input និងអនុវត្ត guardrail លើទិន្នន័យ និង response រសើប។',
            },
            hubLink: '/cheatsheets/ai-protection-portfolio#ai-gateway',
          },
          {
            dependsOn: ['dp-k-ai'],
            kind: 'lab-hub',
            duration: { vi: '~40 phút', en: '~40 min' },
            title: { vi: 'RAG với Vectorize và lưu trữ', en: 'RAG with Vectorize and storage', km: 'RAG ជាមួយ Vectorize និង storage' },
            body: {
              vi: 'Khi thêm tài liệu, lưu tệp gốc trong R2 và đưa các véc-tơ biểu diễn nội dung vào Vectorize. Khi người dùng hỏi, chỉ tìm trong tài liệu họ có quyền đọc.',
              en: 'Separate ingestion from queries: store documents in R2, create embeddings in Vectorize, and retrieve sourced context before calling the model. Do not treat vector search as data authorization.',
              km: 'បំបែក ingestion ពី query៖ រក្សាទុកឯកសារក្នុង R2, បង្កើត embedding ក្នុង Vectorize ហើយទាញ context មានប្រភពមុនពេលហៅ model។ កុំចាត់ vector search ជាការអនុញ្ញាតទិន្នន័យ។',
            },
          },
          {
            dependsOn: ['dp-k-ai'],
            kind: 'lab-hub',
            duration: { vi: '~35 phút', en: '~35 min' },
            title: { vi: 'Agents: công cụ, skills và quyền hạn tối thiểu', en: 'Agents: tools, skills, and least privilege', km: 'Agent៖ tool, skill និង least privilege' },
            body: {
              vi: 'Dùng Agents SDK khi cần nhớ từng cuộc trò chuyện. Khai báo rõ tham số mỗi công cụ nhận và kiểm tra quyền ở máy chủ trước khi thực hiện.',
              en: 'Use the Agents SDK for state and sessions when needed. Give every tool a clear input schema, server-side authorization, and narrow scope; skills are versioned guidance and knowledge, not secret access.',
              km: 'ប្រើ Agents SDK សម្រាប់ state និង session ពេលត្រូវការ។ ផ្តល់ឱ្យ tool រាល់មួយនូវ input schema ច្បាស់, authorization ខាង server និង scope តូចចង្អៀត; skill គឺណែនាំ និងចំណេះដឹងមាន version មិនមែនជាការចូល secret។',
            },
          },
        ],
      },
      {
        id: 'dp-6',
        title: { vi: 'Phần 6: Durable Objects, Queues, Workflows, Hyperdrive', en: 'Part 6: Durable Objects, Queues, Workflows, Hyperdrive', km: 'ផ្នែក 6: Durable Objects, Queues, Workflows, Hyperdrive' },
        description: {
          vi: 'Optional — chọn đúng một sản phẩm sau khi Worker và lưu trữ đã ổn. Cả bốn đều có mức Free có hạn. Xem dashboard trước khi bật.',
          en: 'Optional — pick exactly one product after the Worker and storage are stable. All four have a limited Free allowance. Check the dashboard before you turn one on.',
          km: 'ស្រេចចិត្ត — ជ្រើសរើសផលិតផលតែមួយបន្ទាប់ពី Worker + storage មានស្ថិរភាព។ ជាញឹកញាប់ត្រូវការ Workers Paid។',
        },
        duration: { vi: '~30 phút', en: '~30 min', km: '~30 នាទី' },
        role: 'optional',
        lessons: [
          dpStatefulLesson,
          {
            dependsOn: ['dp-k-stateful'],
            kind: 'lab-hub',
            duration: { vi: '~30 phút', en: '~30 min' },
            title: { vi: 'Khi nào thêm DO, Queue, Workflow hoặc Hyperdrive', en: 'When to add DO, Queue, Workflow, or Hyperdrive', km: 'ពេលណាត្រូវបន្ថែម DO, Queue, Workflow, ឬ Hyperdrive' },
            body: {
              vi: 'DO: trạng thái theo object. Queues: việc nền. Workflows: pipeline dài. Hyperdrive: Postgres/MySQL bên ngoài — không thay D1.',
              en: 'DO: per-object state. Queues: background work. Workflows: long pipelines. Hyperdrive: external Postgres/MySQL — not a D1 replacement.',
              km: 'DO៖ state តាម object។ Queues៖ ការងារផ្ទៃក្រោយ។ Workflows៖ pipeline វែង។ Hyperdrive៖ Postgres/MySQL ខាងក្រៅ — មិនមែនជំនួស D1។',
            },
          },
        ],
      },
      {
        id: 'dp-7',
        title: { vi: 'Phần 7: Tham chiếu — golden rules và sổ tay', en: 'Part 7: Reference — golden rules and runbook', km: 'ផ្នែក 7: ឯកសារយោង — golden rules និង runbook' },
        description: {
          vi: '10 rule và lệnh wrangler / path dashboard khi đã hiểu luồng.',
          en: '10 rules and wrangler commands / dashboard paths once you know the flow.',
          km: '10 rules និង wrangler commands / dashboard paths ពេលអ្នកដឹង flow រួច។',
        },
        duration: { vi: 'Tham chiếu', en: 'Reference', km: 'ឯកសារយោង' },
        role: 'reference',
        lessons: [
          {
            kind: 'reference',
            prerequisites: ['dp-6-l1'],
            duration: { vi: '~15 phút', en: '~15 min' },
            title: { vi: '10 golden rules Developer Platform', en: '10 Developer Platform golden rules', km: '10 golden rules Developer Platform' },
            body: {
              vi: 'Worker-first; secret qua wrangler secret; chọn storage đúng; verify Turnstile; vector ≠ ACL.',
              en: 'Worker-first; secrets via wrangler secret; pick storage correctly; verify Turnstile; vectors ≠ ACL.',
              km: 'Worker-first; secrets តាម wrangler secret; ជ្រើស storage ឲ្យត្រឹមត្រូវ; verify Turnstile; vectors ≠ ACL។',
            },
          },
          {
            kind: 'reference',
            prerequisites: ['dp-7-l1'],
            title: { vi: 'Sổ tay lệnh (C3 / wrangler / Pages)', en: 'Command runbook (C3 / wrangler / Pages)', km: 'Command runbook (C3 / wrangler / Pages)' },
            duration: { vi: '~10 phút', en: '~10 min', km: '~10 នាទី' },
            body: {
              vi: 'create cloudflare → login/dev/deploy → secret put → kv/d1/r2 → tail → Pages Git dist.',
              en: 'create cloudflare → login/dev/deploy → secret put → kv/d1/r2 → tail → Pages Git dist.',
              km: 'create cloudflare → login/dev/deploy → secret put → kv/d1/r2 → tail → Pages Git dist.',
            },
          },
        ],
      },
    ],
    recommendedSequence: {
      vi: [
        'Đọc kiến trúc: ứng dụng mới = Worker; Git website = Pages',
        'C3 Hello World, wrangler login/dev/deploy — *.workers.dev',
        'wrangler.jsonc + wrangler secret (không để key trong biến chữ thường)',
        'Chọn KV / D1 / R2; apply migration D1 local và remote',
        'Nếu có framework Git: Pages + preview; Functions chỉ khi gắn website',
        'wrangler tail; Turnstile siteverify trước ghi D1',
        'Workers AI một task; AI Gateway; RAG/agent khi boundary rõ',
        'Thực hành labs.cloudflare.dev: Workers (01) → MCP (02) → Agents (03) → Sandbox (04)',
        'Optional: một trong DO / Queues / Workflows / Hyperdrive',
      ],
      en: [
        'Read the architecture: new app = Worker; Git site = Pages',
        'C3 Hello World, wrangler login/dev/deploy — *.workers.dev',
        'wrangler.jsonc + wrangler secret (no plaintext variable for a key)',
        'Choose KV / D1 / R2; apply D1 migrations local and remote',
        'If you have a Git framework: Pages + preview; Functions only when tied to the site',
        'wrangler tail; Turnstile siteverify before D1 writes',
        'Workers AI one task; AI Gateway; RAG/agent when boundaries are clear',
        'Practice on labs.cloudflare.dev: Workers (01) → MCP (02) → Agents (03) → Sandbox (04)',
        'Optional: one of DO / Queues / Workflows / Hyperdrive',
      ],
      km: [
        'Read the architecture: new app = Worker; Git site = Pages',
        'C3 Hello World, wrangler login/dev/deploy — *.workers.dev',
        'wrangler.jsonc + wrangler secret (no plaintext variable for a key)',
        'Choose KV / D1 / R2; apply D1 migrations local and remote',
        'If you have a Git framework: Pages + preview; Functions only when tied to the site',
        'wrangler tail; Turnstile siteverify before D1 writes',
        'Workers AI one task; AI Gateway; RAG/agent when boundaries are clear',
        'Practice on labs.cloudflare.dev: Workers (01) → MCP (02) → Agents (03) → Sandbox (04)',
        'Optional: one of DO / Queues / Workflows / Hyperdrive',
      ],
    },
    relatedUseCases: [
      { href: '/use-cases/build-serverless-app/', label: { vi: 'Xây ứng dụng serverless', en: 'Build a serverless app', km: 'បង្កើត serverless app' } },
      { href: '/use-cases/deploy-static-site/', label: { vi: 'Deploy static site', en: 'Deploy static site', km: 'ដាក់ពង្រាយ static site' } },
      { href: '/use-cases/build-ai-applications/', label: { vi: 'Xây ứng dụng AI', en: 'Build AI applications', km: 'បង្កើតកម្មវិធី AI' } },
    ],
    commonMistakes: {
      vi: [
        {
          title: 'Sai thư mục build output trên Pages',
          detail: 'Astro dùng `dist`, Create React App dùng `build` — sai output khiến website trắng hoặc 404. Kiểm tra build log trước khi merge.',
        },
        {
          title: 'Chọn nhầm lưu trữ (KV cho dữ liệu quan hệ)',
          detail: 'KV không phù hợp giao dịch cần consistency. Dùng D1 cho bảng SQL; R2 cho tệp; KV cho flags/config.',
        },
        {
          title: 'Secret/API key lộ ở client',
          detail: 'Đừng để secret trong biến chữ thường hoặc trong tệp build. Token Turnstile và credential cơ sở dữ liệu phải là secret trên Function hoặc Worker.',
        },
        {
          title: 'Không verify Turnstile phía máy chủ',
          detail: 'Chỉ embed widget chưa đủ — attacker gửi POST trực tiếp tới API. Luôn verify token trước khi ghi D1.',
        },
        {
          title: 'Bỏ qua observability khi tìm lỗi edge',
          detail: 'Worker/Pages Function lỗi khó thấy trên server truyền thống. Dùng `wrangler tail`, nhật ký và lỗi handling rõ ràng.',
        },
        {
          title: 'App mới bắt đầu bằng Pages Functions',
          detail: 'Lối vào là C3 + Worker. Pages Functions hợp website Git hiện có (như hub này), không phải khuôn API mới.',
        },
      ],
      en: [
        {
          title: 'Wrong Pages build output directory',
          detail: 'Astro uses `dist`, CRA uses `build` — wrong output causes blank sites or 404s. Check build logs before merging.',
        },
        {
          title: 'Wrong storage choice (KV for relational data)',
          detail: 'KV is wrong for consistency-critical transactions. Use D1 for SQL tables; R2 for files; KV for flags/config.',
        },
        {
          title: 'Secrets/API keys exposed in the client',
          detail: 'Do not put a secret in a plaintext variable or in the build. Turnstile tokens and database credentials must be secrets on the Function or Worker.',
        },
        {
          title: 'No server-side Turnstile verification',
          detail: 'Embedding the widget is not enough — attackers POST directly to your API. Always verify tokens before writing to D1.',
        },
        {
          title: 'Skipping observability when debugging edge code',
          detail: 'Worker/Pages Function errors are invisible like traditional servers. Use `wrangler tail`, logs, and explicit error handling.',
        },
        {
          title: 'Starting a new app with Pages Functions',
          detail: 'The on-ramp is C3 + Worker. Pages Functions fit existing Git sites (like this hub), not a new API template.',
        },
      ],
      km: [
        {
          title: 'Wrong Pages build output directory',
          detail: 'Astro uses `dist`, CRA uses `build` — wrong output causes blank sites or 404s. Check build logs before merging.',
        },
        {
          title: 'Wrong storage choice (KV for relational data)',
          detail: 'KV is wrong for consistency-critical transactions. Use D1 for SQL tables; R2 for files; KV for flags/config.',
        },
        {
          title: 'Secrets/API keys exposed in the client',
          detail: 'Do not put a secret in a plaintext variable or in the build. Turnstile tokens and database credentials must be secrets on the Function or Worker.',
        },
        {
          title: 'No server-side Turnstile verification',
          detail: 'Embedding the widget is not enough — attackers POST directly to your API. Always verify tokens before writing to D1.',
        },
        {
          title: 'Skipping observability when debugging edge code',
          detail: 'Worker/Pages Function errors are invisible like traditional servers. Use `wrangler tail`, logs, and explicit error handling.',
        },
        {
          title: 'Starting a new app with Pages Functions',
          detail: 'The on-ramp is C3 + Worker. Pages Functions fit existing Git sites (like this hub), not a new API template.',
        },
      ],
    },
    cta: { href: '/use-cases/developer-platform', label: { vi: 'Tình huống Developer Platform', en: 'Developer Platform use cases', km: 'ករណីប្រើប្រាស់ Developer Platform' } },
  },
  {
    slug: 'cloudflare-one',
    title: { vi: 'Cloudflare One', en: 'Cloudflare One' },
    headline: {
      vi: 'Từ lần đăng nhập đầu tiên đến kết nối cả chi nhánh',
      en: 'Deploy Zero Trust module by module: identity, devices, ZTNA, Gateway, DLP, AI, and Cloudflare WAN',
    },
    promise: {
      vi: 'Thử cấp quyền vào một ứng dụng nội bộ rồi mở rộng sang thiết bị, dịch vụ đám mây và mạng văn phòng.',
      en: 'Secure users, access, SaaS, and networks — follow along from account to go-live.',
    },
    description: {
      vi: 'Giả sử nhóm của bạn cần mở một ứng dụng nội bộ từ nhà. Bạn sẽ kết nối hệ thống đăng nhập, đăng ký thiết bị và thử chính sách với một nhóm nhỏ trước khi mở rộng sang các chi nhánh.',
      en: 'A Zero Trust / SASE path aligned with the Cloudflare One onboarding guide: account, identity, Cloudflare One Client, Access (ZTNA), Gateway, DLP, AI controls, and (optionally) Cloudflare WAN. Work in order — each module builds on the last. Pilot → validate → expand; stopping after any module still leaves something useful.',
    },
    whoIsThisFor: {
      vi: 'Dành cho người quản lý tài khoản, thiết bị, mạng và quyền truy cập của nhân viên hoặc đối tác.',
      en: 'IT admins, security, identity, or founders securing employees, remote work, SaaS, and internal apps — replacing VPN or adding SWG/DLP. No prior Cloudflare experience required.',
    },
    mentalModel: {
      vi: 'Cloudflare One nhận kết nối từ thiết bị hoặc mạng chi nhánh. Tùy đường truy cập, chính sách có thể dựa trên danh tính, tình trạng thiết bị và đích đến để quyết định có cho phép kết nối hay không.',
      en: 'User/device (or a Cloudflare WAN site) → Cloudflare edge: (1) Identity (2) Posture (3) Access/ZTNA (4) Gateway (5) DLP (6) AI controls → Internet / SaaS / private app (via Tunnel). Check every request; no full-network access like VPN.',
    },
    outcomes: {
      vi: [
        'Tạo tổ chức Cloudflare One, chọn team name (URL đăng nhập) và break-glass admin',
        'Kết nối IdP (Entra ID / Okta / Google), kiểm tra group claims và bật MFA',
        'Enroll Cloudflare One Client (WARP), cấu hình thiết bị profile và posture',
        'Publish ứng dụng nội bộ đầu tiên bằng Tunnel + Access — không mở inbound firewall',
        'Bật Gateway theo lớp DNS → Network → HTTP/TLS; Shadow IT và RBI khi sẵn sàng',
        'Pilot DLP log-only rồi enforce; quản trị AI (không cấm mù) gồm MCP và AI Gateway',
      ],
      en: [
        'Create a Cloudflare One organization, lock in the team name (login URL), and keep a break-glass admin',
        'Connect an IdP (Entra ID / Okta / Google), verify group claims, and require MFA',
        'Enroll the Cloudflare One Client (WARP), configure device profiles, and add posture checks',
        'Publish a first private app with Tunnel + Access — no inbound firewall ports',
        'Roll out Gateway in layers: DNS → Network → HTTP/TLS; add Shadow IT and RBI when ready',
        'Pilot DLP in log-only then enforce; govern AI (do not blind-ban) including MCP and AI Gateway',
      ],
    },
    keyConcepts: [
      'Zero Trust',
      'ZTNA',
      'Identity provider',
      'Cloudflare One Client',
      'Device posture',
      'Cloudflare Tunnel',
      'SWG',
      'Gateway',
      'Browser Isolation',
      'CASB',
      'DLP',
      'AI controls',
      'MCP portals',
      'AI Gateway',
      'Cloudflare WAN',
    ],
    tools: [
      {
        title: { vi: 'Hướng dẫn thiết lập ban đầu Zero Trust (follow-along)', en: 'Zero Trust onboarding guide (follow-along)' },
        description: {
          vi: 'Làm từng bước từ thiết lập tài khoản, đăng nhập và đăng ký thiết bị đến bảo vệ ứng dụng nội bộ, truy cập web và dữ liệu.',
          en: 'Click-by-click modules: account, identity, devices, ZTNA, Gateway, DLP, AI, and Cloudflare WAN. Vietnamese available. Community guide — not an official Cloudflare publication.',
        },
        href: 'https://zerotrust.cfsase.workers.dev/',
      },
      {
        title: { vi: 'Configuration runbook', en: 'Configuration runbook' },
        description: {
          vi: 'Bảng tham chiếu nhanh: đường dẫn dashboard, field và giá trị mẫu cho từng mô-đun khi bạn đã hiểu luồng.',
          en: 'Quick reference: dashboard paths, fields, and sample values for each module once you know the flow.',
        },
        href: 'https://zerotrust.cfsase.workers.dev/configuration-runbook.html',
      },
      {
        title: { vi: 'Best-practice guide', en: 'Best-practice guide' },
        description: {
          vi: 'Thứ tự triển khai, 10 golden rules, và chiến lược pilot → validate → expand cho từng phase.',
          en: 'Rollout order, 10 golden rules, and the pilot → validate → expand strategy for each phase.',
        },
        href: 'https://zerotrust.cfsase.workers.dev/best-practice-guide.html',
      },
    ],
    startHere: {
      intro: {
        vi: 'Chọn tên nhóm và một ứng dụng thử nghiệm. Kiểm tra cả trường hợp được phép lẫn bị từ chối trước khi áp dụng cho nhiều người hơn.',
        en: 'Read each part’s knowledge lesson, then do the lab. Pick the team name and the pilot group before you click through the dashboard. Stopping after one part still leaves something you can use.',
        km: 'អានមេរៀនចំណេះដឹងនៃផ្នែកនីមួយៗមុន រួចធ្វើ lab។ ជ្រើស team name និងក្រុម pilot មុនពេលចុច dashboard។ បញ្ឈប់បន្ទាប់ពីផ្នែកមួយ នៅតែមានអ្វីប្រើបាន។',
      },
      checklistTitle: { vi: 'Trước khi tạo tổ chức', en: 'Before you create the organization', km: 'មុនពេលបង្កើតអង្គភាព' },
      checklist: {
        vi: [
          'Email công việc nhận được thư, và bật 2FA cho admin',
          'Quyền admin trên IdP (Entra ID, Okta hoặc Google) khi tới phần đăng nhập',
          'Team name ngắn. Nó thành https://<team>.cloudflareaccess.com',
          'Nhóm thử nghiệm 5–25 người và một ứng dụng nội bộ đầu tiên',
          'Sẵn sàng nhập payment details. Gói Free vẫn cần bước này và không bị tính phí',
        ],
        en: [
          'A work email that can receive mail, and 2FA on for the admin',
          'Admin on the IdP (Entra ID, Okta, or Google) when you reach login',
          'A short team name. It becomes https://<team>.cloudflareaccess.com',
          'A pilot of 5–25 people and one first private app',
          'Ready to enter payment details. The Free plan still needs this step and you are not charged',
        ],
        km: [
          'អ៊ីមែលការងារដែលទទួលសំបុត្របាន និងបើក 2FA សម្រាប់ admin',
          'សិទ្ធិ admin លើ IdP (Entra ID, Okta ឬ Google) ពេលដល់ផ្នែកចូល',
          'Team name ខ្លី។ វាក្លាយជា https://<team>.cloudflareaccess.com',
          'ក្រុម pilot 5–25 នាក់ និង app ខាងក្នុងដំបូងមួយ',
          'រួចរាល់បញ្ចូល payment details។ គម្រោង Free នៅតែត្រូវការជំហាននេះ ហើយមិនគិតថ្លៃ',
        ],
      },
      planNote: {
        vi: 'Số và câu trong bảng lấy từ tài liệu ngày 2026-11-14. Ô không có câu trích thì để trống ý “xem dashboard”, không bịa hạn mức. Đây không phải báo giá.',
        en: 'The sentences in the table come from the docs on 2026-11-14. A cell without a quote says to check the dashboard. Nothing here is a price quote.',
        km: 'ប្រយោគក្នុងតារាងយកពី docs ថ្ងៃ 2026-11-14។ ប្រអប់គ្មានសម្រង់ នោះសុំមើល dashboard។ នេះមិនមែនការដេញថ្លៃ។',
      },
      planFootnote: {
        vi: 'Không phải báo giá. Đối chiếu product tài liệu và dashboard. Kiểm tra lần cuối: 2026-11-14.',
        en: 'Not a price quote. Check the product docs and the dashboard. Last checked: 2026-11-14.',
        km: 'មិនមែនការដេញថ្លៃ។ ផ្ទៀង product docs និង dashboard។ ពិនិត្យចុងក្រោយ: 2026-11-14។',
      },
      planRows: [
        {
          capability: { vi: 'Tổ chức Zero Trust', en: 'Zero Trust organization' },
          free: { vi: 'Chọn gói và nhập payment details. Free không bị tính phí', en: 'Select a plan and enter payment details. Free is not charged' },
          paid: { vi: 'Pay-as-you-go hoặc Contract. Xem trang plans', en: 'Pay-as-you-go or Contract. See the plans page' },
        },
        {
          capability: { vi: 'DLP', en: 'DLP' },
          free: { vi: 'Hai profile sẵn: Financial Information, và Social Security, Insurance, Tax, and Identifier Numbers', en: 'Two predefined profiles: Financial Information, and Social Security, Insurance, Tax, and Identifier Numbers' },
          paid: { vi: 'Bộ đầy đủ là add-on của Zero Trust Enterprise', en: 'The full set is an add-on to Zero Trust Enterprise' },
        },
        {
          capability: { vi: 'Browser Isolation', en: 'Browser Isolation' },
          free: { vi: 'Trang sản phẩm không nói có trên Free', en: 'The product page does not say it is included on Free' },
          paid: { vi: 'Add-on của Pay-as-you-go và Enterprise', en: 'Add-on to Pay-as-you-go and Enterprise' },
        },
        {
          capability: { vi: 'Cloudflare WAN', en: 'Cloudflare WAN' },
          free: { vi: 'Không. Sản phẩm Enterprise-only', en: 'No. The product is Enterprise-only' },
          paid: { vi: 'Enterprise-only. Liên hệ Cloudflare', en: 'Enterprise-only. Contact Cloudflare' },
        },
        {
          capability: { vi: 'Số chỗ ngồi', en: 'Seats' },
          free: { vi: 'Không chép số. Một seat bị dùng khi người dùng đăng nhập hoặc enroll client', en: 'No number copied here. A seat is used when a user signs in or enrolls the client' },
          paid: { vi: 'Xem trang plans và dashboard', en: 'See the plans page and the dashboard' },
        },
      ],
    },
    modules: [
      {
        id: 'c1-1',
        title: { vi: 'Phần 1: Kiến trúc và tài khoản', en: 'Part 1: Architecture and account' },
        description: {
          vi: 'Bức tranh SASE, danh sách kiểm tra trước khi bắt đầu, tạo tổ chức Cloudflare One và quản trị admin least-privilege.',
          en: 'The SASE picture, pre-start checklist, creating the Cloudflare One organization, and least-privilege admins.',
        },
        duration: { vi: '~50 phút', en: '~50 min' },
        role: 'required',
        lessons: [
          c1ArchitectureLesson,
          c1AccountLesson,
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-account'],
            title: { vi: 'Tạo tài khoản, team name và Cloudflare One', en: 'Create the account, team name, and Cloudflare One' },
            body: {
              vi: 'Tạo tài khoản trên dash.cloudflare.com, xác minh email và bật xác thực hai bước cho quản trị viên. Mở Zero Trust và chọn tên đại diện cho tổ chức.',
              en: 'Sign up at dash.cloudflare.com, verify email, and enable admin 2FA. Open Zero Trust, pick a team name (it becomes `https://<team>.cloudflareaccess.com`) and a plan. You can change the team name later, but you must update the IdP and the client. Cloudflare is the default IdP; Restrict to account members, then test login at the team domain.',
            },
            tip: {
              vi: 'Chọn gói phù hợp rồi xem các yêu cầu thanh toán hiện trên màn hình. Kiểm tra số người dùng dự kiến và chi phí trước khi xác nhận.',
              en: 'Select a plan and enter payment details. The Zero Trust Free plan still needs that step, and you are not charged. A domain is not required to start.',
            },
            hubLink: '/glossary',
          },
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-account'],
            title: { vi: 'Admin, vai trò và break-glass', en: 'Admins, roles, and break-glass' },
            body: {
              vi: 'Chỉ cấp vai trò quản trị cho người cần thay đổi cấu hình. Nhân viên sử dụng ứng dụng cần được phép đăng ký thiết bị và truy cập đúng dịch vụ.',
              en: 'Admins get account roles; employees using the service only need enrollment + Access policies — not an account role. Invite at least two Super Admins, use narrower roles for daily work, and keep Cloudflare login / OTP as break-glass if Access ever wraps the dashboard. Prefer account-owned API tokens with expiry; review audit logs after every admin change.',
            },
            tip: {
              vi: 'Nếu gắn Access lên chính dashboard admin, danh tính break-glass phải luôn thỏa chính sách — nếu không một rule sai khóa cả nhóm.',
              en: 'If you put Access in front of the admin dashboard, the break-glass identity must always satisfy that policy — otherwise a bad rule locks everyone out.',
            },
          },
        ],
      },
      {
        id: 'c1-2',
        title: { vi: 'Phần 2: Identity nhà cung cấp', en: 'Part 2: Identity provider' },
        description: {
          vi: 'Kết nối đăng nhập công ty — nền cho mọi chính sách Access, enrollment và Gateway sau này.',
          en: 'Connect corporate login — the foundation for every later Access, enrollment, and Gateway policy.',
        },
        duration: { vi: '~45 phút', en: '~45 min' },
        role: 'required',
        lessons: [
          c1IdentityLesson,
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-identity'],
            title: { vi: 'Kết nối Entra ID, Okta hoặc Google', en: 'Connect Entra ID, Okta, or Google' },
            body: {
              vi: 'Callback URL: `https://<team-name>.cloudflareaccess.com/cdn-cgi/access/callback`. Đăng ký ứng dụng trên IdP (không chọn gallery SaaS), dán callback, copy client ID / tenant / secret, cấp quyền đọc người dùng và group, Grant admin consent, rồi Add IdP trong Cloudflare One → Settings → Authentication. Google còn cần JavaScript máy chủ gốc = team tên miền.',
              en: 'Callback URL: `https://<team-name>.cloudflareaccess.com/cdn-cgi/access/callback`. Register an app in the IdP (not a gallery SaaS app), paste the callback, copy client ID / tenant / secret, grant user and group read permissions, Grant admin consent, then Add IdP in Cloudflare One → Settings → Authentication. Google also needs the JavaScript origin = team domain.',
            },
            tip: {
              vi: 'Secret IdP chỉ hiện một lần và khi hết hạn mọi đăng nhập dừng — đặt reminder gia hạn trước expiry.',
              en: 'The IdP secret is shown once; when it expires all logins stop — set a reminder to rotate before expiry.',
            },
            hubLink: '/demo-guides#cloudflare-one',
          },
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-identity'],
            title: { vi: 'Test group claims, MFA và SCIM', en: 'Test group claims, MFA, and SCIM' },
            body: {
              vi: 'Chọn Test để xem hệ thống đăng nhập trả về đúng email và nhóm chưa. Kiểm tra yêu cầu xác thực nhiều yếu tố tại nhà cung cấp danh tính.',
              en: 'Use Test on the IdP: you should see email and groups. Require MFA at the IdP before enforcing Access. Enable SCIM when ready so groups and users sync on offboarding. Policies should reference IdP groups, not individual users. Keep default Cloudflare login as break-glass.',
            },
            tip: {
              vi: 'Identity là nền — đừng viết chính sách theo group trước khi Test hiện group claims.',
              en: 'Identity is the foundation — do not write group-based policies until Test shows group claims.',
            },
            hubLink: '/use-cases/secure-saas-access',
          },
        ],
      },
      {
        id: 'c1-3',
        title: { vi: 'Phần 3: Thiết bị — Cloudflare One Client', en: 'Part 3: Devices — Cloudflare One Client' },
        description: {
          vi: 'Enrollment, thiết bị profile (mode, split tunnel, BYOD) và posture — on-ramp + tín hiệu sức khỏe thiết bị.',
          en: 'Enrollment, device profiles (mode, split tunnel, BYOD), and posture — the on-ramp plus device-health signals.',
        },
        duration: { vi: '~60 phút', en: '~60 min' },
        role: 'required',
        lessons: [
          c1DeviceLesson,
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-device'],
            title: { vi: 'Enrollment và cài Cloudflare One Client', en: 'Enrollment and installing the Cloudflare One Client' },
            body: {
              vi: 'Trước khi cài ứng dụng, mở Settings → WARP Client → Device enrollment permissions. Chỉ cho phép nhóm thử nghiệm đăng ký thiết bị rồi kiểm tra bằng tài khoản ngoài nhóm.',
              en: 'Before installing: Settings → WARP Client → Device enrollment permissions — Allow emails ending in `@yourcompany.com` with the IdP you connected. Skip this and the client says “not allowed to enroll.” Install the WARP / Cloudflare One Client, choose login to Cloudflare Zero Trust (not consumer 1.1.1.1), enter the team name, and sign in via IdP. The dashboard should list the device as Connected.',
            },
            tip: {
              vi: 'App chính thức là Cloudflare One Client; menu và binary vẫn ghi WARP — cùng một thứ. Cài root CA trước khi bật HTTP inspection.',
              en: 'The official name is Cloudflare One Client; menus and the binary still say WARP — same app. Install the root CA before you turn on HTTP inspection.',
            },
            hubLink: '/use-cases/secure-remote-users',
          },
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-device'],
            title: { vi: 'Device profiles, split tunnel và BYOD', en: 'Device profiles, split tunnel, and BYOD' },
            body: {
              vi: 'Với máy công ty, thử Gateway with WARP trong cấu hình riêng. Kiểm tra tác động của Switch Locked và Auto connect trước khi áp dụng cho các thiết bị còn lại.',
              en: 'Company laptops: Default profile → Gateway with WARP, Switch Locked on, Auto connect 1 minute. Split tunnel Exclude (full protection). BYOD: a separate profile in Include mode listing only company apps/networks — Exclude on personal devices routes private browsing through the company. Put specific profiles above broad ones. Prefer CIDRs over domains in split tunnel lists.',
            },
            tip: {
              vi: 'Đổi Exclude ↔ Include xóa danh sách — copy entries trước. Local Domain Fallback không đi qua Gateway (mất log/filter).',
              en: 'Switching Exclude ↔ Include wipes the list — copy entries first. Local Domain Fallback bypasses Gateway (no logs or filtering).',
            },
          },
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-device'],
            title: { vi: 'Device posture checks', en: 'Device posture checks' },
            body: {
              vi: 'Tạo điều kiện kiểm tra mã hóa ổ đĩa, tường lửa, phiên bản hệ điều hành hoặc chứng chỉ thiết bị. Chọn điều kiện phù hợp cho từng ứng dụng rồi thử trên máy đạt và chưa đạt yêu cầu.',
              en: 'Create reusable checks (disk encryption, firewall, OS version, client certificate, EDR). Attach them to Access and/or Gateway. Posture is re-evaluated continuously — a device that drops out of compliance loses access. Tanium is not supported in Gateway policies (Access only). Service-token enrollment cannot match identity selectors — use OS or managed network instead.',
            },
            tip: {
              vi: 'Gói check phổ biến vào Access Group để một thay đổi áp dụng mọi ứng dụng.',
              en: 'Bundle common checks into an Access Group so one change applies across apps.',
            },
          },
        ],
      },
      {
        id: 'c1-4',
        title: { vi: 'Phần 4: ZTNA — Access và connectors', en: 'Part 4: ZTNA — Access and connectors' },
        description: {
          vi: 'Publish ứng dụng theo danh tính, không theo toàn mạng — Tunnel outbound, chính sách group, Mesh/Appliance khi cần site-to-site.',
          en: 'Publish apps by identity, not by whole network — outbound Tunnel, group policies, Mesh/Appliance when you need site-to-site.',
        },
        duration: { vi: '~60 phút', en: '~60 min' },
        role: 'recommended',
        lessons: [
          c1AccessLesson,
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-access'],
            title: { vi: 'Tunnel outbound và public tên máy', en: 'Outbound Tunnel and public hostname' },
            body: {
              vi: 'Mở Networks → Tunnels và chọn tạo kết nối bằng cloudflared. Cài tiến trình này trên máy truy cập được ứng dụng nội bộ rồi kiểm tra trạng thái kết nối.',
              en: 'Networks → Tunnels → Create cloudflared. Run the connector on a host that can reach the app (outbound TCP 7844). The install token is a secret. Map a public hostname (for example `wiki.yourcompany.com`) → `localhost:port`. Checkpoint: connector Healthy. You need a Cloudflare zone for a self-hosted hostname.',
            },
            tip: {
              vi: 'Đặt tên tunnel theo location (`datacenter-1`). H/A = thêm connector vào cùng tunnel.',
              en: 'Name the tunnel after the location (`datacenter-1`). H/A = add another connector to the same tunnel.',
            },
            hubLink: '/use-cases/replace-vpn',
          },
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-access'],
            title: { vi: 'Access ứng dụng và chính sách theo group', en: 'Access application and group policies' },
            body: {
              vi: 'Vào Access controls → Applications → Self-hosted. Nhập đúng tên máy đã cấu hình trong Tunnel, đặt thời hạn phiên và chỉ cho phép nhóm cần dùng ứng dụng.',
              en: 'Access controls → Applications → Self-hosted. Same hostname as the Tunnel. Session 24h (shorter for sensitive apps). Allow policy: emails ending in / IdP group + posture if needed. Instant auth with a single IdP; Authenticate with Cloudflare One Client for already-enrolled users. Use Access Groups / rule groups — not Allow Everyone.',
            },
            tip: {
              vi: 'App có iframe/nhiều tên máy — khai báo nhiều tên miền trong một Access ứng dụng. IaC (Terraform) khi số ứng dụng tăng.',
              en: 'Apps with iframes or many hostnames — list multiple domains in one Access application. Use IaC (Terraform) as the app count grows.',
            },
            hubLink: '/use-cases/replace-vpn',
          },
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-access'],
            title: { vi: 'Chọn connector: Tunnel, Mesh hay Appliance', en: 'Pick a connector: Tunnel, Mesh, or Appliance' },
            body: {
              vi: 'Dùng Tunnel để đưa ứng dụng hoặc dải mạng nội bộ tới người được cấp quyền. Khi các máy cần chủ động kết nối với nhau theo cả hai chiều, hãy xem thêm Cloudflare Mesh.',
              en: 'Tunnel: apps/servers and private CIDRs, one-way to Cloudflare. Mesh (formerly WARP Connector): any-to-any between hosts, devices, and sites. Appliance: a whole branch. They can be combined. Tunnel hosts must reach Cloudflare on 7844.',
            },
            tip: {
              vi: 'Dùng Tunnel cho ứng dụng, Mesh khi các máy cần kết nối hai chiều và thiết bị kết nối WAN khi cần đưa cả chi nhánh vào mạng.',
              en: 'Rule of thumb: Tunnel for apps, Mesh for host-to-host, Appliance for a whole site — never replace outbound Tunnel with inbound ports.',
            },
          },
        ],
      },
      {
        id: 'c1-5',
        title: { vi: 'Phần 5: Gateway — lọc web và Shadow IT', en: 'Part 5: Gateway — web filtering and Shadow IT' },
        description: {
          vi: 'DNS trước, rồi Network, rồi HTTP/TLS. Egress, Browser Isolation và khám phá SaaS/AI khi đã ổn định.',
          en: 'DNS first, then Network, then HTTP/TLS. Add egress, Browser Isolation, and SaaS/AI discovery once that is stable.',
        },
        duration: { vi: '~90 phút', en: '~90 min' },
        role: 'recommended',
        lessons: [
          c1GatewayLesson,
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-gateway'],
            title: { vi: 'Gateway theo lớp: DNS → Network → HTTP', en: 'Gateway in layers: DNS → Network → HTTP' },
            body: {
              vi: 'Trong chính sách DNS, chọn các nhóm nguy cơ như mã độc và lừa đảo. Xem nhật ký của nhóm thử nghiệm trước khi chặn rộng hơn.',
              en: 'DNS policies: Block Security Categories (malware, phishing, C2, cryptomining…). Test `malware.testcategory.com` — you should hit a block page. Then Network, then HTTP with TLS decryption (needs the root CA). Do Not Inspect for certificate pinning and Microsoft 365. Start in log/monitor before wide Blocks.',
            },
            tip: {
              vi: 'DNS Locations bảo vệ office không cần client. HTTP inspection là engine cho DLP và AI prompt scanning.',
              en: 'DNS Locations protect offices without the client. HTTP inspection is the engine for DLP and AI prompt scanning.',
            },
            hubLink: '/use-cases/secure-remote-users',
          },
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-gateway'],
            title: { vi: 'Egress chính sách và phiên bản IP', en: 'Egress policies and IP version' },
            body: {
              vi: 'Nếu dịch vụ chỉ nhận kết nối từ địa chỉ IP công ty, hãy cấu hình IP đầu ra riêng. Kiểm tra địa chỉ mà dịch vụ đích nhìn thấy với từng nhóm người dùng.',
              en: 'Dedicated egress IPs when SaaS allowlists your company IPs. Scope egress policies by identity/group. Disable IPv6 on the profile if dual-stack destinations bypass the allowlist. Verify the egress IP on a pilot device after enabling.',
            },
          },
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-gateway'],
            title: { vi: 'Remote Browser Isolation (RBI)', en: 'Remote Browser Isolation (RBI)' },
            body: {
              vi: 'Mở trang web có rủi ro trong trình duyệt cách ly. Thử sao chép, tải tệp và in để xác nhận người dùng chỉ thực hiện được những thao tác đã cho phép.',
              en: 'Isolate risky browsing in a remote browser — clipboard, upload, and print can be disabled. Clientless covers contractors/BYOD with no client (no device posture). Use it for high-risk AI uploads or untrusted sites. Test the user journey before isolating a whole category.',
            },
            hubLink: '/cheatsheets/ai-protection-portfolio#swg-rbi',
          },
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-gateway'],
            title: { vi: 'Shadow IT và khám phá AI SaaS', en: 'Shadow IT and AI SaaS discovery' },
            body: {
              vi: 'Xem ứng dụng nào xuất hiện trong nhật ký truy cập, ai phụ trách và loại dữ liệu đang được chia sẻ. Với dịch vụ đã kết nối CASB, rà thêm quyền và cấu hình.',
              en: 'CASB / Shadow IT: inventory SaaS and AI tools in use, owners, and data sensitivity. Do not blind-block without a sanctioned alternative — people switch to phones and you lose visibility. Discover → allow with guardrails / isolate / block on purpose.',
            },
            hubLink: '/cheatsheets/ai-protection-portfolio#casb',
          },
        ],
      },
      {
        id: 'c1-6',
        title: { vi: 'Phần 6: DLP — bảo vệ dữ liệu', en: 'Part 6: DLP — data protection' },
        description: {
          vi: 'Phát hiện dữ liệu nhạy cảm trên HTTP đã giải mã. Free và Pay-as-you-go có hai profile sẵn. Bộ đầy đủ là add-on Enterprise.',
          en: 'Detect sensitive data on decrypted HTTP. Free and Pay-as-you-go include two predefined profiles. The full set is an Enterprise add-on.',
        },
        duration: { vi: '~45 phút', en: '~45 min' },
        role: 'optional',
        lessons: [
          c1DlpLesson,
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-dlp'],
            title: { vi: 'DLP profile và chạy log-only', en: 'DLP profiles and log-only' },
            body: {
              vi: 'Muốn kiểm tra nội dung HTTPS bằng DLP, hãy xem lại phần giải mã TLS ở bài 5. Kiểm tra các mẫu nhận diện gói hiện tại hỗ trợ rồi dùng dữ liệu giả để thử.',
              en: 'Needs TLS decryption (Part 5). Free and Pay-as-you-go use two predefined profiles: Financial Information, and Social Security, Insurance, Tax, and Identifier Numbers. The full set (custom profiles and the other predefined profiles) is an Enterprise add-on. HTTP policy Allow + a profile for 1–2 weeks, then Block.',
            },
            tip: {
              vi: 'Vàng cho DLP: monitor first, block second. Block ngay gây trường hợp chặn nhầm và ticket.',
              en: 'Golden rule for DLP: monitor first, block second. Immediate Block floods false positives and tickets.',
            },
          },
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-dlp'],
            title: { vi: 'Enforce trên destination rủi ro cao', en: 'Enforce on high-risk destinations' },
            body: {
              vi: 'Sau khi biết quy tắc thường khớp với dữ liệu nào, thử chặn hoặc cách ly lượt chia sẻ đến dịch vụ chưa được duyệt. Kiểm tra các trường hợp nhận diện nhầm.',
              en: 'After a baseline: Block (or Isolate) on DLP match to unsanctioned file sharing / AI / personal email. Keep Allow+log for sanctioned destinations. Reuse profiles; editing one profile updates every policy. Review DLP logs on a cadence.',
            },
            hubLink: '/use-cases/govern-enterprise-ai',
          },
        ],
      },
      {
        id: 'c1-7',
        title: { vi: 'Phần 7: Kiểm soát AI, MCP và crawler', en: 'Part 7: AI controls, MCP, and crawlers' },
        description: {
          vi: 'Govern AI workforce (đừng cấm), MCP portals, AI Gateway cho app/agent, và AI crawler trên content public.',
          en: 'Govern workforce AI (do not ban), MCP portals, AI Gateway for apps/agents, and AI crawlers on your public content.',
        },
        duration: { vi: '~70 phút', en: '~70 min' },
        role: 'optional',
        lessons: [
          c1AiLesson,
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-ai'],
            title: { vi: 'Govern AI: thấy, cho phép an toàn, chặn data leak', en: 'Govern AI: see it, allow safely, stop data leaks' },
            body: {
              vi: 'Nếu nhân viên chuyển sang dùng điện thoại cá nhân, nhóm vận hành có thể mất dấu cách dữ liệu được chia sẻ. Hãy xác định công cụ AI được phép dùng và loại tài liệu có thể gửi.',
              en: 'Banning ChatGPT pushes people onto phones — you lose visibility. Use Gateway/CASB to see tools, allow sanctioned ones with DLP on prompts, RBI for risky uploads, and block or isolate unsanctioned tools. Suite: Shadow AI (5d) → control apps → DLP prompts → MCP agents → AI Gateway for apps you build.',
            },
            tip: {
              vi: 'Golden rule: govern, don’t ban.',
              en: 'Golden rule: govern, don’t ban.',
            },
            hubLink: '/cheatsheets/ai-protection-portfolio#radar-sase',
          },
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-ai'],
            title: { vi: 'MCP portals: Access cho AI agents', en: 'MCP portals: Access for AI agents' },
            body: {
              vi: 'Bảo vệ máy chủ MCP bằng Access. Chọn các công cụ cần công bố qua cổng MCP và xác minh từng người dùng có đúng quyền cho mỗi thao tác.',
              en: 'Put internal MCP servers behind Access; one portal URL with curated tools, per-user identity, and logs. Enable Managed OAuth only if the server validates the Access JWT (`Cf-Access-Jwt-Assertion`). Portal policies only hide tools — real enforcement is Access as the OAuth provider. Autonomous agents use service tokens; tool calls land in Access/Gateway logs.',
            },
            hubLink: '/cheatsheets/ai-protection-portfolio#ai-gateway',
          },
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-ai'],
            title: { vi: 'AI Gateway: auth, DLP, cost cho model call', en: 'AI Gateway: auth, DLP, and cost for model calls' },
            body: {
              vi: 'Ứng dụng chủ động gọi mô hình qua AI Gateway nên không cần cài WARP trên thiết bị người dùng cho luồng này. Bảo vệ cổng bằng xác thực và giới hạn nội dung được ghi nhật ký.',
              en: 'AI Gateway sits in front of model providers — no WARP or TLS decrypt required. Authenticated Gateway + token; BYOK so keys never live in the app. Guardrails = content safety; DLP = PII/secrets (free on all plans; without a Zero Trust subscription you get 2 predefined profiles). Response scanning buffers the full body (hurts streaming). Do not cache or rate-limit a gateway used for AI Search/RAG.',
            },
          },
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-ai'],
            title: { vi: 'Agentic Internet: AI crawler trên website của bạn', en: 'Agentic Internet: AI crawlers on your site' },
            body: {
              vi: 'Xem trình thu thập nào đang đọc nội dung website. Phân biệt mục đích tìm kiếm, huấn luyện và truy xuất theo yêu cầu trước khi quyết định cho phép hay chặn.',
              en: 'AI Audit shows which crawlers hit your content. Policy by purpose (Training / Agent / Search): allow, block, or block on pages with ads. New defaults (new domains from 15 Sep 2026): Training/Agent blocked on ad pages; Search allowed. Enforce robots.txt; Pay Per Crawl returns 402 until the crawler agrees to pay. This is the inbound lane — separate from SWG for employees.',
            },
          },
        ],
      },
      {
        id: 'c1-8',
        title: { vi: 'Phần 8: Cloudflare WAN (tuỳ chọn)', en: 'Part 8: Cloudflare WAN (optional)' },
        description: {
          vi: 'Kết nối văn phòng, trung tâm dữ liệu và môi trường đám mây qua Cloudflare WAN để áp dụng chính sách cho cả những thiết bị không cài WARP.',
          en: 'Connect offices, DCs, and cloud to Cloudflare so whole sites — not only WARP laptops — are filtered and routed. Enterprise; this touches production networking.',
        },
        duration: { vi: '~90 phút', en: '~90 min' },
        role: 'optional',
        lessons: [
          c1WanLesson,
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-wan'],
            title: { vi: 'On-ramp, MSS clamping và tunnel dư thừa', en: 'On-ramp, MSS clamping, and redundant tunnels' },
            body: {
              vi: 'Chọn cách kết nối phù hợp giữa GRE, IPsec, Connector và CNI. Nếu gói nhỏ đi được nhưng tải trang hay bị treo, hãy kiểm tra MTU và cách điều chỉnh MSS.',
              en: 'Choose GRE / IPsec / Connector / CNI. Do MSS clamping first — skip it and HTTP works while HTTPS hangs. Create two tunnels, match PSK/lifetime on the firewall, health checks Healthy. One site first; have console access and a rollback. Overlapping site IPs (`192.168.1.0/24` in two places) break routing.',
            },
            tip: {
              vi: 'Lịch maintenance window. BGP khi nhiều website thay đổi; static route cho website ổn định.',
              en: 'Schedule a maintenance window. Use BGP when many sites change; static routes for stable sites.',
            },
            hubLink: '/use-cases/secure-remote-users',
          },
          {
            kind: 'lab-hub',
            dependsOn: ['c1-k-wan'],
            title: { vi: 'Routing, Magic Firewall và gửi lưu lượng qua Gateway', en: 'Routing, Magic Firewall, and sending traffic through Gateway' },
            body: {
              vi: 'Khai báo tuyến tĩnh hoặc dùng BGP. Kiểm tra bảng định tuyến và quy tắc tường lửa với một chi nhánh trước khi đưa thêm lưu lượng vào mạng.',
              en: 'Static or BGP into the Magic routing table. Magic Firewall baseline. Send site traffic through Gateway so DNS/HTTP/DLP match WARP users. Test connectivity, HTTPS (MSS), and tunnel failover before retiring MPLS/site-to-site VPN. Turn on Logpush for Access+Gateway from day one.',
            },
          },
        ],
      },
      {
        id: 'c1-9',
        title: { vi: 'Phần 9: Tham chiếu — thực hành tốt và sổ tay cấu hình', en: 'Part 9: Reference — best practices and configuration runbook' },
        description: {
          vi: 'Hướng dẫn chiến lược triển khai (10 golden rules) và bảng cấu hình đầy đủ từng field trên bảng điều khiển.',
          en: 'Rollout strategy (10 golden rules) and the full dashboard field-by-field configuration runbook.',
        },
        duration: { vi: '~20 phút', en: '~20 min' },
        role: 'reference',
        lessons: [c1BestPracticeLesson, c1RunbookLesson],
      },
    ],
    recommendedSequence: {
      vi: [
        'Đọc kiến trúc + danh sách kiểm tra (team name, thử nghiệm 5–25 người dùng, ứng dụng đầu tiên, plan tier)',
        'Tạo Cloudflare One, 2FA admin, Restrict Cloudflare IdP, break-glass Super Admin',
        'Kết nối IdP, Test email+groups, MFA tại IdP, SCIM khi sẵn sàng',
        'Enrollment permission → cài Cloudflare One Client trên laptop thử nghiệm',
        'Device profile (managed vs BYOD) + posture tái sử dụng',
        'Tunnel + Access cho một private ứng dụng; Access Group thay snowflake',
        'Gateway DNS (block malware) → Network → HTTP/TLS với Do Not Inspect',
        'Shadow IT / AI discovery; DLP log-only rồi block destination rủi ro',
        'Govern AI (MCP, AI Gateway) — không cấm mù; crawler chính sách cho website public',
        'Tuỳ chọn: Cloudflare WAN một website, failover, rồi expand; retire VPN theo wave',
      ],
      en: [
        'Read architecture + checklist (team name, 5–25 user pilot, first app, plan tier)',
        'Create Cloudflare One, admin 2FA, restrict Cloudflare IdP, break-glass Super Admin',
        'Connect the IdP, Test email+groups, MFA at the IdP, SCIM when ready',
        'Enrollment permission → install Cloudflare One Client on a pilot laptop',
        'Device profiles (managed vs BYOD) + reusable posture',
        'Tunnel + Access for one private app; Access Groups instead of snowflakes',
        'Gateway DNS (block malware) → Network → HTTP/TLS with Do Not Inspect exceptions',
        'Shadow IT / AI discovery; DLP log-only then block high-risk destinations',
        'Govern AI (MCP, AI Gateway) — do not blind-ban; crawler policy for public sites',
        'Optional: Cloudflare WAN one site, prove failover, then expand; retire VPN in waves',
      ],
    },
    relatedUseCases: [
      { href: '/use-cases/replace-vpn/', label: { vi: 'Thay thế VPN', en: 'Replace VPN' } },
      { href: '/use-cases/secure-remote-users/', label: { vi: 'Kết nối người dùng an toàn', en: 'Secure user connections' } },
      { href: '/use-cases/secure-saas-access/', label: { vi: 'Truy cập SaaS', en: 'Secure SaaS access' } },
      { href: '/use-cases/govern-enterprise-ai/', label: { vi: 'Quản trị AI doanh nghiệp', en: 'Govern enterprise AI' } },
    ],
    commonMistakes: {
      vi: [
        {
          title: 'Big-bang thay vì pilot → validate → expand',
          detail: 'Kiến trúc tham chiếu SASE khuyên 1–2 tình huống (thay VPN, rồi SWG). Mỗi phase: nhóm 5–25 người dùng, khôi phục cấu hình cũ, rồi mới expand. Cutover một đêm gây outage.',
        },
        {
          title: 'Team name chọn bừa',
          detail: 'Team name thành `https://<name>.cloudflareaccess.com` — đổi sau phá đăng nhập URL, Access ứng dụng và enrollment. Chọn tên ngắn, bền trước Module 1.',
        },
        {
          title: 'Bỏ MFA tại IdP hoặc không Test group claims',
          detail: 'Access chỉ mạnh bằng IdP. Bật MFA ở Entra/Okta/Google và xác nhận Test hiện groups trước khi viết chính sách theo group.',
        },
        {
          title: 'TLS inspect / DLP / AI prompt scan không có Do Not Inspect',
          detail: 'HTTP inspection cần root CA. Cert-pinned ứng dụng và Microsoft 365 cần exception. DLP/AI chỉ thấy lưu lượng đã decrypt. Log-only trước Block.',
        },
        {
          title: 'BYOD chạy Exclude / full tunnel',
          detail: 'Exclude trên máy cá nhân đưa browsing riêng tư qua công ty. BYOD dùng Include chỉ app/mạng công ty; managed laptop mới Exclude.',
        },
        {
          title: 'Mở inbound thay vì Tunnel outbound; không break-glass',
          detail: 'cloudflared chỉ cần outbound 7844. Giữ ≥2 Super Admin và Cloudflare login/OTP nếu Access bọc dashboard. Token API account-owned, có expiry.',
        },
        {
          title: 'Cấm AI thay vì govern',
          detail: 'Block ChatGPT đẩy usage sang điện thoại — mất log. Discover → allow có DLP/RBI → block có chủ đích. MCP cần Access làm OAuth, không chỉ ẩn trên portal.',
        },
      ],
      en: [
        {
          title: 'Big-bang instead of pilot → validate → expand',
          detail: 'The SASE reference architecture recommends one or two use cases (VPN replacement, then SWG). Each phase: 5–25 users, a rollback, then expand. Overnight cutovers cause outages.',
        },
        {
          title: 'Picking the team name casually',
          detail: 'The team name becomes `https://<name>.cloudflareaccess.com` — changing it later breaks login URLs, Access apps, and enrollment. Choose a short, durable name before Module 1.',
        },
        {
          title: 'Skipping MFA at the IdP or not Testing group claims',
          detail: 'Access is only as strong as your IdP. Require MFA in Entra/Okta/Google and confirm Test shows groups before writing group-based policies.',
        },
        {
          title: 'TLS inspect / DLP / AI prompt scan without Do Not Inspect',
          detail: 'HTTP inspection needs the root CA. Certificate-pinned apps and Microsoft 365 need exceptions. DLP/AI only see decrypted traffic. Log-only before Block.',
        },
        {
          title: 'BYOD on Exclude / full tunnel',
          detail: 'Exclude on personal devices routes private browsing through the company. BYOD uses Include for company apps/networks only; managed laptops use Exclude.',
        },
        {
          title: 'Inbound ports instead of outbound Tunnel; no break-glass',
          detail: 'cloudflared only needs outbound 7844. Keep ≥2 Super Admins and Cloudflare login/OTP if Access wraps the dashboard. Use account-owned API tokens with expiry.',
        },
        {
          title: 'Banning AI instead of governing it',
          detail: 'Blocking ChatGPT pushes usage onto phones — you lose logs. Discover → allow with DLP/RBI → block on purpose. MCP needs Access as OAuth, not merely hiding tools on a portal.',
        },
      ],
    },
    cta: { href: '/use-cases/cloudflare-one', label: { vi: 'Tình huống Cloudflare One', en: 'Cloudflare One use cases' } },
  },
  {
    slug: 'ai-security-adoption',
    title: { vi: 'AI Security & Adoption', en: 'AI Security & Adoption' },
    headline: { vi: 'Từ việc dùng AI an toàn đến tự xây trợ lý cho nhóm', en: 'From safe AI use to a working team assistant' },
    promise: { vi: 'Biết trợ lý được đọc gì, được làm gì và khi nào cần bạn xác nhận.', en: 'Decide what an assistant can read, what it can do and when a person must approve.' },
    description: { vi: 'Hãy bắt đầu từ một việc quen thuộc như tóm tắt biên bản họp. Sau đó, bạn sẽ xây AI Agent với Workers, thử tách dữ liệu giữa hai người dùng và học cách triển khai Cloudflare OS cho một nhóm nhỏ.', en: 'Start with meeting notes, build an AI agent on Workers, separate user data and pilot Cloudflare OS for a small team.' },
    whoIsThisFor: { vi: 'Nếu bạn phụ trách CNTT hoặc bảo mật, hãy bắt đầu từ phần 1. Nếu bạn đã có ứng dụng và muốn thêm trợ lý, phần 3 sẽ giúp bạn xác định quyền trước khi viết mã.', en: 'IT and security teams can start at part 1. Developers can begin with permissions in part 3.' },
    mentalModel: { vi: 'Ai đang hỏi? Họ được xem nguồn nào? Trợ lý được làm gì với kết quả? Ai sẽ duyệt nếu có thay đổi?', en: 'Who is asking? Which sources can they read? Which actions are allowed? Who approves changes?' },
    outcomes: { vi: ['Nhận diện công cụ AI đang được sử dụng', 'Bảo vệ dữ liệu gửi đến mô hình', 'Viết công cụ tra cứu cho AI Agent', 'Triển khai thử Cloudflare OS và kiểm tra phân quyền'], en: ['Discover AI usage', 'Protect model inputs', 'Write a lookup tool', 'Pilot Cloudflare OS and verify permissions'] },
    keyConcepts: ['Shadow AI', 'CASB', 'SWG', 'RBI', 'DLP', 'AI Gateway', 'AI Security for Apps', 'RAG', 'Agents SDK', 'Cloudflare OS', 'Gatekeepers'],
    modules: aiJourney,
    recommendedSequence: { vi: ['Xác định nhu cầu', 'Kiểm soát dữ liệu', 'Giới hạn quyền', 'Xây AI Agent', 'Thử Cloudflare OS'], en: ['Map needs', 'Protect data', 'Scope permissions', 'Build an agent', 'Pilot Cloudflare OS'] },
    relatedUseCases: [{ href: '/use-cases/govern-enterprise-ai/', label: { vi: 'Quản lý việc dùng AI', en: 'Govern enterprise AI' } }, { href: '/use-cases/build-ai-applications/', label: { vi: 'Xây ứng dụng AI', en: 'Build AI apps' } }],
    cta: { href: '/cheatsheets/ai-protection-portfolio', label: { vi: 'Tra cứu cách bảo vệ dữ liệu khi dùng AI', en: 'AI protection reference' } },
  },
  {
    slug: 'operational-excellence',
    title: { vi: 'Operational Excellence', en: 'Operational Excellence' },
    headline: { vi: 'Vận hành Cloudflare an toàn, ổn định và hiệu quả', en: 'Operate Cloudflare safely, reliably, and efficiently' },
    promise: { vi: 'Tìm nguyên nhân, khôi phục dịch vụ và kiểm tra xem người dùng đã làm việc bình thường chưa.', en: 'Turn signals into decisions: observe, respond, release, recover, and improve.' },
    description: { vi: 'Một bản phát hành vừa làm tăng tỷ lệ lỗi. Nhóm vận hành cần xác định ai bị ảnh hưởng, chọn cách khôi phục, kiểm tra kết quả và ghi lại điều cần sửa cho lần sau.', en: 'A cross-product path for DevOps, SRE, IT, and platform teams: observability, incident response, release safety, resilience, performance, and cost.' },
    whoIsThisFor: { vi: 'Phù hợp với nhóm quản trị hệ thống, vận hành dịch vụ và phát triển ứng dụng đang dùng Cloudflare.', en: 'DevOps/SRE, IT admins, platform engineers, or technical leads with workloads on Cloudflare.' },
    mentalModel: { vi: 'Từ một cảnh báo, hãy tìm yêu cầu gặp lỗi và đối chiếu với các thay đổi gần nhất. Thực hiện từng điều chỉnh nhỏ rồi đo lại trước khi kết thúc sự cố.', en: 'Signals → triage → runbook → safe change → verify → learn. Use dashboards, logs, and status to reduce detection/recovery time, not merely to “view metrics”.' },
    outcomes: { vi: ['Thiết kế signals và nhật ký hữu ích cho zone, Worker, Zero Trust và AI', 'Triage sự cố với status, Security Events và quy trình xử lý', 'Release có preview, khôi phục cấu hình cũ, purge/cache plan và secret hygiene', 'Lập kế hoạch resilience, performance và cost review định kỳ'], en: ['Design useful signals and logs for zones, Workers, Zero Trust, and AI', 'Triage incidents with status, Security Events, and runbooks', 'Release with preview, rollback, purge/cache plans, and secret hygiene', 'Plan resilience, performance, and recurring cost reviews'] },
    keyConcepts: ['Observability', 'Logpush', 'Runbooks', 'Rollback', 'Health checks', 'Core Web Vitals', 'SLOs', 'Cost'],
    tools: [
      {
        title: { vi: 'Chuẩn bị yêu cầu hỗ trợ', en: 'Support case assistant' },
        description: {
          vi: 'Khi gửi yêu cầu hỗ trợ, ghi rõ thời điểm kèm múi giờ, dịch vụ bị ảnh hưởng, mã lỗi và các bước đã thử. Che dữ liệu riêng tư trong ảnh chụp màn hình.',
          en: 'When you need to open a Cloudflare Support ticket: describe the error or attach a screenshot; it suggests likely causes, guides your checks, collects P1–P4 evidence, and generates a case draft (EN/VI). Pairs with the incident-response and runbook steps. Data stays in your browser — never enter secrets/API keys.',
        },
        href: 'https://helpr.orangecloud.vn/',
      },
    ],
    modules: [
      { id: 'oe-1', title: { vi: 'Phần 1. Theo dõi hệ thống và đọc nhật ký', en: 'Part 1: Observability & logging' }, description: { vi: 'Chọn số liệu giúp bạn nhận ra khi nào website, ứng dụng hoặc dịch vụ AI bắt đầu gặp vấn đề.', en: 'Signals from traffic, applications, security, and AI.' }, duration: { vi: '~60 phút', en: '~60 min' }, lessons: [
        { title: { vi: 'Website thường có bao nhiêu lượt truy cập?', en: 'Zone and traffic analytics' }, body: { vi: 'Chọn một tuần hoạt động bình thường. Ghi lại lượng truy cập theo giờ, số lần có thể dùng bản lưu, tỷ lệ lỗi 4xx, 5xx và các đường dẫn có nhiều lỗi nhất để so sánh khi có sự cố.', en: 'Establish baselines for traffic, cache hit/miss, 4xx/5xx, and latency before creating alerts.' }, hubLink: '/content-delivery#measure' },
        { title: { vi: 'Lần theo một yêu cầu trên Workers và Pages', en: 'Workers/Pages logs and traces' }, body: { vi: 'Chọn một mã yêu cầu gặp lỗi. Tìm các dòng nhật ký có cùng mã và xem từng bước xử lý mất bao lâu để xác định nơi cần kiểm tra trước.', en: 'Use structured logs, request IDs, and traces to connect user-facing errors to code paths.' } },
        { title: { vi: 'Security Events và Logpush', en: 'Security Events and Logpush' }, body: { vi: 'Tìm sự kiện WAF, DDoS hoặc bot trùng với thời điểm gặp lỗi. Nếu cần lưu lâu hơn hoặc phân tích chung với nhật ký ứng dụng, hãy xem các tập dữ liệu Logpush mà tài khoản hỗ trợ.', en: 'Triage WAF, DDoS, and bot events; export logs when you need retention or external correlation.' } },
        { title: { vi: 'Theo dõi lượt gọi mô hình qua AI Gateway', en: 'AI Gateway usage signals' }, body: { vi: 'So sánh số lượt gọi, thời gian chờ, lỗi và chi phí theo từng mô hình. Chỉ ghi thông tin phục vụ điều tra và tránh lưu nội dung trao đổi riêng tư.', en: 'Track model, latency, error, and cost signals without unnecessarily logging sensitive prompts.' } },
      ]},
      { id: 'oe-2', title: { vi: 'Phần 2. Xử lý sự cố', en: 'Part 2: Incident response' }, description: { vi: 'Xác định ai bị ảnh hưởng và thông báo rõ điều đã biết, điều đang kiểm tra và mốc cập nhật tiếp theo.', en: 'Evidence-based triage and clear communication.' }, duration: { vi: '~50 phút', en: '~50 min' }, lessons: [
        { title: { vi: 'Đối chiếu thời điểm xảy ra sự cố', en: 'Status and correlation' }, body: { vi: 'Khi tỷ lệ lỗi tăng, so sánh thời điểm trên Cloudflare Status với nhật ký máy chủ và lịch phát hành của nhóm. Hai sự kiện xảy ra cùng lúc chưa đủ để kết luận nguyên nhân.', en: 'When errors spike, check Cloudflare Status alongside metrics and deployment timelines before concluding root cause.' }, hubLink: '/status' },
        { title: { vi: 'Phân biệt tấn công, chặn nhầm và lỗi ứng dụng', en: 'Triage a security incident' }, body: { vi: 'Lấy một yêu cầu bị lỗi và so với một yêu cầu thành công trên cùng đường dẫn. Kiểm tra quy tắc nào đã khớp và máy chủ có nhận được yêu cầu hay không.', en: 'Separate attacks, false positives, and app regressions; preserve evidence before changing policy.' } },
        { title: { vi: 'Phân công và cập nhật tình hình', en: 'Runbooks and stakeholder communication' }, body: { vi: 'Ghi rõ người điều phối, mức độ ảnh hưởng và thời điểm cập nhật tiếp theo. Thống nhất khi nào cần khôi phục cấu hình cũ và ai sẽ xác nhận dịch vụ đã ổn định.', en: 'Define owners, severity, update cadence, rollback criteria, and post-incident actions before the next incident.' } },
      ]},
      { id: 'oe-3', title: { vi: 'Phần 3. Phát hành an toàn', en: 'Part 3: Release & deployment safety' }, description: { vi: 'Chuẩn bị cách quay lại phiên bản đang hoạt động trước khi phát hành bản mới.', en: 'Ship quickly while staying reversible.' }, duration: { vi: '~45 phút', en: '~45 min' }, lessons: [
        { title: { vi: 'Kiểm tra bản xem trước và chuẩn bị khôi phục', en: 'Preview → production → rollback' }, body: { vi: 'Thử đăng nhập và hoàn tất một thao tác chính trên bản xem trước. Lặp lại sau khi phát hành và quay về bản cũ nếu vượt ngưỡng lỗi đã thống nhất.', en: 'Test preview URLs, define production checks, and keep a clear rollback path before release.' } },
        { title: { vi: 'Tách cấu hình và khóa truy cập theo môi trường', en: 'Environments, secrets, and change control' }, body: { vi: 'Dùng khóa riêng cho bản thử và hệ thống chính thức. Giữ khóa ngoài kho mã, kiểm tra quyền và ghi lại người chịu trách nhiệm khi thay đổi.', en: 'Separate configuration by environment; never place secrets in source; record who changed what and when.' } },
        { title: { vi: 'Khi nào cần xóa bộ nhớ đệm?', en: 'Cache purge and coordinated release' }, body: { vi: 'Gắn phiên bản vào tên tệp tĩnh. Nếu người dùng vẫn nhận nội dung cũ, xác định đúng URL cần làm mới rồi kiểm tra lại cả trang và các tệp liên quan.', en: 'Version assets, purge the right scope, and verify cache behavior after frontend/API releases.' } },
      ]},
      { id: 'oe-4', title: { vi: 'Phần 4. Duy trì dịch vụ khi có lỗi', en: 'Part 4: Resilience & availability' }, description: { vi: 'Giới hạn số người bị ảnh hưởng và thực hành chuyển sang phương án dự phòng.', en: 'Reduce blast radius and recover quickly.' }, duration: { vi: '~45 phút', en: '~45 min' }, lessons: [
        { title: { vi: 'Máy chủ có thực sự phục vụ được người dùng?', en: 'Health checks and load balancing' }, body: { vi: 'Chọn đường dẫn kiểm tra phản ánh một chức năng quan trọng. Thử cho một máy chủ trong môi trường thử nghiệm ngừng phục vụ và xem lưu lượng có chuyển sang máy còn lại không.', en: 'Define health signals meaningful to users and test failover before you need it.' } },
        { title: { vi: 'Giữ website hoạt động khi gặp DDoS', en: 'DDoS and availability patterns' }, body: { vi: 'Kiểm tra những tên máy nào đã bật proxy, rà lại đường truy cập trực tiếp tới máy chủ gốc rồi đối chiếu sự kiện DDoS, WAF và giới hạn tần suất với trải nghiệm của khách.', en: 'Combine proxying, DDoS protection, WAF/rate limiting, and origin hardening to keep services available.' } },
        { title: { vi: 'Triển khai theo từng nhóm', en: 'Wave-based rollout' }, body: { vi: 'Áp dụng chính sách Zero Trust cho một nhóm nhỏ trước. Theo dõi số lượt bị từ chối và phản hồi của nhân viên rồi mới quyết định mở rộng.', en: 'Expand policy or Zero Trust deployments through small groups, feedback loops, and rollback plans.' } },
      ]},
      { id: 'oe-5', title: { vi: 'Phần 5. Hiệu năng và chi phí', en: 'Part 5: Performance & cost' }, description: { vi: 'Đo lại sau mỗi thay đổi và so sánh trong điều kiện tương đương.', en: 'Continuously review instead of optimizing once.' }, duration: { vi: '~40 phút', en: '~40 min' }, lessons: [
        { title: { vi: 'Đọc Core Web Vitals và số liệu bộ nhớ đệm', en: 'Core Web Vitals and cache metrics' }, body: { vi: 'Nếu trang hiển thị chậm, xem thời gian tải nội dung chính (LCP), mức dịch chuyển bố cục (CLS) và thời gian phản hồi khi tương tác (INP). So với tỷ lệ dùng bản lưu và số lượt gọi máy chủ gốc.', en: 'Measure LCP/FCP/CLS, hit ratio, and origin requests to prioritize performance work.' }, hubLink: '/content-delivery#measure' },
        { title: { vi: 'Điều gì làm chi phí tăng?', en: 'Plan sizing and cost drivers' }, body: { vi: 'Tách mức sử dụng theo dịch vụ và đối chiếu với hạn mức của gói hiện tại. Tìm phần tăng nhanh hơn lượng người dùng trước khi quyết định thay đổi cấu hình.', en: 'Review usage, product limits, and cost drivers before scaling workloads or enabling add-ons.' }, hubLink: '/plans' },
        { title: { vi: 'Những việc cần xem lại mỗi tháng', en: 'Operational review cadence' }, body: { vi: 'Xem các lần gián đoạn, thay đổi sản phẩm, ngoại lệ chính sách và chi phí phát sinh. Chọn một việc cần sửa, giao người phụ trách và hẹn ngày đo lại.', en: 'Create a monthly review for changelog, incidents, policy exceptions, SLOs, and reliability backlog.' }, hubLink: '/changelog' },
      ]},
    ],
    recommendedSequence: { vi: ['Ghi lại các chỉ số khi hệ thống hoạt động bình thường', 'Viết quy trình xử lý cho sự cố phổ biến', 'Chuẩn hóa preview/release/rollback', 'Test health/failover', 'Review performance và cost định kỳ'], en: ['Establish baseline signals', 'Write runbooks for common incidents', 'Standardize preview/release/rollback', 'Test health/failover', 'Review performance and cost regularly'] },
    relatedUseCases: [{ href: '/use-cases/operate-cloudflare-workloads/', label: { vi: 'Vận hành ứng dụng trên Cloudflare', en: 'Operate Cloudflare workloads' } }, { href: '/use-cases/accelerate-content-delivery/', label: { vi: 'Tăng tốc phân phối nội dung', en: 'Accelerate content delivery' } }, { href: '/use-cases/defend-ddos-attacks/', label: { vi: 'Duy trì dịch vụ khi gặp DDoS', en: 'Keep services online during DDoS' } }],
    cta: { href: '/status', label: { vi: 'Xem tình trạng hệ thống', en: 'View system status' } },
  },
];

export function getTrack(slug: Track['slug']) {
  const t = tracks.find((x) => x.slug === slug);
  if (!t) throw new Error(`Unknown track: ${slug}`);
  return t;
}

export function getOtherTracks(slug: Track['slug']): Track[] {
  return tracks.filter((t) => t.slug !== slug);
}

export const ACTIVE_TRACK_STORAGE_KEY = 'cfhub_active_track';
