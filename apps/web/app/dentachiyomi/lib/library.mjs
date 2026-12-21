const SORTS = {
  alphabetical: (a, b) => a.title.localeCompare(b.title),
  dateAdded: (a, b) => Number(a.inLibraryAt) - Number(b.inLibraryAt),
  unread: (a, b) => a.unreadCount - b.unreadCount,
  lastUpdated: (a, b) => Number(a.latestUploadedChapter?.uploadDate || 0) - Number(b.latestUploadedChapter?.uploadDate || 0),
};

export const SORT_LABELS = { alphabetical: 'Abjad', dateAdded: 'Tanggal ditambahkan', unread: 'Belum dibaca', lastUpdated: 'Pembaruan terakhir' };

// category: null = all, 0 = without category. unread/downloaded/completed: null = ignore.
export function viewLibrary(list, { category, q, unread = null, downloaded = null, completed = null, sort, desc }) {
  const needle = q.trim().toLowerCase();
  const wants = (flag, value) => flag === null || flag === value;
  const result = list.filter(manga => {
    const ids = manga.categories.nodes.map(node => node.id);
    return (category === null || (category === 0 ? !ids.length : ids.includes(category)))
      && manga.title.toLowerCase().includes(needle)
      && wants(unread, manga.unreadCount > 0)
      && wants(downloaded, manga.downloadCount > 0)
      && wants(completed, manga.status === 'COMPLETED');
  }).sort(SORTS[sort]);
  return desc ? result.reverse() : result;
}

// seconds: a function returning the item's epoch seconds.
export function groupByDay(items, seconds) {
  const groups = new Map();
  for (const item of items) {
    const day = new Date(Number(seconds(item)) * 1000).toDateString();
    if (!groups.has(day)) groups.set(day, { day, items: [] });
    groups.get(day).items.push(item);
  }
  return [...groups.values()];
}
