import { presets } from '../data/appsec/builder';
import { t } from '../data/appsec/guide';
import { exportRule, sampleFor, simulate, type Rule, type Sample } from '../data/appsec/ruleTools';

export function initTools(root: HTMLElement, language: () => 'en' | 'vi') {
  const find = (id: string) => root.querySelector<HTMLElement>('#' + id)!;
  const select = (id: string) => root.querySelector<HTMLSelectElement>('#' + id)!;
  const control = (key: string) => root.querySelector<HTMLInputElement | HTMLSelectElement>('#sim-' + key)!;
  const inputs = find('sim-inputs');
  const format = select('export-format'),
    target = select('export-target');
  const download = root.querySelector<HTMLButtonElement>('#export-download')!;
  let rule: Rule | undefined;
  let sample: Sample;
  let output: ReturnType<typeof exportRule> | undefined;

  function setSample(match: boolean) {
    if (!rule) return;
    sample = sampleFor(rule, match);
    for (const [key, val] of Object.entries(sample)) {
      const el = control(key);
      if (typeof val === 'boolean' && el instanceof HTMLInputElement) el.checked = val;
      else el.value = String(val);
    }
    renderSample();
  }
  function renderSample() {
    if (!rule) return;
    const lang = language();
    const result = simulate(rule, sample);
    const box = find('sim-result');
    const verdict = find('sim-verdict');
    const list = find('sim-checks');
    list.replaceChildren();
    if (result.error) {
      box.dataset.state = 'invalid';
      verdict.textContent = result.error[lang];
      return;
    }
    box.dataset.state = result.match ? 'match' : 'miss';
    verdict.textContent = result.match
      ? t('Khớp quy tắc', 'Rule matches')[lang] + ' · ' + presets[rule.id].action
      : t('Không khớp · Quy tắc này không xử lý yêu cầu', 'No match · This rule takes no action')[lang];
    for (const check of result.checks) {
      const li = document.createElement('li');
      li.textContent = (check.ok ? '✓ ' : '✕ ') + check.label[lang];
      li.dataset.ok = String(check.ok);
      list.append(li);
    }
  }
  function renderExport() {
    const lang = language();
    const terraform = format.value === 'tf',
      create = target.value === 'new';
    output = rule ? exportRule(rule, terraform, create) : undefined;
    find('export-code').textContent = output?.text ?? '';
    find('export-endpoint').textContent = output?.endpoint ?? '';
    find('export-endpoint').hidden = !output?.endpoint;
    find('export-copy').toggleAttribute('disabled', !output);
    download.disabled = !output;
    download.textContent = output ? t('Tải ', 'Download ')[lang] + output.filename : '';
    if (!rule) return;
    const local = 'local.appsec_' + rule.id;
    const help = terraform
      ? create
        ? t(
            'Chỉ dùng trong module mới khi zone chưa có bộ quy tắc cho pha này. Khai báo cloudflare_zone_id và xem terraform plan trước khi áp dụng.',
            'Use a fresh module only if the zone has no entry point for this phase. Supply cloudflare_zone_id and review terraform plan before applying.',
          )
        : t(
            'Thêm ' +
              local +
              ' vào danh sách rules của cloudflare_ruleset hiện có. Import nếu cần, giữ nguyên các quy tắc khác và xem terraform plan. Đổi tên local nếu trùng.',
            'Append ' +
              local +
              ' to the existing cloudflare_ruleset rules list. Import if needed, keep all other rules and review terraform plan. Rename duplicate locals.',
          )
      : create
        ? t(
            'Chỉ tạo bộ mới khi đã xác nhận zone chưa có bộ quy tắc cho pha này. Thay {zone_id} trong URL.',
            'Create only after confirming this phase has no zone entry point. Replace {zone_id} in the URL.',
          )
        : t(
            'Thay {zone_id} và {ruleset_id} bằng ID của zone và bộ quy tắc đầu vào cho pha bên dưới. JSON là nội dung của một yêu cầu POST.',
            'Replace {zone_id} and {ruleset_id} with the zone and phase entry point IDs. The JSON is the body for one POST request.',
          );
    find('export-help').textContent = help[lang];
  }

  inputs.addEventListener('input', (e) => {
    const el = e.target;
    if (!(el instanceof HTMLInputElement || el instanceof HTMLSelectElement) || !rule) return;
    const key = el.id.slice(4);
    if (!Object.hasOwn(sample, key)) return;
    const value = el instanceof HTMLInputElement && el.type === 'checkbox' ? el.checked : el.value;
    sample = { ...sample, [key]: value };
    renderSample();
  });
  find('sim-match').onclick = () => setSample(true);
  find('sim-miss').onclick = () => setSample(false);
  format.onchange = target.onchange = renderExport;
  download.onclick = () => {
    if (!output) return;
    const a = document.createElement('a');
    const url = URL.createObjectURL(new Blob([output.text], { type: output.type + ';charset=utf-8' }));
    a.href = url;
    a.download = output.filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };

  return (next: Rule | undefined, reset: boolean) => {
    const replace = reset || !sample || next?.id !== rule?.id;
    rule = next;
    root.hidden = !rule;
    if (reset) target.value = 'existing';
    renderExport();
    if (!rule) {
      find('sim-verdict').textContent = '';
      find('sim-checks').replaceChildren();
      return;
    }
    const lang = language();
    find('sim-goal').textContent = presets[rule.id].name[lang];
    find('sim-score-label').textContent =
      rule.id === 'bot'
        ? t('Điểm bot · 0–99', 'Bot score · 0–99')[lang]
        : (rule.id === 'sqli' ? 'SQLi' : 'WAF') + ' · 1–100';
    for (const el of root.querySelectorAll<HTMLElement>('[data-for]'))
      el.hidden = !el.dataset.for!.split(' ').includes(rule.id);
    if (replace) setSample(true);
    else renderSample();
  };
}
