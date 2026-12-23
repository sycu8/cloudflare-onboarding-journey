export type RuleChange = {
  id: string;
  ruleset: string;
  name: string;
  date: string;
  action: string;
  source: string;
  cves: string[];
};

export const wafFeed = 'https://developers.cloudflare.com/changelog/rss/waf.xml';
export const historyPages = [2024, 2023, 2022].map(
  (year) => 'https://developers.cloudflare.com/waf/change-log/historical-' + year + '/',
);

// Published before the start of the archived changelog. Historical defaults only.
const log4jSource = 'https://blog.cloudflare.com/cve-2021-44228-log4j-rce-0-day-mitigation/';
export const log4jChanges: RuleChange[] = [
  ['Headers', '6b1cc72dff9746469d4695a474430f12'],
  ['Body', '0c054d4e4dd5455c9ff8f01efe5abb10'],
  ['URL', '5f6744fa026a4638bda5b3d7d5e015dd'],
].map(([name, id]) => ({
  id,
  ruleset: 'Cloudflare WAF',
  name: 'Log4j ' + name,
  date: '2021-12',
  action: 'Block',
  source: log4jSource,
  cves: ['CVE-2021-44228'],
}));

export function plainText(value: string) {
  return value
    .replace(/<[^>]+>/g, '')
    .replace(
      /&(?:amp|lt|gt|quot|apos|#39|#x27|nbsp);/gi,
      (entity) =>
        ({
          '&amp;': '&',
          '&lt;': '<',
          '&gt;': '>',
          '&quot;': '"',
          '&apos;': "'",
          '&#39;': "'",
          '&#x27;': "'",
          '&nbsp;': ' ',
        })[entity.toLowerCase()] ?? entity,
    )
    .replace(/↗︎?/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Only join a CVE to a rule when the same rule description explicitly identifies it.
// Changelog tables differ by year and some historical IDs are suffixes only.
export function parseRuleTables(markup: string, source: string, published = ''): RuleChange[] {
  const rules: RuleChange[] = [];
  for (const [table] of markup.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>/gi)) {
    const headers = Array.from(table.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/gi), (m) =>
      plainText(m[1]).toLowerCase(),
    );
    const idColumn = headers.indexOf('rule id');
    const nameColumn = headers.findIndex((h) => h === 'description' || h === 'rule description');
    if (idColumn < 0 || nameColumn < 0) continue;
    for (const [row] of table.matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi)) {
      const cells = Array.from(row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi), (m) => m[1]);
      const at = (column: string) => plainText(cells[headers.indexOf(column)] || '');
      const name = plainText(cells[nameColumn] || '');
      const cves = [...new Set(name.toUpperCase().match(/\bCVE-\d{4}-\d{4,}\b/g))];
      if (!cves.length) continue;
      const cell = cells[idColumn] || '';
      const id = cell.match(/data-rule-id=["']([a-f0-9]{32})["']/i)?.[1] || plainText(cell);
      const date = at('change date').match(/\d{4}-\d\d-\d\d/)?.[0] || published;
      rules.push({
        id: /^(?:[a-f0-9]{32}|\.{3}[a-f0-9]{8})$/i.test(id) ? id : '',
        ruleset: at('ruleset'),
        name,
        date,
        action: at('new action') || at('default action'),
        source,
        cves,
      });
    }
  }
  return rules;
}

export function parseWafFeed(xml: string) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  if (!doc.querySelector('rss channel item')) throw new Error('Unexpected WAF changelog');
  const rules: RuleChange[] = [];
  for (const item of doc.querySelectorAll('item')) {
    const link = item.querySelector('link')?.textContent?.trim() ?? '';
    if (!link.startsWith('https://developers.cloudflare.com/changelog/')) continue;
    const date = Date.parse(item.querySelector('pubDate')?.textContent ?? '');
    rules.push(
      ...parseRuleTables(
        item.querySelector('description')?.textContent ?? '',
        link,
        Number.isFinite(date) ? new Date(date).toISOString().slice(0, 10) : '',
      ),
    );
  }
  return rules;
}

export function forCves(changes: RuleChange[], ids: string[]) {
  const seen = new Set<string>();
  return changes
    .filter((r) => r.cves.some((id) => ids.includes(id)))
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((r) => {
      const key = r.id && !r.id.startsWith('...') ? r.id : [r.ruleset, r.id, r.name].join('|');
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}
