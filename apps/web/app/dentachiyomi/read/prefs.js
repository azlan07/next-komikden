const KEY = 'dentachiyomi.reader';
const DEFAULTS = { mode: 'webtoon', layout: 'rightAndLeft', invert: false, padding: 0, manga: {} };

export function loadPrefs() {
  try {
    return { ...DEFAULTS, ...JSON.parse(window.localStorage.getItem(KEY)) };
  } catch {
    return { ...DEFAULTS };
  }
}

export function savePrefs(prefs) {
  window.localStorage.setItem(KEY, JSON.stringify(prefs));
}
