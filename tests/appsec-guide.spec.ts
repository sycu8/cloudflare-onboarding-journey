import { test, expect } from '@playwright/test';

test('guide opens on the baseline and keeps comparison, setup, builder and flow navigation distinct', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/best-practices/');
  await expect(page.locator('#welcome h1')).toBeInViewport();
  await expect(page.locator('#builder')).not.toBeInViewport();
  await expect(page.locator('.field-toc')).toBeVisible();
  await expect(page.locator('.field-compare > div')).toHaveCount(2);
  await expect(page.locator('#matrix tbody tr')).toHaveCount(14);
  await expect(page.locator('#compare-settings table')).toHaveCount(3);
  await page.locator('.field-jump a[href="#compare"]').click();
  await expect(page.locator('#compare h2')).toBeInViewport();
  for (const id of ['setup', 'builder', 'overview']) {
    await page.locator('#field-nav a[href="#' + id + '"]').click();
    await expect(page.locator('#' + id + ' h2').first()).toBeInViewport();
  }
  await page.locator('#models button').nth(1).click();
  await expect(page.locator('#cost-total')).toHaveText('300 / 400');
  await expect(page.locator('#request-total')).toHaveText('2 / 100');
  await expect(page.locator('#cost-under')).toBeVisible();
  await page.locator('#models button').last().click();
  await expect(page.locator('#cost-exceeded')).toBeVisible();
  await page.locator('.policy-source').first().fill('http.host eq "example.invalid"');
  await page.locator('#guide-view').click();
  await expect(page.locator('#field-markdown pre')).toContainText('Bot Management');
  await expect(page.locator('#field-markdown pre')).not.toContainText('example.invalid');
});

test('mobile field guide menu, search shortcut and comparison tables fit the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/best-practices/');
  await expect(page.locator('#field-nav')).toBeHidden();
  await page.locator('#field-menu').click();
  await page.locator('#field-nav a[href="#builder"]').click();
  await expect(page.locator('#field-nav')).toBeHidden();
  await expect(page.locator('#builder h2').first()).toBeInViewport();
  await page.keyboard.press('Control+k');
  await expect(page.locator('#guide-search')).toBeFocused();
  await page.keyboard.type('A-11');
  await page.keyboard.press('Enter');
  await expect(page.locator('#A-11 pre')).toBeVisible();
  await page.locator('#clear').click();
  await page.locator('.field-contents summary').click();
  await page.locator('.field-contents a[href="#matrix"]').click();
  await expect(page.locator('#matrix h2')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
