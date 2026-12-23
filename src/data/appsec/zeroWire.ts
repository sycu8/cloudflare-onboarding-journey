export const zeroWire = 'https://radar.cloudflare.com/zero-wire';
export const cvePattern = /^CVE-\d{4}-\d{4,}$/i;

export type WireRule = {
  name: string;
  plans: string[];
  action: string;
  cves: string[];
  id: string;
};

export type Briefing = {
  slug: string;
  title: string;
  reviewed: string;
  cves: string[];
  keywords: string;
  summary: string;
  recommendation: string;
  fullText: string;
  coverage: string;
  rules: WireRule[];
};

const text = (s: unknown) => (typeof s === 'string' ? s : '');
const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((s) => typeof s === 'string') : [];
const ids = (value: unknown) =>
  strings(value)
    .filter((id) => cvePattern.test(id))
    .map((id) => id.toUpperCase());

// Radar publishes the extension at https://radar.cloudflare.com/zero-wire/feed/schema.json.
// Only use validated identifiers in links. Ignore feed HTML and third-party URLs.
export function briefingsFromFeed(feed: unknown): Briefing[] {
  if (!feed || typeof feed !== 'object' || !('items' in feed) || !Array.isArray(feed.items)) {
    throw new Error('Invalid Zero Wire feed');
  }
  const entries: Briefing[] = [];
  for (const item of feed.items) {
    const wire = item?._zero_wire;
    if (
      typeof item?.title !== 'string' ||
      !item.title.trim() ||
      typeof wire?.slug !== 'string' ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(wire.slug) ||
      typeof wire.last_reviewed !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(wire.last_reviewed) ||
      !Array.isArray(wire.cves)
    )
      continue;
    const tags = Array.isArray(item.tags) ? item.tags : [];
    entries.push({
      slug: wire.slug,
      title: item.title,
      reviewed: wire.last_reviewed,
      cves: ids(wire.cves),
      summary: text(wire.summary),
      recommendation: text(item.summary),
      fullText: text(item.content_text),
      coverage: text(wire.product_coverage),
      rules: (Array.isArray(wire.product_mitigations?.waf?.rules)
        ? wire.product_mitigations.waf.rules
        : []
      ).flatMap((r: Record<string, unknown>) => {
        if (!text(r?.name)) return [];
        const id = text(r.rule_id ?? r.id);
        return [
          {
            name: text(r.name),
            action: text(r.default_action),
            plans: strings(r.plans),
            cves: ids(r.cves),
            id: /^[a-f0-9]{32}$/i.test(id) ? id : '',
          },
        ];
      }),
      keywords: [
        item.title,
        wire.slug,
        wire.summary,
        item.summary,
        wire.product_coverage,
        item.content_text,
        ...tags,
      ]
        .filter((s) => typeof s === 'string')
        .join(' ')
        .toLowerCase(),
    });
  }
  if (!entries.length && feed.items.length) throw new Error('Unrecognized Zero Wire items');
  return entries;
}
