export const zeroWire = 'https://radar.cloudflare.com/zero-wire';
export const cvePattern = /^CVE-\d{4}-\d{4,}$/i;

export type Briefing = {
  slug: string;
  title: string;
  reviewed: string;
  cves: string[];
  keywords: string;
};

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
      cves: wire.cves
        .filter((id: unknown) => typeof id === 'string' && cvePattern.test(id))
        .map((id: string) => id.toUpperCase()),
      keywords: [item.title, wire.summary, ...tags]
        .filter((s) => typeof s === 'string')
        .join(' ')
        .toLowerCase(),
    });
  }
  if (!entries.length && feed.items.length) throw new Error('Unrecognized Zero Wire items');
  return entries;
}
