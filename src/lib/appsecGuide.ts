const root = document.querySelector<HTMLElement>('.appsec')!;
const rail = root.querySelector<HTMLElement>('#field-nav')!;
const menu = root.querySelector<HTMLButtonElement>('#field-menu')!;
const search = root.querySelector<HTMLInputElement>('#guide-search')!;
const dialog = root.querySelector<HTMLDialogElement>('#field-markdown')!;
const copy = root.querySelector<HTMLButtonElement>('#guide-copy')!;
const vi = () => document.documentElement.dataset.lang === 'vi';

function openRail(open: boolean) {
  rail.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => openRail(!rail.classList.contains('open'));
document.addEventListener('click', (event) => {
  const target = event.target as Element;
  if (!target.closest('#field-menu') && (!rail.contains(target) || target.closest('a'))) openRail(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && rail.classList.contains('open')) {
    openRail(false);
    menu.focus();
  }
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !dialog.open) {
    event.preventDefault();
    openRail(false);
    search.focus();
    search.select();
  }
});
search.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' || event.key === 'Enter') search.blur();
});

// Serialize authored guide text only. Keep sample inputs and pasted expressions out of Markdown.
function markdown() {
  const lines = ['# AppSec Best Practices', '', location.origin + location.pathname];
  const intro = root.querySelector('#welcome')!;
  const clone = intro.cloneNode(true) as HTMLElement;
  clone
    .querySelectorAll('.field-meta,.field-contents,.field-actions,.field-jump,.field-eyebrow,.wire-panel,button,small')
    .forEach((node) => node.remove());
  const lang = document.documentElement.dataset.lang ?? 'vi';
  clone.querySelectorAll('.lang-en,.lang-vi,.lang-km').forEach((node) => {
    if (!node.classList.contains('lang-' + lang)) node.remove();
  });
  const clean = (el: Element) => (el.textContent ?? '').trim().replace(/\s+/g, ' ');
  for (const node of clone.querySelectorAll('h1,h2,h3,p,tr,.stage-grid a,.doclinks a,.field-compare div > a')) {
    const text = clean(node);
    if (!text) continue;
    if (node instanceof HTMLTableRowElement) {
      lines.push('| ' + Array.from(node.cells, clean).join(' | ') + ' |');
      if (node.closest('thead')) lines.push('|' + ' --- |'.repeat(node.cells.length));
    } else if (node instanceof HTMLAnchorElement) {
      lines.push('- [' + text + '](' + node.href + ')');
    } else {
      lines.push('', (node.tagName === 'H3' ? '### ' : node.tagName.startsWith('H') ? '## ' : '') + text, '');
    }
  }
  return lines.join('\n').replace(/\n{3,}/g, '\n\n');
}
function viewMarkdown() {
  dialog.querySelector('pre')!.textContent = markdown();
  dialog.showModal();
}
root.querySelector<HTMLButtonElement>('#guide-view')!.onclick = viewMarkdown;
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(markdown());
    const original = Array.from(copy.childNodes);
    copy.disabled = true;
    copy.textContent = vi() ? 'Đã sao chép' : 'Copied';
    setTimeout(() => {
      copy.replaceChildren(...original);
      copy.disabled = false;
    }, 1600);
  } catch {
    viewMarkdown();
  }
};
const toc = Array.from(root.querySelectorAll<HTMLAnchorElement>('.field-toc a[href^="#"]'));
function highlight() {
  let selected: HTMLAnchorElement | undefined;
  let top = -Infinity;
  for (const link of toc) {
    const el = document.getElementById(link.hash.slice(1))!;
    const y = el.getBoundingClientRect().top;
    if (y < 155 && y > top && !el.closest('[hidden]')) {
      selected = link;
      top = y;
    }
  }
  for (const link of toc) {
    if (link === selected) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', highlight, { passive: true });
highlight();
export {};

const costs = Array.from(root.querySelectorAll<HTMLButtonElement>('#models [data-cost]'));
costs.forEach((button, index) => {
  button.onclick = () => {
    const total = costs.slice(0, index + 1).reduce((sum, el) => sum + Number(el.dataset.cost), 0);
    costs.forEach((el) => el.setAttribute('aria-pressed', String(el === button)));
    root.querySelector('#request-total')!.textContent = index + 1 + ' / 100';
    root.querySelector('#cost-total')!.textContent = total + ' / 400';
    root.querySelector<HTMLMeterElement>('#request-meter')!.value = index + 1;
    root.querySelector<HTMLMeterElement>('#cost-meter')!.value = Math.min(total, 400);
    root.querySelector<HTMLElement>('#cost-under')!.hidden = total > 400;
    root.querySelector<HTMLElement>('#cost-exceeded')!.hidden = total <= 400;
  };
});
