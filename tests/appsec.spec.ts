import { test, expect } from '@playwright/test';

test('AppSec covers all scenarios, links and positive API Shield policies', async ({ page }) => {
  await page.goto('/best-practice/#A-11');
  await expect(page.locator('#A-11')).toHaveAttribute('open', '');
  await expect(page.locator('#A-11 pre')).toHaveText('is_jwt_valid("<TOKEN_CONFIGURATION_ID>")');
  expect(await page.locator('.flow code').allTextContents()).toEqual([
    'ddos_l7',
    'http_request_firewall_custom',
    'http_ratelimit',
    'http_request_firewall_managed',
    'http_request_sbfm',
  ]);
  await expect(page.locator('#fields .field')).toHaveCount(61);
  const ids = await page.locator('.appsec details[id]').evaluateAll((nodes) => nodes.map((n) => n.id));
  expect(new Set(ids).size).toBe(86);
  const missing = await page
    .locator('.appsec a[href^="#"]')
    .evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('href')!.slice(1)).filter((id) => !document.getElementById(id)),
    );
  expect(missing).toEqual([]);
  const limits = await page.locator('#rate-limiting pre').allTextContents();
  expect(limits).toHaveLength(33);
  for (const raw of limits) {
    const { expression, enabled, action, ratelimit } = JSON.parse(raw);
    expect(enabled).toBe(false);
    expect(action).toBe('log');
    expect(expression).not.toContain('http.response.');
    expect(ratelimit.characteristics[0]).toBe('cf.colo.id');
    if (ratelimit.counting_expression) expect(ratelimit.counting_expression.startsWith(expression)).toBe(true);
    if (ratelimit.score_response_header_name) expect(ratelimit.requests_to_origin).toBe(true);
  }
});

test('AppSec search, clipboard and local progress on mobile', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/best-practice/');
  await page.locator('#guide-search').fill('rl-32');
  await page.locator('#RL-32 summary').click();
  await page.locator('#RL-32 button').click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    await page.locator('#RL-32 pre').textContent(),
  );
  await page.locator('#clear').click();
  await page.locator('#guide-search').fill('khongtimthay123');
  await expect(page.locator('#results b')).toHaveText('0');
  await page.locator('#clear').click();
  await page.getByRole('button', { name: 'Choose language' }).click();
  await page.getByRole('menuitemradio', { name: /English/ }).click();
  await expect(page.locator('#overview h2 .lang-en').first()).toBeVisible();
  const first = page.locator('.task input').first();
  await first.check();
  await page.reload();
  await expect(first).toBeChecked();
  page.once('dialog', (d) => d.accept());
  await page.locator('#reset').click();
  await expect(first).not.toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
