'use client';

import { useEffect, useMemo, useState } from 'react';
import localforage from 'localforage';

export function useDownloads() {
  const [ids, setIds] = useState([]);
  const store = useMemo(() => localforage.createInstance({ name: 'komikden', storeName: 'downloads' }), []);

  useEffect(() => {
    let active = true;
    store.keys().then(keys => {
      if (active) setIds(previous => [...new Set([
        ...previous,
        ...keys.filter(key => key.startsWith('chapter_')).map(key => key.slice(8)),
      ])]);
    }).catch(() => {});
    return () => { active = false; };
  }, [store]);

  return {
    isDownloaded: id => !!id && ids.includes(String(id)),
    markAsDownloaded: id => { if (id) setIds(previous => [...new Set([...previous, String(id)])]); },
  };
}
