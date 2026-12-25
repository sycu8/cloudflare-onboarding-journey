import { expect, test } from '@playwright/test';
for (const [industry, code, origin] of [
  ['', '200', true],
  ['commerce/', '409', false],
  ['saas/', '403', false],
] as const) {
  test(
    'request timeline distinguishes responses and queued work in ' + (industry || 'banking'),
    async ({ page, context }) => {
      await page.setViewportSize({ width: 360, height: 812 });
      await page.goto('/unified-platform/' + industry);
      const lab = page.locator('astro-island:not([ssr]) .request-player');
      await expect(lab).toBeVisible();
      await context.setOffline(true);
      const step = (id: string) => lab.locator('[data-hop-id="' + id + '"]');
      await lab.locator('[data-next-hop]').click();
      await expect(lab).toHaveAttribute('data-hop', 'client');
      await lab.locator('[data-prev]').click();
      await expect(lab).toHaveAttribute('data-hop', 'connect');
      await step('reply').click();
      await expect(lab.locator('[data-response]')).toHaveText('HTTP 200');
      await expect(lab.locator('[data-job]')).toHaveText('—');
      await step('queue').click();
      await expect(lab.locator('[data-job]')).toHaveText('Đã xếp hàng');
      await step('consumer').click();
      await expect(lab.locator('[data-job]')).toHaveText('Đã xử lý');
      await lab.locator('[data-play]').click();
      await expect(lab).toHaveAttribute('data-hop', 'connect');
      await expect(lab.locator('[data-play]')).toHaveText('Tạm dừng');
      await lab.locator('[data-play]').click();
      await page.locator('[data-mode=edge]').click();
      await expect(step('worker')).toHaveCount(0);
      await step('reply').click();
      await expect(lab.locator('[data-response]')).toHaveText('HTTP 403');
      await expect(lab.locator('[data-origin]')).toHaveText('Không');
      await page.locator('[data-mode=exception]').click();
      await step('reply').click();
      await expect(lab.locator('[data-response]')).toHaveText('HTTP ' + code);
      await expect(lab.locator('[data-origin]')).toHaveText(origin ? 'Có' : 'Không');
      await expect(lab.locator('[data-job]')).toHaveText('Không tạo');
      if (industry === 'commerce/') {
        await page.locator('[data-mode=image]').click();
        await step('reply').click();
        await expect(lab.locator('[data-response]')).toHaveText('HTTP 200');
        await expect(lab.locator('.trace-summary')).toContainText('CF-Cache-Status: HIT');
        await expect(step('origin')).toHaveCount(0);
      }
      await page.locator('.lang-switcher-btn').click();
      await page.getByRole('menuitemradio', { name: /English/ }).click();
      await expect(lab.locator('h2')).toHaveText('Follow one request');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    },
  );
}
test('automatic playback advances, pauses and resets on scenario switch', async ({ page }) => {
  await page.goto('/unified-platform/');
  const lab = page.locator('astro-island:not([ssr]) .request-player');
  await lab.locator('[data-play]').click();
  await expect(lab).toHaveAttribute('data-hop', 'client', { timeout: 8000 });
  await lab.locator('[data-play]').click();
  await expect(lab.locator('[data-play]')).toHaveText('Chạy');
  await page.locator('[data-mode=edge]').click();
  await expect(lab).toHaveAttribute('data-hop', 'connect');
  await lab.locator('[data-next-hop]').click();
  await lab.locator('[data-restart]').click();
  await expect(lab).toHaveAttribute('data-hop', 'connect');
});

test('blog shelf filters Vietnamese titles, keeps metadata and updates the outline language', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/blog/');
  await expect(page.locator('.field-toc [data-chapters] a')).not.toHaveCount(0);
  expect(await page.locator('.field-toc [data-chapters] a').count()).toBeLessThan(25);
  const search = page.locator('.reading-shelf input');
  await search.fill('zzzzzx');
  await page.locator('.clear-shelf').click();
  await expect(search).toHaveValue('');
  await search.fill('chan yeu cau');
  const url = '/blog/waf-bao-ve-website-cho-nguoi-moi/';
  await page.locator('.reading-shelf nav a[href="' + url + '"]').click();
  await expect(page.locator('.reading-shelf [aria-current=page]')).toHaveAttribute('href', url);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    'https://onboarding.orangecloud.vn' + url,
  );
  expect(await page.locator('head script[type="application/ld+json"]').allTextContents()).toEqual(
    expect.arrayContaining([expect.stringContaining('BlogPosting')]),
  );
  await page.locator('.lang-switcher-btn').click();
  await page.getByRole('menuitemradio', { name: /English/ }).click();
  await expect(page.locator('.field-toc [data-chapters] a').first()).toHaveText(
    await page.locator('h1').innerText(),
  );
});

test('tutorial menu uses original hub anchors and keeps source links', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/tutorials/workers/tutorials/deploy-an-express-app/');
  await page.locator('#field-menu').click();
  await expect(page.locator('.reading-shelf [aria-current=page]')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('.field-contents summary').click();
  const anchor = page.locator('.field-contents a[href^="#hub-"]').first();
  const href = await anchor.getAttribute('href');
  await anchor.click();
  expect(new URL(page.url()).hash).toBe(href);
  await expect(page.locator('.field-contents')).not.toHaveAttribute('open', '');
  await expect(
    page
      .locator('.tutorial-sections section')
      .first()
      .locator('a[href^="https://developers.cloudflare.com/"]')
      .first(),
  ).toBeVisible();
});

test('checklist has stable links before hydration and retains saved progress', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.route('**/ChecklistBlock*.js', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 350));
    await route.continue();
  });
  await page.goto('/checklists/beginner-cloudflare-checklist/');
  const box = page.locator('astro-island:not([ssr]) input[type=checkbox]').first();
  await box.check();
  await page.reload();
  await expect(box).toBeChecked();
  const anchor = page.locator('.field-toc a[href="#2-neu-ban-protect-applications"]');
  await anchor.click();
  await expect(page.locator('[id="2-neu-ban-protect-applications"]')).toBeInViewport();
  expect(errors).toEqual([]);
});

test('late guide scripts preserve old blog fragments regardless of execution order', async ({ page }) => {
  const path = '/blog/waf-bao-ve-website-cho-nguoi-moi/';
  const slug = 'vi-sao-website-can-nguoi-gac-cong-khong-chi-mat-khau-admin';
  const scripts: string[] = [];
  await page.route('**' + path, async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      /<script type="module">([\s\S]*?)<\/script>/g,
      (original, code: string) => {
        if (!code.includes('data-anchors-ready')) return original;
        scripts.push(code);
        return '';
      },
    );
    await route.fulfill({ response, body });
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(path + '#' + slug);
  expect(scripts).toHaveLength(2);
  for (const code of scripts.sort(
    (a, b) => Number(b.includes('guide-section-')) - Number(a.includes('guide-section-')),
  )) {
    await page.addScriptTag({ type: 'module', content: code });
  }
  await expect(page.locator('.field-toc [data-chapters] a').nth(1)).toHaveAttribute('href', '#' + slug);
  await expect(page.locator('#' + slug)).toBeInViewport();
});
