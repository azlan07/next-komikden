'use client';

import { useEffect } from 'react';

export default function usePoll(active, callback, interval = 2000) {
  useEffect(() => {
    if (!active) return undefined;
    const timer = setInterval(callback, interval);
    return () => clearInterval(timer);
  }, [active, callback, interval]);
}
