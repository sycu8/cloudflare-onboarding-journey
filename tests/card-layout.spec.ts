import { expect, test } from '@playwright/test';

for (const [path, count] of [
  ['/', 3],
  ['/tracks/', 1],
  ['/use-cases/', 1],
] as const) {
  test(`track cards stay balanced on ${path}`, async ({ page }) => {
    await page.goto(path);
    const groups = page.locator('#reading .grid').filter({ has: page.locator('.track-icon') });
    await expect(groups).toHaveCount(count);
    for (const group of await groups.all()) {
      const icons = group.locator('.track-icon[aria-hidden=true] path');
      await expect(icons).toHaveCount(5);
      expect(await icons.evaluateAll((paths) => new Set(paths.map((p) => p.getAttribute('d'))).size)).toBe(5);
    }
    for (const width of [1652, 1024, 768, 390]) {
      await page.setViewportSize({ width, height: 960 });
      for (const group of await groups.all()) {
        const cards = await group.evaluate((g) =>
          Array.from(g.children, (el) => {
            const { x, y, width, height } = el.getBoundingClientRect();
            return { x, y, width, height, overflow: el.scrollWidth > el.clientWidth + 1 };
          }),
        );
        expect(cards).toHaveLength(5);
        expect(cards.some((c) => c.overflow)).toBe(false);
        if (width < 768) {
          expect(new Set(cards.map((c) => c.y)).size).toBe(5);
          continue;
        }
        const [a, b, c, d, e] = cards;
        expect([a.y, b.y]).toEqual([c.y, c.y]);
        expect(d.y).toBeGreaterThan(c.y);
        expect(d.y).toBe(e.y);
        expect(Math.abs(a.x + c.x - (d.x + e.x))).toBeLessThan(1);
        expect(cards.every((t) => Math.abs(a.width - t.width) < 1 && Math.abs(a.height - t.height) < 1)).toBe(
          true,
        );
      }
    }
  });
}

test('card padding, keyboard activation and the scenario button have distinct destinations', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('[data-track-card="ai-security-adoption"]');
  await expect(cards).toHaveCount(3);
  await cards.first().click({ position: { x: 10, y: 10 } });
  await expect(page).toHaveURL(/\/tracks\/ai-security-adoption\/$/);
  await page.goto('/tracks/');
  const link = cards.first().locator('.track-main');
  await link.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/tracks\/ai-security-adoption\/$/);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/use-cases/');
  await cards.first().locator('a.btn').click();
  await expect(page).toHaveURL(/\/use-cases\/ai-security-adoption\/$/);
});

test('progress follows the track table of contents in other tabs and after returning', async ({
  page,
  context,
}) => {
  await page.goto('/');
  const meters = page.locator('[data-track-card="ai-security-adoption"] progress');
  const lesson = await context.newPage();
  await lesson.goto('/tracks/ai-security-adoption/asa-5-l1/');
  const current = lesson.locator('astro-island:not([ssr]) .track-toc-current input');
  await current.check();
  const total = await lesson.locator('.track-toc input[type="checkbox"]').count();
  const percent = Math.round(100 / total) + '%';
  for (const meter of await meters.all()) {
    await expect(meter).toHaveJSProperty('value', 1);
    await expect(meter).toHaveJSProperty('max', total);
  }
  await expect(page.locator('[data-track-card="ai-security-adoption"] .track-meter strong').first()).toHaveText(
    percent,
  );
  await expect(page.locator('[data-track-card="cloudflare-one"] progress').first()).toHaveJSProperty('value', 0);
  await page.reload();
  await expect(meters.first()).toHaveJSProperty('value', 1);
  await current.uncheck();
  await expect(meters.first()).toHaveJSProperty('value', 0);
  await lesson.close();
});

test('only current items count, including official labs, and storage failures leave navigation usable', async ({
  page,
}) => {
  await page.goto('/tracks/');
  const card = page.locator('[data-track-card="developer-platform"]');
  const keys = (await card.locator('.track-meter').getAttribute('data-lesson-keys'))!.split(' ');
  expect(keys.some((key) => key.startsWith('official:'))).toBe(true);
  await page.evaluate((keys) => {
    localStorage.setItem(
      'cfhub_track_progress',
      JSON.stringify(Object.fromEntries([...keys, 'retired-item'].map((k) => [k, true]))),
    );
    window.dispatchEvent(new Event('cfhub-track-progress'));
  }, keys);
  await expect(card.locator('.track-meter strong')).toHaveText('100%');
  await page.evaluate(() => {
    localStorage.setItem('cfhub_track_progress', '{');
    window.dispatchEvent(new Event('pageshow'));
  });
  await expect(card.locator('progress')).toHaveJSProperty('value', 0);
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('storage disabled');
      },
    }),
  );
  await page.reload();
  await expect(card.locator('.track-main')).toHaveAttribute('href', '/tracks/developer-platform/');
  await expect(card.locator('progress')).toHaveJSProperty('value', 0);
});

test('hover gives feedback and respects reduced motion', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('.track-card').first();
  const icon = card.locator('.track-icon');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await card.hover();
  await expect(icon).not.toHaveCSS('transform', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(icon).toHaveCSS('transform', 'none');
});

for (const path of ['/', '/plans/']) {
  test(`plan names and home action labels stay on one line on ${path}`, async ({ page }) => {
    await page.goto(path);
    const home = path === '/';
    const items = page.locator(home ? '.home-actions a.btn' : '.plan-tiers h2');
    if (home) {
      expect(await items.evaluateAll((links) => links.map((link) => link.getAttribute('href')))).toEqual([
        '/blog/', '/start-here', '/quiz/beginner-readiness',
      ]);
    } else {
      await expect(items.locator('.lang-vi')).toHaveText(['Free', 'Pro', 'Business', 'Enterprise']);
    }
    await page.evaluate(() => document.fonts.ready);
    for (const width of [1652, 1440, 1341, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      const boxes = await items.evaluateAll((els) =>
        els.map((el) => {
          const range = document.createRange();
          range.selectNodeContents(el.querySelector('.lang-vi')!);
          const box = el.getBoundingClientRect();
          const card = el.closest('.card')!;
          return {
            x: box.x, width: box.width, height: box.height,
            fits: card.scrollWidth <= card.clientWidth + 1 && el.scrollWidth <= el.clientWidth + 1,
            lines: range.getClientRects().length,
          };
        }),
      );
      expect(boxes.every((box) => box.fits && box.lines === 1)).toBe(true);
      if (home) {
        expect(boxes.every((box) => box.x === boxes[0].x && box.width === boxes[0].width && box.height === boxes[0].height)).toBe(true);
      }
    }
  });
}
