const SHELL_CACHE = 'komikden-shell-v6';
const ASSET_CACHE = 'komikden-assets-v6';
const OFFLINE_READERS = 'komikden-offline-readers-v1';
const SHELLS = new Set(['/', '/downloads/']);
const SHELL_ASSETS = new Set(['/offline.html', '/icons/komikden.svg', '/icons/komikden.svg?v=2', '/theme.css', '/theme.js']);
const MAX_STATIC_ASSETS = 120;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await cache.addAll([...SHELLS, ...SHELL_ASSETS]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const active = new Set([SHELL_CACHE, ASSET_CACHE, OFFLINE_READERS]);
    for (const name of await caches.keys()) {
      if (name.startsWith('komikden-') && !active.has(name)) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(navigate(request, url));
  } else if (SHELL_ASSETS.has(url.pathname + url.search)) {
    event.respondWith(caches.match(request, { cacheName: SHELL_CACHE }).then(cached => cached || fetch(request)));
  } else if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(loadAsset(request, event));
  }
});

async function navigate(request, url) {
  try {
    const response = await fetch(request);
    if (response.ok && SHELLS.has(url.pathname)) {
      await caches.open(SHELL_CACHE).then(cache => cache.put(url.pathname, response.clone())).catch(() => {});
    }
    return response;
  } catch {
    if (url.pathname === '/chapters/' && url.searchParams.get('offline') === 'true') {
      const saved = await caches.match(request.url, { cacheName: OFFLINE_READERS, ignoreVary: true });
      if (saved) return saved;
    }
    if (SHELLS.has(url.pathname)) {
      const saved = await caches.match(url.pathname, { cacheName: OFFLINE_READERS, ignoreVary: true }) ||
        await caches.match(url.pathname, { cacheName: SHELL_CACHE, ignoreVary: true });
      if (saved) return saved;
    }
    return caches.match('/offline.html', { cacheName: SHELL_CACHE });
  }
}

async function loadAsset(request, event) {
  const cache = await caches.open(ASSET_CACHE);
  const cached = await cache.match(request) || await caches.match(request, { cacheName: OFFLINE_READERS });
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) event.waitUntil((async () => {
    await cache.put(request, response.clone());
    const keys = await cache.keys();
    await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_STATIC_ASSETS)).map(key => cache.delete(key)));
  })().catch(() => {}));
  return response;
}
