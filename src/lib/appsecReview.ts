import { compileExpression, initial, isFlag, limits, validValue, type Values } from '../data/appsec/expression';
import { compareRules, trace, type Policy, type Action } from '../data/appsec/conflicts';
import { presets, type PresetId } from '../data/appsec/builder';

export function initReview(root: HTMLElement, vi: () => boolean) {
  const tr = (v: string, e: string) => (vi() ? v : e);
  const byId = (id: string) => root.querySelector<HTMLElement>('#' + id)!;
  const rows = byId('policy-rows'),
    inputs = byId('policy-inputs'),
    output = byId('policy-trace'),
    pairs = byId('policy-pairs');
  const message = byId('policy-message');
  const template = root.querySelector<HTMLTemplateElement>('#policy-template')!;
  const limit = 8;
  const sample: Values = {};
  const actionName = (a: Action) =>
    ({ block: 'Block', managed_challenge: 'Managed Challenge', log: 'Log', skip: 'Skip' })[a];
  const activeRows = () => Array.from(rows.querySelectorAll<HTMLElement>('.policy-row'));
  const create = (tag: string, text: string) => {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  };
  const hideExample = () => {
    byId('policy-example').hidden = true;
  };
  function add(source: string, action: Action = 'block') {
    if (rows.childElementCount >= limit) return;
    hideExample();
    const row = template.content.firstElementChild!.cloneNode(true) as HTMLElement;
    const field = row.querySelector('textarea')!;
    field.value = source;
    row.querySelector('select')!.value = action;
    row.querySelector<HTMLButtonElement>('.policy-delete')!.onclick = () => {
      if (rows.childElementCount === 1) return;
      hideExample();
      row.remove();
      refresh();
    };
    for (const button of row.querySelectorAll<HTMLButtonElement>('[data-move]')) {
      button.onclick = () => {
        hideExample();
        const up = button.dataset.move === '-1';
        const sibling = up ? row.previousElementSibling : row.nextElementSibling;
        if (sibling) rows.insertBefore(up ? row : sibling, up ? sibling : row);
        refresh();
      };
    }
    rows.append(row);
    return field;
  }
  function example() {
    rows.replaceChildren();
    add('starts_with(http.request.uri.path, "/account/")', 'managed_challenge');
    add('http.request.uri.path eq "/account/profile" and http.request.method eq "POST"');
    byId('policy-example').hidden = false;
    reset();
  }
  function reset() {
    for (const key of Object.keys(sample)) delete sample[key];
    refresh();
  }
  function renderFields(keys: string[]) {
    inputs.replaceChildren();
    for (const key of keys) {
      const label = document.createElement('label');
      const el = document.createElement('input');
      el.dataset.field = key;
      el.autocomplete = 'off';
      el.maxLength = 4096;
      el.spellcheck = false;
      sample[key] ??= initial(key);
      const range = limits(key);
      if (isFlag(key)) {
        label.className = 'sim-flag';
        el.type = 'checkbox';
        el.checked = sample[key] === 'true';
        label.append(el, create('span', key.startsWith('$') ? 'ip.src in ' + key : key));
      } else {
        el.type = 'text';
        el.value = sample[key];
        if (range) el.inputMode = 'numeric';
        label.append(create('span', key + (range ? ' · ' + range[0] + '–' + range[1] : '')), el);
      }
      inputs.append(label);
    }
  }
  function renderTrace(policies: Policy[]) {
    output.replaceChildren();
    for (const { number, matched, skipped, action } of trace(policies, sample)) {
      const status = skipped
        ? tr('Không chạy do #', 'Skipped by #') + skipped
        : matched
          ? tr('Khớp', 'Match') + ' · ' + actionName(action)
          : tr('Không khớp', 'No match');
      const item = create('div', '#' + number + ' · ' + status);
      item.dataset.result = skipped ? 'skipped' : matched ? 'match' : 'miss';
      output.append(item);
    }
  }
  function renderPairs(policies: Policy[]) {
    pairs.replaceChildren();
    if (policies.length < 2) {
      pairs.textContent = tr('Bật ít nhất hai quy tắc để so sánh.', 'Enable at least two rules to compare.');
      return;
    }
    for (const [i, first] of policies.entries()) {
      for (const second of policies.slice(i + 1)) {
        const { relation, witness } = compareRules(first.program, second.program, sample);
        const log = first.action === 'log';
        const full = relation === 'equivalent' || relation === 'covers';
        const labels = {
          equivalent: tr('Cùng phạm vi', 'Equivalent conditions'),
          covers: tr('Quy tắc trước bao trùm quy tắc sau', 'Earlier rule covers the later rule'),
          overlap: tr('Cùng khớp một số yêu cầu', 'Overlapping matches'),
          disjoint: tr('Không giao nhau', 'Disjoint conditions'),
          empty: tr('Quy tắc sau không thể khớp', 'Later condition cannot match'),
          unknown: tr('Chưa đủ dữ liệu để kết luận', 'Inconclusive'),
        };
        const item = create('div', '');
        item.dataset.relation = relation;
        item.append(
          create(
            'strong',
            '#' +
              first.number +
              ' ' +
              actionName(first.action) +
              ' → #' +
              second.number +
              ' ' +
              actionName(second.action) +
              ' · ' +
              labels[relation],
          ),
        );
        if (witness) {
          const note = log
            ? tr(
                'Log ghi nhận và tiếp tục. Không chặn quy tắc sau.',
                'Log records and continues. It does not suppress the later rule.',
              )
            : full
              ? tr(
                  'Mọi yêu cầu khớp quy tắc sau đều gặp quy tắc trước và dừng ở đó. Kiểm tra lại thứ tự hoặc thu hẹp phạm vi.',
                  'The later rule cannot run on its matching requests. Review order and scope.',
                )
              : tr(
                  'Khi cả hai khớp, quy tắc trước khiến quy tắc sau không chạy.',
                  'When both match, the earlier rule prevents the later one from running.',
                );
          item.append(create('span', note));
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = tr('Thử yêu cầu trùng khớp', 'Load matching request');
          button.onclick = () => {
            Object.assign(sample, witness);
            refresh();
            inputs.scrollIntoView({ block: 'center' });
          };
          item.append(button);
        }
        pairs.append(item);
      }
    }
  }
  let policies: Policy[] = [];
  function evaluate() {
    output.replaceChildren();
    pairs.replaceChildren();
    const fields = Array.from(inputs.querySelectorAll('input'));
    for (const el of fields) {
      const key = el.dataset.field!;
      el.setAttribute('aria-invalid', String(!validValue(key, sample[key])));
    }
    const invalid = fields.find((el) => el.getAttribute('aria-invalid') === 'true');
    if (invalid) {
      output.textContent = tr('Kiểm tra giá trị của ', 'Check the value of ') + invalid.dataset.field;
      return;
    }
    if (!policies.length) return;
    renderTrace(policies);
    renderPairs(policies);
  }
  function refresh() {
    policies = [];
    output.replaceChildren();
    pairs.replaceChildren();
    message.replaceChildren();
    const list = activeRows();
    let invalid = false;
    byId('policy-count').textContent = list.length + ' / ' + limit;
    for (const id of ['policy-add', 'policy-builder']) byId(id).toggleAttribute('disabled', list.length >= limit);
    list.forEach((row, i) => {
      const number = i + 1;
      const label = ' #' + number;
      const field = row.querySelector('textarea')!;
      const select = row.querySelector('select')!;
      const toggle = row.querySelector('input')!;
      toggle.setAttribute('aria-label', tr('Bật quy tắc', 'Enable rule') + label);
      const enabled = toggle.checked;
      const error = row.querySelector<HTMLElement>('.policy-error')!;
      const action = select.value as Action;
      row.querySelector('.policy-number')!.textContent = label;
      field.setAttribute('aria-label', tr('Biểu thức', 'Expression') + label);
      select.setAttribute('aria-label', tr('Hành động', 'Action') + label);
      const skip = select.querySelector<HTMLOptionElement>('option[value=skip]')!;
      skip.textContent = vi() ? skip.dataset.vi! : skip.dataset.en!;
      const controls = row.querySelectorAll('button');
      const names = [tr('Lên', 'Move up'), tr('Xuống', 'Move down'), tr('Xóa', 'Remove')];
      controls.forEach((button, n) => {
        button.setAttribute('aria-label', names[n] + label);
        button.disabled = [i === 0, i === list.length - 1, list.length === 1][n];
      });
      row.dataset.enabled = String(enabled);
      const parsed = enabled ? compileExpression(field.value) : undefined;
      error.hidden = !parsed?.error;
      field.setAttribute('aria-invalid', String(!!parsed?.error));
      error.textContent = parsed?.error?.[vi() ? 'vi' : 'en'] ?? '';
      if (parsed?.error) invalid = true;
      if (parsed?.program) policies.push({ number, program: parsed.program, action });
    });
    if (invalid || !policies.length) {
      policies = [];
      inputs.replaceChildren();
      message.textContent = invalid
        ? tr('Sửa hoặc tắt quy tắc có lỗi để tiếp tục.', 'Fix or disable invalid rules to continue.')
        : tr('Không có quy tắc đang bật.', 'No active rules.');
      return;
    }
    const keys = new Set(policies.flatMap((p) => p.program.tests.map((t) => t.field)));
    renderFields([...keys]);
    evaluate();
  }
  inputs.addEventListener('input', (e) => {
    const el = e.target;
    if (!(el instanceof HTMLInputElement) || !el.dataset.field) return;
    sample[el.dataset.field] = el.type === 'checkbox' ? String(el.checked) : el.value;
    evaluate();
  });
  rows.addEventListener('input', () => {
    hideExample();
    refresh();
  });
  byId('policy-start').onclick = () => {
    rows.replaceChildren();
    const field = add('');
    reset();
    field?.focus();
  };
  byId('policy-add').onclick = () => {
    const field = add('');
    refresh();
    field?.focus();
  };
  byId('policy-reset').onclick = reset;
  byId('policy-demo').onclick = () => {
    if (confirm(tr('Thay các quy tắc đang nhập bằng hai quy tắc mẫu?', 'Replace current rules with two examples?')))
      example();
  };
  byId('policy-builder').onclick = () => {
    const expression = document.getElementById('rule-expression')!.textContent;
    if (!expression) {
      message.textContent = tr('Sửa biểu thức trong trình tạo trước.', 'Fix the builder expression first.');
      return;
    }
    const preset = (document.getElementById('rule-preset') as HTMLSelectElement).value as PresetId;
    const field = add(expression, presets[preset].action === 'Block' ? 'block' : 'managed_challenge');
    refresh();
    field?.focus();
  };
  new MutationObserver(refresh).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-lang'],
  });
  example();
}
