import { cvePattern } from './zeroWire';

export type Cve = {
  id: string;
  title: string;
  description: string;
  state: string;
  published: string;
  vendor: string;
  cvss: string;
  source: string;
};

export const cveService = 'https://cveawg.mitre.org/api/cve/';
export const nvdService = 'https://services.nvd.nist.gov/rest/json/cves/2.0';
export const nvdRecord = 'https://nvd.nist.gov/vuln/detail/';
export const pageSize = 10;

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}
function objects(value: unknown) {
  return Array.isArray(value) ? value.map(record) : [];
}
function str(s: unknown) {
  return typeof s === 'string' ? s : '';
}
function description(value: unknown) {
  const list = objects(value);
  return str((list.find((d) => str(d.lang).startsWith('en')) ?? list[0])?.value);
}

function score(metrics: Record<string, unknown>[]) {
  for (const key of ['cvssV4_0', 'cvssV3_1', 'cvssV3_0', 'cvssV2_0']) {
    for (const metric of metrics) {
      const value = record(metric[key] ?? metric.cvssData);
      if (typeof value.baseScore === 'number' && value.baseScore >= 0 && value.baseScore <= 10) {
        return ['CVSS', str(value.version), '·', value.baseScore, str(value.baseSeverity ?? metric.baseSeverity)]
          .filter((v) => v !== '')
          .join(' ');
      }
    }
  }
  return '';
}

export function fromCveRecord(raw: unknown, id: string): Cve {
  const data = record(raw);
  const meta = record(data.cveMetadata);
  if (!cvePattern.test(id) || meta.cveId !== id || !meta.state) throw new Error('Mismatched CVE record');
  const containers = record(data.containers);
  const cna = record(containers.cna);
  const metrics = [cna, ...objects(containers.adp)].flatMap((r) => objects(r.metrics));
  const products = objects(cna.affected).map((p) =>
    [str(p.vendor), str(p.product)].filter((v) => v && v !== 'n/a').join(' '),
  );
  return {
    id,
    title: str(cna.title),
    description: description(cna.descriptions) || description(cna.rejectedReasons),
    state: str(meta.state),
    published: str(meta.datePublished).slice(0, 10),
    vendor: [...new Set(products.filter(Boolean))].join(', '),
    cvss: score(metrics),
    source: 'https://www.cve.org/CVERecord?id=' + id,
  };
}

export function fromNvd(raw: unknown, start: number) {
  const data = record(raw);
  if (
    data.startIndex !== start ||
    typeof data.totalResults !== 'number' ||
    !Number.isSafeInteger(data.totalResults) ||
    data.totalResults < 0 ||
    !Array.isArray(data.vulnerabilities)
  )
    throw new Error('Invalid NVD page');
  const items: Cve[] = objects(data.vulnerabilities).map((row) => {
    const cve = record(row.cve);
    const id = str(cve.id);
    if (!cvePattern.test(id)) throw new Error('Bad CVE ID');
    const metrics = record(cve.metrics);
    return {
      id,
      title: '',
      description: description(cve.descriptions),
      state: str(cve.vulnStatus),
      published: str(cve.published).slice(0, 10),
      vendor: '',
      source: nvdRecord + id,
      cvss: score(
        ['cvssMetricV40', 'cvssMetricV31', 'cvssMetricV30', 'cvssMetricV2'].flatMap((k) => objects(metrics[k])),
      ),
    };
  });
  if (!items.length && data.totalResults > start) throw new Error('Empty NVD page');
  return { items, total: data.totalResults, start };
}
