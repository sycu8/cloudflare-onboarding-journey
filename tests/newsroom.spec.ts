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

test('six simulations give hints and remember completed labs', async ({ page }) => {
  const targets = ['101', '011', '110', '101', '011', '111'];
  for (const [index, id] of chapters.entries()) {
    await page.goto(url(id));
    const lab = page.locator('[data-lab]');
    await lab.locator('button').click();
    await expect(lab.locator('[data-hint]:visible').first()).toBeVisible();
    await expect(lab.locator('[data-pass]')).toBeHidden();
    for (const [i, bit] of [...targets[index]].entries()) {
      if (bit === '1') await lab.getByRole('checkbox').nth(i).check();
    }
    await lab.locator('button').click();
    await expect(lab.locator('[data-pass]')).toBeVisible();
    await expect(page.locator('[data-count]')).toHaveText(`${index + 1} / 6`);
  }
  await page.goto('/start-here/');
  await expect(page.locator('[data-step].done')).toHaveCount(6);
  await page.locator('[data-step="photo"]').click();
  await expect(page.locator('[data-lab] input:checked')).toHaveCount(2);
});

test('assessment saves partial answers, explains mistakes and supports a retake', async ({ page }) => {
  await page.goto('/start-here/assessment/');
  const fields = page.locator('[data-quiz] fieldset');
  await fields.first().getByRole('radio').first().check();
  await page.reload();
  await expect(fields.first().getByRole('radio').first()).toBeChecked();
  const choices = [1, 0, 2, 0, 1, 2];
  for (const index of [1, 2, 3, 4, 5]) {
    await fields.nth(index).getByRole('radio').nth(choices[index]).check();
  }
  await page.locator('[data-quiz] [type=submit]').click();
  await expect(page.locator('[data-score]')).toHaveText('5 / 6');
  await expect(page.locator('[data-wrong]:visible')).toHaveCount(1);
  await fields.first().getByRole('radio').nth(1).check();
  await page.locator('[data-quiz] [type=submit]').click();
  await page.reload();
  await expect(page.locator('[data-score]')).toHaveText('6 / 6');
  await page.locator('[data-quiz] [type=reset]').click();
  await expect(page.locator('[data-result]')).toBeHidden();
  await expect(page.locator('[data-quiz] input:checked')).toHaveCount(0);
  await page.goto('/start-here/');
  await expect(page.locator('[data-saved]')).toContainText('6 / 6');
});

test('motion can be replayed or disabled, and practice works without storage', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('unavailable'); } });
  });
  await page.goto(url('photo'));
  await expect(page.locator('[data-volatile]')).toBeVisible();
  const replay = page.locator('.diagram .replay');
  await replay.click();
  await expect.poll(() => page.locator('.path:visible .packet').evaluate(node => node.getAnimations().length)).toBe(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(replay).toBeHidden();
  await expect.poll(() => page.locator('.path:visible .packet').evaluate(node => node.getAnimations().length)).toBe(0);
  await page.locator('[data-lab] input').first().check();
  await page.locator('[data-lab] input').last().check();
  await page.locator('[data-lab] button').click();
  await expect(page.locator('[data-count]')).toHaveText('1 / 6');
});

test('ten AI lessons include exercises, an agent example and a separate OS pilot', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const section of [1, 2, 3, 4, 5]) {
    for (const part of [1, 2]) {
      await page.goto(`/tracks/ai-security-adoption/asa-${section}-l${part}/`);
      const guide = page.locator('#walkthrough');
      await expect(guide).toBeVisible();
      expect(await guide.locator('li').count()).toBeGreaterThanOrEqual(3);
      if (section === 4 && part === 1) await expect(guide).toContainText('cloudflare/agents-starter');
      if (section === 5 && part === 2) await expect(guide).toContainText('pnpm cf-os check');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
    }
  }
});

for (const [mode, section, count] of [['agent', 4, 4], ['os', 5, 5]] as const) {
  test(`${mode} architecture responds to keyboard navigation and scenario changes`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const part of [1, 2]) {
      await page.goto(`/tracks/ai-security-adoption/asa-${section}-l${part}/#architecture`);
      const flow = page.locator(`#architecture[data-flow="${mode}"]`);
      const nodes = flow.locator('[data-node]');
      const options = flow.getByRole('radio');
      await expect(nodes).toHaveCount(count);
      await expect(options).toHaveCount(3);
      for (let i = 0; i < count; i++) {
        await nodes.nth(i).press('Enter');
        await expect(nodes.nth(i)).toHaveAttribute('aria-pressed', 'true');
        await expect(flow.locator('[data-detail]:visible')).toHaveCount(1);
        await expect(flow.locator('[data-detail]').nth(i)).toBeVisible();
      }
      for (let i = 0; i < 3; i++) {
        if (i) await options.nth(i - 1).press('ArrowRight');
        await expect(options.nth(i)).toBeChecked();
        await expect(flow.locator('[data-outcome]:visible')).toHaveCount(1);
        await expect(flow.locator('[data-outcome]').nth(i)).toBeVisible();
        await expect(flow.locator('[data-node]:disabled')).toHaveCount(mode === 'agent' && i === 2 ? count - 1 : 0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
      }
      await options.first().check();
      await expect(nodes.last()).toBeEnabled();
    }
  });
}

test('blog citations link to the relevant sources in context and in the bibliography', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/blog/rate-limiting-bao-ve-form-login/');
  const bibliography = await page.locator('[aria-labelledby="sources-heading"] ol a').evaluateAll(
    links => links.map(link => link.getAttribute('href')),
  );
  for (const selector of ['article section p + [data-citations]', '.blog-faq [data-citations]']) {
    const links = page.locator(selector + ' a');
    await expect(links.first()).toBeVisible();
    for (const link of await links.all()) {
      const href = await link.getAttribute('href');
      expect(href).toMatch(/^https:\/\/developers\.cloudflare\.com\//);
      expect(bibliography).toContain(href);
      await expect(link).toContainText(`[${bibliography.indexOf(href) + 1}]`);
    }
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
