'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getChapterList, getMangaDetail } from '../utils/api.js';
import { appendUnique, chapterIdOf } from '../utils/catalog.mjs';
import { isKomikcast } from '../utils/comicDisplay.js';

const pending = { chapters: [], loading: true, error: null, next: null, hasMore: false };

export default function useComicsData(mangaId, sortOrder) {
  const [details, setDetails] = useState(null);
  const [version, setVersion] = useState(0);
  const [state, setState] = useState(null);
  const chapterRequest = useRef(null);
  const query = `${mangaId}:${sortOrder}`;
  const local = isKomikcast(mangaId);

  useEffect(() => {
    const controller = new AbortController();
    const options = local
      ? { page: 1, page_size: 1, sort_order: 'asc' }
      : { limit: 1, sort_by: 'chapter_number', sort_order: 'asc' };

    getMangaDetail(mangaId, controller.signal).then(
      ({ data }) => {
        if (!controller.signal.aborted) setDetails(previous => ({
          ...(previous?.mangaId === mangaId ? previous : {}),
          mangaId,
          manga: data || null,
          error: data ? null : 'Detail komik tidak tersedia.',
        }));
      },
      () => {
        if (!controller.signal.aborted) setDetails({ mangaId, error: 'Detail komik gagal dimuat.' });
      },
    );
    getChapterList(mangaId, options, controller.signal).then(({ data }) => {
      if (!controller.signal.aborted && data?.[0]) {
        setDetails(previous => ({ ...(previous?.mangaId === mangaId ? previous : { mangaId }), first: data[0] }));
      }
    }).catch(() => {});
    return () => controller.abort();
  }, [mangaId, local, version]);

  const load = useCallback(async (next) => {
    chapterRequest.current?.abort();
    const controller = new AbortController();
    chapterRequest.current = controller;
    setState(previous => ({
      ...(next && previous?.query === query ? previous : pending),
      query, loading: true, error: null,
    }));
    const sort = { sort_by: 'chapter_number', sort_order: sortOrder };
    const params = local
      ? { ...sort, page: next || 1, page_size: 100 }
      : { ...sort, limit: 100, ...(next && { cursor: next }) };
    try {
      const { data, meta } = await getChapterList(mangaId, params, controller.signal);
      if (controller.signal.aborted) return;
      if (!Array.isArray(data)) throw new Error('Daftar chapter tidak valid.');
      const token = local ? (meta?.page < meta?.total_page ? meta.page + 1 : null) : (meta?.has_next ? meta.next_cursor : null);
      setState(previous => ({
        query,
        chapters: appendUnique(next ? previous.chapters : [], data, chapterIdOf),
        loading: false,
        error: null,
        next: token,
        hasMore: Boolean(token),
      }));
    } catch {
      if (!controller.signal.aborted) setState(previous => ({
        ...previous, loading: false, error: 'Daftar chapter gagal dimuat.',
      }));
    }
  }, [mangaId, sortOrder, local, query]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => { if (active) load(); });
    return () => {
      active = false;
      chapterRequest.current?.abort();
    };
  }, [load, version]);

  const detail = details?.mangaId === mangaId ? details : {};
  const current = state?.query === query ? state : pending;
  return {
    ...current,
    manga: detail.manga,
    mangaError: detail.error,
    first: detail.first,
    loadMore: () => load(current.next),
    retryList: () => load(current.chapters.length ? current.next : undefined),
    retryDetails: () => setVersion(value => value + 1),
  };
}
