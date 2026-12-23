import { initTools } from './appsecTools';
import { presets, buildRule, type PresetId } from '../data/appsec/builder';
import { link } from '../data/appsec/guide';
import { supports } from '../data/appsec/plans';

export function initBuilder(plan: HTMLSelectElement) {
  const builder = document.querySelector<HTMLElement>('#builder')!;
  const input = (selector: string) => builder.querySelector<HTMLInputElement>(selector)!;
  const get = (selector: string) => builder.querySelector<HTMLElement>(selector)!;
  const preset = builder.querySelector<HTMLSelectElement>('#rule-preset')!;
  const scope = builder.querySelector<HTMLSelectElement>('#rule-scope')!;
  const host = input('#rule-host'),
    path = input('#rule-path'),
    list = input('#rule-list'),
    score = input('#rule-score');
  const language = () => (document.documentElement.dataset.lang === 'vi' ? 'vi' : 'en');

  const syncTools = initTools(get('#rule-tools'), language);
  function update(reset = false) {
    const id = preset.value as PresetId;
    const mode = presets[id];
    const result = buildRule(
      id,
      plan.value,
      host.value,
      path.value,
      scope.value === 'tree',
      id === 'admin' ? list.value : score.value,
    );
    syncTools(result.error ? undefined : result, reset);
    const lang = language();
    const error = get('#rule-error');
    error.hidden = !result.error;
    error.textContent = result.error?.[lang] ?? '';
    get('#rule-expression').textContent = result.expression ?? '';
    get('#rule-preview').hidden = !!result.error;
    get('#rule-advice').hidden = !!result.error;
    get('#rule-preview button').toggleAttribute('disabled', !!result.error);
    get('#preset-advice').textContent = mode.advice[lang];
    const log = plan.value === 'Enterprise' || mode.tier === 'Enterprise';
    const first = log
      ? lang === 'vi'
        ? 'Thử với Log'
        : 'Start in Log'
      : lang === 'vi'
        ? 'Thử trên staging'
        : 'Test on staging';
    get('#action-advice').textContent = first + ' → ' + mode.action;
    builder.querySelector<HTMLAnchorElement>('#rule-doc')!.href = link(mode.source);
  }

  function setDefaults() {
    const id = preset.value as PresetId;
    path.value = presets[id].path;
    scope.value = id === 'admin' || id === 'readonly' ? 'tree' : 'exact';
    score.value = id === 'sqli' ? '15' : '20';
    list.value = 'staff';
    get('#list-setting').hidden = id !== 'admin';
    get('#score-setting').hidden = id !== 'sqli' && id !== 'score';
    update(true);
  }
  function localize() {
    const lang = language();
    for (const option of builder.querySelectorAll<HTMLOptionElement>('option[data-vi]')) {
      const tier = option.dataset.tier;
      option.textContent =
        (option.dataset[lang] ?? '') + (tier ? ' · ' + tier + (tier === 'Enterprise' ? '' : '+') : '');
    }
    update();
  }
  function changePlan() {
    for (const option of preset.options) {
      option.disabled = !supports(plan.value, option.dataset.tier!);
      option.hidden = option.disabled;
    }
    if (preset.selectedOptions[0]?.disabled || !preset.value) {
      preset.value = 'admin';
      host.value = 'www.example.com';
      setDefaults();
    } else update();
  }
  preset.addEventListener('change', setDefaults);
  scope.addEventListener('change', () => update());
  for (const control of [host, path, list, score]) control.addEventListener('input', () => update());
  get('#builder-reset').onclick = () => {
    host.value = 'www.example.com';
    setDefaults();
  };
  new MutationObserver(localize).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-lang'],
  });
  plan.addEventListener('change', changePlan);
  localize();
  changePlan();
}
