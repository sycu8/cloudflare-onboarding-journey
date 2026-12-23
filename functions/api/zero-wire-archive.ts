// Radar's public briefing index is paginated independently of the syndication feed.
// No search terms, cookies, account identifiers or credentials go upstream.
import { jsonResponse } from '../../src/lib/server/json';

export const onRequestGet: PagesFunction = async ({ request, waitUntil }) => {
  const url = new URL(request.url);
  const page = url.searchParams.get('page') ?? '1';
  if (!/^[1-9]\d{0,5}$/.test(page)) return jsonResponse({ error: 'page' }, { status: 400 });
  const key = new Request(url.origin + '/api/zero-wire-archive?page=' + page);
  const cached = await caches.default.match(key);
  if (cached) return cached;
  try {
    const res = await fetch('https://radar.cloudflare.com/zero-wire?page=' + page, {
      headers: { accept: 'text/html', 'accept-language': 'en-US' },
      redirect: 'manual',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error('Index unavailable');
    let date = '',
      count = '';
    type Entry = { title: string; slug: string; date: string; cves: string[]; summary: string; tags: string[] };
    const entries: Entry[] = [];
    let current: Entry | undefined;
    const parser = new HTMLRewriter()
      .on('time[datetime]', {
        element(el) {
          date = (el.getAttribute('datetime') ?? '').slice(0, 10);
          current = undefined;
        },
      })
      .on('h3[id^="zero-wire-"] a[href]', {
        element(el) {
          const slug = el.getAttribute('href')?.match(/^\/zero-wire\/([a-z0-9-]+)$/)?.[1];
          if (!slug) return;
          current = { title: '', slug, date, cves: [], summary: '', tags: [] };
          entries.push(current);
        },
        text(t) {
          if (current) current.title += t.text;
        },
      })
      .on('a[href^="/zero-wire/cves/CVE-"]', {
        element(el) {
          const id = el.getAttribute('href')?.split('/').pop();
          if (id && current && !current.cves.includes(id)) current.cves.push(id);
        },
      })
      .on('a[href^="/zero-wire/tag/"]', {
        text(t) {
          if (current && t.text) current.tags.push(t.text);
        },
      })
      .on('div > p', {
        text(t) {
          if (current && !current.tags.length && !t.text.trim().startsWith('CVE-')) current.summary += t.text;
        },
      })
      .on('[data-slot="pagination-info"]', {
        text(t) {
          count += t.text;
        },
      });
    await parser.transform(res).text();
    const total = Number(count.match(/of ([\d,]+) briefings?/i)?.[1].replaceAll(',', ''));
    if (!Number.isSafeInteger(total) || !entries.length) throw new Error('Unexpected index');
    const result = jsonResponse(
      {
        total,
        items: entries.map((entry) => ({
          title: entry.title,
          tags: entry.tags,
          _zero_wire: { slug: entry.slug, last_reviewed: entry.date, cves: entry.cves, summary: entry.summary },
        })),
      },
      { headers: { 'cache-control': 'public, max-age=600' } },
    );
    waitUntil(caches.default.put(key, result.clone()));
    return result;
  } catch {
    return jsonResponse({ error: 'archive_unavailable' }, { status: 502 });
  }
};
