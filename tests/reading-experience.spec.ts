import { expect, test } from '@playwright/test';

test('lesson cards follow visits, completion and reversal across tabs', async ({ page, context }) => {
  await page.goto('/tracks/cloudflare-one/');
  const cards = page.locator('.lesson-card');
  const current = cards.filter({ has: page.locator('a.lesson-link[href*="c1-1-l2"]') });
  const next = cards.filter({ has: page.locator('a.lesson-link[href*="c1-1-l3"]') });
  await expect(current).toHaveAttribute('data-progress', 'pending');
  const lesson = await context.newPage();
  await lesson.goto('/tracks/cloudflare-one/c1-1-l2/');
  await expect(current.locator('[data-state=resume]')).toBeVisible();
  const mark = lesson.locator('astro-island:not([ssr]) .lesson-toggle');
  await mark.click();
  await expect(mark).toHaveAttribute('aria-pressed', 'true');
  await expect(current.locator('[data-state=done]')).toBeVisible();
  await expect(next.locator('[data-state=resume]')).toBeVisible();
  await page.reload();
  await expect(current.locator('[data-state=done]')).toBeVisible();
  await expect(page.locator('[data-progress=resume]')).toHaveCount(1);
  await lesson.locator('.track-toc-current input').uncheck();
  await expect(mark).toHaveAttribute('aria-pressed', 'false');
  await expect(current.locator('[data-state=resume]')).toBeVisible();
  await expect(next).toHaveAttribute('data-progress', 'pending');
  await lesson.close();
});

test('a touch reader can follow the active chapter, dismiss the outline and find the current lesson', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/tracks/cloudflare-one/c1-1-l2/');
  const outline = page.locator('.field-contents');
  const toggle = outline.locator('summary');
  await expect(toggle).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: 820, behavior: 'instant' }));
  await expect(toggle).toBeInViewport();
  await toggle.click();
  const active = outline.locator('[aria-current="location"]');
  await expect(active).toBeInViewport();
  await expect(outline.locator('.chapter-name')).toHaveText(await active.innerText());
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(outline).not.toHaveAttribute('open', '');
  await toggle.click();
  const link = outline.locator('nav a').nth(2);
  const target = await link.getAttribute('href');
  await link.click();
  await expect(outline).not.toHaveAttribute('open', '');
  expect(new URL(page.url()).hash).toBe(target);
  await expect
    .poll(() =>
      page.evaluate(() => {
        const heading = document.getElementById(decodeURIComponent(location.hash.slice(1)))!;
        const edge = document.querySelector('.field-contents summary')!.getBoundingClientRect().bottom;
        return (
          heading.getBoundingClientRect().top >= edge && heading.getBoundingClientRect().top < innerHeight
        );
      }),
    )
    .toBe(true);
  await page.locator('#field-menu').click();
  await expect(page.locator('.track-toc-current input')).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(page.locator('#field-menu')).toBeFocused();
});

test('product and plan icons are decorative and keep the feature names accessible', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/products/');
  const products = page.locator('#reading a.card[href^="/products/"]');
  expect(await products.count()).toBeGreaterThan(0);
  await expect(products.locator('svg.feature-icon[aria-hidden=true]')).toHaveCount(await products.count());
  await expect(products.filter({ has: page.locator('[data-icon=security]') }).first()).toBeVisible();
  await page.goto('/plans/#full-comparison');
  const panel = page
    .locator('#full-comparison astro-island:not([ssr])')
    .filter({ has: page.locator('.feature-matrix') });
  const buttons = panel.locator('tbody button[aria-expanded]');
  await expect(buttons.first()).toBeVisible();
  await expect(buttons.locator('.plan-category svg[aria-hidden=true]')).toHaveCount(await buttons.count());
  const feature = panel.getByRole('button', { name: 'Rate Limiting Rules', exact: true });
  await feature.click();
  await expect(feature).toHaveAttribute('aria-expanded', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('text and headings use the same scale on phones across tracks', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['/tracks/application-services/as-1-l1/', '/tracks/cloudflare-one/c1-1-l2/']) {
    await page.goto(path);
    const intro = page.locator('#reading :is(.follow-along, .prose-learn, #main-ideas) p:visible').first();
    await expect(intro).toHaveCSS('font-size', '16px');
    await expect(page.locator('#reading h1').first()).toHaveCSS('font-size', '28px');
    await expect(page.locator('.lesson-toggle svg')).toHaveAttribute('aria-hidden', 'true');
  }
});
