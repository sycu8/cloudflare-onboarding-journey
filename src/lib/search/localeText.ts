/** Read a bilingual field without throwing when the object or a language is missing. */
export function localePair(
  value: { vi?: string; en?: string; km?: string } | null | undefined,
): { vi: string; en: string; km?: string } {
  const vi = typeof value?.vi === 'string' ? value.vi : '';
  const en = typeof value?.en === 'string' ? value.en : vi;
  const km = typeof value?.km === 'string' ? value.km : undefined;
  return km ? { vi, en, km } : { vi, en };
}

export function localeText(
  value: { vi?: string; en?: string; km?: string } | null | undefined,
  lang: 'vi' | 'en' | 'km',
): string {
  if (!value || typeof value !== 'object') return '';
  const text = value[lang];
  return typeof text === 'string' ? text : '';
}

export function blogKeywordText(post: {
  topic?: string;
  level?: string;
  keywords?: { vi?: string; en?: string } | null;
}): string {
  return `${post.topic ?? ''} ${post.level ?? ''} ${post.keywords?.en ?? ''} ${post.keywords?.vi ?? ''}`.trim();
}
