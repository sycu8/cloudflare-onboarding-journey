import { briefingsFromFeed, zeroWire, type Briefing } from '../data/appsec/zeroWire';
import { cveService, nvdService, pageSize, fromCveRecord, fromNvd } from '../data/appsec/cve';
import {
  historyPages,
  log4jChanges,
  parseRuleTables,
  parseWafFeed,
  plainText,
  wafFeed,
} from '../data/appsec/wafCoverage';

export class SourceError extends Error {
  constructor(readonly status: number) {
    super('HTTP ' + status);
  }
}

async function read(url: string, signal?: AbortSignal) {
  const timeout = AbortSignal.timeout(25000);
  const res = await fetch(url, {
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    redirect: 'error',
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (!res.ok) throw new SourceError(res.status);
  return res;
}

// A failed response must not poison later searches. Only public, query-independent sources are cached.
function cached<T>(load: () => Promise<T>) {
  let pending: Promise<T> | undefined;
  let expires = 0;
  return () => {
    if (!pending || Date.now() >= expires) {
      expires = Date.now() + 300000;
      pending = load().catch((error) => {
        pending = undefined;
        throw error;
      });
    }
    return pending;
  };
}
const feed = cached(async () => {
  const entries: Briefing[] = [];
  const seen = new Set<string>();
  let url = zeroWire + '/feed?format=json';
  while (url) {
    if (seen.has(url)) throw new Error('Repeated feed page');
    seen.add(url);
    const data = await (await read(url)).json();
    entries.push(...briefingsFromFeed(data));
    if (!data.next_url) break;
    const next = new URL(data.next_url, zeroWire);
    if (next.origin + next.pathname !== zeroWire + '/feed' || next.username || next.password)
      throw new Error('Unexpected feed link');
    url = next.href;
  }
  return entries;
});

const archivePage = async (page: number) => {
  const data = await (await read('/api/zero-wire-archive?page=' + page)).json();
  if (!Number.isSafeInteger(data.total)) throw new Error('Unknown archive size');
  return { total: data.total as number, items: briefingsFromFeed(data) };
};
const firstPage = cached(() => archivePage(1));

export async function loadBriefings() {
  const [fresh, index] = await Promise.allSettled([feed(), firstPage()]);
  const all = new Map<string, Briefing>();
  if (fresh.status === 'fulfilled') for (const entry of fresh.value) all.set(entry.slug, entry);
  let partial = index.status === 'rejected' || fresh.status === 'rejected';
  if (index.status === 'fulfilled') {
    const { total, items } = index.value;
    // Radar currently lists five per page. Use the actual first page length, not a fixed feed size.
    const pages = Math.ceil(total / Math.max(1, items.length));
    for (let page = 1; page <= pages && all.size < total; page++) {
      try {
        const rows = page === 1 ? items : (await archivePage(page)).items;
        for (const item of rows) {
          if (!all.has(item.slug))
            all.set(item.slug, { ...item, title: plainText(item.title), summary: plainText(item.summary) });
        }
      } catch {
        partial = true;
        break;
      }
    }
    if (all.size < total) partial = true;
  }
  if (!all.size && (partial || fresh.status === 'rejected')) throw new Error('Briefings unavailable');
  return { items: [...all.values()].sort((a, b) => b.reviewed.localeCompare(a.reviewed)), partial };
}

const rulesSources = [
  cached(async () => parseWafFeed(await (await read(wafFeed)).text())),
  ...historyPages.map((url) => cached(async () => parseRuleTables(await (await read(url)).text(), url))),
];
export async function loadChanges() {
  const parts = await Promise.allSettled(rulesSources.map((load) => load()));
  return {
    rules: [...log4jChanges, ...parts.flatMap((r) => (r.status === 'fulfilled' ? r.value : []))],
    partial: parts.some((r) => r.status === 'rejected' || !r.value.length),
  };
}

export async function searchNvd(term: string, start: number, signal: AbortSignal) {
  const url = new URL(nvdService);
  if (term) url.searchParams.set('keywordSearch', term);
  url.searchParams.set('resultsPerPage', String(pageSize));
  url.searchParams.set('startIndex', String(start));
  return fromNvd(await (await read(url.href, signal)).json(), start);
}

export async function lookupRecord(id: string, signal: AbortSignal) {
  const data = await (await read(cveService + id, signal)).json();
  return { items: [fromCveRecord(data, id)], total: 1, start: 0 };
}
