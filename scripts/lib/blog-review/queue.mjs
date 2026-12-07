/**
 * What the scheduled publish run will generate. Today's post comes first.
 * Held and unpublished backlog posts follow, oldest schedule date first.
 * Already-published slugs and slugs that have used their attempt budget
 * are never selected.
 */
export const MAX_POSTS_PER_RUN = 2;
export const MAX_ATTEMPTS = 5;

export const BACKLOG_SLUGS = [
  'warp-client-ket-noi-thiet-bi',
  'ai-crawl-control-bot-ai',
  'workers-static-assets-frontend',
  'snippets-javascript-tren-edge',
  'waiting-room-bao-ve-khi-traffic-bung',
  'zaraz-third-party-script-gon-hon',
  'stream-video-cdn-cho-nguoi-moi',
  'transform-rules-sua-header-url',
  'api-shield-bao-ve-api-schema',
];

export function parseAttempts(note) {
  const match = String(note || '').match(/attempts=(\d+)/);
  return match ? Number(match[1]) : 0;
}

export function noteWithAttempts(note, attempts) {
  const base = String(note || '').replace(/\s*\|\s*attempts=\d+\s*$/, '').trim();
  return `${base} | attempts=${attempts}`.slice(0, 240);
}

function attemptsFor(editorial, slug) {
  const rows = (editorial || []).filter((row) => row.slug === slug);
  if (!rows.length) return 0;
  return Math.max(...rows.map((row) => Number(row.attempts ?? parseAttempts(row.note)) || 0));
}

export function isPublishBlocked(item, published, live, editorial, maxAttempts = MAX_ATTEMPTS) {
  if (!item) return true;
  if (published?.has?.(item.slug) || live?.has?.(item.slug)) return true;
  if ((editorial || []).some((row) => row.slug === item.slug && row.status === 'published')) return true;
  return attemptsFor(editorial, item.slug) >= maxAttempts;
}

/**
 * @param {{ queue: any[], today: string, published?: Set<string>, live?: Set<string>, editorial?: { slug: string, status?: string, note?: string, attempts?: number, date?: string }[], limit?: number, maxAttempts?: number }} input
 */
export function selectRunQueue(input) {
  const limit = input.limit ?? MAX_POSTS_PER_RUN;
  const maxAttempts = input.maxAttempts ?? MAX_ATTEMPTS;
  const published = input.published || new Set();
  const live = input.live || new Set();
  const editorial = input.editorial || [];
  const bySlug = new Map((input.queue || []).map((item) => [item.slug, item]));
  const chosen = [];
  const push = (item) => {
    if (chosen.length >= limit) return;
    if (!item || chosen.some((picked) => picked.slug === item.slug)) return;
    if (isPublishBlocked(item, published, live, editorial, maxAttempts)) return;
    chosen.push({ ...item, attempts: attemptsFor(editorial, item.slug) });
  };
  push((input.queue || []).find((item) => item.date === input.today));
  const heldSlugs = new Set(editorial.filter((row) => row.status === 'held' || row.status === 'approved').map((row) => row.slug));
  const backlog = (input.queue || [])
    .filter((item) => item.date < input.today)
    .filter((item) => BACKLOG_SLUGS.includes(item.slug) || heldSlugs.has(item.slug))
    .sort((a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug));
  for (const item of backlog) push(bySlug.get(item.slug));
  return chosen;
}

/**
 * Whether this run should call the model. An empty queue means today's post
 * is already published or live and every backlog slug is published, live, or
 * out of attempts.
 * @param {{ queue: any[], today: string, published?: Set<string>, live?: Set<string>, editorial?: any[], explicitTargets?: any[] | null, limit?: number, maxAttempts?: number }} input
 */
export function precheckDecision(input) {
  const published = input.published || new Set();
  const live = input.live || new Set();
  const editorial = input.editorial || [];
  const maxAttempts = input.maxAttempts ?? MAX_ATTEMPTS;
  const targets = Array.isArray(input.explicitTargets)
    ? input.explicitTargets
      .filter((item) => !isPublishBlocked(item, published, live, editorial, maxAttempts))
      .slice(0, input.limit ?? MAX_POSTS_PER_RUN)
      .map((item) => ({ ...item, attempts: attemptsFor(editorial, item.slug) }))
    : selectRunQueue(input);
  if (targets.length) {
    return {
      needed: true,
      targets,
      reason: `pick ${targets.map((item) => `${item.date} ${item.slug} attempts=${item.attempts}`).join(', ')}`,
    };
  }
  return {
    needed: false,
    targets: [],
    reason: "skip: today's post is published or live, and no backlog slug is eligible",
  };
}
