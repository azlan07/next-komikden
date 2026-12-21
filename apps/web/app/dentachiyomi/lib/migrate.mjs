// Chapters without a number (-1) cannot be matched across sources.
export function matchChapters(from, to) {
  const numbers = key => new Set(from.filter(chapter => chapter[key] && chapter.chapterNumber >= 0).map(chapter => chapter.chapterNumber));
  const read = numbers('isRead');
  const bookmarked = numbers('isBookmarked');
  return {
    read: to.filter(chapter => read.has(chapter.chapterNumber)).map(chapter => chapter.id),
    bookmarked: to.filter(chapter => bookmarked.has(chapter.chapterNumber)).map(chapter => chapter.id),
  };
}
