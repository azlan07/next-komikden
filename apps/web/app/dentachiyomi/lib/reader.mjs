export const MODES = {
  webtoon: 'Webtoon',
  continuousVertical: 'Vertikal menerus',
  singleVertical: 'Vertikal per halaman',
  singleHorizontalLTR: 'Kiri ke kanan',
  singleHorizontalRTL: 'Kanan ke kiri',
  continuousHorizontalLTR: 'Menerus kiri ke kanan',
  continuousHorizontalRTL: 'Menerus kanan ke kiri',
};

export const LAYOUTS = { rightAndLeft: 'Kanan dan kiri', lShaped: 'Bentuk L', edge: 'Tepi', kindlish: 'Kindle', disabled: 'Nonaktif' };

// x and y are fractions of the viewport.
export function tapAction(layout, x, y, invert = false) {
  const column = x < 1 / 3 ? 0 : x < 2 / 3 ? 1 : 2;
  const row = y < 1 / 3 ? 0 : y < 2 / 3 ? 1 : 2;
  const side = [ 'prev', null, 'next' ][column];
  let action = null;
  if (layout === 'rightAndLeft') action = side;
  else if (layout === 'lShaped') action = row === 0 ? 'prev' : row === 2 ? 'next' : side;
  else if (layout === 'kindlish') action = row === 0 ? null : column === 0 ? 'prev' : 'next';
  else if (layout === 'edge') action = column !== 1 ? 'next' : row === 2 ? 'prev' : null;
  if (!action || !invert) return action;
  return action === 'next' ? 'prev' : 'next';
}

// Returns the new page index, or 'prev' / 'next' to move to another chapter.
export function stepPage(index, delta, total) {
  const target = index + delta;
  return target < 0 ? 'prev' : target >= total ? 'next' : target;
}
