'use client';

import { useSyncExternalStore } from 'react';

const storageEvent = 'komikden:storage';
const fallback = '[]';

function subscribe(listener) {
  window.addEventListener('storage', listener);
  window.addEventListener(storageEvent, listener);
  return () => {
    window.removeEventListener('storage', listener);
    window.removeEventListener(storageEvent, listener);
  };
}

function getSnapshot(key) {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
}

function parseList(snapshot) {
  try {
    const decoded = JSON.parse(snapshot);
    return Array.isArray(decoded) ? decoded : [];
  } catch {
    return [];
  }
}

export function useBrowserStorage(key) {
  const snapshot = useSyncExternalStore(subscribe, () => getSnapshot(key), () => fallback);
  return parseList(snapshot);
}

export function updateBrowserStorage(key, update) {
  try {
    localStorage.setItem(key, JSON.stringify(update(parseList(getSnapshot(key)))));
    window.dispatchEvent(new Event(storageEvent));
    return true;
  } catch {
    return false;
  }
}
