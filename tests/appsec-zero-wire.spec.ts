import { expect, test, type Page } from '@playwright/test';
import { briefingsFromFeed, zeroWire } from '../src/data/appsec/zeroWire';

import { fromCveRecord, fromNvd } from '../src/data/appsec/cve';
import { parseRuleTables, forCves, wafFeed } from '../src/data/appsec/wafCoverage';
const feed = zeroWire + '/feed?format=json';
const item = {
  title: 'Example advisory',
  content_text: 'Timeline and full guidance.',
  tags: ['Runtime'],
  url: 'https://example.org/untrusted',
  _zero_wire: {
    slug: 'example-advisory',
    last_reviewed: '2026-12-10',
    summary: 'Update the affected service.',
    cves: ['CVE-2026-12345', 'CVE-2026-6789', '../../'],
  },
};

test('Zero Wire parser uses only validated identifiers and handles briefings without CVEs', () => {
  expect(() => briefingsFromFeed({ items: [{}] })).toThrow();
  const rows = briefingsFromFeed({
    items: [
      null,
      item,
      { ...item, _zero_wire: { ...item._zero_wire, slug: '../phish' } },
      { ...item, _zero_wire: { ...item._zero_wire, cves: [] } },
    ],
  });
  expect(rows).toHaveLength(2);
  expect(rows[0].cves).toEqual(['CVE-2026-12345', 'CVE-2026-6789']);
  expect(rows[1].cves).toEqual([]);
});

const headers = { 'access-control-allow-origin': '*' };
const fullId = '1234567890abcdef1234567890abcdef';
const table =
  '<table><tr><th>Rule ID</th><th>Description</th><th>New Action</th></tr>' +
  '<tr><td><span data-rule-id="' +
  fullId +
  '">…</span></td><td>Rule for CVE-2026-12345</td><td>Block</td></tr>' +
  '<tr><td>...aa00aa00</td><td>Rule for CVE-2026-6789</td><td>Log</td></tr></table>';

test('Validates record identity and associates only the CVE named in each rule row', () => {
  expect(() =>
    fromCveRecord({ cveMetadata: { cveId: 'CVE-2026-6789', state: 'PUBLISHED' } }, 'CVE-2026-12345'),
  ).toThrow();
  expect(() => fromNvd({ startIndex: 0, totalResults: 1, vulnerabilities: [] }, 10)).toThrow();
  const rules = parseRuleTables(table, wafFeed);
  expect(forCves([...rules, ...rules], ['CVE-2026-12345']).map((r) => r.id)).toEqual([fullId]);
  expect(forCves(rules, ['CVE-2026-6789']).map((r) => r.id)).toEqual(['...aa00aa00']);
  expect(forCves(rules, ['CVE-2026-1234'])).toEqual([]);
});

async function sources(page: Page) {
  const calls: string[] = [];
  const entries = [
    item,
    ...Array.from({ length: 24 }, (_, i) => ({
      title: i === 23 ? 'Older release' : '<img src=x> ' + i,
      _zero_wire: { ...item._zero_wire, slug: 'extra-' + i, cves: [] },
    })),
  ];
  await page.route(feed, (route) => {
    calls.push('feed');
    return route.fulfill({ headers, json: { items: entries.slice(0, 20) } });
  });
  await page.route('**/api/zero-wire-archive?*', (route) => {
    const n = Number(new URL(route.request().url()).searchParams.get('page'));
    calls.push('archive' + n);
    return route.fulfill({ json: { total: entries.length, items: entries.slice((n - 1) * 5, n * 5) } });
  });
  await page.route('https://developers.cloudflare.com/**', (route) =>
    route.fulfill({
      headers,
      body:
        route.request().url() === wafFeed
          ? '<rss><channel><item><link>https://developers.cloudflare.com/changelog/post/test/</link><description><![CDATA[' +
            table +
            ']]></description></item></channel></rss>'
          : table,
    }),
  );
  await page.route('https://cveawg.mitre.org/**', (route) => {
    const cveId = route.request().url().split('/').pop();
    calls.push(String(cveId));
    return route.fulfill({
      headers,
      json: {
        cveMetadata: { cveId, state: 'PUBLISHED' },
        containers: {
          cna: { title: 'Advisory title', metrics: [{ cvssV3_1: { version: '3.1', baseScore: 9.8 } }] },
        },
      },
    });
  });
  await page.route('https://services.nvd.nist.gov/**', (route) => {
    const params = new URL(route.request().url()).searchParams;
    const startIndex = Number(params.get('startIndex'));
    calls.push('NVD ' + params.get('keywordSearch') + ' ' + startIndex);
    return route.fulfill({
      headers,
      json: {
        startIndex,
        totalResults: 11,
        vulnerabilities: Array.from({ length: startIndex ? 1 : 10 }, (_, i) => ({
          cve: {
            id: 'CVE-2025-' + (1000 + startIndex + i),
            descriptions: [{ lang: 'en', value: 'Product bulletin' }],
          },
        })),
      },
    });
  });
  return calls;
}

test('Searches beyond the first 20 briefings and renders trusted links and full text on mobile', async ({
  page,
}) => {
  const calls = await sources(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/best-practices/');
  await page.locator('.field-jump a[href="#zero-wire"]').click();
  const query = page.locator('#wire-query');
  const results = page.locator('#wire-list li');
  await expect(query).toBeInViewport();
  expect(calls).toEqual([]);
  await page.locator('#wire-form button').click();
  await expect(page.locator('#wire-briefings')).toContainText('25 / 25');
  expect(calls).toContain('archive5');
  await expect(results).toHaveCount(3);
  await page.locator('#wire-more').click();
  await expect(results).toHaveCount(8);
  await expect(page.locator('#wire-list img')).toHaveCount(0);
  await results.first().locator('summary').first().click();
  await results.first().getByText('Đọc toàn văn bản tin').click();
  await expect(results.first().getByText('Timeline and full guidance.')).toBeVisible();
  await expect(results.first().getByText('Zero Wire →', { exact: true })).toHaveAttribute(
    'href',
    zeroWire + '/example-advisory',
  );
  await query.fill('older release');
  await query.press('Enter');
  await expect(results).toHaveCount(1);
  await expect(results.first()).toContainText('Older release');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test('CVE lookup is independent of briefings and preserves truncated rule identifiers', async ({ page }) => {
  const calls = await sources(page);
  await page.goto('/best-practices/#zero-wire');
  const query = page.locator('#wire-query');
  await query.fill(' cve-2026-6789 ');
  await query.press('Enter');
  await expect(page.locator('#wire-cve')).toHaveAttribute('href', zeroWire + '/cves/CVE-2026-6789');
  await expect(page.locator('#wire-coverage')).toContainText('Đuôi Rule ID');
  await expect(page.locator('#wire-coverage .wire-id')).toHaveText(['...aa00aa00']);
  await page.locator('#wire-list .wire-tags button').first().click();
  await expect(page.locator('#wire-coverage .wire-id')).toHaveText([fullId]);
  await query.fill('CVE-2021-44228');
  await query.press('Enter');
  await expect(page.locator('#wire-catalog article')).toContainText('CVSS 3.1 · 9.8');
  await expect(page.locator('#wire-coverage .wire-id')).toHaveCount(3);
  await expect(page.locator('#wire-briefings')).toContainText('0 / 25');
  expect(calls.some((c) => c.startsWith('NVD'))).toBeFalsy();
  await query.fill('CVE-2026-1234/../');
  await expect(page.locator('#wire-cve')).toBeHidden();
  await expect(page.locator('#wire-status')).toContainText('định dạng');
  await expect(page.locator('#wire-results')).toBeHidden();
});

test('Keyword lookup pages through NVD and opens records inline', async ({ page }) => {
  const calls = await sources(page);
  await page.goto('/best-practices/');
  await page.locator('#wire-query').fill('runtime');
  await page.locator('#wire-query').press('Enter');
  await expect(page.locator('#wire-page')).toHaveText('1–10 / 11');
  await expect(page.locator('#wire-list li')).toHaveCount(1);
  await page.locator('#wire-next').click();
  await expect(page.locator('#wire-page')).toHaveText('11–11 / 11');
  await expect(page.locator('#wire-next')).toBeDisabled();
  await page.locator('#wire-catalog summary').first().click();
  await expect(page.locator('#wire-catalog p').first()).toHaveText('Product bulletin');
  expect(calls).toContain('NVD runtime 10');
  await page.locator('#wire-prev').click();
  await expect(page.locator('#wire-page')).toHaveText('1–10 / 11');
});

test('CVE shortcut handles outages and retries without including search results in Markdown', async ({ page }) => {
  await sources(page);
  await page.route(feed, (r) => r.abort(), { times: 1 });
  await page.route('**/api/zero-wire-archive?*', (r) => r.abort(), { times: 1 });
  await page.route('https://cveawg.mitre.org/**', (r) => r.fulfill({ headers, status: 429 }), { times: 1 });
  await page.goto('/best-practices/?goal=api2&plan=Free');
  await page.keyboard.press('Control+k');
  await page.keyboard.type('CVE-2026-12345');
  await expect(page.locator('#guide-cve')).toBeVisible();
  await expect(page.locator('#guide-count')).toBeHidden();
  await page.keyboard.press('Enter');
  await expect(page.locator('#wire-briefings')).toContainText('Không tải được');
  await expect(page.locator('#wire-catalog')).toContainText('giới hạn');
  await expect(page.locator('#wire-cve')).toHaveAttribute('href', zeroWire + '/cves/CVE-2026-12345');
  await expect(page.locator('#guide-plan')).toHaveValue('Free');
  await page.locator('#wire-form button').click();
  await expect(page.locator('#wire-list li')).toHaveCount(1);
  await expect(page.locator('#wire-catalog article')).toContainText('Advisory title');
  await page.locator('#guide-view').click();
  await expect(page.locator('#field-markdown pre')).not.toContainText('CVE-2026-12345');
  await expect(page.locator('#field-markdown pre')).toContainText(zeroWire + '/cves');
});
