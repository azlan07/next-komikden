'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import localforage from 'localforage';

export const useDownloads = () => {
  const [downloadedChapters, setDownloadedChapters] = useState([]);

  const store = useMemo(() => localforage.createInstance({
    name: "komikden",
    storeName: "downloads"
  }), []);

  const getDownloadedChapters = useCallback(async () => {
    try {
      const ids = [];
      await store.iterate((value, key) => {
        if (key.startsWith('chapter_')) {
          ids.push(value.id);
        }
      });
      setDownloadedChapters(ids);
    } catch (e) {
      console.warn("Failed to read downloads store", e);
    }
  }, [store]);

  useEffect(() => {
    getDownloadedChapters();
  }, [getDownloadedChapters]);

  const isDownloaded = useCallback((chapterId) => {
    if (!chapterId) return false;
    return downloadedChapters.includes(chapterId.toString());
  }, [downloadedChapters]);

  const markAsDownloaded = useCallback((chapterId) => {
    if (!chapterId) return;
    setDownloadedChapters(prev => Array.from(new Set([...prev, chapterId.toString()])));
  }, []);

  return {
    isDownloaded,
    markAsDownloaded,
    refreshDownloads: getDownloadedChapters
  };
};
