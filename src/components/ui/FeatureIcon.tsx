/** Inline outlines share the colour of the surrounding action or status. */
const paths = {
  knowledge: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  reference: 'M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h5',
  'lab-hub': 'M3 4h18v16H3z M7 9l3 3-3 3m6 0h4',
  'lab-official': 'M13 4h7v7m0-7L10 14m-1-9H4v15h15v-5',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2',
  quiz: 'M7 5H4v16h16V5h-3 M8 3h8v4H8z M8 14l3 3 5-6',
  complete: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M7 12l3.5 3.5L17 9',
  resume: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M10 8l6 4-6 4z',
  outline: 'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
  chevron: 'M6 9l6 6 6-6',
  performance: 'M4 19a10 10 0 1 1 16 0H4z M12 14l5-6M6 12h1M12 7V6',
  security: 'M12 2l8 3v6q0 7-8 11-8-4-8-11V5z M8 11l3 3 5-5',
  reliability: 'M2 12h5l3-8 4 16 3-8h5',
  support: 'M4 14v-3a8 8 0 1 1 16 0v6q0 4-7 4 M4 11H2v6h5v-6z M20 11h2v6h-5v-6z',
  network: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M3 12h18 M12 3q-8 9 0 18 8-9 0-18',
  storage: 'M3 6a9 3.5 0 1 0 18 0 9 3.5 0 1 0-18 0v12a9 3.5 0 0 0 18 0V6 M3 12a9 3.5 0 0 0 18 0',
  access: 'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3 M12 14v3',
  ai: 'M10 3q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9z M19 2v6m-3-3h6M19 17v4m-2-2h4',
  media: 'M3 4h18v16H3z M3 17l6-6 5 5 3-3 4 4 M16 8h.5',
  code: 'M7 7l-5 5 5 5 M17 7l5 5-5 5 M14 4l-4 16',
  chart: 'M4 3v17h17 M9 15v-3 M14 15V6 M19 15V9',
  boxes: 'M12 2L2 7l10 5 10-5z M2 12l10 5 10-5 M2 17l10 5 10-5',
};

export type IconName = keyof typeof paths;

export function productIcon(slug: string): IconName {
  if (
    ['dns', 'cdn', 'edge', 'origin', 'proxy', 'cloudflare-wan', 'tunnel', 'warp', 'load-balancing'].includes(
      slug,
    )
  )
    return 'network';
  if (['workers-ai', 'agents', 'ai-gateway', 'ai-search', 'vectorize'].includes(slug)) return 'ai';
  if (['d1', 'kv', 'r2', 'durable-objects', 'hyperdrive', 'pipelines'].includes(slug)) return 'storage';
  if (['access', 'ztna', 'zero-trust', 'ssl', 'sase', 'gateway', 'swg'].includes(slug)) return 'access';
  if (
    [
      'api-security',
      'api-shield',
      'bots',
      'ddos',
      'page-shield',
      'rate-limiting',
      'turnstile',
      'waf',
      'browser-isolation',
      'casb',
      'dlp',
    ].includes(slug)
  )
    return 'security';
  if (['images', 'stream', 'realtime', 'fonts'].includes(slug)) return 'media';
  if (['cache', 'speed'].includes(slug)) return 'performance';
  if (['web-analytics', 'zaraz'].includes(slug)) return 'chart';
  if (['containers', 'workflows', 'queues'].includes(slug)) return 'boxes';
  return 'code';
}

export default function FeatureIcon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      className="feature-icon"
      data-icon={name}
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
