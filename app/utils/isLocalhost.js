'use client';

import { useSyncExternalStore } from 'react';

export function isLocalhost() {
  return typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname);
}

const subscribe = () => () => {};
const serverSnapshot = () => false;
export function useIsLocalhost() {
  return useSyncExternalStore(subscribe, isLocalhost, serverSnapshot);
}
