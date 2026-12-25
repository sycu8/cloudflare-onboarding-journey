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
