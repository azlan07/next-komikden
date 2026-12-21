'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getMangaList } from '../utils/api.js';
import { appendUnique, getCatalogParams, mangaIdOf, PAGE_SIZE } from '../utils/catalog.mjs';

const pending = { items: [], loading: true, error: null, offset: 0, hasMore: false };

export function useMangaData(queryString) {
  const [state, setState] = useState(null);
  const request = useRef(null);

  const load = useCallback(async (offset = 0) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setState(previous => ({
      ...(offset && previous?.query === queryString ? previous : pending),
      query: queryString,
      loading: true,
      error: null,
    }));

    const params = getCatalogParams(new URLSearchParams(queryString), offset);
    try {
      const response = await getMangaList(params, controller.signal);
      if (controller.signal.aborted) return;
      if (!Array.isArray(response.data)) throw new Error('Daftar komik tidak valid.');
      setState(previous => ({
        query: queryString,
        items: appendUnique(offset ? previous.items : [], response.data, mangaIdOf),
        offset,
        hasMore: params.type === 'komikcast'
          ? response.meta?.page < response.meta?.total_page
          : response.meta?.has_next === true,
        loading: false,
        error: null,
      }));
    } catch {
      if (!controller.signal.aborted) {
        setState(previous => ({
          ...previous, loading: false, error: 'Katalog gagal dimuat. Coba lagi.',
        }));
      }
    }
  }, [queryString]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => { if (active) load(); });
    return () => {
      active = false;
      request.current?.abort();
    };
  }, [load]);

  const current = state?.query === queryString ? state : pending;
  return {
    ...current,
    loadMore: () => load(current.offset + PAGE_SIZE),
    retry: () => load(current.items.length ? current.offset + PAGE_SIZE : 0),
  };
}
