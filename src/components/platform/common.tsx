import { useEffect, useState } from 'react';
import { docUrl, type docs } from '../../data/platform';

export function useLang() {
  const [lang, setLang] = useState<'vi' | 'en'>('vi');
  useEffect(() => {
    const sync = () => setLang(document.documentElement.dataset.lang === 'vi' ? 'vi' : 'en');
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
    return () => observer.disconnect();
  }, []);
  return lang;
}

const shapes = {
  person: 'M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2 M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  shield: 'M12 2 3 6v5q0 7 9 11 9-4 9-11V6z M8 12l3 3 5-6',
  worker: 'm14 2-11 12h8l-1 8 11-12h-8z',
  database: 'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
  route: 'M3 6h7q2 0 2 2v8q0 2 2 2h7m-4-4 4 4-4 4M12 11V8q0-2 2-2h7m-4-4 4 4-4 4',
  ai: 'm11 3 2.2 6.8L20 12l-6.8 2.2L11 21l-2.2-6.8L2 12l6.8-2.2z M19 2v5m-2.5-2.5h5',
  queue: 'M3 5h18M3 12h18M3 19h14M6 3v4M14 10v4M8 17v4',
  cloud: 'M7 19a5 5 0 0 1-1-10 7 7 0 0 1 13 1 4.5 4.5 0 0 1-1 9z',
  check: 'm4 12 5 5L21 5',
  reset: 'M4 12a8 8 0 1 1 2 5M4 5v7h7',
};
export type IconName = keyof typeof shapes;
export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={shapes[name]} />
    </svg>
  );
}
export function Sources({ names }: { names: (keyof typeof docs)[] }) {
  const lang = useLang();
  return (
    <div className="lab-sources">
      <b>{lang === 'vi' ? 'Tài liệu đối chiếu' : 'References'}</b>
      {[...new Set(names)].map((name) => (
        <a key={name} target="_blank" rel="noopener noreferrer" href={docUrl(name)}>
          {name} ↗
        </a>
      ))}
    </div>
  );
}
