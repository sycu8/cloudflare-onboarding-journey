import { test, expect, type Page } from '@playwright/test';

type Course = { slug: string; items: { key: string; href: string }[] };
async function dashboard(page: Page): Promise<Course[]> {
  await page.goto('/progress/');
  await expect(page.locator('[data-journey]')).toHaveCount(5);
  return JSON.parse((await page.locator('[data-learning]').getAttribute('data-learning'))!);
}

async function setDone(page: Page, keys: string[]) {
  await page.evaluate((ids) => {
    localStorage.setItem('cfhub_track_progress', JSON.stringify(Object.fromEntries(ids.map((k) => [k, true]))));
    window.dispatchEvent(new Event('cfhub-track-progress'));
  }, keys);
}

test('a visit is enough to resume, and marking it done advances without losing earlier gaps', async ({
  page,
  context,
}) => {
  const courses = await dashboard(page);
  const ai = courses.find((c) => c.slug === 'ai-security-adoption')!;
  const resume = page.locator('[data-resume]');
  await expect(resume).toBeHidden();
  await expect(page.locator('[data-start]:visible')).toHaveCount(5);
  const lesson = await context.newPage();
  const item = ai.items[2];
  await lesson.goto(item.href);
  await expect(resume).toHaveAttribute('href', item.href);
  await expect(page.locator('[data-overall]')).toHaveText('0%');
  await lesson.locator('astro-island:not([ssr]) .track-toc-current input').check();
  await expect(resume).toHaveAttribute('href', ai.items[3].href);
  await expect(page.locator('[data-total]')).toHaveText('1/' + courses.flatMap((c) => c.items).length);
  await setDone(
    page,
    ai.items.slice(2).map((i) => i.key),
  );
  await expect(resume).toHaveAttribute('href', ai.items[0].href);
  await page.goto('/');
  await expect(resume).toHaveAttribute('href', ai.items[0].href);
  await resume.click();
  await expect(page).toHaveURL(new URL(ai.items[0].href, page.url()).href);
});

test('official labs count and completed tracks earn a reversible badge', async ({ page }) => {
  const courses = await dashboard(page);
  const dev = courses.find((c) => c.slug === 'developer-platform')!;
  const lab = dev.items.find((i) => i.key.startsWith('official:'))!;
  const keys = dev.items.map((i) => i.key);
  const row = page.locator('[data-journey="developer-platform"]');
  await setDone(page, [...keys.filter((k) => k !== lab.key), 'retired']);
  await expect(row.locator('[data-action]')).toHaveAttribute('href', lab.href);
  await expect(row.locator('[data-earned]')).toBeHidden();
  await setDone(page, keys);
  await expect(row.locator('[data-earned]')).toBeVisible();
  await expect(row.locator('[data-review]')).toBeVisible();
  await expect(page.locator('[data-badges]')).toHaveText('1/5');
  await page.goto('/tracks/');
  await expect(page.locator('[data-track-card="developer-platform"] [data-earned]')).toBeVisible();
  await page.goto('/progress/');
  await setDone(
    page,
    courses.flatMap((c) => c.items.map((i) => i.key)),
  );
  await expect(page.locator('[data-overall]')).toHaveText('100%');
  await expect(page.locator('[data-all-done]')).toBeVisible();
  await expect(page.locator('[data-earned]:visible')).toHaveCount(5);
  await expect(page.locator('[data-resume]')).toBeHidden();
  await setDone(page, []);
  await expect(page.locator('[data-earned]:visible')).toHaveCount(0);
  await expect(page.locator('[data-all-done]')).toBeHidden();
});

test('each track remembers its lesson and only catalog links can be resumed', async ({ page }) => {
  const [a, b] = await dashboard(page);
  for (const course of [a, b]) {
    await page.goto(course.items[1].href);
    await expect(page.locator('astro-island:not([ssr]) .track-toc-current')).toBeAttached();
    await page.waitForFunction(
      (key) => JSON.parse(localStorage.getItem('cfhub_recent_lessons') || '[]')[0]?.key === key,
      course.items[1].key,
    );
  }
  await page.goto('/progress/');
  for (const c of [a, b])
    await expect(page.locator(`[data-journey="${c.slug}"] [data-action]`)).toHaveAttribute(
      'href',
      c.items[1].href,
    );
  await expect(page.locator('[data-resume]')).toHaveAttribute('href', b.items[1].href);
  await setDone(
    page,
    b.items.map((i) => i.key),
  );
  await expect(page.locator('[data-resume]')).toHaveAttribute('href', a.items[1].href);
  await page.evaluate((slug) => {
    localStorage.setItem(
      'cfhub_recent_lessons',
      JSON.stringify([{ slug, key: 'retired', href: 'https://example.com/' }]),
    );
    localStorage.setItem('cfhub_track_progress', '{');
  }, a.slug);
  await page.reload();
  await expect(page.locator('[data-resume]')).toBeHidden();
  await expect(page.locator('[data-badges]')).toHaveText('0/5');
});

test('start links work with storage blocked, across languages and on small screens', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked');
      },
    }),
  );
  const courses = await dashboard(page);
  await expect(page.locator('[data-action]').first()).toHaveAttribute('href', courses[0].items[0].href);
  for (const lang of ['vi', 'en', 'km']) {
    await page.evaluate((l) => (document.documentElement.dataset.lang = l), lang);
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 920 });
      expect(
        await page.locator('.learning-overview').evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      ).toBeTruthy();
    }
  }
});
