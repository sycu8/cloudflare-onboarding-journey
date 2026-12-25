import { useEffect, useMemo, useState } from 'react';
import { getStoredLanguage } from '../../i18n/storage';
import type { Language, LocalizedString } from '../../i18n/types';

const KEY = 'cfhub_selected_path';

type Option = {
  id: string;
  label: LocalizedString;
  href: string;
};

const OPTIONS: Option[] = [
  {
    id: 'faster-safer-site',
    label: {
      vi: 'Tăng tốc và bảo vệ website',
      en: 'Speed up and secure my site',
    },
    href: '/tracks/application-services',
  },
  {
    id: 'secure-api',
    label: { vi: 'Bảo vệ API', en: 'My API needs protection' , km: 'My API needs protection' },
    href: '/use-cases/secure-api',
  },
  {
    id: 'build-app',
    label: { vi: 'Triển khai ứng dụng', en: 'I want to build and deploy an app' , km: 'I want to build and deploy an app' },
    href: '/tracks/developer-platform',
  },
  {
    id: 'replace-vpn',
    label: { vi: 'Thay thế VPN', en: 'I want to replace VPN' , km: 'I want to replace VPN' },
    href: '/use-cases/replace-vpn',
  },
  {
    id: 'secure-remote-users',
    label: { vi: 'Bảo vệ truy cập từ xa', en: 'I want to secure remote users' , km: 'I want to secure remote users' },
    href: '/use-cases/secure-remote-users',
  },
  {
    id: 'not-sure',
    label: { vi: 'Tôi chưa biết bắt đầu từ đâu', en: 'I am not sure where to start' , km: 'I am not sure where to start' },
    href: '/checklists/beginner-cloudflare-checklist',
  },
];

export default function PathSelector() {
  const [lang, setLang] = useState<Language>('vi');

  useEffect(() => {
    setLang(getStoredLanguage());
  }, []);

  const ui = useMemo(() => {
    return lang === 'en'
      ? {
          title: 'Pick your starting point',
          hint: 'Choose one. We’ll remember it on this device.',
        }
      : {
          title: 'Chọn điểm bắt đầu',
          hint: 'Chọn việc bạn muốn làm. Trình duyệt sẽ ghi nhớ lựa chọn này.',
        };
  }, [lang]);

  function onPick(o: Option) {
    try {
      localStorage.setItem(KEY, o.id);
    } catch {}
    window.location.href = o.href;
  }

  return (
    <div className="card">
      <div className="text-lg font-semibold">{ui.title}</div>
      <div className="text-muted mt-1 text-sm">{ui.hint}</div>
      <div className="mt-4 grid gap-2">
        {OPTIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            className="btn btn-secondary w-full justify-between rounded-2xl text-left"
            onClick={() => onPick(o)}
          >
            <span className="lang-vi">{o.label.vi}</span>
            <span className="lang-en">{o.label.en}</span>
            <span className="lang-km">{o.label.en}</span>
            <span aria-hidden="true" className="text-muted opacity-60">
              →
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

