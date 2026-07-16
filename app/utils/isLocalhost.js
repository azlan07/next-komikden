'use client';

import { useState, useEffect } from 'react';

/**
 * Plain function — safe for async/non-rendering contexts (api.jsx).
 * Returns false during SSR.
 */
export function isLocalhost() {
  if (typeof window === 'undefined') return false;
  return window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
}

/**
 * React hook — safe for rendering (avoids SSR hydration mismatch).
 * Returns false initially, updates after hydration.
 */
export function useIsLocalhost() {
  const [isLocal, setIsLocal] = useState(false);

  useEffect(() => {
    setIsLocal(
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    );
  }, []);

  return isLocal;
}
