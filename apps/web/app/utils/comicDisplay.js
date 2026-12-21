const compact = new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 });
const dateLabel = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' });
const relative = new Intl.RelativeTimeFormat('id-ID', { numeric: 'auto' });

export const formatStat = value => value == null || value === '' || !Number.isFinite(Number(value)) ? '—' : compact.format(Number(value));

export function formatUpdate(value) {
  if (!value || !Number.isFinite(Date.parse(value))) return '';
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(value)) / 60000));
  if (!minutes) return 'Baru saja';
  if (minutes < 60) return relative.format(-minutes, 'minute');
  if (minutes < 1440) return relative.format(-Math.floor(minutes / 60), 'hour');
  return dateLabel.format(new Date(value));
}

export const statusLabel = status => ({ 1: 'Ongoing', 2: 'Tamat', 3: 'Hiatus' })[status];
export const coverOf = manga => manga?.cover_portrait_url || manga?.cover_image_url;
export const formatOf = manga => manga?.taxonomy?.Format?.[0]?.name || manga?.format;
export const isKomikcast = id => typeof id === 'string' && id.startsWith('komikcast-');

export function plainText(value) {
  if (typeof value !== 'string') return '';
  // Only real tags: titles such as <The Great Demon> are part of the text.
  return value.replace(/<\/?(p|br|b|i|em|strong|span|div|ul|ol|li)(\s[^>]*)?\/?>/g, '').replace(/&(?:#x20|#32|nbsp);/gi, ' ')
    .replace(/&amp;/g, '&').replace(/&#(?:39|x27);/gi, "'").replace(/&quot;/g, '"').trim();
}
