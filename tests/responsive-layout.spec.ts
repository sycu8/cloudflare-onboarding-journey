import { expect, test, type Page } from '@playwright/test';

async function checkReadingLayout(page: Page) {
  const clipped = await page.locator('#reading :is(h1, h2, h3, h4, .btn):visible').evaluateAll((nodes) =>
    nodes
      .filter((node) => {
        const { left, right } = node.getBoundingClientRect();
        return left < -1 || right > innerWidth + 1 || node.scrollWidth > node.clientWidth + 1;
      })
      .map((node) => (node as HTMLElement).innerText.slice(0, 80)),
  );
  expect(clipped).toEqual([]);
}

for (const track of [
  'application-services',
  'developer-platform',
  'cloudflare-one',
  'ai-security-adoption',
  'operational-excellence',
]) {
  test(`module cards adapt to the available space in ${track}`, async ({ page }) => {
    await page.goto(`/tracks/${track}/`);
    const list = page.locator('.track-module .module-lessons:has(> li + li)').first();
    await expect(list).toBeVisible();
    for (const width of [360, 768, 1440]) {
      await page.setViewportSize({ width, height: 960 });
      await checkReadingLayout(page);
      const { columns, sizes } = await list.evaluate((ol) => ({
        columns: getComputedStyle(ol).gridTemplateColumns.split(' ').length,
        sizes: Array.from(ol.children, (item) => item.getBoundingClientRect().width),
      }));
      expect(sizes.every((size) => size >= 270)).toBe(true);
      if (width === 360) expect(columns).toBe(1);
      if (width === 1440) expect(columns).toBe(2);
    }
  });
}

test('paired resource actions keep equal widths and readable labels', async ({ page }) => {
  await page.goto('/resources/');
  const groups = page.locator('.card-actions:visible:has(> .btn + .btn)');
  await expect(groups.first()).toBeVisible();
  for (const width of [320, 390, 1024, 1440]) {
    await page.setViewportSize({ width, height: 960 });
    await checkReadingLayout(page);
    const pairs = await groups.evaluateAll((nodes) =>
      nodes.map((group) => Array.from(group.children, (link) => link.getBoundingClientRect().toJSON())),
    );
    for (const [a, b] of pairs) {
      expect(Math.abs(a.width - b.width)).toBeLessThan(1);
      expect(a.height).toBe(44);
      expect(b.height).toBe(44);
      if (width === 320) expect(b.top).toBeGreaterThan(a.bottom);
    }
  }
});

test('previous and next lesson titles remain visible on mobile and desktop', async ({ page }) => {
  await page.goto('/tracks/cloudflare-one/c1-1-l2/');
  const links = page.locator('.lesson-nav').first().locator('a.btn');
  await expect(links).toHaveCount(2);
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 960 });
    for (const lang of ['vi', 'en', 'km']) {
      await page.evaluate((lang) => {
        document.documentElement.dataset.lang = lang;
      }, lang);
      await checkReadingLayout(page);
      const [a, b] = await links.evaluateAll((buttons) =>
        buttons.map((el) => el.getBoundingClientRect().toJSON()),
      );
      expect(Math.abs(a.width - b.width)).toBeLessThan(1);
      if (width === 320) expect(b.top).toBeGreaterThan(a.bottom);
      else expect(b.top).toBe(a.top);
    }
  }
});
