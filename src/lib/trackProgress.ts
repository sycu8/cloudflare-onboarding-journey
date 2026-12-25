export const TRACK_PROGRESS_KEY = 'cfhub_track_progress';
export const TRACK_PROGRESS_EVENT = 'cfhub-track-progress';
const RECENT_KEY = 'cfhub_recent_lessons';

export type TrackProgressMap = Record<string, boolean>;
type Visit = { slug: string; key: string };

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

export function loadTrackProgress(): TrackProgressMap {
  const value = read(TRACK_PROGRESS_KEY);
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).filter(([, done]) => done === true));
}

function loadVisits(): Visit[] {
  const visits = read(RECENT_KEY);
  return Array.isArray(visits)
    ? visits.filter((v) => typeof v?.slug === 'string' && typeof v?.key === 'string')
    : [];
}

// Store one lesson ID per track. Navigation always uses a URL from the current catalog.
export function rememberLesson(slug: string, key: string) {
  if (!key) return;
  const recent = loadVisits().filter((v) => v.slug !== slug);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([{ slug, key }, ...recent]));
  } catch {
    // A blocked or full storage area should never prevent reading a lesson.
  }
}

export function saveTrackProgress(progress: TrackProgressMap) {
  try {
    localStorage.setItem(TRACK_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    return false;
  }
  window.dispatchEvent(new CustomEvent(TRACK_PROGRESS_EVENT));
  return true;
}

export function toggleTrackProgress(key: string): TrackProgressMap {
  const progress = loadTrackProgress();
  if (progress[key]) delete progress[key];
  else progress[key] = true;
  return saveTrackProgress(progress) ? progress : loadTrackProgress();
}

export function onProgressChange(refresh: () => void) {
  refresh();
  const sync = (event: StorageEvent) => {
    if (!event.key || event.key === TRACK_PROGRESS_KEY || event.key === RECENT_KEY) refresh();
  };
  window.addEventListener(TRACK_PROGRESS_EVENT, refresh);
  window.addEventListener('pageshow', refresh);
  window.addEventListener('storage', sync);
  return () => {
    window.removeEventListener(TRACK_PROGRESS_EVENT, refresh);
    window.removeEventListener('pageshow', refresh);
    window.removeEventListener('storage', sync);
  };
}

export function learningSummary<T extends { key: string; href: string }>(catalog: { slug: string; items: T[] }[]) {
  const progress = loadTrackProgress();
  const visits = loadVisits();
  const rows = catalog.map(({ slug, items }) => {
    const visit = visits.find((v) => v.slug === slug);
    const index = items.findIndex((item) => item.key === visit?.key);
    const done = items.filter((item) => progress[item.key]).length;
    // Continue forward, then wrap around to lessons skipped earlier.
    const start = Math.max(0, index);
    const next = [...items.slice(start), ...items.slice(0, start)].find((item) => !progress[item.key]);
    return { slug, next, done, total: items.length, started: index >= 0 || done > 0 };
  });
  const resume =
    visits.map((v) => rows.find((r) => r.slug === v.slug && r.started && r.next)).find(Boolean) ??
    rows.find((r) => r.started && r.next);
  return {
    rows,
    resume,
    done: rows.reduce((sum, row) => sum + row.done, 0),
    total: rows.reduce((sum, row) => sum + row.total, 0),
    badges: rows.filter((row) => !row.next && row.total > 0).length,
  };
}
