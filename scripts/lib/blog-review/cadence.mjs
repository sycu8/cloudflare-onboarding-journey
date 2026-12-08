/**
 * Two posts per ISO week in Asia/Ho_Chi_Minh, on Tuesday and Friday,
 * with at least two days between posts. One post per publish run.
 */
export const WEEKLY_CAP = 2;
export const MIN_GAP_DAYS = 2;
export const TZ = 'Asia/Ho_Chi_Minh';

export function todayInVietnam(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function addDays(iso, days) {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return date.toISOString().slice(0, 10);
}

/** 0 Sunday … 6 Saturday, for a calendar date. */
export function weekday(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function daysBetween(earlier, later) {
  const [y1, m1, d1] = earlier.split('-').map(Number);
  const [y2, m2, d2] = later.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

export function weekSlots(iso) {
  const wd = weekday(iso);
  const monday = addDays(iso, wd === 0 ? -6 : 1 - wd);
  return { mon: monday, tue: addDays(monday, 1), fri: addDays(monday, 4), sun: addDays(monday, 6) };
}

/** D1 updated_at is UTC. The publish day is that instant in Vietnam. */
export function ictDay(timestamp) {
  if (!timestamp) return '';
  const raw = String(timestamp).trim();
  const iso = raw.includes('T') ? raw : `${raw.replace(' ', 'T')}Z`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return todayInVietnam(date);
}

/** The day the post actually shipped. The schedule date is not a publish day. */
export function shipDay(record) {
  return record?.publishedOn || '';
}

export function countThisWeek(records, today) {
  const { mon, sun } = weekSlots(today);
  const seen = new Set();
  for (const record of records || []) {
    const day = shipDay(record);
    if (!day || day < mon || day > sun) continue;
    seen.add(record.slug || day);
  }
  return seen.size;
}

export function lastPublishedDay(records) {
  let last = '';
  for (const record of records || []) {
    const day = shipDay(record);
    if (day && day > last) last = day;
  }
  return last;
}

/**
 * @param {{ today: string, records?: { slug?: string, date?: string, publishedOn?: string }[] }} input
 */
export function cadenceDecision(input) {
  const today = input.today;
  const records = input.records || [];
  const slots = weekSlots(today);
  const count = countThisWeek(records, today);
  if (count >= WEEKLY_CAP) return { due: false, reason: 'skip: weekly cap', count, slot: '' };
  const dueSlots = [slots.tue, slots.fri].filter((slot) => slot <= today);
  const fills = (slot) => {
    const end = slot === slots.tue ? slots.fri : addDays(slots.sun, 1);
    return records.some((record) => {
      const day = shipDay(record);
      return day && day >= slot && day < end;
    });
  };
  const open = dueSlots.find((slot) => !fills(slot)) || '';
  if (!open) return { due: false, reason: 'skip: no slot due', count, slot: '' };
  const last = lastPublishedDay(records);
  if (last && daysBetween(last, today) < MIN_GAP_DAYS) {
    return { due: false, reason: 'skip: spacing', count, slot: open };
  }
  return { due: true, reason: `slot ${open}`, count, slot: open };
}

/**
 * Place the next unpublished topics on the next open Tuesday and Friday slots.
 * @param {{ topics: any[], today: string, records?: any[], count?: number }} input
 */
export function assignPublishSlots(input) {
  const topics = input.topics || [];
  const planned = [];
  const records = (input.records || []).map((record) => ({ ...record }));
  let cursor = input.today;
  for (let guard = 0; planned.length < (input.count ?? 8) && guard < 500; guard += 1) {
    const decision = cadenceDecision({ today: cursor, records });
    if (decision.due) {
      const topic = topics[planned.length];
      if (!topic) break;
      planned.push({ ...topic, date: decision.slot });
      records.push({ slug: topic.slug, date: decision.slot, publishedOn: decision.slot });
      cursor = addDays(decision.slot, 1);
      continue;
    }
    const slots = weekSlots(cursor);
    const upcoming = [slots.tue, slots.fri, addDays(slots.mon, 8), addDays(slots.mon, 11)].filter((day) => day > cursor);
    cursor = upcoming[0] || addDays(cursor, 1);
  }
  return planned;
}

/**
 * Real ship day, in order: the cadence log, then D1 updated_at for a
 * published row. A schedule date or a git commit time is not a ship day.
 * Shallow clones stamp every file with the latest commit, so git is ignored.
 */
export function mergePublishRecords(posts, log, editorial) {
  const bySlug = new Map();
  for (const post of posts || []) {
    if (!post?.slug) continue;
    bySlug.set(post.slug, { slug: post.slug, date: post.date || '', publishedOn: '' });
  }
  for (const row of editorial || []) {
    if (row?.status !== 'published' || !row.slug) continue;
    const current = bySlug.get(row.slug) || { slug: row.slug, date: row.date || '', publishedOn: '' };
    const on = ictDay(row.updated_at || row.updatedAt);
    if (on) current.publishedOn = on;
    if (!current.date && row.date) current.date = row.date;
    bySlug.set(row.slug, current);
  }
  for (const row of log?.published || []) {
    if (!row?.slug) continue;
    const current = bySlug.get(row.slug) || { slug: row.slug, date: '', publishedOn: '' };
    if (row.on) current.publishedOn = row.on;
    bySlug.set(row.slug, current);
  }
  return [...bySlug.values()];
}

/** Explicit slug/date skips the cap only when force is set. */
export function capForRun({ explicit, force, today, records }) {
  if (explicit && force) return { due: true, reason: 'force', count: 0, slot: '' };
  return cadenceDecision({ today, records });
}

export function recordShipped(log, entries) {
  const published = [...(log?.published || [])];
  for (const entry of entries || []) {
    if (!entry?.slug || !entry?.on) continue;
    if (published.some((row) => row.slug === entry.slug)) continue;
    published.push({ slug: entry.slug, on: entry.on });
  }
  return { published };
}
