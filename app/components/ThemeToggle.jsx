'use client';

import { useSyncExternalStore } from 'react';
import { MoonIcon, SunIcon } from '@heroicons/react/24/outline';

function subscribe(listener) {
  window.addEventListener('komikden:theme-changed', listener);
  return () => window.removeEventListener('komikden:theme-changed', listener);
}

const readDark = () => document.documentElement.dataset.theme !== 'light';
const serverDark = () => true;

export default function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, readDark, serverDark);
  return (
    <button className="kd-button kd-icon kd-theme-toggle" type="button" aria-label="Mode gelap"
      aria-pressed={dark} title={dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
      onClick={() => window.dispatchEvent(new Event('komikden:toggle-theme'))}>
      <SunIcon aria-hidden="true" className="kd-theme-sun" />
      <MoonIcon aria-hidden="true" className="kd-theme-moon" />
    </button>
  );
}
