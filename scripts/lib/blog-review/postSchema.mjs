/**
 * One schema check for a generated blog post. A missing locale field,
 * topic, or level is a review blocker — the site build must never be the
 * first place that discovers it.
 */
import { z } from 'zod';

const locale = z.object({
  vi: z.string().trim().min(1),
  en: z.string().trim().min(1),
  km: z.string().optional(),
});

const image = z.object({
  src: z.string().min(1),
  alt: locale,
  caption: locale.optional(),
  credit: locale.optional(),
}).passthrough();

export const blogPostSchema = z.object({
  slug: z.string().trim().min(1),
  date: z.string().trim().min(1),
  topic: z.enum(['ai', 'security', 'cdn', 'workers', 'developer-platform']),
  level: z.enum(['entry', 'intermediate']),
  readingMinutes: z.number().int().positive(),
  title: locale,
  description: locale,
  excerpt: locale,
  keywords: locale,
  sections: z.array(z.object({
    heading: locale,
    paragraphs: z.array(locale).min(1),
    diagramSlug: z.string().optional(),
    image: image.optional(),
  }).passthrough()).min(1),
  faq: z.array(z.object({
    question: locale,
    answer: locale,
  }).passthrough()).min(1),
  sources: z.array(z.object({
    title: z.string().min(1),
    href: z.string().min(1),
  }).passthrough()).min(1),
  hubLinks: z.array(z.object({
    href: z.string().min(1),
    label: locale,
  }).passthrough()).min(1),
  relatedPostSlugs: z.array(z.string()).optional(),
}).passthrough();

/** @param {unknown} post @returns {string[]} */
export function blogPostSchemaErrors(post) {
  const parsed = blogPostSchema.safeParse(post);
  if (parsed.success) return [];
  return parsed.error.issues.map((issue) => {
    const path = issue.path.length ? issue.path.join('.') : '(post)';
    return `${path}: ${issue.message}`;
  });
}
