import { blogPosts, blogTopicLabels, blogPostPath, type BlogTopic } from './blog';
import { getAllTutorialPreviews, getTutorialDisplayTitle, getTutorialHubPath } from './tutorialPreviews';
import { cloudflareResources } from './cloudflareResources';
import { developerLabTracks, developerLabHubPath, DEVELOPER_LABS_HUB_PATH } from './developerLabs';
import { getLabArticles, loc } from './developerLabArticles';
import { chapterPath, newsroomExamples } from './newsroom';
import type { LocalizedString } from '../i18n/types';

type Item = { href: string; title: LocalizedString };
type Group = { title: LocalizedString; items: Item[] };
const link = (href: string, vi: string, en = vi): Item => ({ href, title: { vi, en } });
const blogGroups = (Object.keys(blogTopicLabels) as BlogTopic[])
  .map((topic) => ({
    title: blogTopicLabels[topic],
    items: blogPosts
      .filter((post) => post.topic === topic)
      .map((post) => ({ href: blogPostPath(post.slug), title: post.title })),
  }))
  .filter((group) => group.items.length);
const tutorialMap = new Map<string, Item>();
for (const p of getAllTutorialPreviews()) {
  const href = getTutorialHubPath(p);
  tutorialMap.set(href, {
    href,
    title: { vi: getTutorialDisplayTitle(p, 'vi'), en: p.title, km: getTutorialDisplayTitle(p, 'km') },
  });
}
for (const resource of cloudflareResources) {
  if (resource.contentType !== 'Tutorial' && resource.contentType !== 'Solution guide') continue;
  const href = getTutorialHubPath(resource);
  if (!tutorialMap.has(href)) tutorialMap.set(href, link(href, resource.title));
}
const labGroups = developerLabTracks.map((track) => ({
  title: track.title,
  items: [
    { href: developerLabHubPath(track.id), title: track.title },
    ...getLabArticles(track.id).map((article) => ({
      href: developerLabHubPath(track.id, article.id),
      title: loc(article.title),
    })),
  ],
}));
const basics = {
  title: { vi: 'Bắt đầu', en: 'Getting started' },
  items: [
    link('/start-here/', 'Bắt đầu tại đây', 'Start here'),
    link('/cloudflare-101/', 'Cloudflare 101'),
    link('/first-week/', 'Tuần đầu tiên', 'First week'),
    link('/checklists/beginner-cloudflare-checklist/', 'Danh sách cần kiểm tra', 'Beginner checklist'),
  ],
};
const newsroom = {
  title: { vi: 'Sáu bài học từ tòa soạn', en: 'Newsroom lessons' },
  items: [
    ...newsroomExamples.map((example) => ({ href: chapterPath(example.id), title: example.title })),
    link('/start-here/assessment/', 'Tự kiểm tra', 'Assessment'),
  ],
};
const reference = {
  title: { vi: 'Tra cứu', en: 'Reference' },
  items: [
    link('/resources/', 'Tài nguyên', 'Resources'),
    link('/demo-guides/', 'Hướng dẫn dùng Dashboard', 'Dashboard guide'),
    link('/content-delivery/', 'Phân phối nội dung', 'Content delivery'),
    link('/docs/api/', 'Hub API'),
    link('/cheatsheets/ai-protection-portfolio/', 'Bảo vệ AI', 'AI protection'),
    link(
      '/cheatsheets/cloudflare-one-enterprise-vs-paygo/',
      'Cloudflare One Enterprise và Pay-Go',
      'Cloudflare One Enterprise vs Pay-Go',
    ),
    link('/cheatsheets/enterprise-support-success-packages/', 'Các gói hỗ trợ', 'Support packages'),
  ],
};
export function readingList(path: string): Item & { groups: Group[] } {
  if (path.startsWith('/blog/')) return { ...link('/blog/', 'Blog'), groups: blogGroups };
  if (path.startsWith('/tutorials/')) {
    const product = path.split('/')[2];
    const name = product.replace(/-/g, ' ');
    return {
      ...link('/resources/#cloudflare-resources', 'Hướng dẫn', 'Tutorials'),
      groups: [
        {
          title: { vi: name, en: name },
          items: [...tutorialMap.values()].filter((item) => item.href.split('/')[2] === product),
        },
      ],
    };
  }
  if (path.startsWith(DEVELOPER_LABS_HUB_PATH))
    return { ...link(DEVELOPER_LABS_HUB_PATH, 'Developer Labs'), groups: labGroups };
  return { ...link('/resources/', 'Hướng dẫn', 'Guides'), groups: [basics, newsroom, reference] };
}
