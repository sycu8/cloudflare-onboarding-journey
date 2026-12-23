import { t } from './guide';

// A closed subset of Rules language. No dynamic code, regular expressions from users or network lookups.
const integers = {
  'cf.bot_management.score': [0, 99, 50],
  'cf.waf.score': [1, 100, 90],
  'cf.waf.score.sqli': [1, 100, 90],
  'cf.waf.score.xss': [1, 100, 90],
  'cf.waf.score.rce': [1, 100, 90],
  'ip.src.asnum': [0, 4294967295, 64512],
};
const strings = {
  'http.host': 'www.example.com',
  'http.request.uri.path': '/account/profile',
  'http.request.method': 'POST',
  'http.request.uri.query': '',
  'http.user_agent': 'Example browser',
  'http.referer': '',
  'ip.src.country': 'VN',
  'cf.verified_bot_category': '',
  'cf.tls_client_auth.cert_issuer_ski': '',
  'cf.waf.score.class': 'clean',
};
const booleans = [
  'cf.client.bot',
  'cf.bot_management.static_resource',
  'cf.bot_management.signed_agent',
  'cf.waf.credential_check.username_and_password_leaked',
  'cf.waf.credential_check.password_leaked',
  'cf.waf.content_scan.has_malicious_obj',
  'cf.waf.content_scan.has_encrypted_obj',
  'cf.waf.content_scan.truncated',
  'cf.waf.content_scan.has_failed',
  'cf.tls_client_auth.cert_verified',
  'cf.tls_client_auth.cert_revoked',
  'ssl',
];
const ip = 'ip.src',
  score = 'cf.waf.score',
  classes = ['attack', 'likely_attack', 'likely_clean', 'clean'];
export const supportedFields = [
  ...Object.keys(strings),
  ...Object.keys(integers),
  ...booleans,
  'cf.bot_management.verified_bot',
  ip,
];
export type Values = Record<string, string>;
export type Test = { field: string; candidates: string[]; partial: boolean; accepts: (value: string) => boolean };
export type Compiled = { tests: Test[]; matches: (values: Values) => boolean };
export const isFlag = (key: string) => booleans.includes(key) || key.startsWith('$');
export function limits(key: string) {
  return Object.hasOwn(integers, key) ? integers[key as keyof typeof integers] : undefined;
}
export function initial(key: string) {
  if (isFlag(key)) return 'false';
  if (key === ip) return '192.0.2.1';
  return String(limits(key)?.[2] ?? strings[key as keyof typeof strings]);
}
function ipv4(s: string) {
  const parts = s.split('.');
  if (parts.length !== 4 || !parts.every((x) => /^(0|[1-9]\d{0,2})$/.test(x) && Number(x) < 256)) return NaN;
  return parts.reduce((n, part) => n * 256 + Number(part), 0);
}
function address(n: number) {
  return [24, 16, 8, 0].map((bits) => (n >>> bits) & 255).join('.');
}
export function validValue(key: string, v: string) {
  const range = limits(key);
  if (range) return /^(0|[1-9]\d*)$/.test(v) && Number(v) >= range[0] && Number(v) <= range[1];
  if (key === ip) return !isNaN(ipv4(v));
  if (key === 'http.request.uri.path') return v.startsWith('/') && !/[?#]/.test(v);
  if (key === 'http.request.method') return /^[A-Z][A-Z0-9_-]*$/.test(v);
  if (key === 'http.host') return !!v && !/[\s/?#]/.test(v);
  if (key === 'ip.src.country') return /^[A-Z0-9]{2}$/.test(v);
  return true;
}

type Predicate = Compiled['matches'];
const aliases: Record<string, string> = {
  '==': 'eq',
  '!=': 'ne',
  '<': 'lt',
  '>': 'gt',
  '<=': 'le',
  '>=': 'ge',
  '&&': 'and',
  '||': 'or',
  '^^': 'xor',
  '!': 'not',
};
const binary = ['or', 'xor', 'and'];
type ErrorInfo = ReturnType<typeof t>;
export function compileExpression(
  text: string,
): { program: Compiled; error?: never } | { error: ErrorInfo; program?: never } {
  const tests: Test[] = [];
  const tokens: { raw: string; pos: number }[] = [];
  let index = 0;
  function fail(): never {
    const pos = (tokens[index]?.pos ?? text.length) + 1;
    throw new SyntaxError(String(pos));
  }
  function take(raw: string) {
    if (tokens[index]?.raw !== raw) return false;
    index++;
    return true;
  }
  function need(raw: string) {
    if (!take(raw)) fail();
  }
  function read() {
    return tokens[index++]?.raw ?? fail();
  }
  function literal() {
    if (!tokens[index]?.raw.startsWith('"')) fail();
    return JSON.parse(read()) as string;
  }
  function atom(field: string, candidates: string[], accepts: Test['accepts'], partial = false): Predicate {
    if (tests.length >= 64) fail();
    tests.push({ field, candidates, accepts, partial });
    return (values) => accepts(values[field]);
  }
  function comparison(): Predicate {
    const fn = take('starts_with') ? 'starts_with' : take('ends_with') ? 'ends_with' : '';
    if (fn) need('(');
    const transform = take('lower') ? 'lower' : take('upper') ? 'upper' : '';
    if (transform) need('(');
    const name = read();
    if (transform) {
      if (!Object.hasOwn(strings, name) || name === 'cf.waf.score.class') fail();
      need(')');
    }
    const field = name === 'cf.bot_management.verified_bot' ? 'cf.client.bot' : name;
    if (!supportedFields.includes(field)) fail();
    if (isFlag(field)) {
      if (fn) fail();
      return atom(field, ['true', 'false'], (v) => v === 'true');
    }
    const op = fn ? (need(','), fn) : read();
    const set = op === 'in';
    if (set && field === ip && /^\$[a-z0-9_]+$/.test(tokens[index]?.raw ?? ''))
      return atom(read(), ['true', 'false'], (v) => v === 'true');
    if (set) need('{');
    const range = limits(field);
    if (range || field === ip) {
      if (!['eq', 'ne', 'in', ...(range ? ['gt', 'ge', 'le', 'lt'] : [])].includes(op)) fail();
      const intervals: number[][] = [];
      do {
        const raw = read();
        if (field === ip) {
          const [addr, bits = '32'] = raw.split('/');
          const n = ipv4(addr);
          if (isNaN(n) || (!set && raw.includes('/')) || !/^(0|[1-9]\d?)$/.test(bits) || Number(bits) > 32) fail();
          const size = 2 ** (32 - Number(bits));
          if (n % size !== 0) fail();
          intervals.push([n, n + size - 1]);
        } else {
          if (!/^\d+(?:\.\.\d+)?$/.test(raw) || (!set && raw.includes('..'))) fail();
          const [lo, hi = lo] = raw.split('..').map(Number);
          if (lo > hi || !Number.isSafeInteger(hi)) fail();
          intervals.push([lo, hi]);
        }
      } while (set && !take('}'));
      const [min, max] = range ?? [0, 4294967295];
      const candidates = intervals
        .flatMap(([a, b]) => [a - 1, a, b, b + 1])
        .concat(min, max)
        .filter((n) => n >= min && n <= max)
        .map((n) => (field === ip ? address(n) : String(n)));
      return atom(field, candidates, (v) => {
        const n = field === ip ? ipv4(v) : Number(v);
        const boundary = intervals[0][0];
        switch (op) {
          case 'ge':
            return n >= boundary;
          case 'gt':
            return n > boundary;
          case 'le':
            return n <= boundary;
          case 'lt':
            return n < boundary;
          case 'ne':
            return n !== boundary;
          default:
            return intervals.some(([a, b]) => a <= n && n <= b);
        }
      });
    }
    if (!['eq', 'ne', 'in', 'contains', 'starts_with', 'ends_with'].includes(op)) fail();
    const items: string[] = [];
    do {
      items.push(literal());
    } while (set && !take('}'));
    if (fn) need(')');
    const first = items[0];
    if (field === 'cf.waf.score.class') {
      if (!['eq', 'in'].includes(op) || items.some((x) => !classes.includes(x))) fail();
      return atom(score, ['1', '21', '51', '81', '100'], (v) => {
        const n = Number(v);
        return n !== 100 && items.includes(classes[n <= 20 ? 0 : n <= 50 ? 1 : n <= 80 ? 2 : 3]);
      });
    }
    const partial = !!transform || op === 'contains' || op === 'ends_with';
    const candidates = partial
      ? [...items, '/' + first, initial(field) + first, first + 'x']
      : fn
        ? [first, first + 'x']
        : items;
    return atom(
      field,
      candidates,
      (raw) => {
        const v =
          transform === 'lower'
            ? raw.replace(/[A-Z]/g, (c) => c.toLowerCase())
            : transform === 'upper'
              ? raw.replace(/[a-z]/g, (c) => c.toUpperCase())
              : raw;
        switch (op) {
          case 'contains':
            return v.includes(first);
          case 'ends_with':
            return v.endsWith(first);
          case 'starts_with':
            return v.startsWith(first);
          case 'ne':
            return v !== first;
          default:
            return items.includes(v);
        }
      },
      partial,
    );
  }
  function parse(level = 0, depth = 0): Predicate {
    if (depth > 24) fail();
    if (level === binary.length) {
      if (take('not')) {
        const arg = parse(level, depth + 1);
        return (values) => !arg(values);
      }
      if (take('(')) {
        const arg = parse(0, depth + 1);
        need(')');
        return arg;
      }
      if (take('true')) return () => true;
      if (take('false')) return () => false;
      return comparison();
    }
    const op = binary[level];
    let left = parse(level + 1, depth);
    while (take(op)) {
      const previous = left,
        right = parse(level + 1, depth);
      left =
        op === 'or'
          ? (v) => previous(v) || right(v)
          : op === 'and'
            ? (v) => previous(v) && right(v)
            : (v) => previous(v) !== right(v);
    }
    return left;
  }
  if (!text.trim()) return { error: t('Nhập một biểu thức.', 'Enter an expression.') };
  if (text.length > 4096) return { error: t('Giới hạn 4.096 ký tự.', 'Limit of 4,096 characters.') };
  try {
    const lexer =
      /\s+|"(?:[^"\\\x00-\x1f]|\\["\\])*"|\$?[a-zA-Z_][a-zA-Z_0-9.]*|\d+(?:\.\d+){3}(?:\/\d+)?|\d+(?:\.\.\d+)?|==|!=|>=|<=|&&|\|\||\^\^|[!<>(){},]/gy;
    let pos = 0;
    while (pos < text.length) {
      const raw = lexer.exec(text)?.[0];
      if (!raw || tokens.length >= 512) throw new SyntaxError(String(pos + 1));
      if (!/^\s/.test(raw)) tokens.push({ raw: Object.hasOwn(aliases, raw) ? aliases[raw] : raw, pos });
      pos = lexer.lastIndex;
    }
    const matches = parse();
    if (index !== tokens.length) fail();
    return { program: { tests, matches } };
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return {
      error: t(
        'Cú pháp không hợp lệ, chưa hỗ trợ hoặc quá phức tạp gần ký tự ' + error.message + '.',
        'Invalid, unsupported or overly complex expression near character ' + error.message + '.',
      ),
    };
  }
}
