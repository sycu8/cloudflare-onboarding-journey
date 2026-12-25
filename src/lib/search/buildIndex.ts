import { guides, sectorKeys, sectors, sectorPath } from '../../data/platform';
import { blogIntro, blogPosts } from '../../data/blog';
import { cf101TerminologySections } from '../../data/cf101Terminology';
import { getAllFlatTrackLessons } from '../../data/trackLessons';
import { glossary } from '../../data/glossary';
import { chapterPath, newsroomExamples } from '../../data/newsroom';
import { mobileNavMore, primaryNavItems } from '../../data/navigation';
import { productPages } from '../../data/productPages';
import { resources } from '../../data/resources';
import { tracks } from '../../data/tracks';
import { useCases } from '../../data/useCases';
import { roleRoadmaps } from '../../data/roleRoadmaps';
import { contentRoadmapStages } from '../../data/contentRoadmap';
import { getAllTutorialPreviews, getTutorialHubPath } from '../../data/tutorialPreviews';
import { developerLabTracks, developerLabsIntro, DEVELOPER_LABS_HUB_PATH, developerLabHubPath } from '../../data/developerLabs';
import { getLabArticles, loc } from '../../data/developerLabArticles';
import type { SearchDocument } from '../../types/search';
import { blogKeywordText, localePair, localeText } from './localeText';

function doc(
  id: string,
  href: string,
  title: { vi: string; en: string; km?: string },
  description: { vi: string; en: string; km?: string },
  category?: string,
  keywords?: string,
): SearchDocument {
  return { id, href, title, description, category, keywords };
}

/** Aggregates bilingual hub content for instant (keyword) search. */
export function buildSearchDocuments(): SearchDocument[] {
  const out: SearchDocument[] = [];

  const staticPages: Array<{ href: string; title: SearchDocument['title']; description: SearchDocument['title']; category: string }> = [
    {
      href: '/',
      title: { vi: 'Trang chủ', en: 'Home', km: 'ទំព័រដើម' },
      description: {
        vi: 'Bắt đầu học Cloudflare từ con số 0 — lộ trình, danh sách kiểm tra, bài kiểm tra.',
        en: 'Start learning Cloudflare from zero — tracks, checklist, quiz.',
        km: 'ចាប់ផ្តើមរៀន Cloudflare ពីសូន្យ — tracks, checklist, quiz.',
      },
      category: 'Hub',
    },
    {
      href: '/best-practices/',
      title: { vi: 'AppSec Best Practices', en: 'AppSec Best Practices' },
      description: {
        vi: 'Thử biểu thức WAF, kiểm tra xung đột quy tắc, Rate Limiting, API Shield, Bot Management, JWT, PCI DSS và OWASP.',
        en: 'Test WAF expressions and check rule conflicts, rate limiting, API Shield, Bot Management, JWT, PCI DSS and OWASP.',
      },
      category: 'Learning',
    },
    {
      href: '/best-practices/#zero-wire',
      title: { vi: 'Zero Wire · CVE và bản tin', en: 'Zero Wire · CVEs and briefings' },
      description: {
        vi: 'Tra cứu CVE, bản tin Cloudflare Radar, phạm vi bảo vệ WAF và Rule ID.',
        en: 'Search CVEs, Cloudflare Radar briefings, WAF coverage and rule IDs.',
      },
      category: 'Learning',
    },
    {
      href: '/start-here/assessment/',
      title: { vi: 'Tự kiểm tra sau sáu chương', en: 'Six-chapter assessment', km: 'តេស្តទាំងប្រាំមួយជំពូក' },
      description: { vi: 'Làm sáu câu hỏi về tòa soạn và xem lại tiến độ thực hành.', en: 'Check your answers and lab progress.', km: 'ពិនិត្យចម្លើយ និងវឌ្ឍនភាពលំហាត់។' },
      category: 'Learning',
    },
    {
      href: '/start-here/',
      title: { vi: 'Bắt đầu tại đây', en: 'Start here', km: 'ចាប់ផ្តើមនៅទីនេះ' },
      description: {
        vi: 'Điểm khởi đầu cho người mới — chọn lộ trình và bước tiếp theo.',
        en: 'Starting point for beginners — pick a path and next steps.',
        km: 'ចំណុចចាប់ផ្តើមសម្រាប់អ្នកថ្មី — ជ្រើសរើសផ្លូវ និងជំហានបន្ទាប់។',
      },
      category: 'Hub',
    },
    {
      href: '/cloudflare-101/',
      title: { vi: 'Cloudflare 101', en: 'Cloudflare 101', km: 'Cloudflare 101' },
      description: {
        vi: 'Thuật ngữ, hướng dẫn thực hành DNS/TLS/WAF và bản đồ sản phẩm.',
        en: 'Terminology, practical DNS/TLS/WAF guides, and product map.',
        km: 'ពាក្យបច្ចេកទេស, មគ្គុទ្ទេសក៍ DNS/TLS/WAF និងផែនទីផលិតផល។',
      },
      category: 'Learning',
    },
    {
      href: '/first-week/',
      title: { vi: 'Lộ trình 7 ngày', en: '7-day path', km: 'ផ្លូវ 7 ថ្ងៃ' },
      description: {
        vi: 'Kế hoạch học Cloudflare trong tuần đầu.',
        en: 'A one-week plan to learn Cloudflare.',
        km: 'ផែនការរៀន Cloudflare ក្នុងសប្តាហ៍ទីមួយ។',
      },
      category: 'Learning',
    },
    {
      href: '/workshop/',
      title: { vi: 'Hội thảo & sự kiện', en: 'Workshops & events', km: 'Workshop & ព្រឹត្តិការណ៍' },
      description: {
        vi: 'Sự kiện cộng đồng PeerPoint và đăng ký workshop.',
        en: 'PeerPoint community events and workshop registration.',
        km: 'ព្រឹត្តិការណ៍សហគមន៍ PeerPoint និងការចុះឈ្មោះ workshop។',
      },
      category: 'Community',
    },
    {
      href: '/glossary/',
      title: { vi: 'Thuật ngữ', en: 'Glossary', km: 'Glossary' },
      description: {
        vi: 'Từ điển thuật ngữ Cloudflare song ngữ.',
        en: 'Bilingual Cloudflare glossary.',
        km: 'វចនានុក្រម Cloudflare ពហុភាសា។',
      },
      category: 'Reference',
    },
    {
      href: '/search/',
      title: { vi: 'Tìm kiếm', en: 'Search', km: 'ស្វែងរក' },
      description: {
        vi: 'Tìm trang, thuật ngữ và nội dung học trên trang này.',
        en: 'Find pages, terms, and learning content on the hub.',
        km: 'ស្វែងរកទំព័រ, ពាក្យ, និងមាតិកាសិក្សានៅលើ hub។',
      },
      category: 'Hub',
    },
    {
      href: '/content-roadmap/',
      title: { vi: 'Lộ trình nội dung', en: 'Content Roadmap', km: 'Content Roadmap' },
      description: {
        vi: 'Học từ Internet, DNS, CDN đến Cloudflare — lộ trình từ con số 0.',
        en: 'Learn from Internet, DNS, CDN to Cloudflare — zero-to-hero path.',
        km: 'រៀនពី Internet, DNS, CDN ទៅ Cloudflare — ផ្លូវពីសូន្យ។',
      },
      category: 'Learning',
    },
    {
      href: '/roadmaps/',
      title: { vi: 'Roadmap theo vai trò', en: 'Role roadmaps', km: 'Role roadmaps' },
      description: {
        vi: 'Lộ trình cho Sales, SE, Developer, IT Admin, Founder, Student.',
        en: 'Roadmaps for Sales, SE, Developer, IT Admin, Founder, Student.',
        km: 'Roadmaps for Sales, SE, Developer, IT Admin, Founder, Student.',
      },
      category: 'Learning',
    },
    {
      href: '/cheatsheets/ai-protection-portfolio/',
      title: { vi: 'Cheatsheet bảo vệ AI', en: 'AI Protection Portfolio cheatsheet' },
      description: {
        vi: 'CASB, SWG, RBI, AI Gateway, WAF/Bots và Radar cho AI security.',
        en: 'CASB, SWG, RBI, AI Gateway, WAF/Bots, and Radar for AI security.',
      },
      category: 'Reference',
    },
    {
      href: '/blog/',
      title: { vi: 'Blog học Cloudflare', en: 'Cloudflare learning blog' },
      description: blogIntro,
      category: 'Blog',
    },
  ];

  for (const page of staticPages) {
    out.push(doc(page.href, page.href, page.title, page.description, page.category));
  }

  for (const [id,guide] of Object.entries(guides)) {
    out.push(doc('platform-'+id,guide.href,guide.name,guide.description,'Learning',guide.title.vi+' '+guide.title.en));
  }
  for (const k of sectorKeys) {
    if (k === 'banking') continue;
    const s = sectors[k];
    out.push(doc('platform-'+k,sectorPath(k),s.title,s.story,'Learning',s.label.vi+' '+s.label.en));
  }

  for (const example of newsroomExamples) {
    out.push(
      doc(
        `newsroom-${example.id}`,
        chapterPath(example.id),
        example.title,
        example.explanation,
        'Learning',
        `${example.reference} ${Object.values(example.question).join(' ')}`,
      ),
    );
  }

  for (const item of [...primaryNavItems, ...mobileNavMore]) {
    if (out.some((d) => d.href === item.href)) continue;
    out.push(
      doc(
        `nav-${item.href}`,
        item.href,
        item.label,
        { vi: `Trang ${localeText(item.label, 'vi')}`, en: `${localeText(item.label, 'en')} page` },
        'Navigation',
      ),
    );
  }

  for (const track of tracks) {
    out.push(
      doc(
        `track-${track.slug}`,
        `/tracks/${track.slug}/`,
        track.title,
        track.description,
        'Track',
        track.keyConcepts.join(' '),
      ),
    );
  }

  for (const lesson of getAllFlatTrackLessons()) {
    out.push(
      doc(
        `lesson-${lesson.id}`,
        `/tracks/${lesson.trackSlug}/${lesson.id}/`,
        lesson.title,
        lesson.body,
        'Lesson',
        `${localeText(lesson.trackTitle, 'en')} ${localeText(lesson.moduleTitle, 'en')}`,
      ),
    );
  }

  for (const uc of useCases) {
    out.push(
      doc(
        `use-case-${uc.slug}`,
        `/use-cases/${uc.slug}/`,
        uc.title,
        uc.problem,
        'Use case',
        uc.relatedTrack,
      ),
    );
  }

  for (const product of productPages) {
    out.push(
      doc(
        `product-${product.slug}`,
        `/products/${product.slug}/`,
        product.name,
        product.summary,
        'Product',
        `${localeText(product.categoryLabel, 'en')} ${product.relatedTrack}`,
      ),
    );
  }

  for (const term of glossary) {
    out.push(
      doc(
        `glossary-${term.term}`,
        '/glossary/',
        { vi: term.term, en: term.term },
        term.definition,
        'Glossary',
        `${term.category} ${term.relatedTrack}`,
      ),
    );
  }

  for (const section of cf101TerminologySections) {
    for (const term of section.terms) {
      out.push(
        doc(
          `cf101-${section.id}-${term.term}`,
          '/cloudflare-101/#terminology',
          { vi: term.term, en: term.term },
          term.definition,
          'Cloudflare 101',
          localeText(section.title, 'en'),
        ),
      );
    }
  }

  for (const role of roleRoadmaps) {
    out.push(
      doc(
        `role-roadmap-${role.roleId}`,
        `/roadmaps/${role.roleId}/`,
        { vi: `Roadmap ${role.roleNameVi}`, en: `${role.roleNameEn ?? role.roleNameVi} roadmap` },
        { vi: role.descriptionVi, en: role.descriptionEn ?? role.descriptionVi },
        'Role roadmap',
        role.primaryTrack,
      ),
    );
    for (const step of role.steps) {
      out.push(
        doc(
          `role-week-${step.id}`,
          `/roadmaps/${role.roleId}/#${step.id}`,
          {
            vi: `${role.roleNameVi} — Tuần ${step.week}: ${step.titleVi}`,
            en: `${role.roleNameEn ?? role.roleNameVi} — Week ${step.week}: ${step.titleEn ?? step.titleVi}`,
          },
          {
            vi: step.objectiveVi,
            en: step.objectiveEn ?? step.objectiveVi,
          },
          'Role roadmap',
          `${role.roleId} week-${step.week}`,
        ),
      );
    }
  }

  for (const stage of contentRoadmapStages) {
    for (const topic of stage.topics) {
      out.push(
        doc(
          `content-topic-${topic.id}`,
          `/content-roadmap/#${topic.id}`,
          { vi: topic.titleVi, en: topic.titleEn ?? topic.titleVi },
          { vi: topic.summaryVi, en: topic.summaryEn ?? topic.summaryVi },
          'Content Roadmap',
          topic.filterTags.join(' '),
        ),
      );
    }
  }

  out.push(
    doc(
      'developer-labs',
      DEVELOPER_LABS_HUB_PATH,
      { vi: 'Developer Labs', en: 'Developer Labs', km: 'Developer Labs' },
      developerLabsIntro,
      'Lab',
      'labs.cloudflare.dev workers mcp agents sandbox',
    ),
  );

  for (const lab of developerLabTracks) {
    out.push(
      doc(
        `developer-lab-${lab.id}`,
        developerLabHubPath(lab.id),
        lab.title,
        lab.description,
        'Lab',
        `${lab.tags.join(' ')} ${localeText(lab.outcome, 'en')}`,
      ),
    );
    for (const article of getLabArticles(lab.id)) {
      out.push(
        doc(
          `developer-lab-${lab.id}-${article.id}`,
          developerLabHubPath(lab.id, article.id),
          loc(article.title),
          loc(article.description),
          'Lab',
          `${lab.id} ${article.title}`,
        ),
      );
    }
  }

  for (const resource of resources) {
    if (resource.status !== 'available') continue;
    out.push(
      doc(
        `resource-${resource.slug}`,
        resource.href,
        resource.title,
        resource.description,
        'Resource',
        resource.type,
      ),
    );
  }

  for (const preview of getAllTutorialPreviews()) {
    const href = getTutorialHubPath({ path: preview.path });
    out.push(
      doc(
        `tutorial-preview-${preview.path}`,
        href,
        {
          vi: preview.titleVi ?? preview.title,
          en: preview.title,
          km: preview.titleKm ?? preview.title,
        },
        {
          vi: preview.summaryVi,
          en: preview.summaryEn || preview.summaryVi,
          km: preview.summaryKm ?? preview.summaryEn ?? preview.summaryVi,
        },
        'Tutorial preview',
        `${preview.track} ${preview.contentType}`,
      ),
    );
  }

  for (const post of blogPosts) {
    try {
      out.push(
        doc(
          `blog-${post.slug}`,
          `/blog/${post.slug}/`,
          localePair(post.title),
          localePair(post.description),
          'Blog',
          blogKeywordText(post),
        ),
      );
    } catch (error) {
      console.warn(`search index skipped blog ${post?.slug}: ${error instanceof Error ? error.message : error}`);
    }
  }

  const seen = new Set<string>();
  return out.filter((d) => {
    const key = `${d.href}::${d.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
