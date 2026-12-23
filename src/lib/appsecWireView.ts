import { zeroWire, type Briefing } from '../data/appsec/zeroWire';
import type { Cve } from '../data/appsec/cve';
import { forCves, type RuleChange } from '../data/appsec/wafCoverage';

export const tr = (vi: string, en: string) => (document.documentElement.dataset.lang === 'vi' ? vi : en);
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', css = '') {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (css) node.className = css;
  return node;
}
function link(url: string, title: string) {
  const a = el('a', title + ' →');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}

export type Coverage = {
  briefings: Briefing[];
  changes: RuleChange[];
  loading: boolean;
  partial: boolean;
};
function ruleId(id: string) {
  const label = id.startsWith('...') ? tr('Đuôi Rule ID', 'Rule ID suffix') : 'Rule ID';
  const node = el('span', label + ' · ');
  node.append(el('code', id, 'wire-id'));
  return node;
}

export function coverageFor(ids: string[], data: Coverage, briefing?: Briefing) {
  const section = el('div', '', 'wire-rules');
  section.append(el('strong', 'Cloudflare WAF coverage'));
  const sources = briefing ? [briefing] : data.briefings.filter((b) => b.cves.some((id) => ids.includes(id)));
  const published = forCves(data.changes, ids);
  for (const b of sources) {
    // A product note describes the entire advisory. Do not apply a sibling CVE's rules to this record.
    if (b.coverage) {
      const note = el('details');
      note.append(
        el('summary', tr('Phạm vi theo bản tin', 'Briefing coverage') + ' · ' + b.reviewed),
        el('p', b.coverage),
        link(zeroWire + '/' + b.slug + '#cloudflare-coverage', 'Zero Wire'),
      );
      section.append(note);
    }
    for (const rule of b.rules.filter((r) => briefing || r.cves.some((id) => ids.includes(id)))) {
      const row = el('div', '', 'wire-rule');
      if (rule.id || !published.some((r) => r.name === rule.name)) row.append(el('b', rule.name));
      else row.append(el('b', tr('Phạm vi gói theo Zero Wire', 'Plan availability on Zero Wire')));
      if (rule.id) row.append(ruleId(rule.id));
      const plans = rule.plans.map((plan) =>
        plan === 'free' ? 'Free' : plan === 'paid' ? tr('Gói trả phí', 'Paid') : plan,
      );
      const action = rule.action ? tr('Mặc định', 'Default') + ' ' + rule.action : '';
      row.append(
        el('small', ['Zero Wire', plans.join(' / '), action, rule.cves.join(', ')].filter(Boolean).join(' · ')),
      );
      section.append(row);
    }
  }
  for (const r of published) {
    const row = el('div', '', 'wire-rule');
    row.append(el('b', r.name));
    if (r.id) row.append(ruleId(r.id));
    const action = r.action ? tr('Khi công bố', 'At release') + ' ' + r.action : '';
    row.append(
      el('small', [r.ruleset, action].filter(Boolean).join(' · ')),
      link(r.source, 'Cloudflare · ' + r.date),
    );
    section.append(row);
  }
  if (data.loading) section.append(el('small', tr('Đang đối chiếu quy tắc…', 'Checking rule data…')));
  else {
    if (section.childElementCount === 1)
      section.append(
        el(
          'small',
          tr(
            'Chưa tìm thấy quy tắc gắn với mã này trong các nguồn đã tra.',
            'No matching rule was identified in the sources checked.',
          ),
        ),
      );
    if (data.partial)
      section.append(
        el(
          'small',
          tr(
            'Một số nguồn chưa tải được. Kết quả có thể chưa đầy đủ.',
            'Some sources are unavailable. Coverage may be incomplete.',
          ),
        ),
      );
  }
  return section;
}

export function cveView(item: Cve, exact: boolean, data: Coverage) {
  const card = el(exact ? 'article' : 'details', '', 'wire-entry');
  const label = el(exact ? 'h4' : 'summary', item.id);
  if (item.cvss) label.append(el('span', item.cvss, 'wire-score'));
  card.append(label);
  if (item.title) card.append(el('b', item.title));
  card.append(el('small', [item.published, item.state, item.vendor].filter(Boolean).join(' · ')));
  if (item.description) card.append(el('p', item.description));
  const links = el('div', '', 'doclinks');
  links.append(link(item.source, exact ? 'CVE.org' : 'NVD'), link(zeroWire + '/cves/' + item.id, 'Radar'));
  card.append(links);
  if (!exact) card.append(coverageFor([item.id], data));
  return card;
}

export function briefingView(item: Briefing, openCve: (id: string) => void, data: Coverage, exact: boolean) {
  const li = el('li');
  const date = el('time', tr('Rà soát ngày ', 'Reviewed ') + item.reviewed);
  date.dateTime = item.reviewed;
  const detail = el('details', '', 'wire-entry');
  const title = el('summary', item.title);
  title.lang = 'en';
  detail.append(title);
  if (item.summary) detail.append(el('p', item.summary));
  if (item.recommendation && item.recommendation !== item.summary) detail.append(el('p', item.recommendation));
  if (!exact) detail.append(coverageFor(item.cves, data, item));
  if (item.fullText) {
    const full = el('details');
    const content = el('p', item.fullText);
    content.lang = 'en';
    full.append(el('summary', tr('Đọc toàn văn bản tin', 'Read full briefing')), content);
    detail.append(full);
  }
  detail.append(link(zeroWire + '/' + item.slug, 'Zero Wire'));
  li.append(date, detail);
  const ids = el('div', '', 'wire-tags');
  for (const id of item.cves) {
    const button = el('button', id);
    button.type = 'button';
    button.onclick = () => openCve(id);
    ids.append(button);
  }
  if (ids.childElementCount) li.append(ids);
  return li;
}
