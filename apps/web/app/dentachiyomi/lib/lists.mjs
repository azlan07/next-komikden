export function groupExtensions(list, { q, lang }) {
  const needle = q.trim().toLowerCase();
  const matches = list
    .filter(item => (!lang || item.lang === lang) && item.name.toLowerCase().includes(needle))
    .sort((a, b) => a.name.localeCompare(b.name));
  return {
    updates: matches.filter(item => item.isInstalled && item.hasUpdate),
    installed: matches.filter(item => item.isInstalled && !item.hasUpdate),
    available: matches.filter(item => !item.isInstalled),
  };
}

export function mergePage(current, next) {
  return [...new Map([...current, ...next].map(item => [item.id, item])).values()];
}

export function neighbors(chapters, id) {
  const ordered = [...chapters].sort((a, b) => a.sourceOrder - b.sourceOrder);
  const index = ordered.findIndex(chapter => chapter.id === id);
  if (index < 0) return { prev: null, next: null };
  return { prev: ordered[index - 1] || null, next: ordered[index + 1] || null };
}
