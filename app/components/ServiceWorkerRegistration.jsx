'use client';

import { useEffect } from 'react';

export default function ServiceWorkerRegistration() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js').catch(error => {
      if (process.env.NODE_ENV === 'development') console.warn('Service worker gagal didaftarkan.', error);
    });
  }, []);

  return null;
}
