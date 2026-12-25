import type { LocalizedString } from '../i18n/types';

export type ChecklistSection = {
  id: string;
  anchor: string;
  title: LocalizedString;
  items: { id: string; text: LocalizedString }[];
};

export const beginnerChecklist: ChecklistSection[] = [
  {
    id: 'goal',
    anchor: '1-hieu-muc-tieu-cua-ban',
    title: { vi: '1. Bạn muốn làm gì với Cloudflare?', en: '1) Understand your goal' },
    items: [
      {
        id: 'goal-1',
        text: {
          vi: 'Tôi biết mình cần bảo vệ ứng dụng, xây dịch vụ mới hay kiểm soát quyền truy cập.',
          en: 'I know whether I want to protect, build, or secure access',
        },
      },
      {
        id: 'goal-2',
        text: {
          vi: 'Tôi đã chọn được lộ trình phù hợp với mục tiêu của mình.',
          en: 'I know which Cloudflare track fits my goal',
        },
      },
      {
        id: 'goal-3',
        text: {
          vi: 'Tôi giải thích được một yêu cầu đi từ người dùng qua Cloudflare đến máy chủ gốc như thế nào.',
          en: 'I can explain user → Cloudflare → origin/app flow',
        },
      },
    ],
  },
  {
    id: 'protect',
    anchor: '2-neu-ban-protect-applications',
    title: { vi: '2. Bảo vệ ứng dụng', en: '2) If you protect applications' },
    items: [
      { id: 'p-1', text: { vi: 'Tôi có tên miền để thực hành.', en: 'I have a domain' } },
      { id: 'p-2', text: { vi: 'Tôi biết các bản ghi DNS đang trỏ đến đâu.', en: 'I know my DNS records' } },
      {
        id: 'p-3',
        text: {
          vi: 'Tôi biết bản ghi nào cần bật proxy qua Cloudflare.',
          en: 'I know which records should be proxied',
        },
      },
      { id: 'p-4', text: { vi: 'Tôi biết địa chỉ máy chủ gốc.', en: 'I know my origin address' } },
      {
        id: 'p-5',
        text: {
          vi: 'Tôi phân biệt được nội dung tĩnh và nội dung thay đổi theo từng người dùng.',
          en: 'I know the difference between static and dynamic content',
        },
      },
      {
        id: 'p-6',
        text: {
          vi: 'Tôi đã xác định các đường dẫn cần ưu tiên bảo vệ như đăng nhập, API, thanh toán và quản trị.',
          en: 'I know my critical paths: login, API, checkout, admin',
        },
      },
    ],
  },
  {
    id: 'build',
    anchor: '3-neu-ban-build-applications',
    title: { vi: '3. Xây dựng ứng dụng', en: '3) If you build applications' },
    items: [
      {
        id: 'b-1',
        text: {
          vi: 'Tôi biết ứng dụng của mình dùng trang tĩnh, dựng trang trên máy chủ, cung cấp API hay kết hợp cả giao diện và máy chủ.',
          en: 'I know whether my app is static, server-rendered, API-based, or full-stack',
        },
      },
      {
        id: 'b-2',
        text: {
          vi: 'Tôi biết khi nào cần cơ sở dữ liệu, kho lưu tệp hoặc kho lưu cặp khóa và giá trị.',
          en: 'I know whether I need database, object storage, or key-value storage',
        },
      },
      {
        id: 'b-3',
        text: {
          vi: 'Tôi có thể đưa một trang web đơn giản lên Cloudflare Pages.',
          en: 'I can deploy a basic Pages site',
        },
      },
      {
        id: 'b-4',
        text: {
          vi: 'Tôi có thể viết một Worker xử lý yêu cầu đến một đường dẫn API.',
          en: 'I can create a simple Worker/API route',
        },
      },
    ],
  },
  {
    id: 'secure',
    anchor: '4-neu-ban-secure-users-workforce',
    title: { vi: '4. Kiểm soát quyền truy cập', en: '4) If you secure users/workforce' },
    items: [
      {
        id: 's-1',
        text: {
          vi: 'Tôi biết tổ chức đang dùng dịch vụ nào để xác thực người dùng.',
          en: 'I know my identity provider',
        },
      },
      {
        id: 's-2',
        text: { vi: 'Tôi đã liệt kê các ứng dụng nội bộ.', en: 'I have a list of private applications' },
      },
      {
        id: 's-3',
        text: {
          vi: 'Tôi biết từng người hoặc nhóm cần truy cập ứng dụng nào.',
          en: 'I know which users/groups need access',
        },
      },
      {
        id: 's-4',
        text: {
          vi: 'Tôi đã chọn việc cần làm trước, chẳng hạn thay VPN, bảo vệ khi duyệt web, kiểm soát ứng dụng SaaS hoặc ngăn rò rỉ dữ liệu.',
          en: 'I know whether my first use case is VPN replacement, secure browsing, SaaS security, or DLP',
        },
      },
    ],
  },
  {
    id: 'current',
    anchor: '5-cap-nhat-tai-lieu-chinh-thuc',
    title: { vi: '5. Cập nhật kiến thức', en: '5) Stay current & official docs' },
    items: [
      {
        id: 'c-1',
        text: {
          vi: 'Tôi đã lưu đường dẫn đến tài liệu Cloudflare cho lộ trình của mình.',
          en: 'I bookmarked developers.cloudflare.com for my track',
        },
      },
      {
        id: 'c-2',
        text: {
          vi: 'Tôi giải thích được Workers AI và AI Gateway đảm nhiệm những việc gì.',
          en: 'I know the difference between Workers AI and AI Gateway',
        },
      },
      {
        id: 'c-3',
        text: {
          vi: 'Tôi biết tìm hướng dẫn kết nối máy chủ nội bộ theo tên Cloudflare Tunnel.',
          en: 'I use Cloudflare Tunnel (not the old “Argo Tunnel” name)',
        },
      },
      {
        id: 'c-4',
        text: {
          vi: 'Tôi đã xem lộ trình 7 ngày hoặc kho tài nguyên để chọn bài tiếp theo.',
          en: 'I reviewed the 7-day path or Resource Hub in this hub',
        },
      },
    ],
  },
];
