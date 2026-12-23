import { cvePattern, zeroWire } from '../data/appsec/zeroWire';
import { pageSize } from '../data/appsec/cve';
import { loadBriefings, loadChanges, lookupRecord, searchNvd, SourceError } from './appsecWireSources';
import { tr, el, briefingView, cveView, coverageFor } from './appsecWireView';

export function initZeroWire() {
  const panel = document.querySelector<HTMLElement>('#zero-wire .wire-panel')!;
  const byId = (id: string) => panel.querySelector<HTMLElement>('#wire-' + id)!;
  const form = byId('form') as HTMLFormElement;
  const query = byId('query') as HTMLInputElement;
  const record = byId('cve') as HTMLAnchorElement;
  const status = byId('status');
  const results = byId('results');
  const catalog = byId('catalog');
  const list = byId('list');
  const more = byId('more');
  const prev = byId('prev') as HTMLButtonElement;
  const next = byId('next') as HTMLButtonElement;
  const footer = panel.querySelector<HTMLElement>('.wire-paging')!;
  let request: AbortController | undefined;
  let limit = 3;
  let page: Awaited<ReturnType<typeof searchNvd>> | undefined;
  let archive: Awaited<ReturnType<typeof loadBriefings>> | undefined;
  let waf: Awaited<ReturnType<typeof loadChanges>> | undefined;
  let cveError: number | undefined;
  let wireError = false;
  let wafError = false;
  const term = () => query.value.trim();
  const cve = () => (cvePattern.test(term()) ? term().toUpperCase() : '');
  const invalid = () => /^cve-/i.test(term()) && !cve();

  function render() {
    const id = cve();
    const exact = !!id;
    record.hidden = !exact;
    if (id) record.href = zeroWire + '/cves/' + id;
    else record.removeAttribute('href');
    record.querySelector('[data-cve]')!.textContent = id;
    results.hidden = !request;
    status.textContent = invalid()
      ? tr(
          'Nhập đúng định dạng CVE-YYYY-NNNN, với ít nhất 4 chữ số cuối.',
          'Use CVE-YYYY-NNNN with at least four trailing digits.',
        )
      : '';
    if (!request) return;
    const data = {
      briefings: archive?.items ?? [],
      changes: waf?.rules ?? [],
      loading: (!archive && !wireError) || (!waf && !wafError),
      partial: !!(archive?.partial || waf?.partial || wireError || wafError),
    };
    const open = new Set(Array.from(results.querySelectorAll('details[open] > summary'), (s) => s.textContent));
    catalog.replaceChildren();
    footer.hidden = true;
    if (cveError !== undefined) {
      const error =
        cveError === 404 && exact
          ? tr('CVE.org chưa có hồ sơ cho mã này.', 'CVE.org has no record for this ID.')
          : cveError === 429
            ? tr('Đã chạm giới hạn tra cứu. Vui lòng thử lại sau.', 'Search rate limit reached. Retry later.')
            : tr('Không tải được dữ liệu CVE. Hãy thử lại.', 'Could not load CVE data. Please retry.');
      catalog.append(el('p', error));
    } else if (!page) catalog.append(el('p', tr('Đang tra cứu CVE…', 'Looking up CVEs…')));
    else {
      if (!exact) catalog.append(el('strong', 'NVD · ' + page.total.toLocaleString() + ' CVE'));
      for (const item of page.items) catalog.append(cveView(item, exact, data));
      if (!page.total)
        catalog.append(el('p', tr('Không tìm thấy CVE phù hợp trong NVD.', 'No matching CVEs in NVD.')));
      footer.hidden = page.total <= pageSize;
      prev.disabled = page.start === 0;
      next.disabled = page.start + page.items.length >= page.total;
      byId('page').textContent = page.start + 1 + '–' + (page.start + page.items.length) + ' / ' + page.total;
    }
    byId('coverage').replaceChildren(...(id ? [coverageFor([id], data)] : []));
    const matches = data.briefings.filter((b) =>
      id ? b.cves.includes(id) : b.keywords.includes(term().toLowerCase()),
    );
    const title = byId('briefings');
    if (wireError)
      title.textContent = tr(
        'Không tải được bản tin Zero Wire. Vui lòng thử lại.',
        'Could not load Zero Wire briefings. Retry.',
      );
    else if (!archive) title.textContent = tr('Đang tải bản tin…', 'Loading briefings…');
    else {
      title.textContent =
        tr('Bản tin Zero Wire', 'Zero Wire briefings') + ' · ' + matches.length + ' / ' + archive.items.length;
      if (archive.partial)
        title.append(
          el('small', tr('Chưa xác minh đủ toàn bộ kho bản tin.', 'The complete archive could not be verified.')),
        );
      if (!matches.length)
        title.append(
          el(
            'small',
            tr('Không có bản tin khớp trong dữ liệu đã tải.', 'No matching briefing in the loaded data.'),
          ),
        );
    }
    list.replaceChildren(...matches.slice(0, limit).map((item) => briefingView(item, openCve, data, exact)));
    more.hidden = matches.length <= limit;
    for (const summary of results.querySelectorAll('details > summary')) {
      if (open.has(summary.textContent)) summary.closest('details')!.open = true;
    }
  }

  function run(start = 0) {
    request?.abort();
    if (invalid()) {
      reset();
      return;
    }
    const controller = new AbortController();
    request = controller;
    const { signal } = controller;
    const id = cve();
    page = undefined;
    cveError = undefined;
    if (!start) {
      limit = 3;
      archive = undefined;
      waf = undefined;
      wireError = false;
      wafError = false;
    }
    render();
    // The catalog, briefings and rules can succeed independently. Ignore out-of-order replies.
    function update<T>(promise: Promise<T>, success: (value: T) => void, failure: (error: unknown) => void) {
      promise.then(
        (value) => {
          if (!signal.aborted) {
            success(value);
            render();
          }
        },
        (error) => {
          if (!signal.aborted) {
            failure(error);
            render();
          }
        },
      );
    }
    update(
      id ? lookupRecord(id, signal) : searchNvd(term(), start, signal),
      (value) => (page = value),
      (error) => (cveError = error instanceof SourceError ? error.status : 0),
    );
    if (!archive)
      update(
        loadBriefings(),
        (value) => (archive = value),
        () => (wireError = true),
      );
    if (!waf)
      update(
        loadChanges(),
        (value) => (waf = value),
        () => (wafError = true),
      );
  }
  function reset() {
    request?.abort();
    request = undefined;
    list.replaceChildren();
    catalog.replaceChildren();
    byId('coverage').replaceChildren();
    render();
  }
  function openCve(value: string) {
    query.value = value;
    query.focus({ preventScroll: true });
    panel.scrollIntoView({ block: 'start' });
    run();
  }
  byId('jump').onclick = () => byId('briefings').scrollIntoView();
  query.oninput = reset;
  form.onsubmit = (event) => {
    event.preventDefault();
    run();
  };
  prev.onclick = () => {
    if (page) run(Math.max(0, page.start - pageSize));
    catalog.scrollIntoView();
  };
  next.onclick = () => {
    if (page) run(page.start + pageSize);
    catalog.scrollIntoView();
  };
  more.onclick = () => {
    const firstNew = list.children.length;
    limit += 5;
    render();
    list.children[firstNew]?.querySelector('summary')?.focus();
  };
  new MutationObserver(render).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-lang'],
  });
  panel.hidden = false;
  render();
  return openCve;
}
