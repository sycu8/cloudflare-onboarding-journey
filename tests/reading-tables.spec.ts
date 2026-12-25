import { expect, test } from '@playwright/test';

for (const path of [
  '/plans/',
  '/cheatsheets/cloudflare-one-enterprise-vs-paygo/',
  '/cheatsheets/enterprise-support-success-packages/',
  '/best-practices/',
  '/tracks/cloudflare-one/c1-1-l2/',
  '/tracks/application-services/as-1-l1/',
]) {
  test(`tables fill the column and keep their mobile labels on ${path}`, async ({ page }) => {
    await page.goto(path);
    const tables = page.locator('table');
    expect(await tables.count()).toBeGreaterThan(0);
    await expect(page.locator('.table-frame > table')).toHaveCount(await tables.count());
    for (const width of [1440, 1024, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      const visible = await page.locator('.table-frame table:visible').evaluateAll((els) =>
        els.map((el) => {
          const frame = el.parentElement!;
          const mobile = frame.clientWidth < 624;
          const fits = [frame, el, ...el.querySelectorAll('tbody th, tbody td')].every(
            (cell) => cell.scrollWidth <= cell.clientWidth + 1,
          );
          const labeled = Array.from(el.querySelectorAll('tbody td:not([colspan])')).every((cell) => {
            const label = cell.querySelector('.plan-label');
            if (!el.querySelector('thead')) return true;
            return !!label && Boolean(label.clientHeight) === mobile;
          });
          return fits && labeled && Math.abs(el.getBoundingClientRect().width - frame.clientWidth) <= 1;
        }),
      );
      expect(visible.length).toBeGreaterThan(0);
      expect(visible.every(Boolean)).toBe(true);
    }
  });
}

test('plan filters share a row and the headings stay below the navigation on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/plans/#full-comparison');
  const panel = page.locator('#full-comparison');
  const search = panel.locator('input[type="search"]');
  const category = panel.locator('select');
  const top = (el: typeof search) => el.evaluate((node) => node.getBoundingClientRect().top);
  await expect(search).toBeVisible();
  await expect(panel.getByText(/^\d+ (dòng|rows)$/)).toHaveCount(0);
  await expect.poll(async () => Math.abs(await top(search) - await top(category))).toBeLessThan(1);
  await panel.locator('tbody tr').nth(30).evaluate((row) =>
    row.scrollIntoView({ block: 'center', behavior: 'instant' }),
  );
  const barBottom = await page.locator('.field-bar').evaluate((bar) => bar.getBoundingClientRect().bottom);
  const header = panel.locator('thead');
  expect(await top(panel.locator('table'))).toBeLessThan(0);
  await expect.poll(() => top(header)).toBeCloseTo(barBottom, 0);
  await page.setViewportSize({ width: 375, height: 850 });
  expect(await top(category)).toBeGreaterThan(await top(search));
  await expect(header).toHaveCSS('position', 'absolute');
});

test('the plan filter, expandable notes and column labels work on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 850 });
  await page.goto('/plans/');
  const panel = page.locator('astro-island:not([ssr])').filter({ has: page.locator('.feature-matrix') });
  const filter = panel.locator('input[type="search"]');
  const rows = panel.locator('tbody tr:has(th)');
  await expect(page.locator('#full-comparison h2 .lang-vi')).toHaveText('Bảng so sánh tính năng các gói của Cloudflare');
  const views = panel.locator('button.btn');
  await expect(views).toHaveText(['Business vs Enterprise', 'Tất cả dòng']);
  const total = await rows.count();
  await views.first().click();
  await expect.poll(() => rows.count()).toBeLessThan(total);
  expect(await rows.count()).toBeGreaterThan(0);
  await views.last().click();
  await expect(rows).toHaveCount(total);
  await filter.fill('no-such-feature-1347');
  await expect(rows).toHaveCount(0);
  await filter.clear();
  await expect(rows.first().locator('.plan-label')).toHaveText(['Free', 'Pro', 'Business', 'Enterprise']);
  const note = panel.locator('tbody button[aria-expanded]').first();
  await note.click();
  await expect(panel.locator('td[colspan="5"]')).toBeVisible();
  await note.click();
  await expect(panel.locator('td[colspan="5"]')).toHaveCount(0);
});

test('site plan limits are aligned with the correct columns', async ({ page }) => {
  await page.goto('/tracks/application-services/');
  const table = page.locator('.plan-comparison');
  const row = table.locator('tbody tr').filter({ has: page.locator('a[href$="/waf/custom-rules/"]') });
  expect(await row.locator('td').allInnerTexts()).toEqual(['5', '20', '100', '1.000']);
  await expect(table.locator('tbody a')).toHaveCount(14);
});
