import { briefingsFromFeed, cvePattern, zeroWire, type Briefing } from '../data/appsec/zeroWire';

export function initZeroWire() {
  const panel = document.querySelector<HTMLElement>('#zero-wire .wire-panel')!;
  const form = panel.querySelector<HTMLFormElement>('#wire-form')!;
  const query = panel.querySelector<HTMLInputElement>('#wire-query')!;
  const record = panel.querySelector<HTMLAnchorElement>('#wire-cve')!;
  const status = panel.querySelector<HTMLElement>('#wire-status')!;
  const list = panel.querySelector<HTMLUListElement>('#wire-list')!;
  const more = panel.querySelector<HTMLButtonElement>('#wire-more')!;
  const submit = form.querySelector('button')!;
  const tr = (vi: string, en: string) => (document.documentElement.dataset.lang === 'vi' ? vi : en);
  let feed: Briefing[] | undefined;
  let failed = false;
  let limit = 3;

  function link(path: string, text: string) {
    const a = document.createElement('a');
    a.href = zeroWire + '/' + path;
    a.textContent = text;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }

  function card(entry: Briefing) {
    const li = document.createElement('li');
    const date = document.createElement('time');
    date.dateTime = entry.reviewed;
    date.textContent = tr('Rà soát ngày ', 'Reviewed ') + entry.reviewed;
    const title = link(entry.slug, entry.title + ' →');
    title.lang = 'en';
    li.append(date, title);
    if (entry.cves.length) {
      const ids = document.createElement('div');
      for (const id of entry.cves) ids.append(link('cves/' + id, id));
      li.append(ids);
    }
    return li;
  }

  function render() {
    const term = query.value.trim();
    const id = cvePattern.test(term) ? term.toUpperCase() : '';
    record.hidden = !id;
    if (id) record.href = zeroWire + '/cves/' + id;
    else record.removeAttribute('href');
    record.querySelector('[data-cve]')!.textContent = id;
    list.replaceChildren();
    more.hidden = true;
    if (/^cve-/i.test(term) && !id) {
      status.textContent = tr(
        'Nhập đúng định dạng CVE-YYYY-NNNN, với ít nhất 4 chữ số cuối.',
        'Use CVE-YYYY-NNNN with at least four trailing digits.',
      );
      return;
    }
    if (!feed) {
      status.textContent = submit.disabled
        ? tr('Đang tải bản tin…', 'Loading briefings…')
        : failed
          ? tr(
              'Không tải được bản tin. Thử lại hoặc mở trực tiếp Zero Wire bên dưới.',
              'Briefings unavailable. Retry or open Zero Wire below.',
            )
          : tr(
              'Để trống để xem bản tin mới. Từ khóa được lọc trên thiết bị.',
              'Leave blank for recent briefings. Keywords are filtered on this device.',
            );
      return;
    }
    const matches = feed.filter((item) =>
      id ? item.cves.includes(id) : item.keywords.includes(term.toLowerCase()),
    );
    status.textContent = matches.length
      ? tr('Bản tin gần đây phù hợp', 'Recent briefings matched') + ' · ' + matches.length + ' / ' + feed.length
      : tr(
          'Không có kết quả trong các bản tin gần đây. Kiểm tra danh mục CVE hoặc toàn bộ Zero Wire.',
          'No match in recent briefings. Check the CVE directory or all Zero Wire briefings.',
        );
    list.append(...matches.slice(0, limit).map(card));
    more.hidden = matches.length <= limit;
  }

  form.onsubmit = async (event) => {
    event.preventDefault();
    const term = query.value.trim();
    if (submit.disabled || (/^cve-/i.test(term) && !cvePattern.test(term))) return;
    limit = 3;
    if (feed) return render();
    submit.disabled = true;
    render();
    try {
      const res = await fetch(zeroWire + '/feed?format=json', {
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        redirect: 'error',
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) throw new Error('Feed unavailable');
      feed = briefingsFromFeed(await res.json());
    } catch {
      failed = true;
    } finally {
      submit.disabled = false;
      render();
    }
  };
  query.oninput = () => {
    limit = 3;
    render();
  };
  more.onclick = () => {
    const firstNew = list.children.length;
    limit += 5;
    render();
    list.children[firstNew]?.querySelector('a')?.focus();
  };
  new MutationObserver(render).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-lang'],
  });
  panel.hidden = false;
  render();
  return (value: string) => {
    query.value = value;
    query.focus();
    render();
    form.requestSubmit();
  };
}
