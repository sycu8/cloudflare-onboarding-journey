import { expect, test } from '@playwright/test';

for (const slug of ['application-services', 'developer-platform', 'cloudflare-one']) {
  test(`start checklist and plan comparison adapt to the reading column on ${slug}`, async ({ page }) => {
    await page.goto(`/tracks/${slug}/`);
    const section = page.locator('.track-start');
    const names =
      slug === 'application-services'
        ? ['Free', 'Pro', 'Business', 'Enterprise']
        : slug === 'developer-platform'
          ? ['Workers Free', 'Workers Paid']
          : ['Free', 'Pay-as-you-go', 'Enterprise'];
    await expect(section.locator('thead th[scope="col"]:not(:first-child)')).toHaveText(names);
    await expect(section.locator('tbody tr').first().locator('td .plan-label')).toHaveText(names);
    for (const width of [1652, 1341, 1024, 768, 600, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      const layout = await section.evaluate((root) => {
        const list = root.querySelector('.start-checklist')!;
        const table = root.querySelector('table')!;
        const rows = Array.from(table.tBodies[0].rows);
        const box = (node: Element) => node.getBoundingClientRect();
        const wide = box(list).width >= 624;
        return {
          fullWidth: Math.abs(box(list).width - box(table).width) < 1,
          checklist: box(list.children[0]).y === box(list.children[1]).y,
          spans: Math.abs(box(list.lastElementChild!).width - box(list).width) < 1,
          columns: rows.every((row) => {
            const cells = Array.from(row.cells, box);
            const [feature, free] = cells;
            const paid = cells.at(-1)!;
            return wide
              ? feature.y === free.y && free.y === paid.y && Math.abs(paid.right - box(table).right) <= 2
              : feature.bottom <= free.top && free.bottom <= paid.top;
          }),
          labels: Array.from(table.querySelectorAll('.plan-label')).every((el) => !!box(el).height !== wide),
          fits: [root, list, table, ...table.querySelectorAll('tbody th, td')].every(
            (el) => el.scrollWidth <= el.clientWidth + 1,
          ),
          twoColumns: box(list).width >= 672,
        };
      });
      expect(layout, `${slug} at ${width}px`).toMatchObject({
        fullWidth: true,
        checklist: layout.twoColumns,
        spans: true,
        columns: true,
        labels: true,
        fits: true,
      });
    }
  });
}
