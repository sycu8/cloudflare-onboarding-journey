import { initial, validValue, limits, isFlag, type Compiled, type Test, type Values } from './expression';

export type Action = 'block' | 'managed_challenge' | 'log' | 'skip';
export type Policy = { number: number; program: Compiled; action: Action };

export function trace(policies: Policy[], values: Values) {
  let stoppedBy = 0;
  return policies.map(({ program, number, action }) => {
    const matched = program.matches(values);
    const skipped = stoppedBy;
    if (!skipped && matched && action !== 'log') stoppedBy = number;
    return { number, action, matched, skipped };
  });
}

// Each interval changes at its endpoints. For equality and prefix tests, represent
// each literal and one fresh continuation per prefix, including the empty prefix.
function partition(field: string, tests: Test[], sample: Values) {
  const literals = new Set(tests.flatMap((t) => t.candidates));
  const values = new Set([sample[field] ?? initial(field), initial(field), ...literals]);
  const complete = !tests.some((t) => t.partial);
  if (!limits(field) && !isFlag(field) && field !== 'ip.src') {
    for (const prefix of ['', ...literals]) {
      let suffix = '~';
      while ([...literals].some((s) => s.startsWith(prefix + suffix)))
        suffix = String.fromCharCode(suffix.charCodeAt(0) + 1);
      values.add(prefix + suffix);
    }
  }
  // Evaluate one representative per distinct vector of predicate outcomes.
  const distinct = new Map<string, string>();
  for (const value of values) {
    const key = tests.map((t) => (t.accepts(value) ? 1 : 0)).join('');
    if (!distinct.has(key) || !validValue(field, distinct.get(key)!)) distinct.set(key, value);
  }
  return { complete, values: [...distinct.values()] };
}
export type Relation = 'equivalent' | 'covers' | 'overlap' | 'disjoint' | 'unknown' | 'empty';
export function compareRules(a: Compiled, b: Compiled, sample: Values): { relation: Relation; witness?: Values } {
  const fields = new Map<string, Test[]>();
  for (const test of [...a.tests, ...b.tests]) {
    const list = fields.get(test.field) ?? [];
    list.push(test);
    fields.set(test.field, list);
  }
  // Avoid exponential work in the browser. A partial search may show an overlap,
  // but can never establish that a rule is unreachable or disjoint.
  if ([...fields.values()].flat().reduce((n, t) => n + t.candidates.length, 0) > 128 || fields.size > 12) {
    return a.matches(sample) && b.matches(sample)
      ? { relation: 'overlap', witness: { ...sample } }
      : { relation: 'unknown' };
  }
  const domain = Array.from(fields, ([key, tests]) => ({ key, ...partition(key, tests, sample) }));
  const limit = 2048;
  const count = domain.reduce((n, d) => n * d.values.length, 1);
  const complete = count <= limit && domain.every((d) => d.complete);
  let witness: Values | undefined;
  let onlyA = false,
    onlyB = false,
    both = false;
  const values: Values = {};
  for (let i = 0; i < Math.min(limit, count); i++) {
    let pos = i;
    for (const d of domain) {
      values[d.key] = d.values[pos % d.values.length];
      pos = Math.floor(pos / d.values.length);
    }
    const first = a.matches(values),
      second = b.matches(values);
    if (first && second) {
      both = true;
      if (!witness && domain.every((d) => validValue(d.key, values[d.key]))) witness = { ...values };
    }
    if (first && !second) onlyA = true;
    if (!first && second) onlyB = true;
    if (witness && onlyB) break;
  }
  if (witness) {
    const relation = complete && !onlyB ? (onlyA ? 'covers' : 'equivalent') : 'overlap';
    return { relation, witness };
  }
  if (!complete || both) return { relation: 'unknown' };
  return { relation: onlyB ? 'disjoint' : 'empty' };
}
