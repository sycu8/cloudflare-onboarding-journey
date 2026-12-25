import { migration, providers, phases, stages, clouds } from './migration';
import type { Config } from './architecture';
import { Icon } from './common';

export default function Migration({
  config,
  change,
  lang,
}: {
  config: Config;
  change: (next: Config) => void;
  lang: 'vi' | 'en';
}) {
  const vi = lang === 'vi';
  const view = migration(config, lang);
  return (
    <section className="lab-box migration">
      <h2>{vi ? 'Ứng dụng đang chạy ở đâu?' : 'Where does your app run?'}</h2>
      <p className="minor">
        {vi
          ? 'Chọn hạ tầng hiện tại để thử đổi đường đi của yêu cầu. Sơ đồ bên dưới mô tả chi tiết phần xử lý trên Cloudflare.'
          : 'Choose a provider to explore the traffic switch. The detailed design below shows processing on Cloudflare.'}
      </p>
      <div className="lab-switch">
        <button
          aria-pressed={!config.cloud}
          onClick={() => change({ sector: config.sector, enabled: config.enabled })}
        >
          {vi ? 'Bỏ qua' : 'Skip'}
        </button>
        {providers.map((cloud) => (
          <button
            key={cloud}
            data-cloud={cloud}
            aria-pressed={cloud === config.cloud}
            onClick={() => change({ ...config, cloud, phase: 'current' })}
          >
            {clouds[cloud].name}
          </button>
        ))}
      </div>
      {view && (
        <>
          <div className="lab-switch">
            {stages.map((phase, i) => (
              <button
                key={phase}
                data-phase={phase}
                aria-pressed={phase === config.phase}
                onClick={() => change({ ...config, phase })}
              >
                {i + 1}. {phases[phase][lang]}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            <div className="network">
              {view.routes.map((row) => (
                <ol key={row[0]} className="cloud-path">
                  {row.map((step, i) => (
                    <li key={step} className={step === 'Cloudflare' ? 'edge' : ''}>
                      <Icon
                        name={
                          !i
                            ? 'person'
                            : step === 'Cloudflare'
                              ? 'shield'
                              : i === row.length - 1
                                ? 'cloud'
                                : 'route'
                        }
                      />
                      {step}
                    </li>
                  ))}
                </ol>
              ))}
            </div>
            <div className="lab-note">
              <b>
                {view.c.name} · {phases[config.phase ?? 'current'][lang]}
              </b>
              <p>{view.note}</p>
            </div>
            <p>{view.c.note[lang]}</p>
            <p className="minor">
              {view.checks[0]} <a href={view.c.url}>{view.c.edge} ↗</a> ·{' '}
              <a href={view.link}>
                {config.enabled.includes('private') ? 'Cloudflare Tunnel' : 'Full (strict)'} ↗
              </a>
            </p>
          </div>
        </>
      )}
    </section>
  );
}
