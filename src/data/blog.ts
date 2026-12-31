import type { LocalizedString } from '../i18n/types';
import type { ReferenceDiagram } from './referenceDiagrams';
import { postCdnCache } from './blogPosts/cdn-cache';
import { postWafBeginner } from './blogPosts/waf-beginner';
import { postWorkersIntro } from './blogPosts/workers-intro';
import { postWorkersAi } from './blogPosts/workers-ai';
import { postAiGateway } from './blogPosts/ai-gateway';
import { postDeveloperPlatform } from './blogPosts/developer-platform';
import { postDnsProxyDamMayCamChoNguoiMoi } from './blogPosts/dns-proxy-dam-may-cam';
import { postDdosLaGiCloudflareBaoVeTheNao } from './blogPosts/ddos-la-gi-cloudflare-bao-ve';
import { postPagesVsWorkersKhiNaoDungGi } from './blogPosts/pages-vs-workers-khi-nao-dung';
import { postVectorizeRagTimKiemTriThucDonGian } from './blogPosts/vectorize-rag-tim-kiem-tri-thuc';
import { postR2LuuFileKhongPhiEgressChoNguoiMoi } from './blogPosts/r2-luu-file-khong-phi-egress';
import { postCacheRulesVsPageRulesNguoiMoi } from './blogPosts/cache-rules-vs-page-rules';
import { postAiGatewayChiPhiToken } from './blogPosts/ai-gateway-chi-phi-token';
import { postObservabilityLogsWorkersChoNguoiMoi } from './blogPosts/observability-logs-workers-cho-nguoi-moi';
import { postImageOptimizationCdnTocDo } from './blogPosts/image-optimization-cdn-toc-do';
import { postRateLimitingBaoVeFormLogin } from './blogPosts/rate-limiting-bao-ve-form-login';
import { postSandboxChayCodeAnToan } from './blogPosts/sandbox-chay-code-an-toan';
import { postBotManagementPhanBietNguoiVaBot } from './blogPosts/bot-management-phan-biet-nguoi';
import { postD1SqliteEdgeChoAppNho } from './blogPosts/d1-sqlite-edge-cho-app';
import { postAgentsSdkAgentAiTrenCloudflare } from './blogPosts/agents-sdk-agent-ai-tren';
import { postWranglerDeployTuMayTinhLenEdge } from './blogPosts/wrangler-deploy-tu-may-tinh';
import { postSslTlsHttpsCloudflareChoNguoiMoi } from './blogPosts/ssl-tls-https-cloudflare-cho';
import { postKvKeyValueEdgeKhi } from './blogPosts/kv-key-value-edge-khi';
import { postAiSecurityPromptInjectionNguoi } from './blogPosts/ai-security-prompt-injection-nguoi';
import { postLoadBalancingHaWebsiteDon } from './blogPosts/load-balancing-ha-website-don';
import { postZeroTrustAccessThayVpn } from './blogPosts/zero-trust-access-thay-vpn';
import { postWorkflowsTacVuDaiTren } from './blogPosts/workflows-tac-vu-dai-tren';
import { postQueuesHangDoiMessageTrenWorkers } from './blogPosts/queues-hang-doi-message';
import { postDurableObjectsPhoiHopTrangThaiEdge } from './blogPosts/durable-objects-trang-thai';
import { postTurnstileThayCaptchaBaoVeForm } from './blogPosts/turnstile-thay-captcha';
import { postTunnelCloudflaredKhongMoPort } from './blogPosts/tunnel-cloudflared-port';
import { postEmailRoutingVaEmailWorkers } from './blogPosts/email-routing-va-email-workers';
import { postArgoSmartRoutingGiamDoTre } from './blogPosts/argo-smart-routing-giam-do-tre';
import { postWaitingRoomBaoVeKhiTrafficBung } from './blogPosts/waiting-room-bao-ve-khi';
import { postZarazThirdPartyScriptGonHon } from './blogPosts/zaraz-third-party-script-gon';
import { postStreamVideoCdnChoNguoiMoi } from './blogPosts/stream-video-cdn-cho-nguoi';
import { postTransformRulesSuaHeaderUrl } from './blogPosts/transform-rules-sua-header-url';
import { postHyperdriveKetNoiPostgresNhanhHon } from './blogPosts/hyperdrive-ket-noi-postgres-nhanh';
import { postCasbSaasSecurityChoIt } from './blogPosts/casb-saas-security-cho-it';
import { postBrowserRenderingChupVaTuongTacTrang } from './blogPosts/browser-rendering-chup-va-tuong';
import { postApiShieldBaoVeApiSchema } from './blogPosts/api-shield-bao-ve-api';

export type BlogTopic = 'ai' | 'security' | 'cdn' | 'workers' | 'developer-platform';
export type BlogLevel = 'entry' | 'intermediate';

export type BlogSection = {
  heading: LocalizedString;
  paragraphs: LocalizedString[];
  /** Optional mid-article official diagram slug from referenceDiagrams */
  diagramSlug?: string;
  /** Optional local screenshot under /images/blog/ or /ref-diagrams/ */
  image?: BlogImage;
};

export type BlogFaq = {
  question: LocalizedString;
  answer: LocalizedString;
  /** Optional source attribution retained by imported FAQ entries. */
  location?: string;
  text?: string;
  sourceUrl?: string;
  quote?: string;
};

export type BlogSource = {
  title: string;
  href: string;
};

export type BlogHubLink = {
  href: string;
  label: LocalizedString;
};

/** Local or hub image (prefer committed /ref-diagrams or /images/blog screenshots). */
export type BlogImage = {
  src: string;
  alt: LocalizedString;
  caption?: LocalizedString;
  /** e.g. Cloudflare Dashboard · Security → WAF */
  credit?: LocalizedString;
  /**
   * Where the image comes from (docs/blog/RUBRIC.md § Images). Required for
   * new posts except files under /ref-diagrams/. Never use `illustration`
   * for anything that looks like the Cloudflare dashboard.
   */
  provenance?: 'dashboard-capture' | 'official-diagram' | 'original-diagram' | 'illustration';
  /** License for `illustration` (e.g. "Own work, CC BY 4.0"). */
  license?: string;
  /** Original diagram labels are product names/arrows only, so one SVG serves every language. */
  labelsLanguageNeutral?: boolean;
};

export type BlogPost = {
  slug: string;
  date: string;
  updated?: string;
  topic: BlogTopic;
  level: BlogLevel;
  readingMinutes: number;
  title: LocalizedString;
  description: LocalizedString;
  excerpt: LocalizedString;
  keywords: LocalizedString;
  sections: BlogSection[];
  faq: BlogFaq[];
  sources: BlogSource[];
  relatedTrack?:
    | 'application-services'
    | 'developer-platform'
    | 'cloudflare-one'
    | 'ai-security-adoption'
    | 'operational-excellence';
  relatedProductSlugs?: string[];
  relatedPostSlugs: string[];
  hubLinks: BlogHubLink[];
  /**
   * Official Cloudflare Reference Architecture diagram slugs
   * (files under public/ref-diagrams — see src/data/referenceDiagrams.ts).
   */
  diagramSlugs?: string[];
  /** Extra screenshots (Dashboard UI, etc.) stored under public/images/blog/ */
  images?: BlogImage[];
};

export const blogTopicLabels: Record<BlogTopic, LocalizedString> = {
  ai: { vi: 'AI', en: 'AI', km: 'AI' },
  security: { vi: 'Bảo mật', en: 'Security', km: 'សុវត្ថិភាព' },
  cdn: { vi: 'CDN', en: 'CDN', km: 'CDN' },
  workers: { vi: 'Workers', en: 'Workers', km: 'Workers' },
  'developer-platform': { vi: 'Developer Platform', en: 'Developer Platform', km: 'Developer Platform' },
};

export const blogLevelLabels: Record<BlogLevel, LocalizedString> = {
  entry: { vi: 'Cơ bản', en: 'Entry', km: 'កម្រិតចាប់ផ្តើម' },
  intermediate: { vi: 'Trung cấp', en: 'Intermediate', km: 'កម្រិតមធ្យម' },
};

export const blogIntro: LocalizedString = {
  vi: 'Chọn một câu hỏi về bảo mật, tốc độ website, lập trình hoặc AI. Mỗi bài giải thích vấn đề qua một ví dụ và gợi ý cách kiểm tra trên hệ thống của bạn.',
  en: 'Plain-language Cloudflare explainers — AI, Security, CDN, Workers, and the Developer Platform. Each post rewrites ideas from blog.cloudflare.com for beginners and intermediate learners, with links to keep learning on this hub.',
};

export const blogSourceNote: LocalizedString = {
  vi: 'Bạn có thể mở tài liệu ngay dưới đoạn đang đọc. Khi áp dụng cho hệ thống của mình, hãy kiểm tra hạn mức và tính năng của gói đang dùng.',
  en: 'Links below each passage open the supporting documentation. Check the limits and features for your plan before applying the example.',
  km: 'តំណក្រោមកថាខណ្ឌនីមួយៗបើកឯកសារយោង។ ពិនិត្យកម្រិត និងមុខងារនៃគម្រោងអ្នកមុនពេលអនុវត្ត។',
};

/** All published blog posts (6 seed + cadence posts from the editorial queue). */
export const blogPosts: BlogPost[] = [
  postCdnCache,
  postWafBeginner,
  postWorkersIntro,
  postWorkersAi,
  postAiGateway,
  postDeveloperPlatform,
  postDnsProxyDamMayCamChoNguoiMoi,
  postDdosLaGiCloudflareBaoVeTheNao,
  postPagesVsWorkersKhiNaoDungGi,
  postVectorizeRagTimKiemTriThucDonGian,
  postR2LuuFileKhongPhiEgressChoNguoiMoi,
  postCacheRulesVsPageRulesNguoiMoi,
  postBotManagementPhanBietNguoiVaBot,
  postD1SqliteEdgeChoAppNho,
  postAgentsSdkAgentAiTrenCloudflare,
  postWranglerDeployTuMayTinhLenEdge,
  postSslTlsHttpsCloudflareChoNguoiMoi,
  postKvKeyValueEdgeKhi,
  postAiSecurityPromptInjectionNguoi,
  postLoadBalancingHaWebsiteDon,
  postZeroTrustAccessThayVpn,
  postWorkflowsTacVuDaiTren,
  postAiGatewayChiPhiToken,
  postObservabilityLogsWorkersChoNguoiMoi,
  postImageOptimizationCdnTocDo,
  postRateLimitingBaoVeFormLogin,
  postSandboxChayCodeAnToan,
  postQueuesHangDoiMessageTrenWorkers,
  postDurableObjectsPhoiHopTrangThaiEdge,
  postTurnstileThayCaptchaBaoVeForm,
  postTunnelCloudflaredKhongMoPort,
  postEmailRoutingVaEmailWorkers,
  postArgoSmartRoutingGiamDoTre,
  postWaitingRoomBaoVeKhiTrafficBung,
  postZarazThirdPartyScriptGonHon,
  postStreamVideoCdnChoNguoiMoi,
  postTransformRulesSuaHeaderUrl,
  postHyperdriveKetNoiPostgresNhanhHon,
  postCasbSaasSecurityChoIt,
  postBrowserRenderingChupVaTuongTacTrang,
  postApiShieldBaoVeApiSchema,
].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

export function getBlogPost(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}

export function getRelatedBlogPosts(post: BlogPost, limit = 3): BlogPost[] {
  const bySlug = post.relatedPostSlugs
    .map((s) => getBlogPost(s))
    .filter((p): p is BlogPost => Boolean(p));
  if (bySlug.length >= limit) return bySlug.slice(0, limit);
  const rest = blogPosts.filter(
    (p) => p.slug !== post.slug && !bySlug.some((r) => r.slug === p.slug),
  );
  return [...bySlug, ...rest].slice(0, limit);
}

export function getBlogPostsByTopic(topic: BlogTopic): BlogPost[] {
  return blogPosts.filter((p) => p.topic === topic);
}

export function blogPostPath(slug: string): string {
  return `/blog/${slug}/`;
}

function articleText(post: BlogPost): LocalizedString[] {
  return [
    post.title,
    post.description,
    ...post.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
    ...post.faq.flatMap((f) => [f.question, f.answer]),
  ];
}

/** A related post slug or a link in the bibliography alone does not make this a WAF article. */
export function mentionsWaf(post: BlogPost, diagrams: ReferenceDiagram[]): boolean {
  const waf = /\bwafs?\b|\bweb application firewalls?\b|tường lửa ứng dụng web/i;
  const text = [...articleText(post), post.excerpt];
  for (const image of [...(post.images ?? []), ...post.sections.map((section) => section.image)]) {
    if (image?.caption) text.push(image.caption);
    if (image?.alt) text.push(image.alt);
  }
  for (const diagram of diagrams) {
    if (diagram.concepts.some((term) => waf.test(term))) return true;
    text.push(diagram.title, diagram.summary);
  }
  return text.some((part) => Object.values(part ?? {}).some((value) => waf.test(value)));
}

/** Approximate word count for a language (space-separated tokens). */
export function countBlogWords(post: BlogPost, lang: 'vi' | 'en'): number {
  const parts = articleText(post).map((part) => part?.[lang] ?? '');
  return parts.join(' ').trim().split(/\s+/).filter(Boolean).length;
}
