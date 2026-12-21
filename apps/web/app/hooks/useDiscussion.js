'use client';

import { useEffect, useRef, useState } from 'react';
import { createGuestReaction, getComments, getPageReactions, savePageReaction } from '../utils/api';
import { appendUnique } from '../utils/catalog.mjs';
import { COMMENT_LIMIT, DISCUSSION_ENABLED, discussionScope } from '../utils/discussion.mjs';

const guestKey = 'komikden-shinigami-reaction-guest';
let guestCredential;

function readGuest() {
  try { return localStorage.getItem(guestKey) || guestCredential; }
  catch { return guestCredential; }
}

function rememberGuest(value) {
  guestCredential = value;
  try {
    if (value) localStorage.setItem(guestKey, value);
    else localStorage.removeItem(guestKey);
  } catch {}
}

const emptyThread = { rows: [], total: null, more: false, loading: true, error: false };

export function useCommentThread(pageKey) {
  const [query, setQuery] = useState({ sort: '', offset: 0 });
  const [thread, setThread] = useState(emptyThread);

  useEffect(() => {
    const controller = new AbortController();
    getComments(pageKey, query.sort, query.offset, controller.signal).then(response => {
      if (controller.signal.aborted) return;
      const incoming = response.comments.filter(row => Number.isSafeInteger(row?.id) && Number.isSafeInteger(row.rid));
      setThread(previous => ({
        rows: appendUnique(query.offset ? previous.rows : [], incoming, row => row.id),
        total: response.roots_count,
        more: query.offset + COMMENT_LIMIT < response.roots_count,
        loading: false,
        error: false,
      }));
    }).catch(() => {
      if (!controller.signal.aborted) setThread(previous => ({ ...previous, loading: false, error: true }));
    });
    return () => controller.abort();
  }, [pageKey, query]);

  function request(sort, offset) {
    setThread(previous => offset ? { ...previous, loading: true, error: false } : emptyThread);
    setQuery({ sort, offset });
  }

  return {
    ...thread,
    sort: query.sort,
    setSort: sort => request(sort, 0),
    retry: () => request(query.sort, query.offset),
    loadMore: () => request(query.sort, query.offset + COMMENT_LIMIT),
  };
}

export default function useDiscussion(mangaId, chapterId) {
  const scope = discussionScope(mangaId, chapterId);
  const pageKey = scope?.pageKey;
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [loaded, setLoaded] = useState(null);
  const [pending, setPending] = useState(false);
  const [saveError, setSaveError] = useState('');
  const mutation = useRef(null);
  const opener = useRef(null);
  const data = loaded && loaded.pageKey === pageKey && loaded.attempt === loadAttempt ? loaded.data : undefined;

  useEffect(() => {
    if (!DISCUSSION_ENABLED || !pageKey || !enabled) return;
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      const guest = readGuest();
      try {
        return await getPageReactions(pageKey, guest, signal);
      } catch (error) {
        if (!guest || signal.aborted || error.status !== 401) throw error;
        if (readGuest() === guest) rememberGuest(null);
        return getPageReactions(pageKey, null, signal);
      }
    }
    load().then(result => {
      if (!signal.aborted) setLoaded({ pageKey, attempt: loadAttempt, data: result });
    }).catch(() => {
      if (!signal.aborted) setLoaded({ pageKey, attempt: loadAttempt, data: null });
    });
    return () => controller.abort();
  }, [pageKey, enabled, loadAttempt]);

  useEffect(() => () => { mutation.current?.abort(); }, [pageKey]);

  async function select(id) {
    if (!data || mutation.current) return;
    const reaction = data.my_reaction === id ? null : id;
    const controller = new AbortController();
    const { signal } = controller;
    mutation.current = controller;
    setPending(true);
    setSaveError('');
    try {
      let guest = readGuest();
      if (!guest) {
        guest = await createGuestReaction(signal);
        if (signal.aborted) return;
        rememberGuest(guest);
      }
      let result;
      try {
        result = await savePageReaction(pageKey, reaction, guest, signal);
      } catch (error) {
        if (error.status === 401 && readGuest() === guest) rememberGuest(null);
        throw error;
      }
      if (signal.aborted) return;
      setLoaded({ pageKey, attempt: loadAttempt, data: result });
      if (result.my_reaction !== reaction) setSaveError('Reaksi belum aktif untuk halaman ini.');
    } catch (error) {
      if (!signal.aborted) setSaveError(error.status === 429
        ? 'Terlalu banyak reaksi. Coba lagi nanti.'
        : 'Reaksi gagal disimpan. Coba lagi.');
    } finally {
      if (mutation.current === controller) {
        mutation.current = null;
        if (!signal.aborted) setPending(false);
      }
    }
  }

  function openComments(event) {
    if (!DISCUSSION_ENABLED) return;
    opener.current = event.currentTarget;
    setEnabled(true);
    setOpen(true);
  }

  function closeComments() {
    setOpen(false);
    opener.current?.focus({ preventScroll: true });
  }

  return {
    scope, open, openComments, closeComments, available: DISCUSSION_ENABLED,
    enableReactions: setEnabled,
    reactions: {
      data, enabled: DISCUSSION_ENABLED && enabled, pending, saveError, select,
      retry: () => setLoadAttempt(attempt => attempt + 1),
    },
  };
}
