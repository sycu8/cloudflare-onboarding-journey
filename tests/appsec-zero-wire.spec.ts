import { expect, test } from '@playwright/test';
import { briefingsFromFeed, zeroWire } from '../src/data/appsec/zeroWire';

const feed = zeroWire + '/feed?format=json';
const item = {
  title: 'Example advisory',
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

test('Zero Wire loads on demand, filters locally, keeps direct CVE lookup separate and avoids stale results', async ({
  page,
}) => {
  const calls: string[] = [];
  await page.route('https://radar.cloudflare.com/**', async (route) => {
    calls.push(route.request().url());
    const extra = Array.from({ length: 3 }, (_, i) => ({
      title: '<img src=x> ' + i,
      _zero_wire: { ...item._zero_wire, cves: [], slug: 'extra-' + i },
    }));
    await route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { items: [item, ...extra] } });
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/best-practices/');
  await page.locator('.field-jump a[href="#zero-wire"]').click();
  const query = page.locator('#wire-query');
  const record = page.locator('#wire-cve');
  const results = page.locator('#wire-list li');
  await expect(query).toBeInViewport();
  await expect(record).toBeHidden();
  expect(calls).toEqual([]);
  await page.locator('#wire-form button').click();
  await expect(results).toHaveCount(3);
  await page.locator('#wire-more').click();
  await expect(results).toHaveCount(4);
  await expect(page.locator('#wire-list img')).toHaveCount(0);
  await query.fill('runtime');
  await expect(results).toHaveCount(1);
  await expect(results.locator('a').first()).toHaveAttribute('href', zeroWire + '/example-advisory');
  await query.fill(' cve-2026-6789 ');
  await expect(record).toHaveAttribute('href', zeroWire + '/cves/CVE-2026-6789');
  await expect(results).toHaveCount(1);
  await query.fill('CVE-2026-1234');
  await expect(results).toHaveCount(0);
  await expect(record).toBeVisible();
  await expect(page.locator('#wire-status')).toContainText('Không có kết quả');
  await query.fill('CVE-2026-1234/../');
  await expect(record).toBeHidden();
  await expect(page.locator('#wire-status')).toContainText('định dạng');
  expect(calls).toEqual([feed]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test('CVE shortcut retains direct Radar links during an outage and retries without leaking input to Markdown', async ({
  page,
}) => {
  let requestCount = 0;
  await page.route(feed, async (route) => {
    if (!requestCount++) return route.abort();
    await route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { items: [item] } });
  });
  await page.goto('/best-practices/?goal=api2&plan=Free');
  await page.keyboard.press('Control+k');
  await page.keyboard.type('CVE-2026-12345');
  await expect(page.locator('#guide-cve')).toBeVisible();
  await expect(page.locator('#guide-count')).toBeHidden();
  await page.keyboard.press('Enter');
  await expect(page.locator('#wire-status')).toContainText('Không tải được');
  await expect(page.locator('#wire-cve')).toHaveAttribute('href', zeroWire + '/cves/CVE-2026-12345');
  await expect(page.locator('#guide-plan')).toHaveValue('Free');
  await page.locator('#wire-form button').click();
  await expect(page.locator('#wire-list li')).toHaveCount(1);
  await page.locator('#guide-view').click();
  await expect(page.locator('#field-markdown pre')).not.toContainText('CVE-2026-12345');
  await expect(page.locator('#field-markdown pre')).toContainText(zeroWire + '/cves');
});
