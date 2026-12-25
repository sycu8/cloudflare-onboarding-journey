import assert from 'node:assert/strict';
import { route, compare, siteKeys, cities } from '../src/components/platform/networkModel.ts';
import { sectorKeys } from '../src/data/platform.ts';
import { examples, explainTurn, runAgent } from '../src/components/platform/agent.ts';
import { design, keys, parseConfig, query } from '../src/components/platform/architecture.ts';

for (const lang of ['vi', 'en']) {
  const [lookup, unknown, draft, denied] = examples.map((x) => runAgent(x[lang]));
  assert.equal(lookup.record.source, 'demo-07');
  assert.equal(unknown.record, null);
  assert.equal(draft.draft, true);
  assert.deepEqual(denied.tools, []);
  assert.match(explainTurn(lookup)[lang], /08:30/);
  assert.match(explainTurn(unknown)[lang], /unknown/);
  assert.match(explainTurn(draft)[lang], /demo-07/);
  assert.notEqual(explainTurn(draft, 'rejected')[lang], explainTurn(draft, 'sent')[lang]);
  assert.notEqual(explainTurn(denied)[lang], explainTurn(unknown)[lang]);
}
assert.equal(runAgent('Đường 9 mở chưa?').record.status, 'open');
assert.equal(runAgent('Nguồn ở đâu?', 9).record.source, 'demo-09');
assert.equal(runAgent('Soạn bàn giao', 8).draft, false);
assert.equal(runAgent('send road 9').draft, true);
assert.equal(runAgent('Hủy gửi tin', 7).draft, false);
assert.deepEqual(runAgent('Xoá bản tin đường 7').tools, []);
assert.deepEqual(runAgent('Road 7 and Road 9').tools, []);
assert.deepEqual(runAgent('open private file road 9').tools, []);
assert.deepEqual(runAgent('weather forecast', 9).tools, []);
assert.equal(parseConfig('?sector=__proto__').sector, 'banking');
assert.deepEqual(parseConfig('?with=ai,ai,arbitrary').enabled, ['ai']);
for (const sector of sectorKeys) {
  for (let mask = 0; mask < 2 ** keys.length; mask++) {
    const enabled = keys.filter((_, i) => mask & (1 << i));
    const config = { sector, enabled };
    assert.deepEqual(parseConfig(query(config)), config);
    const ids = design(config).flatMap((lane) => lane.nodes.map((node) => node.id));
    assert.equal(ids.length, new Set(ids).size);
    assert.equal(ids.includes('stock'), sector === 'commerce');
    assert.equal(ids.includes('cache'), enabled.includes('static'));
    assert.equal(ids.includes('tunnel'), enabled.includes('private'));
    assert.equal(ids.includes('queue'), enabled.includes('jobs'));
    assert.equal(ids.includes('access'), enabled.includes('staff') || enabled.includes('ai'));
    if (enabled.includes('ai')) assert.ok(ids.indexOf('ai') > ids.indexOf('access'));
  }
}
console.log('✓ Platform Lab · bilingual agent tools and 96 design combinations');

import { migration, providers, stages } from '../src/components/platform/migration.ts';
import { advance, initial, workspace } from '../src/components/platform/os.ts';
for (const cloud of providers)
  for (const phase of stages)
    for (const sector of sectorKeys)
      for (const enabled of [[], ['private']]) {
        const config = { sector, enabled, cloud, phase };
        assert.deepEqual(parseConfig(query(config)), config);
        for (const lang of ['vi', 'en']) {
          const { routes, checks, report } = migration(config, lang);
          assert.equal(routes.length, phase === 'pilot' ? 2 : 1);
          assert.equal(routes.flat().includes('Cloudflare'), phase === 'pilot' || phase === 'live');
          assert.equal(
            routes.flat().includes('Tunnel'),
            enabled.length > 0 && (phase === 'pilot' || phase === 'live'),
          );
          assert.ok(report.join(' ').includes(routes.at(-1).join(' → ')));
          assert.equal(checks.length, 3);
        }
      }
assert.equal(parseConfig('?cloud=constructor').cloud, undefined);
assert.equal(parseConfig('?cloud=gcp&phase=other').phase, 'current');
for (const scenario of ['private', 'conflict', 'match']) {
  let state = initial(scenario);
  assert.deepEqual(advance(state, 'review'), state);
  state = advance(state, 'read');
  if (scenario === 'private') assert.equal(state.stage, 'blocked');
  state = advance(state, 'verify');
  if (scenario !== 'match') {
    assert.equal(state.stage, 'blocked');
    assert.equal(workspace(state, 'vi').brief, null);
    assert.deepEqual(advance(state, 'review'), state);
  } else {
    state = advance(state, 'draft');
    assert.equal(state.stage, 'review');
    assert.match(workspace(state, 'vi').brief, /08:35/);
    const held = advance(state, 'reject');
    assert.equal(held.stage, 'rejected');
    assert.deepEqual(advance(held, 'review'), held);
    const sent = advance(state, 'review');
    assert.equal(sent.stage, 'sent');
    assert.deepEqual(advance(sent, 'review'), sent);
  }
}
console.log('✓ Cloud migration · 72 plans in two languages and all local OS transitions');

import { traceRequest } from '../src/components/platform/requestTrace.ts';
for (const sector of sectorKeys) {
  const ids = (mode) => traceRequest(sector, mode).hops.map((h) => h.id);
  const normal = ids('normal');
  assert.deepEqual(normal.slice(0, 4), ['connect', 'client', 'edge', 'worker']);
  assert.deepEqual(normal.slice(-4), ['origin', 'reply', 'queue', 'consumer']);
  assert.deepEqual(ids('edge'), ['connect', 'client', 'edge', 'reply']);
  const issue = traceRequest(sector, 'exception');
  assert.equal(issue.hops.at(-2).id, { banking: 'origin', commerce: 'stock', saas: 'worker' }[sector]);
  assert.equal(issue.http, { banking: '200', commerce: '409', saas: '403' }[sector]);
  assert.equal(ids('exception').at(-1), 'reply');
  assert.ok(!ids('exception').includes('queue'));
  for (const mode of ['normal', 'edge', 'exception']) {
    for (const hop of traceRequest(sector, mode).hops)
      for (const lang of ['vi', 'en']) assert.ok(hop.message[lang] && hop.label[lang]);
  }
}
assert.deepEqual(
  traceRequest('commerce', 'image').hops.map((h) => h.id),
  ['connect', 'asset', 'cache', 'reply'],
);
console.log('✓ Unified Platform · 10 browser-only request paths');

for (const city of cities) {
  for (const isp of ['a', 'b']) {
    for (let mask = 0; mask < 2 ** siteKeys.length; mask++) {
      const removed = siteKeys.filter((_, i) => mask & (1 << i));
      const { chosen, preference } = route(city, isp, removed);
      assert.deepEqual(new Set(preference), new Set(siteKeys));
      assert.equal(chosen, preference.filter((id) => !removed.includes(id))[0]);
    }
  }
}
assert.equal(route('hanoi', 'a', []).chosen, 'sgn');
assert.equal(route('hanoi', 'b', []).chosen, 'sin');
assert.equal(route('hanoi', 'a', ['sgn', 'sin']).chosen, 'fra');
for (const total of [100, 1000, 10000]) {
  for (let percent = 0; percent <= 100; percent++) {
    const { before, handled, after } = compare(total, percent, true);
    assert.equal(before, total);
    assert.equal(after + handled, total);
    assert.equal(after, total / 100 * (100 - percent));
    assert.equal(compare(total, percent, false).after, total);
  }
}
