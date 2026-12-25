import { expect, test } from '@playwright/test';

test('Anycast uses the same IP when a provider changes or a route disappears', async ({ page, context }) => {
  await page.goto('/anycast/');
  const model = page.locator('astro-island:not([ssr]) .anycast');
  await expect(model).toHaveAttribute('data-selected', 'sgn');
  await context.setOffline(true);
  await model.locator('[data-isp=b]').click();
  await expect(model).toHaveAttribute('data-selected', 'sin');
  for (const [site, next] of [
    ['sin', 'sgn'],
    ['sgn', 'fra'],
    ['fra', 'none'],
    ['sin', 'sin'],
  ]) {
    await model.locator('[data-withdraw=' + site + ']').click();
    await expect(model).toHaveAttribute('data-selected', next);
    await expect(model.locator('code')).toHaveText(Array(3).fill('192.0.2.80'));
  }
  await model.locator('[data-city=paris]').click();
  await model.locator('[data-withdraw=fra]').click();
  await expect(model).toHaveAttribute('data-selected', 'fra');
  await model.locator('.net-reset').click();
  await expect(model).toHaveAttribute('data-selected', 'sgn');
  await page.getByRole('button', { name: /Choose language/i }).click();
  await page.getByRole('menuitemradio', { name: /English/i }).click();
  await expect(model.getByRole('status')).toContainText('Hanoi');
});

test('origin comparison handles disabled filters, 0% and 100% offline on mobile', async ({ page, context }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/architecture-compare/');
  const model = page.locator('astro-island:not([ssr]) .compare');
  const after = model.locator('[data-origin-count=after]');
  await expect(after).toHaveText('200');
  await context.setOffline(true);
  await model.locator('[data-example=api]').click();
  await expect(after).toHaveText('850');
  await model.locator('[data-example=staff]').click();
  await expect(after).toHaveText('750');
  await model.locator('[data-total]').press('Home');
  await expect(after).toHaveText('75');
  await model.locator('[data-pct]').press('Home');
  await expect(after).toHaveText('100');
  await model.locator('[data-pct]').press('End');
  await expect(after).toHaveText('0');
  await model.getByRole('checkbox').uncheck();
  await expect(after).toHaveText('100');
  await expect(model.locator('[data-pct]')).toBeDisabled();
  await model.locator('.net-reset').click();
  await expect(after).toHaveText('200');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('the homepage demo and quick search both lead to the full lab', async ({ page }) => {
  await page.goto('/');
  const demo = page.locator('astro-island:not([ssr]) .anycast');
  await demo.locator('[data-isp=b]').click();
  await expect(demo).toHaveAttribute('data-selected', 'sin');
  await expect(demo.locator('.net-link')).toHaveAttribute('href', '/anycast/');
  await page.keyboard.press('Control+k');
  const modal = page.getByRole('dialog');
  await modal.getByRole('searchbox').fill('anycast');
  await expect(modal.locator('a[href="/anycast/"]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(modal).toHaveCount(0);
});

for (const [path, term] of [
  ['/products/', 'dns'],
  ['/use-cases/', 'bao ve website'],
  ['/solutions/', 'email'],
  ['/roadmaps/', 'developer'],
]) {
  test('catalog filter and current entry on ' + path, async ({ page }) => {
    await page.goto(path);
    const shelf = page.locator('.reading-shelf');
    const filter = shelf.locator('input');
    await filter.fill('zz-no-match-zz');
    await expect(shelf.locator('.clear-shelf')).toBeVisible();
    await filter.fill(term);
    const link = shelf.locator('details a:visible').first();
    const url = await link.getAttribute('href');
    await link.click();
    await expect(shelf.locator('nav [aria-current=page]').first()).toHaveAttribute('href', url!);
  });
}
