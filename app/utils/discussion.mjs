export const COMMENT_LIMIT = 20;
export const DISCUSSION_ENABLED = process.env.NEXT_PUBLIC_SHINIGAMI_DISCUSSION_ENABLED === 'true';

export const REACTIONS = [
  { id: 1, label: 'Upvote', artwork: 'upvote-BkbCRSLb.png' },
  { id: 2, label: 'My Bini', artwork: 'my-bini-DxAjf5-Z.png' },
  { id: 3, label: 'Ngakak', artwork: 'ngakak-Bjr3JP6h.png' },
  { id: 4, label: 'Marah', artwork: 'marah-BJnoN9iI.png' },
  { id: 5, label: 'Peak', artwork: 'peak-BUNcuvBQ.png' },
  { id: 6, label: 'Sedih', artwork: 'sedih-C9j_YRTS.png' },
];

export function discussionScope(mangaId, chapterId) {
  if (!mangaId || mangaId.startsWith('komikcast-')) return null;
  return {
    pageKey: chapterId ? `manga:${mangaId}:chapter:${chapterId}` : `manga:${mangaId}`,
    sourceHref: chapterId
      ? `https://s1.shinigami.mx/chapter/${encodeURIComponent(chapterId)}#mode=strip`
      : `https://s1.shinigami.mx/series/${encodeURIComponent(mangaId)}`,
  };
}

export function commentThreads(rows) {
  const threads = new Map();
  const replies = new Map();
  for (const row of rows) {
    if (row.rid === 0) threads.set(row.id, row);
    else {
      const list = replies.get(row.rid) ?? [];
      list.push(row);
      replies.set(row.rid, list);
    }
  }
  return [...threads.values()].map(root => ({ root, replies: replies.get(root.id) ?? [] }));
}
