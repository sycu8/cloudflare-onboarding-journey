import { expect, test } from '@playwright/test';

const chapters = ['photo', 'assistant', 'crawlers', 'editor', 'traffic', 'region'];
const url = (id: string) => `/start-here/${id}/`;

test('the overview and search results point to all six chapters', async ({ page, request }) => {
  await page.goto('/start-here/');
  const search = await (await request.get('/search-index.json')).json();
  for (const id of chapters) {
    await expect(page.locator(`#newsroom #${id} a[href="${url(id)}"]`)).toBeVisible();
    expect(search.documents).toContainEqual(expect.objectContaining({ id: `newsroom-${id}`, href: url(id) }));
  }
});

for (const [index, id] of chapters.entries()) {
  test(`${id} has two keyboard-accessible routes and a worked exercise`, async ({ page }) => {
    await page.goto(url(id));
    const article = page.locator('main article');
    const choices = article.getByRole('radio');
    const visiblePath = article.locator('#request-path .path:visible');
    await expect(choices).toHaveCount(2);
    await expect(visiblePath).toHaveCount(1);
    const first = await visiblePath.innerText();
    await choices.first().press('ArrowRight');
    await expect(choices.last()).toBeChecked();
    await expect(visiblePath).toHaveCount(1);
    expect(await visiblePath.innerText()).not.toBe(first);
    await choices.first().click();
    expect(await visiblePath.innerText()).toBe(first);
    await article.locator('summary').click();
    await expect(article.locator('details[open] p')).toBeVisible();
    await expect(article.locator('[rel="next"]')).toHaveAttribute(
      'href', index + 1 < chapters.length ? url(chapters[index + 1]) : '/start-here/#newsroom',
    );
  });
}
