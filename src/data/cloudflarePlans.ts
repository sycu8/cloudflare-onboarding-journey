import type { LocalizedString } from '../i18n/types';
import plansData from './cloudflarePlans.data.json';
import { planExplanations } from './planExplanations';

export type PlanTier = 'free' | 'pro' | 'business' | 'enterprise';

export type PlanCell = string;

export type PlanFeature = {
  id: string;
  name: LocalizedString;
  explanation: LocalizedString;
  free: PlanCell;
  pro: PlanCell;
  business: PlanCell;
  enterprise: PlanCell;
  note?: LocalizedString;
};

export type PlanCategory = {
  id: string;
  title: LocalizedString;
  features: PlanFeature[];
};

// Keep the source spreadsheet intact. Its section labels have no plan values.
const tiers: PlanTier[] = ['free', 'pro', 'business', 'enterprise'];
const reviewed: Record<string, Partial<PlanFeature>> = {
  // https://developers.cloudflare.com/cache/how-to/purge-cache/#availability-and-limits
  'cache-purge-by-tag': { free: 'yes', pro: 'yes', business: 'yes' },
  'cache-purge-by-host': { free: 'yes', pro: 'yes', business: 'yes' },
  // https://developers.cloudflare.com/waiting-room/plans/
  'waiting-room': { business: '1 Basic', enterprise: '1 Basic' },
  // https://developers.cloudflare.com/waf/rate-limiting-rules/
  'rate-limiting-rules': {
    free: '1', pro: '2', business: '5', enterprise: '100*',
    note: {
      vi: '* Gói Enterprise cần có Application Security. Hạn mức thực tế phụ thuộc hợp đồng.',
      en: '* Enterprise requires Application Security. The actual limit depends on your contract.',
    },
  },
};

export const planCategories: PlanCategory[] = plansData.categories.map((category) => ({
  ...category,
  features: category.features
    .filter((feature) => tiers.some((tier) => feature[tier].trim()))
    // The imported notes are English spreadsheet excerpts, some truncated. Only
    // pass reviewed footnotes and complete explanations to the interactive table.
    .map(({ note: _excerpt, ...feature }) => {
      const explanation = planExplanations[feature.id];
      if (!explanation?.vi.trim() || !explanation?.en.trim()) {
        throw new Error(`Missing plan explanation for ${feature.id}`);
      }
      return { ...feature, ...reviewed[feature.id], explanation };
    }),
}));
export const businessEnterpriseHighlights = planCategories.flatMap((category) =>
  category.features.filter((feature) => feature.business !== feature.enterprise)
    .map((feature) => ({ ...feature, categoryId: category.id })),
);

export const PLANS_SOURCE_NOTE: LocalizedString = {
  vi: 'Bảng dựa trên dữ liệu năm 2025 và cập nhật một số hạn mức trong năm 2026. Giá và quyền sử dụng có thể thay đổi theo hợp đồng.',
  en: 'This comparison uses 2025 data with selected limits updated in 2026. Pricing and entitlements can vary by contract.',
};

export const plansPageIntro: LocalizedString = {
  vi: 'Chọn tính năng bạn cần rồi so sánh bốn gói trên cùng một dòng. Nếu chỉ muốn xem điểm khác nhau giữa Business và Enterprise, hãy dùng bộ lọc ngay trên bảng.',
  en: 'Find a feature and compare all four plans side by side. Use the filter to focus on differences between Business and Enterprise.',
};

const subscription: LocalizedString = { vi: 'Theo tháng hoặc năm', en: 'Monthly or yearly' };

export const planTierCards: {
  id: PlanTier;
  name: LocalizedString;
  tagline: LocalizedString;
  typicalBuyer: LocalizedString;
  pricingHint: LocalizedString;
}[] = [
  {
    id: 'free',
    name: { vi: 'Free', en: 'Free' },
    tagline: { vi: 'Trang cá nhân', en: 'Personal sites' },
    typicalBuyer: {
      vi: 'Bạn có thể thử quản lý DNS và dùng CDN để tải ảnh nhanh hơn cho blog.',
      en: 'Try managing DNS and serving images for your blog through a CDN.',
    },
    pricingHint: { vi: 'Miễn phí', en: 'Free of charge' },
  },
  {
    id: 'pro',
    name: { vi: 'Pro', en: 'Pro' },
    tagline: { vi: 'Website dịch vụ', en: 'Service websites' },
    typicalBuyer: {
      vi: 'Dùng bộ quy tắc WAF của Cloudflare để bảo vệ biểu mẫu đặt lịch.',
      en: 'Use Cloudflare’s managed WAF rules to protect your booking form.',
    },
    pricingHint: subscription,
  },
  {
    id: 'business',
    name: { vi: 'Business', en: 'Business' },
    tagline: { vi: 'Cửa hàng trực tuyến', en: 'Online stores' },
    typicalBuyer: {
      vi: 'Bạn có thể bỏ qua bộ nhớ đệm khi cookie cho biết khách đã đăng nhập.',
      en: 'Bypass the cache when a cookie tells you a customer has signed in.',
    },
    pricingHint: subscription,
  },
  {
    id: 'enterprise',
    name: { vi: 'Enterprise', en: 'Enterprise' },
    tagline: { vi: 'Ứng dụng trọng yếu', en: 'Critical applications' },
    typicalBuyer: {
      vi: 'Bạn có thể thỏa thuận mức hỗ trợ khi sự cố làm gián đoạn giao dịch.',
      en: 'When downtime could disrupt transactions, you can agree on specific support terms.',
    },
    pricingHint: { vi: 'Theo hợp đồng', en: 'Custom contract' },
  },
];

export const smeDecisionGuide: {
  title: LocalizedString;
  bullets: LocalizedString[];
}[] = [
  {
    title: { vi: 'Chọn Business khi…', en: 'Choose Business when…' },
    bullets: [
      {
        vi: 'Bạn cần WAF custom rules, SLA uptime cam kết, và cache rule linh hoạt (ví dụ bypass theo cookie) nhưng chưa cần custom cache keys hoặc IP ưu tiên.',
        en: 'You need custom WAF rules, committed uptime SLA, and flexible cache rules (for example bypass on cookie) but not custom cache keys or prioritized IPs.',
      },
      {
        vi: 'Team vận hành nhỏ (1–5 người) quản lý vài zone môi trường chính thức, ngân sách cố định hơn Enterprise.',
        en: 'A small ops team (1–5) manages a few production zones with more predictable spend than Enterprise.',
      },
      {
        vi: 'Ưu tiên PCI DSS, image optimization, và hỗ trợ chat 24/7 so với Free/Pro.',
        en: 'You want PCI DSS, image optimization, and 24/7 chat support vs Free/Pro.',
      },
    ],
  },
  {
    title: { vi: 'Chọn Enterprise khi…', en: 'Choose Enterprise when…' },
    bullets: [
      {
        vi: 'Cần Enterprise DDoS, custom cache keys, hoặc routing IP ưu tiên cho lưu lượng quan trọng. Purge theo tag và tên máy không phải lý do chọn Enterprise.',
        en: 'You need Enterprise DDoS, custom cache keys, or prioritized IP routing for critical traffic. Purge by tag and hostname is not a reason to choose Enterprise.',
      },
      {
        vi: 'Triển khai Zero Trust rộng: Access Premium, Gateway/SWG, Browser Isolation, nhiều danh tính nhà cung cấp — vượt gói “50 người dùng” của Business.',
        en: 'Broad Zero Trust: Access Premium, Gateway/SWG, Browser Isolation, many IdPs — beyond Business “50 users” style limits.',
      },
      {
        vi: 'Yêu cầu compliance, Logpush đầy đủ, named CSM/TSE, POC kiến trúc, hoặc hợp đồng đa năm với cam kết SLA chi tiết.',
        en: 'You need compliance workflows, full Logpush, named CSM/TSE, architecture POC, or multi-year contracts with detailed SLAs.',
      },
    ],
  },
];

/** Curated SME-facing differences (Business vs Enterprise only) */
export const smeKeyDifferentiators: {
  feature: LocalizedString;
  business: LocalizedString;
  enterprise: LocalizedString;
  whyItMatters: LocalizedString;
}[] = [
  {
    feature: { vi: 'Custom Cache Keys', en: 'Custom Cache Keys' },
    business: { vi: 'Không', en: 'No' },
    enterprise: { vi: 'Có', en: 'Yes' },
    whyItMatters: {
      vi: 'Hữu ích khi nhiều tenant/API dùng chung URL pattern — cache đúng theo header/cookie.',
      en: 'Useful for multi-tenant APIs sharing URL patterns — cache correctly by header/cookie.',
    },
  },
  {
    feature: { vi: 'Enterprise DDoS mitigation', en: 'Enterprise DDoS mitigation' },
    business: { vi: 'Không', en: 'No' },
    enterprise: { vi: 'Có', en: 'Yes' },
    whyItMatters: {
      vi: 'Mục tiêu giảm rủi ro tấn công lớn lên brand/doanh thu trực tuyến.',
      en: 'Reduces risk from large attacks on brand and online revenue.',
    },
  },
  {
    feature: { vi: 'Cache purge (tag / host)', en: 'Cache purge (tag / host)' },
    business: { vi: 'Không', en: 'No' },
    enterprise: { vi: 'Có', en: 'Yes' },
    whyItMatters: {
      vi: 'Deploy nhanh nhiều microsite hoặc SaaS — xóa cache theo nhóm thay vì purge toàn zone.',
      en: 'Faster releases across microsites or SaaS — invalidate by group instead of whole zone.',
    },
  },
  {
    feature: { vi: 'Prioritized IP ranges', en: 'Prioritized IP ranges' },
    business: { vi: 'Không', en: 'No' },
    enterprise: { vi: 'Có', en: 'Yes' },
    whyItMatters: {
      vi: 'Traffic enterprise đi tuyến ưu tiên — ít biến động routing hơn gói thấp.',
      en: 'Enterprise traffic uses prioritized routing — fewer routing surprises vs lower tiers.',
    },
  },
  {
    feature: { vi: 'API Shield', en: 'API Shield' },
    business: { vi: 'Không / hạn chế', en: 'No / limited' },
    enterprise: { vi: 'Custom pricing', en: 'Custom pricing' },
    whyItMatters: {
      vi: 'Bảo vệ API machine-to-machine (schema, mTLS, discovery) — phổ biến ở SME fintech/B2B.',
      en: 'Protects machine-to-machine APIs (schema, mTLS, discovery) — common for fintech/B2B SMEs.',
    },
  },
  {
    feature: { vi: 'Cloudflare Access', en: 'Cloudflare Access' },
    business: { vi: '~50 users included', en: '~50 users included' },
    enterprise: { vi: 'Custom pricing / scale', en: 'Custom pricing / scale' },
    whyItMatters: {
      vi: 'Khi toàn công ty remote cần ZTNA thay VPN — Enterprise scale theo nhân sự & IdP.',
      en: 'When the whole company needs ZTNA instead of VPN — Enterprise scales with headcount and IdPs.',
    },
  },
];

export const OFFICIAL_PLANS_URL = 'https://www.cloudflare.com/plans/';
export const CONTACT_SALES_URL = 'https://www.cloudflare.com/plans/enterprise/contact/';
