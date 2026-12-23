import { presets, validateScope, type buildRule } from './builder';
import { t } from './guide';

export type Rule = Extract<ReturnType<typeof buildRule>, { expression: string }>;
export type Sample = {
  host: string;
  path: string;
  method: string;
  score: string;
  attackClass: string;
  listed: boolean;
  leaked: boolean;
  malicious: boolean;
  verified: boolean;
  staticResource: boolean;
};

export function sampleFor(rule: Rule, match: boolean): Sample {
  const { id } = rule;
  const bot = id === 'bot';
  return {
    host: rule.host,
    path: rule.base,
    method: id === 'readonly' ? (match ? 'POST' : 'GET') : id === 'leaked' || id === 'upload' ? 'POST' : 'GET',
    score: String(
      bot ? (match ? 29 : 30) : ['score', 'sqli'].includes(id) ? Number(rule.value) + (match ? 0 : 1) : 1,
    ),
    attackClass: match ? 'attack' : 'likely_clean',
    listed: !match,
    leaked: match,
    malicious: match,
    verified: false,
    staticResource: false,
  };
}

// Evaluate only the eight builder presets on supplied signals. No network or expression evaluation.
export function simulate(rule: Rule, sample: Sample) {
  const host = sample.host.trim().toLowerCase();
  const error = validateScope(host, sample.path);
  if (error) return { error };
  const { id, base, subtree } = rule;
  const score = Number(sample.score);
  const bot = id === 'bot';
  if (
    (bot || id === 'score' || id === 'sqli') &&
    (!/^(0|[1-9][0-9]{0,2})$/.test(sample.score) || score < (bot ? 0 : 1) || score > (bot ? 99 : 100))
  ) {
    return {
      error: bot
        ? t('Nhập điểm bot nguyên từ 0 đến 99.', 'Enter a whole bot score from 0 to 99.')
        : t('Nhập điểm WAF nguyên từ 1 đến 100.', 'Enter a whole WAF score from 1 to 100.'),
    };
  }
  const checks = [
    { ok: host === rule.host, label: t('Hostname trùng khớp', 'Hostname matches') },
    {
      ok: sample.path === base || (subtree && sample.path.startsWith(base + '/')),
      label: subtree
        ? t('Đúng đường dẫn hoặc đường dẫn con', 'Path or subpath matches')
        : t('Đúng đường dẫn', 'Exact path matches'),
    },
  ];
  const check = (ok: boolean, vi: string, en: string) => checks.push({ ok, label: t(vi, en) });
  switch (id) {
    case 'admin':
      check(!sample.listed, 'IP nằm ngoài $' + rule.value, 'IP outside $' + rule.value);
      break;
    case 'readonly':
      check(
        !['GET', 'HEAD', 'OPTIONS'].includes(sample.method),
        'Phương thức khác GET, HEAD và OPTIONS',
        'Method outside GET, HEAD and OPTIONS',
      );
      break;
    case 'leaked':
      check(sample.method === 'POST', 'Phương thức POST', 'POST method');
      check(sample.leaked, 'Cặp thông tin đăng nhập bị lộ', 'Exposed credential pair');
      break;
    case 'attack':
      check(sample.attackClass === 'attack', 'Nhóm attack', 'Class is attack');
      break;
    case 'score':
    case 'sqli': {
      const label = (id === 'score' ? 'WAF' : 'SQLi') + ' ≤ ' + rule.value;
      check(score <= Number(rule.value), label, label);
      break;
    }
    case 'bot':
      check(sample.method === 'GET', 'Phương thức GET', 'GET method');
      check(score >= 1 && score <= 29, 'Điểm bot 1–29', 'Bot score 1–29');
      check(!sample.verified, 'Không phải bot đã xác minh', 'Not a verified bot');
      check(!sample.staticResource, 'Không phải tài nguyên tĩnh', 'Not a static resource');
      break;
    case 'upload':
      check(sample.malicious, 'Phát hiện tệp độc hại', 'Malicious object detected');
      break;
    default: {
      const exhaustive: never = id;
      throw new Error('Unknown preset: ' + exhaustive);
    }
  }
  return { checks, match: checks.every((check) => check.ok) };
}

export const phase = 'http_request_firewall_custom';
const resourceName = 'AppSec custom rules';
export function exportRule(rule: Rule, terraform: boolean, create: boolean) {
  const preset = presets[rule.id];
  const body = {
    description: preset.name.en,
    action: preset.action === 'Block' ? 'block' : 'managed_challenge',
    expression: rule.expression,
    enabled: false,
  };
  const key = 'appsec_' + rule.id;
  if (!terraform) {
    const data = create ? { name: resourceName, kind: 'zone', phase, rules: [body] } : body;
    return {
      text: JSON.stringify(data, null, 2),
      filename: key + '.json',
      type: 'application/json',
      endpoint:
        'POST https://api.cloudflare.com/client/v4/zones/{zone_id}/rulesets' +
        (create ? '' : '/{ruleset_id}/rules'),
    };
  }
  // Inputs are restricted by buildRule. Escape HCL template introducers as well as quotes.
  const quoted = (s: string) =>
    JSON.stringify(s)
      .replaceAll('$' + '{', () => '$$' + '{')
      .replaceAll('%{', '%%{');
  const local = [
    'locals {',
    '  ' + key + ' = {',
    '    description = ' + quoted(body.description),
    '    action      = ' + quoted(body.action),
    '    expression  = ' + quoted(body.expression),
    '    enabled     = false',
    '  }',
    '}',
  ];
  const resource = [
    'terraform {',
    '  required_providers {',
    '    cloudflare = {',
    '      source  = "cloudflare/cloudflare"',
    '      version = "~> 5.0"',
    '    }',
    '  }',
    '}',
    '',
    'variable "cloudflare_zone_id" {',
    '  type = string',
    '}',
    '',
    ...local,
    '',
    'resource "cloudflare_ruleset" "appsec_custom" {',
    '  zone_id = var.cloudflare_zone_id',
    '  name    = ' + quoted(resourceName),
    '  kind    = "zone"',
    '  phase   = "' + phase + '"',
    '  rules   = [local.' + key + ']',
    '}',
  ];
  const existing = ['# Append local.' + key + ' to the existing rules list for ' + phase + '.', ...local];
  return {
    text: (create ? resource : existing).join('\n'),
    filename: key + '.tf',
    type: 'text/plain',
    endpoint: '',
  };
}
