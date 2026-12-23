import { cvePattern } from '../data/appsec/zeroWire';
import { initZeroWire } from './appsecZeroWire';
import { initReview } from './appsecReview';
import { plans, supports, type Plan } from '../data/appsec/plans';
import { initBuilder } from './appsecBuilder';
const root = document.querySelector<HTMLElement>('.appsec')!;
const find = (selector: string) => root.querySelector<HTMLElement>(selector)!;
const all = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector));
const vi = () => document.documentElement.dataset.lang === 'vi';
const search = root.querySelector<HTMLInputElement>('#guide-search')!;
const plan = root.querySelector<HTMLSelectElement>('#guide-plan')!;
const goal = root.querySelector<HTMLSelectElement>('#guide-goal')!;
const params = new URL(location.href).searchParams;
const selectedPlan = params.get('plan');
if (plans.includes(selectedPlan as Plan)) plan.value = selectedPlan!;
goal.value = params.get('goal') ?? '';
if (goal.selectedIndex < 0) goal.value = '';
function labelFilters() {
  search.placeholder = (vi() ? search.dataset.vi : search.dataset.en) ?? '';
  for (const option of all('#browse option[data-vi]')) {
    option.textContent = (vi() ? option.dataset.vi : option.dataset.en) ?? '';
  }
}
new MutationObserver(labelFilters).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['data-lang'],
});
labelFilters();
const lookupCve = initZeroWire();
initBuilder(plan);
initReview(find('#expression'), vi);
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('đ', 'd');
const rows = all('[data-row]').map((el) => ({
  el,
  index: normalize(
    [
      el.id,
      el.closest('section')?.querySelector('h2')?.textContent,
      el.closest('[data-subgroup]')?.querySelector('h3')?.textContent,
      el.textContent,
    ].join(' '),
  ),
}));
const groups = all('[data-group],[data-subgroup]');
const links = all('aside nav a') as HTMLAnchorElement[];
const sections = links.map((a) => document.getElementById(a.hash.slice(1))!);
const hasPlan = (el: HTMLElement) => supports(plan.value, el.dataset.plan ?? 'Free');
const hasGoal = (el: HTMLElement) => !goal.value || !!el.dataset.goals?.split(' ').includes(goal.value);
const recipes = all('[data-recipe]');
function showObjective(count: number) {
  find('#goal-summary').hidden = !goal.value;
  if (!goal.value) return;
  for (const group of all('[data-framework]')) {
    group.hidden =
      group.dataset.framework !== goal.value && !group.querySelector('[data-choose="' + goal.value + '"]');
  }
  for (const note of all('[data-note]')) note.hidden = note.dataset.note !== goal.value;
  for (const button of all('[data-choose]'))
    button.setAttribute('aria-pressed', String(button.dataset.choose === goal.value));
  find('#goal-count').textContent = String(count);
  find('#goal-excluded').hidden = count > 0 || !recipes.some(hasGoal);
}
function filter() {
  find('#welcome').hidden = !!goal.value || !!search.value.trim();
  const words = normalize(search.value.trim()).split(/\s+/);
  let count = 0;
  for (const { el, index } of rows) {
    el.hidden = !hasGoal(el) || !hasPlan(el) || !words.every((word) => index.includes(word));
    if (!el.hidden) count++;
  }
  for (const group of groups) group.hidden = !group.querySelector('[data-row]:not([hidden])');
  for (const stage of all('[data-stage]')) {
    if (!stage.hidden && !all('#' + stage.dataset.stage + ' [data-recipe]').some(hasPlan)) {
      stage.hidden = true;
      count--;
    }
  }
  for (const link of links) {
    const id = link.hash.slice(1);
    const total = all('#' + id + ' [data-recipe], #' + id + ' .field[data-plan]').filter((el) =>
      goal.value ? !el.hidden : hasPlan(el),
    ).length;
    link.hidden = goal.value
      ? !!find('#' + id).closest('[hidden]')
      : !!plan.value && ['foundation', 'enterprise', 'advanced'].includes(id) && !total;
    if (id === 'fields') find('#field-count').textContent = String(total);
    if (id === 'fields' || id === 'rate-limiting')
      link.querySelector('small')!.textContent = goal.value || plan.value ? String(total) : '';
  }
  showObjective(count);
  find('#scenario-count').textContent = String(recipes.filter(hasPlan).length);
  find('#rate-plan-note').hidden = !plan.value || plan.value === 'Enterprise';
  find('#results').hidden = !search.value.trim();
  const isCve = cvePattern.test(search.value.trim());
  find('#guide-count').hidden = isCve;
  find('#guide-cve').hidden = !isCve;
  find('#results b').textContent = String(count);
  highlight();
}
function clear() {
  search.value = '';
  filter();
}
function changeFilters(keepAnchor = false) {
  filter();
  const url = new URL(location.href);
  for (const [key, value] of [
    ['plan', plan.value],
    ['goal', goal.value],
  ]) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  if (!keepAnchor && document.getElementById(url.hash.slice(1))?.closest('[hidden]')) url.hash = '';
  history.replaceState(history.state, '', url);
}
plan.addEventListener('change', () => changeFilters());
goal.addEventListener('change', () => {
  changeFilters();
  if (root.getBoundingClientRect().top < -160) find('.guide-layout').scrollIntoView();
});
for (const button of all('[data-choose]')) {
  button.onclick = () => {
    goal.value =
      goal.value === button.dataset.choose
        ? button.closest<HTMLElement>('[data-framework]')!.dataset.framework!
        : button.dataset.choose!;
    changeFilters();
  };
}
find('#clear-goal').onclick = () => {
  goal.value = '';
  changeFilters();
  goal.focus();
};
find('#clear-constraints').onclick = () => {
  search.value = '';
  plan.value = '';
  plan.dispatchEvent(new Event('change'));
  goal.focus();
};
search.addEventListener('input', () => {
  filter();
  if (root.getBoundingClientRect().top < -160) find('.guide-layout').scrollIntoView();
});
find('#clear').onclick = () => {
  clear();
  search.focus();
};
function openCve() {
  const term = search.value.trim();
  if (!cvePattern.test(term)) return;
  search.value = '';
  goal.value = '';
  changeFilters();
  location.hash = 'zero-wire';
  find('#zero-wire').scrollIntoView();
  lookupCve(term);
}
find('#guide-cve').onclick = openCve;
search.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') clear();
  if (e.key === 'Enter') {
    if (cvePattern.test(search.value.trim())) {
      // Focus moves into the lookup form. Do not submit the same query twice.
      e.preventDefault();
      return openCve();
    }
    const row =
      rows.find(({ el }) => !el.hidden && el.id && normalize(el.id) === normalize(search.value.trim()))?.el ??
      rows.find(({ el }) => !el.hidden)?.el;
    if (row instanceof HTMLDetailsElement) row.open = true;
    row?.scrollIntoView({ block: 'start' });
  }
});
function reveal() {
  const target = document.getElementById(location.hash.slice(1));
  if (!target || !root.contains(target)) return;
  if (target.id === 'pci-checklist') {
    if (target.closest('[hidden]')) {
      goal.value = 'pci';
      changeFilters(true);
    }
    target.querySelector('details')!.open = true;
  }
  if (target.closest('[hidden]')) clear();
  // Retain a compatible objective even when the explicit target needs a higher plan.
  if (
    goal.value &&
    (target.closest('[data-group]') || target.closest('#welcome')) &&
    !hasGoal(target) &&
    !Array.from(target.querySelectorAll<HTMLElement>('[data-recipe]')).some(hasGoal)
  ) {
    goal.value = '';
    changeFilters(true);
  }
  if (target.matches('#simulator, #export')) {
    if (target.closest('[hidden]')) {
      find('#rule-error').scrollIntoView();
      return;
    }
    target.closest('details')!.open = true;
  }
  // Explicit deep links take priority over an incompatible plan in the URL.
  if (target.closest('[hidden]') && plan.value) {
    plan.value = '';
    plan.dispatchEvent(new Event('change'));
  }
  if (target instanceof HTMLDetailsElement) target.open = true;
  target.scrollIntoView();
}
root.addEventListener('click', (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!a) return;
  if (a.closest('.field-contents')) a.closest('details')!.open = false;
  clear();
  if (a.hash === location.hash) reveal();
});
window.addEventListener('hashchange', reveal);
filter();
if (location.hash) reveal();
function highlight() {
  const current =
    sections
      .filter((s) => !s.closest('[hidden]') && s.getBoundingClientRect().top < 160)
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
      .at(-1) ?? sections.find((s) => !s.closest('[hidden]'));
  links.forEach((a, i) => {
    if (sections[i] === current) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', highlight, { passive: true });

function initChecklist(container: string, storageKey: string, counter: string, reset: string, name: string) {
  const boxes = all(container + ' input[type="checkbox"]') as HTMLInputElement[];
  const progress = find(counter).closest('.progress-link, #pci-checklist')!.querySelector('progress')!;
  function update(save = true) {
    const checked = boxes.filter((b) => b.checked).map((b) => b.value);
    all(counter).forEach((el) => (el.textContent = checked.length + ' / ' + boxes.length));
    progress.value = checked.length;
    if (save)
      try {
        localStorage.setItem(storageKey, JSON.stringify(checked));
      } catch {
        /* ephemeral storage */
      }
  }
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (Array.isArray(saved)) boxes.forEach((b) => (b.checked = saved.includes(b.value)));
  } catch {
    /* private mode or invalid data */
  }
  update(false);
  boxes.forEach((b) => (b.onchange = () => update()));
  find(reset).onclick = () => {
    if (!confirm(vi() ? 'Xóa tiến độ ' + name + ' đã lưu?' : 'Reset your ' + name + ' checklist?')) return;
    boxes.forEach((b) => (b.checked = false));
    update();
  };
}
initChecklist('#checklist', 'cfhub:appsec:rollout:v1', '[data-progress]', '#reset', 'AppSec');
initChecklist('#pci-checklist', 'cfhub:appsec:pci:4.0.1:v1', '[data-pci-progress]', '#pci-reset', 'PCI DSS');
for (const button of all('[data-copy]')) {
  const code = button.parentElement!.querySelector('code')!;
  const children = Array.from(button.childNodes);
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent ?? '');
      button.textContent = vi() ? 'Đã chép' : 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      button.textContent = vi() ? 'Chép thủ công' : 'Copy manually';
    }
    setTimeout(() => button.replaceChildren(...children), 1800);
  };
}
