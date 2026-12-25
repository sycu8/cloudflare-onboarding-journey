import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('agent uses only the sample bulletins, remembers context and requires a human decision', async ({ page }) => {
  await page.goto('/agent-playground/');
  const message = page.locator('.turn').last();
  const ask = async (text: string) => {
    const input = page.locator('.conversation input');
    await input.fill(text);
    await input.press('Enter');
    await expect(message).toContainText(text);
  };
  await ask('Đường số 9 mở chưa?');
  await expect(message).toContainText('demo-09');
  await ask('Nguồn ở đâu?');
  await expect(message).toContainText('09:10');
  await ask('Soạn bàn giao');
  await expect(page.locator('.trace')).toContainText('draftHandoff');
  await expect(page.locator('.conversation form')).toHaveCount(0);
  await page.locator('.approval .quiet').click();
  await expect(page.locator('.inbox strong')).toHaveText('0');
  await page.locator('.prompts button').nth(2).click();
  await expect(message).toContainText('demo-07');
  await page.locator('.approval .lab-action').click();
  await expect(page.locator('.inbox strong')).toHaveText('1');
  await page.locator('.prompts button').nth(1).click();
  await expect(page.locator('.trace')).toContainText('unknown');
  await ask('Soạn bàn giao');
  await expect(page.locator('.approval')).toHaveCount(0);
  await page.locator('.prompts button').last().click();
  await expect(page.locator('.trace code')).toHaveCount(0);
  await expect(message).toContainText('từ chối');
  await page.locator('.conversation .quiet').first().click();
  await expect(page.locator('.turn')).toHaveCount(0);
  await expect(page.locator('.inbox strong')).toHaveText('0');
});

test('explanations follow the decision locally without sending visitor text', async ({ page }) => {
  const requests: string[] = [];
  await page.route('**/api/generate', (route) => {
    requests.push(route.request().url());
    return route.abort();
  });
  await page.goto('/agent-playground/');
  const note = page.locator('[data-explanation] [role=status]');
  const examples = page.locator('.prompts button');
  await examples.first().click();
  await expect(note).toContainText('08:30');
  await examples.nth(1).click();
  await expect(note).toContainText('unknown');
  await examples.last().click();
  await expect(note).toContainText('trước khi gọi công cụ');
  await examples.nth(2).click();
  await expect(note).toContainText('bản nháp');
  await page.locator('.approval .quiet').click();
  await expect(note).toContainText('từ chối');
  await page.locator('.lang-switcher-btn').click();
  await page.getByRole('menuitemradio', { name: /English/ }).click();
  await expect(note).toContainText('rejected');
  await page.locator('.conversation .quiet').first().click();
  await expect(note).toHaveCount(0);
  expect(requests).toEqual([]);
});

for (const [slug, stop] of [
  ['', 'origin'],
  ['commerce/', 'stock'],
  ['saas/', 'worker'],
]) {
  test('normal and failure paths in /unified-platform/' + slug, async ({ page }) => {
    await page.goto('/unified-platform/' + slug);
    const detail = page.locator('.step-detail h3');
    await page.locator('[data-step="edge"]').press('Enter');
    await expect(detail).toContainText(slug ? 'WAF' : 'mTLS');
    await page.locator('.lab-switch button').last().click();
    await expect(page.locator('.stop')).toHaveAttribute('data-step', stop);
    await expect(page.locator('[data-step="consumer"]')).toBeDisabled();
    await page.locator('.lab-switch button').first().click();
    await expect(page.locator('[data-step="consumer"]')).toBeEnabled();
    await page.locator('.case-intro a').click();
    await expect(page).toHaveURL(/architecture-builder\/\?sector=/);
    await expect(page.locator('.industry-pick [aria-pressed=true]')).toContainText(
      slug === 'saas/' ? 'SaaS' : slug ? 'Thương mại' : 'Ngân hàng',
    );
  });
}

test('the builder updates branches, preserves deep links and exports the current checklist', async ({ page }) => {
  await page.goto('/architecture-builder/?sector=commerce&with=');
  const paths = page.locator('.lane');
  await expect(paths).toHaveCount(1);
  await page.locator('input[value=ai]').check();
  await expect(paths).toHaveCount(2);
  await expect(page.locator('[data-step=access]')).toBeVisible();
  await page.locator('input[value=static]').check();
  await page.reload();
  await expect(paths).toHaveCount(3);
  await expect(page.locator('[data-step=cache]')).toBeVisible();
  await page.locator('.tests input').first().check();
  const download = page.waitForEvent('download');
  await page.locator('.lab-actions .lab-action').click();
  const exported = await download;
  expect(exported.suggestedFilename()).toBe('cloudflare-commerce.md');
  const content = await readFile(await exported.path(), 'utf8');
  expect(content).toContain('[x]');
  expect(content).toContain('Workers AI');
  expect(content).not.toContain('Queues');
  await page.locator('.requirements .quiet').click();
  await expect(page.locator('[data-step=queue]')).toBeVisible();
  await expect(page.locator('.tests input:checked')).toHaveCount(0);
});

test('compact layouts, navigation and language switching', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const path of [
    'agent-playground',
    'cloudflare-os-playground',
    'unified-platform',
    'unified-platform/commerce',
    'unified-platform/saas',
    'architecture-builder',
  ]) {
    await page.goto('/' + path + '/');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.lab-search svg')).toBeVisible();
    if (path.startsWith('unified-platform')) {
      await page.locator('[data-step=edge]').click();
      await expect(page.locator('[data-step=edge] + .mobile-detail')).toBeVisible();
      await expect(page.locator('.mobile-detail')).toHaveCount(1);
    }
    await page.locator('#field-menu').click();
    await expect(page.locator('#field-nav')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#field-nav')).not.toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  }
  await page.locator('.lang-switcher-btn').click();
  await page.getByRole('menuitemradio', { name: /English/ }).click();
  await expect(page.locator('.requirements')).toContainText('What does your app need?');
  await page.getByRole('button', { name: /Switch to/ }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('all platform guides are discoverable from home and search', async ({ page, request }) => {
  await page.goto('/');
  const index = await (await request.get('/search-index.json')).json();
  for (const href of ['/agent-playground/', '/cloudflare-os-playground/', '/unified-platform/', '/architecture-builder/']) {
    await expect(page.locator('main a[href="' + href + '"]').first()).toBeVisible();
    expect(index.documents.some((d: { href: string }) => d.href === href)).toBeTruthy();
  }
});
