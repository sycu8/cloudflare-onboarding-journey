/** Filesystem helpers for the blog review pipeline (repo layout aware). */
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const POST_KEYS = [
  'slug', 'date', 'updated', 'topic', 'level', 'readingMinutes', 'title', 'description', 'excerpt',
  'keywords', 'sections', 'faq', 'sources', 'relatedTrack', 'relatedProductSlugs', 'relatedPostSlugs',
  'hubLinks', 'diagramSlugs', 'images',
];

/** @param {string} root */
export function reviewsDir(root) {
  return path.join(root, 'src/data/blogReviews');
}

/** @param {string} root @param {string} slug */
export function ledgerPath(root, slug) {
  return path.join(reviewsDir(root), `${slug}.claims.json`);
}

/** @param {string} root @param {string} slug */
export function reportPath(root, slug) {
  return path.join(reviewsDir(root), `${slug}.review.json`);
}

/** @param {string} root */
export function publishedSlugs(root) {
  const dir = path.join(root, 'src/data/blogPosts');
  const slugs = new Set();
  for (const f of readdirSync(dir)) {
    if (!f.endsWith('.ts')) continue;
    const m = readFileSync(path.join(dir, f), 'utf8').match(/slug:\s*['"]([^'"]+)['"]/);
    if (m) slugs.add(m[1]);
  }
  return slugs;
}

/**
 * @param {string} root
 * @param {{ today?: string, allowExistingSlug?: boolean }} [options]
 * @returns {import('./checks.mjs').CheckContext}
 */
export function buildCheckContext(root, options = {}) {
  const diagrams = JSON.parse(readFileSync(path.join(root, 'src/data/referenceDiagrams.data.json'), 'utf8'));
  const publicDir = path.join(root, 'public');
  const resolvePublic = (p) => {
    const full = path.resolve(publicDir, `.${p}`);
    return full.startsWith(publicDir + path.sep) ? full : null;
  };
  return {
    diagramSlugs: new Set(diagrams.map((d) => d.slug)),
    postSlugs: publishedSlugs(root),
    allowExistingSlug: Boolean(options.allowExistingSlug),
    today: options.today,
    fileSize(p) {
      const full = resolvePublic(p);
      try {
        return full ? statSync(full).size : null;
      } catch {
        return null;
      }
    },
    readText(p) {
      const full = resolvePublic(p);
      try {
        return full ? readFileSync(full, 'utf8') : null;
      } catch {
        return null;
      }
    },
  };
}

/**
 * Import a committed post by slug. Run node with --experimental-strip-types.
 * @param {string} root @param {string} slug
 */
export async function loadPostBySlug(root, slug) {
  const dir = path.join(root, 'src/data/blogPosts');
  for (const f of readdirSync(dir)) {
    if (!f.endsWith('.ts')) continue;
    const text = readFileSync(path.join(dir, f), 'utf8');
    if (!text.includes(`slug: '${slug}'`)) continue;
    const mod = await import(pathToFileURL(path.join(dir, f)).href);
    const post = Object.values(mod).find((v) => v && typeof v === 'object' && v.slug === slug);
    if (post) return { post, file: path.join(dir, f) };
  }
  return null;
}

/** @param {string} file */
export function readJsonIfExists(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

/**
 * Models sometimes emit "heading.vi" instead of heading: { vi, en }.
 * Fold those keys into nested locale objects. A longer dotted string
 * wins over a short placeholder already stored on the nested object.
 * @param {any} post
 */
export function foldLocaleShape(post) {
  const visit = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach(visit);
      return;
    }
    /** @type {Record<string, Record<string, string>>} */
    const dotted = {};
    for (const key of Object.keys(node)) {
      const match = key.match(/^([A-Za-z]+)\.(vi|en|km)$/);
      if (!match) continue;
      const field = match[1];
      const lang = match[2];
      if (!dotted[field]) dotted[field] = {};
      dotted[field][lang] = node[key];
      delete node[key];
    }
    for (const [field, langs] of Object.entries(dotted)) {
      const current = node[field];
      if (!current || typeof current !== 'object' || Array.isArray(current)) {
        node[field] = { ...langs };
      } else {
        for (const lang of ['vi', 'en', 'km']) {
          const nested = String(current[lang] || '').trim();
          const incoming = String(langs[lang] || '').trim();
          if (incoming && (!nested || incoming.length > nested.length)) current[lang] = langs[lang];
        }
      }
    }
    for (const value of Object.values(node)) visit(value);
  };
  visit(post);
  return post;
}

/**
 * Fill fields the schedule already decided when the model omits them.
 * Locale strings are not invented here; a missing vi/en stays missing so
 * schema validation can block the post.
 * @param {any} post
 * @param {any} item
 */
const TOPICS = ['ai', 'security', 'cdn', 'workers', 'developer-platform'];
const LEVELS = ['entry', 'intermediate'];
const TOPIC_ALIASES = {
  'artificial-intelligence': 'ai',
  'machine-learning': 'ai',
  developerplatform: 'developer-platform',
  'dev-platform': 'developer-platform',
  'developer-platforms': 'developer-platform',
};
const LEVEL_ALIASES = {
  beginner: 'entry',
  intro: 'entry',
  introductory: 'entry',
  basic: 'entry',
  newcomer: 'entry',
  mid: 'intermediate',
  medium: 'intermediate',
};

/** Map a model value onto a schema enum, or use the schedule value when it is not one. */
export function coerceEnum(value, allowed, aliases, fallback) {
  const norm = (input) => String(input || '').trim().toLowerCase().replace(/[\s_]+/g, '-');
  const pick = (input) => {
    const key = norm(input);
    if (allowed.includes(key)) return key;
    return aliases[key] || '';
  };
  return pick(value) || pick(fallback) || undefined;
}

export function applyScheduleDefaults(post, item) {
  if (!post || typeof post !== 'object') return post;
  const topic = coerceEnum(post.topic, TOPICS, TOPIC_ALIASES, item?.topic);
  if (topic) post.topic = topic;
  const level = coerceEnum(post.level, LEVELS, LEVEL_ALIASES, item?.level);
  if (level) post.level = level;
  if (!post.readingMinutes) post.readingMinutes = 8;
  if (!post.relatedTrack && item?.relatedTrack) post.relatedTrack = item.relatedTrack;
  if ((!Array.isArray(post.relatedProductSlugs) || !post.relatedProductSlugs.length) && Array.isArray(item?.relatedProductSlugs)) {
    post.relatedProductSlugs = item.relatedProductSlugs;
  }
  if (!Array.isArray(post.sources)) post.sources = [];
  if (!Array.isArray(post.hubLinks)) post.hubLinks = [];
  if (!Array.isArray(post.faq)) post.faq = [];
  if (!Array.isArray(post.sections)) post.sections = [];
  if (!Array.isArray(post.relatedPostSlugs)) post.relatedPostSlugs = [];
  return post;
}

/** Keep only BlogPost fields, in a stable order. */
export function cleanPost(post) {
  foldLocaleShape(post);
  const out = {};
  for (const key of POST_KEYS) if (post[key] !== undefined) out[key] = post[key];
  return out;
}

/** Serialize a value as TypeScript source in the repo's post style (single quotes, bare keys). */
export function toTsLiteral(value, indent = 0) {
  const pad = '  '.repeat(indent);
  const inner = '  '.repeat(indent + 1);
  if (value === null) return 'null';
  if (typeof value === 'string') {
    return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r/g, '\\r').replace(/\n/g, '\\n').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')}'`;
  }
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) {
    if (!value.length) return '[]';
    return `[\n${value.map((v) => `${inner}${toTsLiteral(v, indent + 1)},`).join('\n')}\n${pad}]`;
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value).filter(([, v]) => v !== undefined);
    if (!entries.length) return '{}';
    const key = (k) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : toTsLiteral(k));
    return `{\n${entries.map(([k, v]) => `${inner}${key(k)}: ${toTsLiteral(v, indent + 1)},`).join('\n')}\n${pad}}`;
  }
  throw new Error(`cannot serialize ${typeof value}`);
}

/**
 * @param {any} post
 * @param {{ exportName: string, reportRel: string }} meta
 */
export function renderPostModule(post, meta) {
  return `import type { BlogPost } from '../blog';

/**
 * Generated by scripts/blog-auto.mjs and passed the automated review.
 * Review report: ${meta.reportRel}
 */
export const ${meta.exportName}: BlogPost = ${toTsLiteral(cleanPost(post))};
`;
}

/** @param {string} file @param {unknown} data */
export function writeJson(file, data) {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
}
