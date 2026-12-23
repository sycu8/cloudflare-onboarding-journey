import { test, expect } from '@playwright/test';
import { compileExpression, initial } from '../src/data/appsec/expression';
import { scenarios } from '../src/data/appsec/scenarios';
import { compareRules } from '../src/data/appsec/conflicts';
import { buildRule, presets, type PresetId } from '../src/data/appsec/builder';

function parse(source: string) {
  const parsed = compileExpression(source);
  if (!parsed.program) throw Error(source + ' ' + parsed.error.en);
  return parsed.program;
}

test('expression parser respects precedence, escaped quotes, selectors and input limits', () => {
  const expr = parse('http.host eq "www.example.com" or ip.src.country in {"VN" "KH"} and !cf.client.bot');
  expect(expr.matches({ 'http.host': 'www.example.com', 'ip.src.country': 'SG', 'cf.client.bot': 'true' })).toBe(
    true,
  );
  expect(expr.matches({ 'http.host': 'example.com', 'ip.src.country': 'VN', 'cf.client.bot': 'true' })).toBe(false);
  expect(parse('true or true xor true').matches({})).toBe(true);
  expect(
    parse('starts_with(lower(http.request.uri.path), "/account/")').matches({
      'http.request.uri.path': '/ACCOUNT/profile',
    }),
  ).toBe(true);
  expect(parse('upper(http.host) eq "PORTAL.EXAMPLE"').matches({ 'http.host': 'portal.example' })).toBe(true);
  expect(parse('not (true or false) && true').matches({})).toBe(false);
  expect(parse('ip.src in {192.0.2.0/24 198.51.100.10}').matches({ 'ip.src': '192.0.2.99' })).toBe(true);
  expect(parse('ip.src in {192.0.2.0/24}').matches({ 'ip.src': '192.0.3.0' })).toBe(false);
  expect(parse('ends_with(http.request.uri.path, ".jpg")').matches({ 'http.request.uri.path': '/file.jpg' })).toBe(
    true,
  );
  expect(parse('cf.waf.score.class eq "attack"').matches({ 'cf.waf.score': '20' })).toBe(true);
  expect(parse('cf.waf.score.class eq "clean"').matches({ 'cf.waf.score': '100' })).toBe(false);
  expect(parse('cf.bot_management.verified_bot').matches({ 'cf.client.bot': 'true' })).toBe(true);
  expect(parse('http.user_agent contains "a\\"b"').matches({ 'http.user_agent': 'a"b' })).toBe(true);
  for (const bad of [
    '',
    'http.host eq',
    'true trailing',
    'true; true',
    'cf.bot_management.score in {29..2}',
    'ip.src in {999.0.0.0/8}',
    'http.host matches "a"',
    'http.host in {}',
    'http.host contains "unfinished',
    'constructor',
    'true '.repeat(850),
    '('.repeat(35) + 'true' + ')'.repeat(35),
  ]) {
    expect(compileExpression(bad).error).toBeDefined();
  }
});

test('expression parser accepts all eight generated presets', () => {
  for (const id of Object.keys(presets) as PresetId[]) {
    const rule = buildRule(
      id,
      'Enterprise',
      'www.example.com',
      presets[id].path,
      true,
      id === 'admin' ? 'staff' : '15',
    );
    const program = parse(rule.expression!);
    expect(program.tests.length).toBeGreaterThan(2);
  }
});

test('pair analysis proves coverage, distinguishes aliases and leaves incomplete searches open', () => {
  for (const [left, right, expected] of [
    ['cf.waf.score le 20', 'cf.waf.score.class eq "attack"', 'equivalent'],
    ['ip.src in {192.0.2.0/24}', 'ip.src eq 192.0.2.22', 'covers'],
    ['cf.client.bot', 'not cf.bot_management.verified_bot', 'disjoint'],
    ['cf.bot_management.score in {1..29}', 'cf.bot_management.score ge 29', 'overlap'],
    ['starts_with(http.request.uri.path, "/admin/")', 'http.request.uri.path eq "/admin/log"', 'covers'],
    ['http.request.method in {"GET" "HEAD"}', 'http.request.method eq "POST"', 'disjoint'],
    ['http.host contains "abc"', 'http.host eq "xyz.example"', 'unknown'],
    ['ip.src in $staff', 'ip.src in $staff', 'equivalent'],
    ['true', 'cf.waf.score gt 100', 'empty'],
    ['http.host eq "x" or http.host eq "xx"', 'starts_with(http.host, "x")', 'overlap'],
  ]) {
    const a = parse(left),
      b = parse(right);
    const sample = Object.fromEntries([...a.tests, ...b.tests].map((t) => [t.field, initial(t.field)]));
    const { relation, witness } = compareRules(a, b, sample);
    expect(relation).toBe(expected);
    if (witness) expect(a.matches(witness) && b.matches(witness)).toBe(true);
  }
});

test('expression review simulates pasted input and safely clears unsupported results', async ({ page }) => {
  await page.goto('/best-practices/#expression');
  const source = page.locator('.policy-source');
  const result = page.locator('#policy-trace');
  await expect(source).toHaveCount(2);
  await page.locator('#policy-start').click();
  await expect(source).toHaveCount(1);
  await source
    .first()
    .fill('http.host eq "portal.example.com" and ip.src in {192.0.2.0/24} and not (ip.src in $staff)');
  await expect(result.locator('[data-result=miss]')).toHaveCount(1);
  await page.locator('[data-field="http.host"]').fill('portal.example.com');
  await expect(result.locator('[data-result=match]')).toHaveCount(1);
  await page.locator('[data-field="$staff"]').check();
  await expect(result.locator('[data-result=miss]')).toHaveCount(1);
  await page.locator('[data-field="ip.src"]').fill('256.1.2.3');
  await expect(result).toContainText('ip.src');
  await source.first().fill('http.request.uri.path matches ".*"');
  await expect(page.locator('.policy-error')).toBeVisible();
  await expect(result).toBeEmpty();
  await expect(page.locator('#policy-pairs')).toBeEmpty();
  await source.first().fill('http.host eq "<img src=x>"');
  await expect(page.locator('#expression img')).toHaveCount(0);
  await page.locator('#policy-builder').click();
  await expect(source.last()).toHaveValue((await page.locator('#rule-expression').textContent()) || '');
});

test('conflict review shows shadowing, Log, Skip, reordered and disabled rules on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/best-practices/#conflicts');
  const pair = page.locator('#policy-pairs [data-relation]');
  const trace = page.locator('#policy-trace');
  await expect(pair).toHaveAttribute('data-relation', 'covers');
  await expect(trace.locator('[data-result=skipped]')).toHaveCount(1);
  await page.locator('.policy-action').first().selectOption('log');
  await expect(trace.locator('[data-result=match]')).toHaveCount(2);
  await page.locator('.policy-action').first().selectOption('skip');
  await expect(trace.locator('[data-result=skipped]')).toHaveCount(1);
  await page.locator('[data-move="1"]').first().click();
  await expect(pair).toHaveAttribute('data-relation', 'overlap');
  await page.locator('[data-field="http.request.method"]').fill('GET');
  await expect(trace.locator('[data-result=skipped]')).toHaveCount(0);
  await pair.locator('button').click();
  await expect(page.locator('[data-field="http.request.method"]')).toHaveValue('POST');
  await page.locator('.policy-on input').first().uncheck();
  await expect(pair).toHaveCount(0);
  await expect(trace.locator('div')).toHaveCount(1);
  await page.getByRole('button', { name: 'Choose language' }).click();
  await page.getByRole('menuitemradio', { name: /English/ }).click();
  await expect(trace).toContainText('Match');
  await expect(page.locator('#policy-pairs')).toContainText('Enable at least two');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test('expression checks flag unsupported rules instead of guessing', () => {
  const unsupported = scenarios
    .filter((r) => r.expression && !compileExpression(r.expression).program)
    .map((r) => r.id);
  // Account-level execute, JWT policy, header & argument arrays, and JSON body functions.
  expect(unsupported).toEqual(['E-08', 'A-11', 'A-17', 'A-18', 'A-19']);
  const a = parse(
    'http.request.uri.path in {' + Array.from({ length: 145 }, (_, i) => '"/path' + i + '"').join(' ') + '}',
  );
  const b = parse('http.request.uri.path eq "/path144"');
  expect(compareRules(a, b, { 'http.request.uri.path': '/' }).relation).toBe('unknown');
  expect(compareRules(a, b, { 'http.request.uri.path': '/path144' }).relation).toBe('overlap');
});

test('legacy AppSec URLs preserve filters and anchors at the new canonical route', async ({ page, request }) => {
  for (const legacy of ['/best-practice', '/best-practice/']) {
    const response = await request.get(legacy + '?plan=Enterprise&goal=api2', { maxRedirects: 0 });
    expect(response.status()).toBe(301);
    const destination = new URL(response.headers().location, response.url());
    expect(destination.origin).toBe(new URL(response.url()).origin);
    expect(destination.pathname + destination.search).toBe('/best-practices/?plan=Enterprise&goal=api2');
  }
  await page.goto('/best-practice/?plan=Enterprise&goal=api2#A-11');
  await expect(page).toHaveURL(/\/best-practices\/\?plan=Enterprise&goal=api2#A-11$/);
  await expect(page.locator('#A-11 pre')).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/best-practices\/$/);
  await expect(page.locator('aside [href="#expression"]')).toBeHidden();
  await expect(page.locator('aside [href="#conflicts"]')).toBeHidden();
  await page.locator('#clear-goal').click();
  await page.locator('aside [href="#conflicts"]').click();
  await expect(page.locator('#policy-pairs [data-relation]')).toHaveAttribute('data-relation', 'covers');
  await page.goto('/best-practice?plan=Business#expression');
  await expect(page).toHaveURL(/\/best-practices\/\?plan=Business#expression$/);
  await expect(page.locator('#guide-plan')).toHaveValue('Business');
  await expect(page.locator('#expression textarea')).toHaveCount(2);
});
