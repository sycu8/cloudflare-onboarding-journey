import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('the OS desk runs offline and requires both evidence and human approval', async ({ page, context }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/cloudflare-os-playground/');
  const desk = page.locator('astro-island:not([ssr]) [data-os]');
  await expect(desk).toBeVisible();
  const requests: string[] = [];
  page.on('request', (req) => {
    if (['xhr', 'fetch'].includes(req.resourceType()) || req.method() === 'POST') requests.push(req.url());
  });
  await context.setOffline(true);
  const next = desk.locator('[data-next]');
  for (const condition of ['private', 'conflict']) {
    await desk.locator('[data-case=' + condition + ']').click();
    await next.click();
    if (condition === 'conflict') await next.click();
    await expect(desk).toHaveAttribute('data-os', 'blocked');
    await expect(next).toHaveCount(0);
    await expect(desk.locator('[data-inbox]')).toHaveText('0');
  }
  for (const decision of ['reject', 'approve']) {
    await desk.locator('[data-case=match]').click();
    for (let i = 0; i < 3; i++) await next.click();
    await expect(desk.locator('[data-brief]')).toContainText('08:35');
    await expect(desk.locator('[data-inbox]')).toHaveText('0');
    if (decision === 'reject') await desk.locator('[data-reject]').click();
    else await next.click();
    await expect(desk.locator('[data-inbox]')).toHaveText(decision === 'reject' ? '0' : '1');
    await expect(next).toHaveCount(0);
  }
  await desk.locator('.quiet').click();
  await expect(desk.locator('[data-inbox]')).toHaveText('0');
  await page.locator('.lang-switcher-btn').click();
  await page.getByRole('menuitemradio', { name: /English/ }).click();
  await expect(next).toContainText('Read sources');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  expect(requests).toEqual([]);
});

test('provider, phase and private route survive sharing and export', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/architecture-builder/');
  await page.waitForSelector('astro-island:not([ssr]) .migration');
  for (const cloud of ['aws', 'azure', 'gcp']) {
    await page.locator('[data-cloud=' + cloud + ']').click();
    await page.locator('[data-phase=pilot]').click();
    await expect(page.locator('.cloud-path')).toHaveCount(2);
    await expect(page.locator('.cloud-path').last()).toContainText('Tunnel');
    await page.locator('[data-phase=live]').click();
    await expect(page.locator('.cloud-path')).toHaveCount(1);
    await page.locator('[data-phase=rollback]').click();
    await expect(page.locator('.cloud-path')).not.toContainText('Cloudflare');
  }
  await page.locator('[data-phase=pilot]').click();
  await page.locator('input[value=private]').uncheck();
  await page.reload();
  await expect(page.locator('.cloud-path').last()).toContainText('HTTPS LB');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  const download = page.waitForEvent('download');
  await page.locator('.lab-actions .lab-action').click();
  const md = await readFile(await (await download).path(), 'utf8');
  expect(md).toContain('pilot.example.com → Cloudflare → HTTPS LB');
  expect(md).toContain('cloud=gcp&phase=pilot');
});

test('course navigation filters, restores progress and jumps to visible headings', async ({ page }) => {
  await page.setViewportSize({ width: 1380, height: 860 });
  await page.goto('/tracks/ai-security-adoption/asa-5-l1/');
  const search = page.locator('astro-island:not([ssr]) .lesson-filter input');
  const current = page.locator('.track-toc-current input');
  await search.fill('zzzzz');
  await expect(page.locator('.track-toc ul a')).toHaveCount(0);
  await page.getByRole('button', { name: /Xóa bộ lọc/ }).click();
  await search.fill('cloudflare os');
  await expect(current).toBeVisible();
  await current.check();
  await page.reload();
  await expect(current).toBeChecked();
  const chapter = page.locator('.field-toc [data-chapters] a').nth(1);
  await chapter.click();
  expect(new URL(page.url()).hash).toEqual(await chapter.getAttribute('href'));
  await page.setViewportSize({ width: 360, height: 780 });
  await page.locator('#field-menu').click();
  await expect(search).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(search).toBeHidden();
  await page.locator('.field-contents summary').click();
  await expect(page.locator('.field-contents a').first()).toBeVisible();
});
