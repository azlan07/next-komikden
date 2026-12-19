'use client';

import { useEffect, useState } from 'react';
import { getChapterDetail, getChapterList, getMangaDetail } from '../utils/api.js';
import { chapterIdOf, chapterImagesOf } from '../utils/catalog.mjs';
import { isKomikcast } from '../utils/comicDisplay.js';

const empty = { chapter: null, manga: null, images: [], list: [], loading: true, error: null };

async function loadOffline(chapterId, urls) {
  const { default: localforage } = await import('localforage');
  const store = localforage.createInstance({ name: 'komikden', storeName: 'downloads' });
  const saved = await store.getItem(`chapter_${chapterId}`);
  if (!saved) throw new Error('Unduhan chapter tidak ditemukan.');
  const list = [];
  await store.iterate((item, key) => {
    if (key.startsWith('chapter_') && item.mangaId === saved.mangaId) {
      list.push({ id: item.id, chapter_number: item.chapterNumber, title: item.chapterTitle });
    }
  });
  list.sort((a, b) => b.chapter_number - a.chapter_number);
  return {
    chapter: { id: saved.id, manga_id: saved.mangaId, chapter_number: saved.chapterNumber, title: saved.chapterTitle },
    manga: { id: saved.mangaId, title: saved.mangaTitle },
    images: (saved.images || []).map((image, index) => {
      if (typeof image === 'string') return { url: image, index };
      const url = URL.createObjectURL(image);
      urls.push(url);
      return { url, index };
    }),
    list, loading: false, error: null,
  };
}

export function useChapterData(chapterId, offline) {
  const [state, setState] = useState(empty);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const urls = [];
    const set = updater => {
      if (!signal.aborted) setState(updater);
    };
    const run = async () => {
      if (offline) {
        set(await loadOffline(chapterId, urls));
        if (signal.aborted) urls.forEach(url => URL.revokeObjectURL(url));
        return;
      }
      const { data: chapter } = await getChapterDetail(chapterId, signal);
      if (!chapter?.manga_id) throw new Error('Chapter tidak tersedia.');
      const images = chapterImagesOf(chapter);
      set({ ...empty, chapter, images, loading: false });

      const sort = { sort_by: 'chapter_number', sort_order: 'desc' };
      const listParams = isKomikcast(chapter.manga_id) ? { ...sort, page_size: 2000 } : { ...sort, limit: 2000 };
      getMangaDetail(chapter.manga_id, signal).then(({ data }) => {
        set(previous => ({ ...previous, manga: data }));
      }).catch(() => {});
      getChapterList(chapter.manga_id, listParams, signal).then(({ data }) => {
        if (Array.isArray(data)) set(previous => ({ ...previous, list: data }));
      }).catch(() => set(previous => ({ ...previous, listError: true })));
    };

    run().catch(() => set({ ...empty, loading: false, error: offline
      ? 'Unduhan chapter tidak ditemukan.'
      : 'Chapter gagal dimuat. Coba lagi.' }));
    return () => {
      controller.abort();
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [chapterId, offline, version]);

  const index = state.list.findIndex(chapter => chapterIdOf(chapter) === chapterId);
  const { chapter } = state;
  const fromList = offline || isKomikcast(chapter?.manga_id);
  const previous = fromList
    ? (index >= 0 ? state.list[index + 1] : null)
    : chapter?.prev_chapter_id && { chapter_id: chapter.prev_chapter_id, chapter_number: chapter.prev_chapter_number };
  const next = fromList
    ? (index > 0 ? state.list[index - 1] : null)
    : chapter?.next_chapter_id && { chapter_id: chapter.next_chapter_id, chapter_number: chapter.next_chapter_number };
  return { ...state, previous, next, retry: () => { setState(empty); setVersion(value => value + 1); } };
}
