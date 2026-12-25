import FeatureIcon from '../ui/FeatureIcon';
import { useEffect, useMemo, useState } from 'react';
import type { LessonKind } from '../../data/lessonKind';
import {
  onProgressChange,
  rememberLesson,
  loadTrackProgress,
  toggleTrackProgress,
  type TrackProgressMap,
} from '../../lib/trackProgress';

type Text = { vi: string; en: string; km?: string };

export type TrackTocItem = {
  key: string;
  kind: LessonKind;
  href: string;
  title: Text;
  moduleId: string;
  moduleTitle: Text;
  duration?: Text | null;
  minutes?: number;
};

const normalize = (s:string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
type Filter = 'all' | 'knowledge' | 'lab';

const kindLabel: Record<LessonKind, { vi: string; en: string }> = {
  knowledge: { vi: 'Kiến thức', en: 'Knowledge' },
  reference: { vi: 'Tham chiếu', en: 'Reference' },
  'lab-hub': { vi: 'Lab (hub)', en: 'Lab (hub)' },
  'lab-official': { vi: 'Lab (Cloudflare)', en: 'Lab (Cloudflare)' },
};

export default function TrackToc({
  trackSlug,
  items,
  currentKey = '',
}: {
  trackSlug: string;
  items: TrackTocItem[];
  currentKey?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search,setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [progress, setProgress] = useState<TrackProgressMap>({});

  useEffect(() => {
    rememberLesson(trackSlug, currentKey);
  }, [trackSlug, currentKey]);

  useEffect(() => onProgressChange(() => setProgress(loadTrackProgress())), []);

  const visible = useMemo(
    () =>
      items.filter((item) => {
        if (search.trim() && !normalize([item.key,...Object.values(item.title),...Object.values(item.moduleTitle)].join(' ')).includes(normalize(search.trim()))) return false;
        if (filter === 'knowledge') return item.kind === 'knowledge';
        if (filter === 'lab') return item.kind === 'lab-hub' || item.kind === 'lab-official';
        return true;
      }),
    [items, filter, search],
  );

  const doneCount = items.filter((item) => progress[item.key]).length;
  const remaining = items.filter((item) => !progress[item.key]);
  const remainingMinutes = remaining.reduce((sum, item) => sum + (item.minutes ?? 0), 0);
  const timedRemaining = remaining.filter((item) => (item.minutes ?? 0) > 0).length;
  const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;

  const groups: { moduleId: string; moduleTitle: Text; items: TrackTocItem[] }[] = [];
  for (const item of visible) {
    const last = groups[groups.length - 1];
    if (!last || last.moduleId !== item.moduleId) {
      groups.push({ moduleId: item.moduleId, moduleTitle: item.moduleTitle, items: [item] });
    } else {
      last.items.push(item);
    }
  }

  function toggle(key: string) {
    setProgress(toggleTrackProgress(key));
  }

  return (
    <nav className="track-toc" aria-label="Track contents" data-track-toc={trackSlug}>
      <button
        type="button"
        className="track-toc-toggle btn btn-secondary w-full justify-between"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span>
          <span className="lang-vi">Mục lục và tiến độ</span>
          <span className="lang-en">Contents and progress</span>
          <span className="lang-km">Contents and progress</span>
        </span>
        <span className="text-muted text-xs">
          {doneCount}/{items.length}
        </span>
      </button>

      <div className={`track-toc-panel ${open ? 'is-open' : ''}`}>
        <div className="mb-3">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-sm font-semibold">
              {pct}%{' '}
              <span className="text-muted font-normal">
                <span className="lang-vi">{doneCount}/{items.length} bài</span>
                <span className="lang-en">{doneCount}/{items.length} lessons</span>
                <span className="lang-km">{doneCount}/{items.length} lessons</span>
              </span>
            </p>
          </div>
          <div className="cf-progress-track mt-2 h-1.5 rounded-full" aria-hidden="true">
            <div className="cf-progress-bar h-full rounded-full" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-muted mt-2 text-[0.7rem] leading-relaxed">
            <span className="lang-vi">Lưu trên trình duyệt này.</span>
            <span className="lang-en">Saved in this browser.</span>
            <span className="lang-km">Saved in this browser.</span>
            {timedRemaining > 0 ? (
              <>
                {' '}
                <span className="lang-vi">Còn khoảng {remainingMinutes} phút ({timedRemaining} bài có ghi thời lượng).</span>
                <span className="lang-en">About {remainingMinutes} min left ({timedRemaining} lessons with a time).</span>
                <span className="lang-km">About {remainingMinutes} min left ({timedRemaining} lessons with a time).</span>
              </>
            ) : null}
          </p>
        </div>

        {items.length > 0 && doneCount === items.length && (
          <a href="/progress/" className="badge badge-accent mb-3">
            <span className="lang-vi">✓ Đã nhận huy hiệu · Xem tiến độ</span>
            <span className="lang-en">✓ Badge earned · View progress</span>
            <span className="lang-km">✓ ទទួលបានមេដាយ · មើលវឌ្ឍនភាព</span>
          </a>
        )}
        <label className="lesson-filter mb-3 block text-xs">
          <FeatureIcon name="search" size={15} />
          <span className="lang-vi">Tìm bài trong lộ trình</span>
          <span className="lang-en">Find a lesson</span>
          <span className="lang-km">ស្វែងរកមេរៀន</span>
          <input type="search" className="block w-full rounded border p-2" value={search} onChange={event=>setSearch(event.currentTarget.value)} />
        </label>
        <div className="mb-3 flex flex-wrap gap-1" role="group" aria-label="Filter">
          {(
            [
              ['all', 'Tất cả', 'All'],
              ['knowledge', 'Chỉ kiến thức', 'Knowledge only'],
              ['lab', 'Chỉ lab', 'Labs only'],
            ] as const
          ).map(([id, vi, en]) => (
            <button
              key={id}
              type="button"
              className={`badge ${filter === id ? 'badge-accent' : ''}`}
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
            >
              <span className="lang-vi">{vi}</span>
              <span className="lang-en">{en}</span>
              <span className="lang-km">{en}</span>
            </button>
          ))}
        </div>

        {visible.length===0 && <button type="button" className="text-left text-sm underline" onClick={()=>{setFilter('all');setSearch('')}}>
          <span className="lang-vi">Không có bài phù hợp. Xóa bộ lọc</span>
          <span className="lang-en">No matches. Clear filters</span>
          <span className="lang-km">Clear filters</span>
        </button>}
        <ol className="space-y-3">
          {groups.map((group) => (
            <li key={group.moduleId}>
              <a className="text-muted hover:text-[var(--cf-accent)] text-[0.7rem] font-semibold uppercase tracking-wide" href={`/tracks/${trackSlug}/#${group.moduleId}`}>
                <span className="lang-vi">{group.moduleTitle.vi}</span>
                <span className="lang-en">{group.moduleTitle.en}</span>
                <span className="lang-km">{group.moduleTitle.km ?? group.moduleTitle.en}</span>
              </a>
              <ul className="mt-1 space-y-0.5">
                {group.items.map((item) => {
                  const current = item.key === currentKey;
                  return (
                    <li key={item.key} className={current ? 'track-toc-current' : ''}>
                      <div className="flex items-start gap-1.5 px-1 py-1">
                        <label className="lesson-check">
                          <input
                            type="checkbox"
                            className="size-4 accent-[var(--cf-accent)]"
                            checked={Boolean(progress[item.key])}
                            onChange={() => toggle(item.key)}
                          />
                          <span className="sr-only">
                            <span className="lang-vi">Đã xong bài {item.title.vi}</span>
                            <span className="lang-en">Completed {item.title.en}</span>
                            <span className="lang-km">បានបញ្ចប់ {item.title.km ?? item.title.en}</span>
                          </span>
                        </label>
                        <a href={item.href} className="min-w-0 flex-1 no-underline" aria-current={current ? 'page' : undefined}>
                          <span className={`block text-[0.8rem] leading-snug ${current ? 'font-semibold' : ''} ${progress[item.key] ? 'text-muted' : ''}`}>
                            <span className="lang-vi">{item.title.vi}</span>
                            <span className="lang-en">{item.title.en}</span>
                            <span className="lang-km">{item.title.km ?? item.title.en}</span>
                          </span>
                          <span className="mt-0.5 flex flex-wrap items-center gap-1">
                            <span className="lesson-kind text-muted">
                              <FeatureIcon name={item.kind} size={14} />
                              <span className="lang-vi">{kindLabel[item.kind].vi}</span>
                              <span className="lang-en">{kindLabel[item.kind].en}</span>
                              <span className="lang-km">{kindLabel[item.kind].en}</span>
                            </span>
                            {item.duration ? (
                              <span className="text-muted text-xs">
                                · <span className="lang-vi">{item.duration.vi}</span>
                                <span className="lang-en">{item.duration.en}</span>
                                <span className="lang-km">{item.duration.km ?? item.duration.en}</span>
                              </span>
                            ) : null}
                          </span>
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
