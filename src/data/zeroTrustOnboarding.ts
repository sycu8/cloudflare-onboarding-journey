import type { LocalizedString } from '../i18n/types';
import raw from './zeroTrustOnboarding.data.json';

export const ZT_ONBOARDING_SOURCE = raw.source;
export const ZT_ONBOARDING_IMPORTED_AT = raw.importedAt;
export const ZT_ONBOARDING_ATTRIBUTION = raw.attribution;

export type OnboardingPage = {
  page: string;
  href: string;
  sourceUrl: string;
  sourceUrlVi: string;
  titleEn: string;
  titleVi: string;
  ledeEn: string;
  ledeVi: string;
  htmlEn: string;
  htmlVi: string;
  viFromSource: boolean;
};

export const onboardingPages = raw.pages as OnboardingPage[];

const byHref = new Map(onboardingPages.map((p) => [p.href, p]));
const byPage = new Map(onboardingPages.map((p) => [p.page, p]));

export function getOnboardingPageByHref(href: string): OnboardingPage | undefined {
  return byHref.get(href);
}

export function getOnboardingPageByFile(page: string): OnboardingPage | undefined {
  return byPage.get(page);
}

const LESSON_PAGE_ALIASES: Record<string, string> = {
  'c1-2-l2': 'module-2-identity-provider.html',
  'c1-4-l2': 'module-4-ztna-access.html',
  'c1-4-l3': 'module-4b-connectors.html',
  'c1-6-l2': 'module-6-dlp.html',
  'c1-8-l2': 'module-8-magic-wan.html',
};

export function getOnboardingPageForLesson(lessonId: string): OnboardingPage | undefined {
  const aliased = LESSON_PAGE_ALIASES[lessonId];
  if (aliased) return getOnboardingPageByFile(aliased);
  return getOnboardingPageByHref(`/tracks/cloudflare-one/${lessonId}`);
}

export function onboardingTitle(page: OnboardingPage): LocalizedString {
  return {
    vi: page.titleVi || page.titleEn,
    en: page.titleEn,
  };
}

const guideIntros: Record<string, string> = {
  'overview.html': 'Chọn một ứng dụng nội bộ và vài đồng nghiệp để thử. Đi hết quy trình từ đăng nhập đến kiểm tra quyền trước khi mở rộng.',
  'architecture.html': 'Theo dõi hai đường kết nối của nhân viên khi họ mở ứng dụng nội bộ và khi họ truy cập Internet. Mỗi đường cần những điều kiện nào?',
  'module-1-account-setup.html': 'Xác nhận đúng tài khoản, tên nhóm và người quản trị dự phòng trước khi cấu hình dịch vụ.',
  'module-1b-account-administration.html': 'Ai cần sửa chính sách, ai chỉ cần xem nhật ký? Phân quyền theo công việc của từng người.',
  'module-2-identity-provider.html': 'Kết nối hệ thống đăng nhập công ty rồi kiểm tra email và nhóm người dùng trả về sau khi xác thực.',
  'module-3-device-enrollment.html': 'Dùng một máy thử để kiểm tra ai được đăng ký thiết bị và điều gì xảy ra sau khi đăng nhập.',
  'module-3b-device-profiles.html': 'Máy của nhân viên và máy của nhà thầu có thể cần cấu hình khác nhau. Xem thiết bị thực sự nhận cấu hình nào.',
  'module-3c-posture-checks.html': 'Thử truy cập cùng một ứng dụng từ hai máy có tình trạng bảo mật khác nhau để kiểm tra điều kiện truy cập.',
  'module-4-ztna-access.html': 'Chọn một ứng dụng, cho phép nhóm thử đăng nhập rồi kiểm tra bằng một tài khoản ngoài nhóm.',
  'module-4b-connectors.html': 'Xác định bên nào cần mở kết nối trước và máy nào phải liên lạc được với nhau để chọn cách kết nối phù hợp.',
  'module-5-gateway.html': 'Lần theo một lượt mở website trong nhật ký DNS và HTTP để xem chính sách nào có hiệu lực.',
  'module-5b-egress-policies.html': 'Dịch vụ bên ngoài nhìn thấy địa chỉ IP nào khi nhân viên kết nối từ nhà? Kiểm tra trước khi gửi danh sách IP cho đối tác.',
  'module-5c-remote-browser-isolation.html': 'Thử mở một trang trong trình duyệt cách ly rồi kiểm tra thao tác sao chép, tải tệp và in.',
  'module-5d-shadow-it.html': 'Đối chiếu dịch vụ thực tế nhân viên đang dùng với danh sách công ty đã duyệt.',
  'module-6-dlp.html': 'Dùng tệp mẫu chứa dữ liệu giả để thử quy tắc ngăn thất thoát dữ liệu và tìm những trường hợp bị chặn nhầm.',
  'module-7-ai-controls.html': 'Chọn một công việc nhân viên muốn làm bằng AI. Xác định công cụ được phép dùng và thông tin nào cần giữ lại trong công ty.',
  'module-7b-mcp-portals.html': 'Từ cùng một cổng MCP, hai nhóm người dùng có thể cần danh sách công cụ khác nhau. Kiểm tra bằng từng tài khoản.',
  'module-7c-ai-gateway.html': 'Gọi mô hình qua AI Gateway rồi đối chiếu thời gian phản hồi, trạng thái và dữ liệu được ghi lại.',
  'module-7d-agentic-internet.html': 'Khi trợ lý thay người dùng gọi dịch vụ khác, dịch vụ đó dựa vào đâu để kiểm tra quyền thực hiện thao tác?',
  'module-8-magic-wan.html': 'Thử kết nối một chi nhánh qua Cloudflare WAN và kiểm tra đường đi lẫn đường về của lưu lượng.',
  'best-practice-guide.html': 'So sánh cấu hình hiện tại với mục tiêu bảo vệ của nhóm. Ưu tiên thay đổi có thể thử và khôi phục dễ dàng.',
  'configuration-runbook.html': 'Ghi lại từng bước triển khai, người phụ trách, dấu hiệu thành công và cách quay lại trạng thái trước đó.',
};

export function onboardingLede(page: OnboardingPage): LocalizedString {
  return {
    vi: guideIntros[page.page] || page.ledeVi || page.ledeEn,
    en: page.ledeEn,
  };
}

export function onboardingHtml(page: OnboardingPage): LocalizedString {
  return {
    vi: page.htmlVi || page.htmlEn,
    en: page.htmlEn,
  };
}

export type SourceDiagram = {
  id: string;
  src: { vi: string; en: string };
  alt: LocalizedString;
  caption: LocalizedString;
  pageUrl: string;
};

const IMG = '/images/tracks/cloudflare-one';

export const cloudflareOneSourceDiagrams: SourceDiagram[] = [
  {
    id: 'architecture',
    src: { vi: `${IMG}/architecture.vi.svg`, en: `${IMG}/architecture.svg` },
    alt: {
      vi: 'Kiến trúc tham chiếu Cloudflare Zero Trust đầy đủ: mặt phẳng quản trị và quan sát phía trên; nguồn và on-ramp bên trái đi qua lớp bảo mật SASE của Cloudflare (danh tính và posture, Access/ZTNA, Gateway SWG, Shadow IT, Browser Isolation, DLP, kiểm soát AI/MCP/AI Gateway, kiểm soát egress, Magic Firewall) tới đích bên phải; và làn Agentic Internet chiều vào phía dưới cho kiểm soát AI crawler.',
      en: 'Cloudflare Zero Trust complete reference architecture: a management and observability plane on top; sources and on-ramps on the left connecting through Cloudflare’s SASE security stack (identity & posture, Access/ZTNA, Gateway SWG, Shadow IT, Browser Isolation, DLP, AI controls/MCP/AI Gateway, egress control, Magic Firewall) to destinations on the right; and an inbound Agentic Internet lane for AI crawler control at the bottom.',
    },
    caption: {
      vi: 'Kiến trúc tham chiếu đầy đủ — mặt phẳng quản trị (trên), xương sống Zero Trust chiều ra (giữa), và làn Agentic Internet chiều vào (dưới). Huy hiệu gắn từng khối với module tương ứng.',
      en: 'Complete reference architecture — management plane (top), outbound Zero Trust spine (middle), and the inbound Agentic Internet lane (bottom). Badges map each element to its module.',
    },
    pageUrl: '/tracks/cloudflare-one/c1-1-l1',
  },
  {
    id: 'workflow',
    src: { vi: `${IMG}/workflow.vi.svg`, en: `${IMG}/workflow.svg` },
    alt: {
      vi: 'Quy trình thiết lập ban đầu Cloudflare Zero Trust qua sáu phase — Nền tảng, Thiết bị, Access, Lọc web, Dữ liệu và AI, Mạng — kết thúc bằng Go-live.',
      en: 'Cloudflare Zero Trust onboarding workflow across six phases — Foundation, Devices, Access, Web filtering, Data & AI, Network — ending in Go-live.',
    },
    caption: {
      vi: 'Quy trình thiết lập ban đầu — sáu phase từ nền tảng tài khoản đến kết nối mạng, rồi đưa vào sử dụng. Mọi phase: pilot → validate → expand.',
      en: 'Onboarding workflow — six phases from account foundation to network connectivity, then go-live. At every phase: pilot → validate → expand.',
    },
    pageUrl: '/tracks/cloudflare-one/c1-1-l1',
  },
  {
    id: 'aisecurity',
    src: { vi: `${IMG}/aisecurity.vi.svg`, en: `${IMG}/aisecurity.svg` },
    alt: {
      vi: 'Bảo mật AI và MCP defense-in-depth: người dùng và AI agent đi qua bốn lớp — khám phá shadow AI, kiểm soát AI ứng dụng, bảo vệ prompt bằng DLP, quản trị MCP agent — trước khi tới AI mô hình và máy chủ MCP.',
      en: 'Cloudflare AI and MCP security defense-in-depth: users and AI agents pass through four layers — discover shadow AI, control AI apps, protect prompts with DLP, govern MCP agents — before reaching AI models and MCP servers.',
    },
    caption: {
      vi: 'Bảo mật AI và MCP — bốn lớp defense-in-depth giữa user/agent và nhà cung cấp AI, cộng AI Security for Apps (WAF) cho AI mà bạn xây.',
      en: 'AI & MCP security — four defense-in-depth layers between users/agents and AI providers, plus AI Security for Apps (WAF) for the AI you build.',
    },
    pageUrl: '/tracks/cloudflare-one/c1-1-l1',
  },
];
