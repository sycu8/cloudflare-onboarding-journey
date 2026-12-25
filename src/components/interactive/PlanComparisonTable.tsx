import FeatureIcon, { type IconName } from '../ui/FeatureIcon';
import { Fragment, useEffect, useMemo, useState } from 'react';
import type { PlanCategory, PlanFeature } from '../../data/cloudflarePlans';

const categoryIcons: Record<string, IconName> = {
  performance: 'performance',
  security: 'security',
  reliability: 'reliability',
  support: 'support',
};

type ViewMode = 'all' | 'sme';

function getLang(): 'vi' | 'en' {
  if (typeof document === 'undefined') return 'vi';
  return document.documentElement.dataset.lang === 'en' ? 'en' : 'vi';
}

function label(ls: { vi: string; en: string }, lang: 'vi' | 'en') {
  return lang === 'en' ? ls.en : ls.vi;
}

function differsBusinessEnterprise(f: PlanFeature) {
  return f.business !== f.enterprise;
}

function cellDisplay(value: string, lang: 'vi' | 'en') {
  if (value === 'yes') return { symbol: '✓', className: 'text-emerald-600 dark:text-emerald-400' };
  if (value === 'no') return { symbol: '—', className: 'text-muted opacity-60' };
  return { symbol: value.replace(/^(\d+)\.0$/, '$1'), className: 'text-xs font-medium' };
}

export default function PlanComparisonTable(props: { categories: PlanCategory[] }) {
  const [lang, setLang] = useState<'vi' | 'en'>('vi');
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState<string>('all');
  const [view, setView] = useState<ViewMode>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setLang(getLang());
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
    return () => obs.disconnect();
  }, []);

  const ui = useMemo(
    () =>
      lang === 'en'
        ? {
            search: 'Search features…',
            all: 'All categories',
            viewAll: 'All rows',
            viewSme: 'Business vs Enterprise',
            feature: 'Feature',
            free: 'Free',
            pro: 'Pro',
            business: 'Business',
            enterprise: 'Enterprise',
          }
        : {
            search: 'Tìm tính năng…',
            all: 'Tất cả nhóm',
            viewAll: 'Tất cả dòng',
            viewSme: 'Business vs Enterprise',
            feature: 'Tính năng',
            free: 'Free',
            pro: 'Pro',
            business: 'Business',
            enterprise: 'Enterprise',
          },
    [lang],
  );

  const flat = useMemo(() => {
    const rows: { category: PlanCategory; feature: PlanFeature }[] = [];
    for (const cat of props.categories) {
      for (const f of cat.features) rows.push({ category: cat, feature: f });
    }
    return rows;
  }, [props.categories]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return flat.filter(({ category, feature }) => {
      if (categoryId !== 'all' && category.id !== categoryId) return false;
      if (view === 'sme' && !differsBusinessEnterprise(feature)) return false;
      if (!q) return true;
      const name = `${feature.name.vi} ${feature.name.en}`.toLowerCase();
      return name.includes(q);
    });
  }, [flat, categoryId, view, query]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input
          type="search"
          className="cf-input min-w-0 text-sm"
          aria-label={ui.search}
          placeholder={ui.search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="cf-input min-w-0 text-sm"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          aria-label={ui.all}
        >
          <option value="all">{ui.all}</option>
          {props.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {label(c.title, lang)}
            </option>
          ))}
        </select>
        <div className="col-span-full flex flex-wrap gap-1">
          {(
            [
              ['sme', ui.viewSme],
              ['all', ui.viewAll],
            ] as const
          ).map(([id, text]) => (
            <button
              key={id}
              type="button"
              className={`btn text-xs ${view === id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setView(id)}
            >
              {text}
            </button>
          ))}
        </div>
      </div>

      <div className="table-frame">
        <table className="feature-matrix">
          <thead>
            <tr className="border-b text-xs uppercase tracking-wide" style={{ borderColor: 'var(--cf-border)', background: 'var(--cf-surface)' }}>
              <th scope="col" className="px-3 py-3 font-semibold">{ui.feature}</th>
              <th scope="col" className="px-2 py-3 text-center font-semibold">{ui.free}</th>
              <th scope="col" className="px-2 py-3 text-center font-semibold">{ui.pro}</th>
              <th scope="col" className="bg-[rgba(255,140,56,0.08)] px-2 py-3 text-center font-semibold">{ui.business}</th>
              <th scope="col" className="bg-[rgba(255,140,56,0.14)] px-2 py-3 text-center font-semibold">{ui.enterprise}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(({ category, feature }) => {
              const rowKey = `${category.id}:${feature.id}`;
              const expanded = expandedId === rowKey;
              const detailId = `plan-detail-${category.id}-${feature.id}`;
              return (
                <Fragment key={rowKey}>
                  <tr
                    className="border-b align-top"
                    style={{ borderColor: 'var(--cf-border)' }}
                  >
                    <th scope="row" className="px-3 py-2.5">
                      <button
                        type="button"
                        className="group flex w-full cursor-pointer items-center justify-between gap-2 rounded text-left font-medium"
                        aria-expanded={expanded}
                        aria-controls={expanded ? detailId : undefined}
                        aria-describedby={expanded ? detailId : undefined}
                        onClick={() => setExpandedId(expanded ? null : rowKey)}
                      >
                        <span className="min-w-0">
                          <span className="block underline-offset-4 group-hover:underline">{label(feature.name, lang)}</span>
                          <span className="plan-category" aria-hidden="true">
                            <FeatureIcon name={categoryIcons[category.id] ?? 'boxes'} size={15} />
                            {label(category.title, lang)}
                          </span>
                        </span>
                        <svg aria-hidden="true" className="size-4 shrink-0 group-aria-expanded:rotate-180" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                          <path d="m4 6 4 4 4-4" />
                        </svg>
                      </button>
                    </th>
                    {(['free', 'pro', 'business', 'enterprise'] as const).map((tier) => {
                      const val = feature[tier];
                      const { symbol, className } = cellDisplay(val, lang);
                      const highlight = tier === 'business' || tier === 'enterprise';
                      return (
                        <td
                          key={tier}
                          className={`px-2 py-2.5 text-center ${highlight ? (tier === 'enterprise' ? 'bg-[rgba(255,140,56,0.06)]' : 'bg-[rgba(255,140,56,0.03)]') : ''}`}
                        >
                          <span className="plan-label" aria-hidden="true">{ui[tier]}</span>
                          <span className={className}>{symbol}</span>
                        </td>
                      );
                    })}
                  </tr>
                  {expanded ? (
                    <tr className="border-b" style={{ borderColor: 'var(--cf-border)' }}>
                      <td id={detailId} colSpan={5} className="text-sm leading-relaxed">
                        <p>{label(feature.explanation, lang)}</p>
                        {feature.note && <p className="text-muted mt-1 text-xs">{label(feature.note, lang)}</p>}
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
