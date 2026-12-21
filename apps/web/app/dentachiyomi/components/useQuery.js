'use client';

import { useCallback, useEffect, useState } from 'react';
import { gql } from '../lib/client.mjs';

// Pass a null query to stay idle. Variables must be plain JSON.
export default function useQuery(query, variables) {
  const key = query ? JSON.stringify([query, variables]) : null;
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({});

  useEffect(() => {
    if (!key) return undefined;
    const controller = new AbortController();
    const [text, values] = JSON.parse(key);
    gql(text, values, { signal: controller.signal }).then(
      data => { if (!controller.signal.aborted) setResult({ key, data }); },
      error => { if (!controller.signal.aborted) setResult(previous => ({ key, data: previous.key === key ? previous.data : undefined, error })); },
    );
    return () => controller.abort();
  }, [key, attempt]);

  const reload = useCallback(() => setAttempt(value => value + 1), []);
  const current = result.key === key ? result : {};
  return { data: current.data, error: current.error, loading: Boolean(key) && !current.data && !current.error, reload };
}
