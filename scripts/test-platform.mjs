import assert from 'node:assert/strict';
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
