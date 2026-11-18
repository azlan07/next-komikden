'use client';

import { useEffect, useState } from 'react';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';

export default function PwaInstallButton() {
  const [installEvent, setInstallEvent] = useState(null);

  useEffect(() => {
    const handlePrompt = event => {
      event.preventDefault();
      setInstallEvent(event);
    };
    const clear = () => setInstallEvent(null);
    window.addEventListener('beforeinstallprompt', handlePrompt);
    window.addEventListener('appinstalled', clear);
    return () => {
      window.removeEventListener('beforeinstallprompt', handlePrompt);
      window.removeEventListener('appinstalled', clear);
    };
  }, []);

  if (!installEvent) return null;
  return (
    <button className="kd-button kd-install" type="button" aria-label="Pasang aplikasi KomikDen" onClick={() => {
      setInstallEvent(null);
      installEvent.prompt().catch(() => {});
    }}>
      <ArrowDownTrayIcon aria-hidden="true" /><span>Pasang aplikasi</span>
    </button>
  );
}
