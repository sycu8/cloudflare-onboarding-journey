import { mkdir, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import sharp from 'sharp';

const sections: Record<string, string> = {
  blog: 'Blog',
  products: 'Sản phẩm Cloudflare',
  tutorials: 'Hướng dẫn',
  tracks: 'Lộ trình học',
  roadmaps: 'Lộ trình theo vai trò',
  solutions: 'Giải pháp',
  'use-cases': 'Tình huống thực tế',
  cheatsheets: 'Tra cứu nhanh',
  checklists: 'Danh sách kiểm tra',
  workshop: 'Workshop',
  quiz: 'Quiz',
  plans: 'Gói dịch vụ',
  glossary: 'Thuật ngữ',
};

function cardCopy(path: string, title: string) {
  const [, group, topic] = path.split('/');
  let label = sections[group] ?? 'Starter Hub';
  if (path === '/') {
    title = title.replace('từ con số 0', 'từ\u00a0con\u00a0số\u00a00');
    label = 'DNS · CDN · Zero Trust · Workers';
  }
  if (group === 'tracks' && title.includes(' · ')) {
    const split = title.lastIndexOf(' · ');
    label = title.slice(split + 3);
    title = title.slice(0, split);
  }
  if (group === 'products') {
    title = title.replace(/ · Cloudflare cho người mới$/, '').replace(/là gì\?$/, 'là\u00a0gì?');
  }
  if (group === 'tutorials' && topic === 'cloudflare-one') label = 'Hướng dẫn · Cloudflare One';
  if (group === 'tutorials' && topic === 'cloudflare-network-firewall') label = 'Hướng dẫn · Network Firewall';
  if (title.includes(label)) label = group === 'tracks' && topic ? 'Lộ trình học' : 'Starter Hub';
  return { title, label };
}

// Read only the static head emitted by BaseLayout. Keep the escaped attribute
// text for Pango markup, including escaped quotes, ampersands and angle brackets.
function meta(head: string, key: string) {
  const attr = key.startsWith('twitter:') ? 'name' : 'property';
  const prefix = '<meta ' + attr + '="' + key + '" content="';
  const parts = head.split(prefix);
  const value = parts[1]?.split('"', 1)[0];
  if (parts.length !== 2 || !value) throw new Error('Missing or duplicate ' + key);
  return value;
}

async function textLayer(text: string, size: number, color: string, bold = false, fit = false) {
  const font = 'DejaVu Sans ' + (bold ? 'Bold ' : '') + size;
  const options = {
    text: '<span foreground="' + color + '">' + text + '</span>',
    font,
    rgba: true,
    width: 600,
    wrap: 'word' as const,
  };
  // Fit whole words before allowing breaks within very long identifiers.
  let layer = await sharp({ text: options }).png().toBuffer({ resolveWithObject: true });
  if (fit && (layer.info.height > 250 || layer.info.width > 600)) {
    layer = await sharp({ text: { ...options, height: 250 } })
      .png()
      .toBuffer({ resolveWithObject: true });
    if ((layer.info.textAutofitDpi ?? 72) < 29) {
      layer = await sharp({ text: { ...options, height: 250, wrap: 'word-char' } })
        .png()
        .toBuffer({ resolveWithObject: true });
    }
  }
  if (layer.info.width > 602 || layer.info.height > 252) throw new Error('Share card text overflow: ' + text);
  return layer;
}

export function shareImages(): AstroIntegration {
  return {
    name: 'hub-share-images',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        await mkdir(join(root, 'images/share'), { recursive: true });
        const background = await readFile('src/assets/share-cloud.jpg');
        const brand = await textLayer('CLOUDFLARE', 34, '#c94105', true);
        const domain = await textLayer('onboarding.orangecloud.vn', 26, '#1e3040');
        const labels = new Map<string, Buffer>();
        const seen = new Set<string>();
        const files = (await readdir(root, { recursive: true })).filter((f) => f.endsWith('.html'));
        for (const file of files) {
          const html = await readFile(join(root, file), 'utf8');
          const head = html.slice(0, html.indexOf('</head>'));
          if (/<meta name="robots" content="noindex/.test(head)) continue;
          const page = new URL(meta(head, 'og:url'));
          const url = new URL(meta(head, 'og:image'));
          if (
            url.origin !== page.origin ||
            !/^\/images\/(?:share\/[0-9a-f]{20}|og-[\w-]+)\.jpg$/.test(url.pathname) ||
            seen.has(url.pathname) ||
            meta(head, 'twitter:image') !== url.href ||
            meta(head, 'twitter:image:alt') !== meta(head, 'og:image:alt') ||
            meta(head, 'og:image:type') !== 'image/jpeg' ||
            meta(head, 'og:image:width') !== '1200' ||
            meta(head, 'og:image:height') !== '630'
          ) {
            throw new Error('Invalid or duplicate share card for ' + file);
          }
          seen.add(url.pathname);
          const output = join(root, url.pathname);
          if (url.pathname.startsWith('/images/share/')) {
            const { title, label } = cardCopy(page.pathname, meta(head, 'og:image:alt'));
            if (!labels.has(label)) labels.set(label, (await textLayer(label, 32, '#1e3040')).data);
            const heading = await textLayer(title, 90, '#07152c', true, true);
            const top = Math.round(288 - heading.info.height / 2);
            await sharp(background)
              .composite([
                { input: brand.data, left: 52, top: top - 66 },
                { input: heading.data, left: 50, top },
                { input: labels.get(label)!, left: 53, top: top + heading.info.height + 30 },
                { input: domain.data, left: 54, top: 546 },
              ])
              .jpeg({ quality: 89, chromaSubsampling: '4:4:4' })
              .toFile(output);
          }
          const image = await sharp(output).metadata();
          if (image.width !== 1200 || image.height !== 630 || image.format !== 'jpeg') {
            throw new Error('Invalid share image for ' + file);
          }
        }
        logger.info('Verified ' + seen.size + ' share images');
      },
    },
  };
}
