export const PAGE_SIZE = 24;
export const CHAPTERS_PER_PAGE = 20;

export function chapterWindow(chapters, requestedPage) {
  const loadedPages = Math.max(1, Math.ceil(chapters.length / CHAPTERS_PER_PAGE));
  const page = Math.max(1, Math.min(requestedPage, loadedPages));
  const start = (page - 1) * CHAPTERS_PER_PAGE;
  return { page, loadedPages, items: chapters.slice(start, start + CHAPTERS_PER_PAGE) };
}

export const sortOptions = {
  latest: ['Update terbaru', 'latest', 'desc'],
  popular: ['Paling populer', 'popularity', 'desc'],
  rating: ['Rating tertinggi', 'rating', 'desc'],
  title: ['Judul A–Z', 'title', 'asc'],
};

export const catalogKeys = ['type', 'status', 'format', 'subformat', 'min', 'genre', 'theme'];

export function getCatalogParams(query, offset = 0) {
  const search = query.get('q')?.trim();
  const type = query.get('type');
  if (type === 'komikcast') {
    return { type, page: offset / PAGE_SIZE + 1, page_size: PAGE_SIZE, ...(search && { q: search }) };
  }
  const sort = query.get('sort');
  const [, sortKey, sortOrder] = Object.hasOwn(sortOptions, sort) ? sortOptions[sort] : sortOptions.latest;
  const params = { sort: sortKey, sort_order: sortOrder, offset, limit: PAGE_SIZE };
  if (search) params.q = search;
  if (type === 'project' || type === 'mirror') params.type = type;
  for (const key of catalogKeys.slice(1)) {
    const value = query.get(key);
    if (value) params[key === 'min' ? 'min_chapters' : key] = value;
  }
  return params;
}

export function mangaIdOf(manga) {
  return manga?.manga_id || manga?.id;
}

export function chapterIdOf(chapter) {
  return chapter?.chapter_id || chapter?.id || chapter?._id;
}

export function appendUnique(previous, next, getId) {
  return Array.from(new Map([...previous, ...next].map(item => [getId(item), item])).values());
}

export function chapterImagesOf(chapter) {
  if (chapter?.is_komikcast && Array.isArray(chapter.images)) {
    return chapter.images.map((url, index) => ({
      url,
      index,
    }));
  }
  const { base_url: base, chapter: manifest } = chapter || {};
  if (!base || !manifest?.path || !Array.isArray(manifest.data)) return [];
  return manifest.data.map((filename, index) => ({
    filename,
    url: `${base.replace(/\/$/, '')}/${manifest.path.replace(/^\/+|\/+$/g, '')}/${filename}`,
    index,
  }));
}


export const seriesHref = id => `/comics/?id=${encodeURIComponent(id)}`;
export const chapterHref = (id, offline = false) => `/chapters/?id=${encodeURIComponent(id)}${offline ? '&offline=true' : ''}`;
