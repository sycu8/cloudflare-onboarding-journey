import { expect, test } from '@playwright/test';

const guide = 'a[href="/best-practices/"]';

test('the shared footer and Application Services security module link to the guide', async ({ page }) => {
  await page.goto('/tracks/application-services/');
  await expect(page.locator('footer ' + guide)).toHaveText('AppSec Best Practices');
  await expect(page.locator('#as-3 ' + guide)).toBeVisible();
  await page.locator('#as-3 ' + guide).click();
  await expect(page).toHaveURL(/\/best-practices\/$/);
  await expect(page.locator('#welcome h1')).toBeVisible();

  for (const lesson of ['as-k-waf', 'as-3-l1', 'as-3-l2', 'as-3-l3']) {
    await page.goto('/tracks/application-services/' + lesson + '/');
    await expect(page.locator('main ' + guide)).toHaveCount(1);
  }
  await page.goto('/tracks/developer-platform/');
  await expect(page.locator('main ' + guide)).toHaveCount(0);
});

test('WAF articles get one guide link in further reading, unrelated articles keep only the footer link', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const reading = page.locator('section[aria-labelledby="learn-more-heading"] ' + guide);
  for (const slug of [
    'waf-bao-ve-website-cho-nguoi-moi',
    'rate-limiting-bao-ve-form-login',
    'argo-smart-routing-giam-do-tre',
    'waiting-room-bao-ve-khi-traffic-bung',
  ]) {
    await page.goto('/blog/' + slug + '/');
    await expect(reading).toBeVisible();
    await expect(page.locator('article ' + guide)).toHaveCount(1);
  }
  await page.goto('/blog/image-optimization-cdn-toc-do/');
  await expect(reading).toHaveCount(0);
  await page.locator('footer ' + guide).click();
  await expect(page).toHaveURL(/\/best-practices\/$/);
});
