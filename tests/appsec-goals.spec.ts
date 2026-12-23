import { test, expect } from '@playwright/test';
import { goals } from '../src/data/appsec/goals';

test('security objectives map to real examples, with explicit gaps and no duplicate counts', async ({ page }) => {
  await page.goto('/best-practices/?goal=owasp');
  const objective = page.locator('#guide-goal');
  const visible = page.locator('[data-recipe]:visible');
  await expect(page.locator('[data-choose]:visible')).toHaveCount(10);
  await expect(page.locator('#F-04B')).toBeHidden();
  await expect(visible).toHaveCount(41);
  await expect(page.locator('#goal-count')).toHaveText('41');
  await expect(page.locator('#A-10')).toBeVisible();
  expect(goals).toHaveLength(23);
  for (const item of goals) {
    await objective.selectOption(item.id);
    await expect(page.locator('[data-note]:visible')).toHaveAttribute('data-note', item.id);
    await expect(page.locator('#goal-count')).toHaveText(String(item.recipes.length));
    expect(await visible.evaluateAll((els) => els.map((el) => el.id).sort())).toEqual([...item.recipes].sort());
    await expect(page.locator('#goal-excluded')).toBeHidden();
    if (!item.recipes.length) await expect(page.locator('[data-note]:visible')).toContainText('no direct example');
  }
  await objective.selectOption('pci');
  await expect(page.locator('[data-choose]:visible')).toHaveCount(3);
  await expect(visible).toHaveCount(8);
  await page.locator('[data-choose="pci-6.4.3"]').click();
  await expect(visible).toHaveCount(1);
  await expect(page.locator('#A-12')).toBeVisible();
  await page.locator('[data-choose="pci-6.4.3"]').click();
  await expect(objective).toHaveValue('pci');
  await page.locator('#clear-goal').click();
  await expect(visible).toHaveCount(86);
  await expect(page.locator('#builder')).toBeVisible();
});

test('objective, plan and search compose on mobile and distinguish filtered results from gaps', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto('/best-practices/?plan=Free&goal=api4');
  await expect(page.locator('#goal-excluded')).toBeVisible();
  await page.locator('#clear-constraints').click();
  await page.locator('#guide-search').fill('RL-32');
  await expect(page.locator('#goal-count')).toHaveText('1');
  await expect(page.locator('#RL-32')).toBeVisible();
  await expect(page.locator('aside [href="#rate-limiting"] small')).toHaveText('1');
  await expect(page.locator('#rate-limiting')).toContainText('disabled and use Log');
  await page.locator('#guide-plan').selectOption('Enterprise');
  await page.reload();
  await expect(page.locator('#guide-goal')).toHaveValue('api4');
  await expect(page.locator('#guide-plan')).toHaveValue('Enterprise');
  await page.getByRole('button', { name: 'Choose language' }).click();
  await page.getByRole('menuitemradio', { name: /English/ }).click();
  await expect(page.locator('#guide-goal option:checked')).toContainText('Resource consumption');
  await page.locator('[data-choose="api1"]').click();
  await expect(page.locator('[data-note="api1"] .lang-en').last()).toBeVisible();
  await expect(page.locator('#goal-excluded')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test('explicit anchors preserve compatible objectives and reveal excluded destinations', async ({ page }) => {
  await page.goto('/best-practices/?plan=Free&goal=api2#A-11');
  await expect(page.locator('#A-11 pre')).toBeVisible();
  await expect(page.locator('#guide-goal')).toHaveValue('api2');
  await expect(page.locator('#guide-plan')).toHaveValue('');
  await page.locator('.progress-link').click();
  await expect(page.locator('#checklist')).toBeVisible();
  await expect(page.locator('#guide-goal')).toHaveValue('');
  await page.goto('/best-practices/?plan=Free&goal=pci#A-11');
  await expect(page).toHaveURL(/best-practices\/#A-11$/);
  await expect(page.locator('#A-11 pre')).toBeVisible();
  await expect(page.locator('#guide-goal')).toHaveValue('');
  await page.goto('/best-practices/?goal=unknown');
  await expect(page.locator('#guide-goal')).toHaveValue('');
  await expect(page.locator('[data-recipe]:visible')).toHaveCount(86);
});

test('PCI review covers twelve groups with three web checks, separate from rollout progress', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto('/best-practices/#checklist');
  await page.locator('.task input').first().check();
  await page.locator('.pci-shortcut').click();
  await expect(page.locator('#guide-goal')).toHaveValue('pci');
  const checks = page.locator('#pci-checklist input');
  await expect(checks).toHaveCount(15);
  expect(await checks.evaluateAll((items) => items.map((el) => el.getAttribute('value')))).toEqual([
    '1',
    '2',
    '3',
    '4',
    '5',
    '6',
    '6.4.2',
    '6.4.3',
    '7',
    '8',
    '9',
    '10',
    '11',
    '11.6.1',
    '12',
  ]);
  await page.locator('#pci-checklist input[value="6.4.3"]').check();
  await expect(page.locator('[data-pci-progress]')).toHaveText('1 / 15');
  await expect(page.locator('.progress-link progress')).toHaveJSProperty('value', 1);
  await expect(page.locator('#goal-count')).toHaveText('8');
  await page.reload();
  await expect(page.locator('#pci-checklist input[value="6.4.3"]')).toBeChecked();
  await expect(page.locator('#pci-checklist progress')).toHaveJSProperty('value', 1);
  await page.locator('#guide-goal').selectOption('pci-11.6.1');
  await expect(page.locator('#goal-count')).toHaveText('0');
  await expect(page.locator('#pci-checklist input:visible')).toHaveCount(15);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('#pci-reset').click();
  await expect(page.locator('[data-pci-progress]')).toHaveText('0 / 15');
  await page.locator('.progress-link').click();
  await expect(page.locator('.task input').first()).toBeChecked();
});

test('OWASP Web 2025 and API 2023 have distinct filters, sources and permalinks', async ({ page }) => {
  await page.goto('/best-practices/?goal=web');
  await expect(page.locator('[data-choose]:visible')).toHaveCount(10);
  await expect(page.locator('#pci-checklist')).toBeHidden();
  await page.locator('[data-choose="a05"]').click();
  await expect(page.locator('#E-03')).toBeVisible();
  await expect(page.locator('[data-note="a05"] a')).toHaveAttribute(
    'href',
    'https://top10.owasp.org/2025/A05_2025-Injection/',
  );
  await page.reload();
  await expect(page.locator('#guide-goal')).toHaveValue('a05');
  await page.locator('#guide-goal').selectOption('api5');
  await expect(page.locator('[data-framework="owasp"]')).toBeVisible();
  await expect(page.locator('#E-03')).toBeHidden();
  await page.locator('#guide-goal').selectOption('a10');
  await expect(page.locator('#A-09')).toBeVisible();
  await expect(page.locator('[data-note="a10"]')).toContainText('incomplete scans');
});
