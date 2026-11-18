'use client';

import { useCallback } from 'react';
import { updateBrowserStorage, useBrowserStorage } from './useBrowserStorage';

const key = 'komikden:read-chapters';

export function useReadChapters() {
  const read = useBrowserStorage(key);
  const markChapterAsRead = useCallback(id => {
    if (!id) return;
    updateBrowserStorage(key, items => items.includes(id) ? items : [id, ...items].slice(0, 3000));
  }, []);
  return { isChapterRead: id => read.includes(id), markChapterAsRead };
}
