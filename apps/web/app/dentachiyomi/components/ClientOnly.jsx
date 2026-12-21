'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

// For pages whose first render reads localStorage.
export default function ClientOnly({ children }) {
  return useSyncExternalStore(subscribe, () => true, () => false) ? children : null;
}
