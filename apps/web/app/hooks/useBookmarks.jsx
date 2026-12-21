'use client';

import { updateBrowserStorage, useBrowserStorage } from './useBrowserStorage';

const key = 'komikden:bookmarks';

export function useBookmarks() {
  const bookmarks = useBrowserStorage(key);
  return {
    bookmarks,
    isBookmarked: mangaId => bookmarks.some(item => item.mangaId === mangaId),
    addBookmark: manga => ({ success: updateBrowserStorage(key, items => [
      { mangaId: manga.manga_id, title: manga.title, cover: manga.cover_image_url },
      ...items.filter(item => item.mangaId !== manga.manga_id),
    ]) }),
    removeBookmark: mangaId => ({ success: updateBrowserStorage(key, items => items.filter(item => item.mangaId !== mangaId)) }),
  };
}
