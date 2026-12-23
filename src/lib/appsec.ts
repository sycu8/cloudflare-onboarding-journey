import { plans, supports, type Plan } from '../data/appsec/plans';
import { initBuilder } from './appsecBuilder';
const root = document.querySelector<HTMLElement>('.appsec')!;
const find = (selector: string) => root.querySelector<HTMLElement>(selector)!;
const all = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector));
const vi = () => document.documentElement.dataset.lang === 'vi';
const search = root.querySelector<HTMLInputElement>('#guide-search')!;
const plan = root.querySelector<HTMLSelectElement>('#guide-plan')!;
const selectedPlan = new URL(location.href).searchParams.get('plan');
if (plans.includes(selectedPlan as Plan)) plan.value = selectedPlan!;
function labelPlans() {
  const first = plan.options[0];
  first.textContent = (vi() ? first.dataset.vi : first.dataset.en) ?? '';
}
new MutationObserver(labelPlans).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['data-lang'],
});
labelPlans();
initBuilder(plan);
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
function filter() {
  const words = normalize(search.value.trim()).split(/\s+/);
  let count = 0;
  for (const { el, index } of rows) {
    el.hidden = !hasPlan(el) || !words.every((word) => index.includes(word));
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
    const total = all('#' + id + ' [data-recipe], #' + id + ' .field[data-plan]').filter(hasPlan).length;
    link.hidden = !!plan.value && ['foundation', 'enterprise', 'advanced'].includes(id) && !total;
    if (id === 'fields') find('#field-count').textContent = String(total);
    if (id === 'fields' || id === 'rate-limiting') link.querySelector('small')!.textContent = String(total);
  }
  find('#scenario-count').textContent = String(all('[data-recipe]').filter(hasPlan).length);
  find('#rate-plan-note').hidden = !plan.value || plan.value === 'Enterprise';
  find('#results').hidden = !search.value.trim();
  find('#results b').textContent = String(count);
  highlight();
}
function clear() {
  search.value = '';
  filter();
}
function changePlan() {
  const url = new URL(location.href);
  if (plan.value) url.searchParams.set('plan', plan.value);
  else url.searchParams.delete('plan');
  const target = document.getElementById(url.hash.slice(1));
  if (
    target &&
    (!hasPlan(target) ||
      (target.matches('section') &&
        target.querySelector('[data-recipe]') &&
        !Array.from(target.querySelectorAll<HTMLElement>('[data-recipe]')).some(hasPlan)))
  )
    url.hash = '';
  history.replaceState(history.state, '', url);
  filter();
}
plan.addEventListener('change', changePlan);
search.addEventListener('input', () => {
  filter();
  if (root.getBoundingClientRect().top < -160) find('.guide-layout').scrollIntoView();
});
find('#clear').onclick = () => {
  clear();
  search.focus();
};
search.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') clear();
  if (e.key === 'Enter') {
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
  if (target.closest('[hidden]')) clear();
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
  clear();
  if (a.hash === location.hash) reveal();
});
window.addEventListener('hashchange', reveal);
filter();
if (location.hash) reveal();
function highlight() {
  const current =
    sections.filter((s) => !s.hidden && s.getBoundingClientRect().top < 160).at(-1) ??
    sections.find((s) => !s.hidden);
  links.forEach((a, i) => {
    if (sections[i] === current) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', highlight, { passive: true });

const boxes = all('.task input') as HTMLInputElement[];
const storageKey = 'cfhub:appsec:rollout:v1';
function update(save = true) {
  const checked = boxes.filter((b) => b.checked).map((b) => b.value);
  all('[data-progress]').forEach((el) => (el.textContent = checked.length + ' / ' + boxes.length));
  root.querySelector('progress')!.value = checked.length;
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
find('#reset').onclick = () => {
  if (!confirm(vi() ? 'Xóa tiến độ AppSec đã lưu?' : 'Reset your AppSec checklist?')) return;
  boxes.forEach((b) => (b.checked = false));
  update();
};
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
