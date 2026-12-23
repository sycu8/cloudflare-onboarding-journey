import { test, expect } from '@playwright/test';

test('AppSec covers all scenarios, links and positive API Shield policies', async ({ page }) => {
  await page.goto('/best-practices/#A-11');
  await expect(page.locator('#A-11')).toHaveAttribute('open', '');
  await expect(page.locator('#A-11 pre')).toHaveText('is_jwt_valid("<TOKEN_CONFIGURATION_ID>")');
  expect(await page.locator('.flow code').allTextContents()).toEqual([
    'ddos_l7',
    'http_request_firewall_custom',
    'http_ratelimit',
    'http_request_firewall_managed',
    'http_request_sbfm',
  ]);
  await expect(page.locator('#fields .field')).toHaveCount(61);
  const ids = await page.locator('.appsec details[id]').evaluateAll((nodes) => nodes.map((n) => n.id));
  expect(new Set(ids).size).toBe(86);
  const missing = await page
    .locator('.appsec a[href^="#"]')
    .evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('href')!.slice(1)).filter((id) => !document.getElementById(id)),
    );
  expect(missing).toEqual([]);
  const limits = await page.locator('#rate-limiting pre').allTextContents();
  expect(limits).toHaveLength(33);
  for (const raw of limits) {
    const { expression, enabled, action, ratelimit } = JSON.parse(raw);
    expect(enabled).toBe(false);
    expect(action).toBe('log');
    expect(expression).not.toContain('http.response.');
    expect(ratelimit.characteristics[0]).toBe('cf.colo.id');
    if (ratelimit.counting_expression) expect(ratelimit.counting_expression.startsWith(expression)).toBe(true);
    if (ratelimit.score_response_header_name) expect(ratelimit.requests_to_origin).toBe(true);
  }
});

test('AppSec search, clipboard and local progress on mobile', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/best-practices/');
  await page.locator('#guide-search').fill('rl-32');
  await page.locator('#RL-32 summary').click();
  await page.locator('#RL-32 button').click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    await page.locator('#RL-32 pre').textContent(),
  );
  await page.locator('#clear').click();
  await page.locator('#guide-search').fill('khongtimthay123');
  await expect(page.locator('#results b')).toHaveText('0');
  await page.locator('#clear').click();
  await page.getByRole('button', { name: 'Choose language' }).click();
  await page.getByRole('menuitemradio', { name: /English/ }).click();
  await expect(page.locator('#overview h2 .lang-en').first()).toBeVisible();
  const first = page.locator('.task input').first();
  await first.check();
  await page.reload();
  await expect(first).toBeChecked();
  page.once('dialog', (d) => d.accept());
  await page.locator('#reset').click();
  await expect(first).not.toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test('plan filters stack with search, survive navigation and respect explicit deep links', async ({ page }) => {
  await page.goto('/best-practices/?plan=Free');
  const plan = page.locator('#guide-plan');
  await expect(plan).toHaveValue('Free');
  await expect(page.locator('#F-11')).toBeVisible();
  await expect(page.locator('#A-10')).toContainText('only Block');
  await expect(page.locator('#A-16')).toContainText('Uploading a custom CA requires Enterprise');
  await expect(page.locator('#F-04')).toBeHidden();
  await expect(page.locator('#E-04')).toBeHidden();
  await expect(page.locator('#A-11')).toBeHidden();
  await expect(page.locator('#RL-01')).toBeHidden();
  await expect(page.locator('[id="field-cf.waf.score.class"]')).toBeHidden();
  await expect(page.locator('#rule-preset option:enabled')).toHaveCount(2);
  await plan.selectOption('Pro');
  await expect(page.locator('#F-04')).toBeVisible();
  await expect(page.locator('#E-04')).toBeVisible();
  await expect(page.locator('#F-13')).toBeHidden();
  await page.locator('#guide-search').fill('F-13');
  await plan.selectOption('Business');
  await expect(page.locator('#F-13')).toBeVisible();
  await page.locator('#clear').click();
  await expect(page.locator('[id="field-cf.waf.score.class"]')).toBeVisible();
  await expect(page.locator('[id="field-cf.waf.score"]')).toBeHidden();
  await page.locator('nav a[href="#builder"]').click();
  await page.reload();
  await expect(plan).toHaveValue('Business');
  await plan.selectOption('Enterprise');
  await expect(page.locator('[data-recipe]:visible')).toHaveCount(86);
  await expect(page.locator('#rule-preset option:enabled')).toHaveCount(8);
  await page.goto('/best-practices/?plan=Free#A-11');
  await expect(page.locator('#A-11 pre')).toBeVisible();
  await expect(plan).toHaveValue('');
});

test('builder validates scope, generates plan-appropriate expressions and clears stale previews', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/best-practices/?plan=Free#builder');
  const preset = page.locator('#rule-preset');
  const result = page.locator('#rule-expression');
  const copy = page.locator('#rule-preview button');
  await page.locator('#rule-host').fill('Staff.Example.org');
  await page.locator('#rule-list').fill('vpn_egress');
  await expect(result).toContainText('http.host eq "staff.example.org"');
  await expect(result).toContainText('starts_with(http.request.uri.path, "/admin/")');
  await expect(result).toContainText('not (ip.src in $vpn_egress)');
  await copy.click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toEqual(await result.textContent());
  for (const [selector, bad, good] of [
    ['#rule-host', 'x.com" or true', 'shop.example.com'],
    ['#rule-path', '/admin/../', '/admin'],
    ['#rule-list', 'staff) or true', 'staff'],
    ['#rule-path', '/', '/admin'],
  ]) {
    await page.locator(selector).fill(bad);
    await expect(page.locator('#rule-error')).toBeVisible();
    await expect(result).toHaveText('');
    await expect(copy).toBeDisabled();
    await page.locator(selector).fill(good);
  }
  await preset.selectOption('readonly');
  await expect(result).toContainText('OPTIONS');
  await page.locator('#guide-plan').selectOption('Business');
  await preset.selectOption('attack');
  await expect(result).toContainText('cf.waf.score.class eq "attack"');
  await expect(page.locator('#action-advice')).not.toContainText('Log');
  await page.locator('#guide-plan').selectOption('Enterprise');
  for (const [id, field] of [
    ['leaked', 'cf.waf.credential_check.username_and_password_leaked'],
    ['score', 'cf.waf.score le 20'],
    ['bot', 'cf.bot_management.score in {1..29}'],
    ['upload', 'cf.waf.content_scan.has_malicious_obj'],
  ]) {
    await preset.selectOption(id);
    await expect(result).toContainText(field);
  }
  await preset.selectOption('sqli');
  await expect(result).toContainText('cf.waf.score.sqli le 15');
  await expect(page.locator('#action-advice')).toContainText('Log');
  await page.locator('#rule-score').fill('0');
  await expect(result).toHaveText('');
  await page.locator('#builder-reset').click();
  await expect(result).toContainText('cf.waf.score.sqli le 15');
  await page.locator('#guide-plan').selectOption('Free');
  await expect(preset).toHaveValue('admin');
  await expect(result).not.toContainText('cf.waf.score');
});

test('accepted corrections stay in the guide and the applicable controls', async ({ page }) => {
  await page.goto('/best-practices/#review');
  for (const text of [
    'acts when its policy is false',
    'configuration phase',
    'SNI',
    'fresh randomness',
    '50 MB',
    'fewer values',
  ]) {
    await expect(page.locator('#review')).toContainText(text);
  }
  await expect(page.locator('#A-08')).toContainText('50 MB');
  await expect(page.locator('#E-03')).toContainText('fewer scores');
  await expect(page.locator('#checklist')).toContainText('SNI');
});

test('simulator distinguishes matching samples, route boundaries, methods and score ranges', async ({ page }) => {
  await page.goto('/best-practices/?plan=Enterprise#simulator');
  const result = page.locator('#sim-result');
  const state = (value: string) => expect(result).toHaveAttribute('data-state', value);
  const preset = page.locator('#rule-preset');
  await expect(result).toBeVisible();
  await state('match');
  await page.locator('#sim-path').fill('/administrator');
  await state('miss');
  await page.locator('#sim-path').fill('/admin/logs');
  await state('match');
  await page.locator('#sim-listed').check();
  await state('miss');
  await page.locator('#sim-match').click();
  await page.locator('#sim-host').fill('test.example.com');
  await state('miss');
  await page.locator('#sim-host').fill('https://example.com');
  await state('invalid');
  for (const id of ['admin', 'readonly', 'leaked', 'attack', 'score', 'sqli', 'bot', 'upload']) {
    await preset.selectOption(id);
    await state('match');
    await expect(result).toContainText(['bot', 'leaked'].includes(id) ? 'Managed Challenge' : 'Block');
    const data = JSON.parse((await page.locator('#export-code').textContent()) || '{}');
    expect(data).toMatchObject({
      enabled: false,
      action: ['bot', 'leaked'].includes(id) ? 'managed_challenge' : 'block',
      expression: await page.locator('#rule-expression').textContent(),
    });
    await page.locator('#sim-miss').click();
    await state('miss');
  }
  await preset.selectOption('bot');
  const score = page.locator('#sim-score');
  for (const [value, expected] of [
    ['0', 'miss'],
    ['1', 'match'],
    ['29', 'match'],
    ['30', 'miss'],
    ['100', 'invalid'],
  ]) {
    await score.fill(value);
    await state(expected);
  }
  await score.fill('5');
  await page.locator('#sim-verified').check();
  await state('miss');
  await page.locator('#sim-match').click();
  await page.locator('#sim-staticResource').check();
  await state('miss');
  await preset.selectOption('sqli');
  await score.fill('16');
  await state('miss');
  await page.locator('#rule-score').fill('16');
  await state('match');
  await score.fill('100');
  await state('miss');
  await preset.selectOption('readonly');
  await page.locator('#sim-method').selectOption('OPTIONS');
  await state('miss');
  await page.locator('#sim-method').selectOption('PATCH');
  await state('match');
  await page.locator('#rule-scope').selectOption('exact');
  await page.locator('#sim-path').fill('/api/catalog/child');
  await state('miss');
  await page.locator('#guide-plan').selectOption('Enterprise');
  await preset.selectOption('leaked');
  await page.locator('#sim-method').selectOption('GET');
  await state('miss');
  await page.locator('#guide-plan').selectOption('Free');
  await expect(preset).toHaveValue('admin');
  await state('match');
});

test('exports disabled rules for an existing or new zone entry point with no stale downloads', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/best-practices/#export');
  const code = page.locator('#export-code');
  const target = page.locator('#export-target');
  const format = page.locator('#export-format');
  const download = page.locator('#export-download');
  const checkDownload = async (name: string) => {
    const ready = page.waitForEvent('download');
    await download.click();
    const file = await ready;
    expect(file.suggestedFilename()).toBe(name);
    const chunks: Buffer[] = [];
    for await (const chunk of await file.createReadStream()) chunks.push(chunk);
    expect(Buffer.concat(chunks).toString()).toBe(await code.textContent());
  };
  await expect(code).toBeVisible();
  await page.locator('#rule-list').fill('staff_test');
  const expression = await page.locator('#rule-expression').textContent();
  const body = JSON.parse((await code.textContent()) || '{}');
  expect(body).toMatchObject({ enabled: false, action: 'block', expression });
  expect(body.expression).toContain('$staff_test');
  await expect(page.locator('#export-endpoint')).toContainText('/rulesets/{ruleset_id}/rules');
  await page.locator('#export-copy').click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await code.textContent());
  await checkDownload('appsec_admin.json');
  await target.selectOption('new');
  expect(JSON.parse((await code.textContent()) || '{}')).toMatchObject({
    kind: 'zone',
    phase: 'http_request_firewall_custom',
    rules: [body],
  });
  await expect(page.locator('#export-endpoint')).not.toContainText('{ruleset_id}');
  await format.selectOption('tf');
  await expect(code).toContainText('resource "cloudflare_ruleset"');
  await expect(code).toContainText(JSON.stringify(expression));
  await expect(code).toContainText('enabled     = false', { useInnerText: false });
  await checkDownload('appsec_admin.tf');
  await target.selectOption('existing');
  await expect(code).not.toContainText('resource "cloudflare_ruleset"');
  await expect(code).toContainText('local.appsec_admin');
  await page.getByRole('button', { name: 'Choose language' }).click();
  await page.getByRole('menuitemradio', { name: /English/ }).click();
  await expect(download).toContainText('Download');
  await expect(page.locator('#export-help')).toContainText('Append');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page.locator('#rule-host').fill('https://bad.example');
  await expect(download).toBeDisabled();
  await expect(code).toHaveText('');
  await expect(page.locator('#sim-verdict')).toHaveText('');
});
