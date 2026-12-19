const SHELL_CACHE = 'komikden-shell-v9';
const ASSET_CACHE = 'komikden-assets-v9';
const OFFLINE_READERS = 'komikden-offline-readers-v1';
const SHELLS = new Set(['/', '/downloads/', '/favorit/']);
const SHELL_ASSETS = new Set(['/offline.html', '/icons/komikden.svg?v=3', '/theme.css', '/theme.js']);
const MAX_STATIC_ASSETS = 120;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await cache.addAll([...SHELLS, ...SHELL_ASSETS]);
    // Shell pages need their scripts and styles to work offline on the first visit.
    const chunks = new Set();
    for (const path of SHELLS) {
      const html = await (await cache.match(path)).text();
      for (const [asset] of html.matchAll(/\/_next\/static\/[^"'\s\\]+\.(?:js|css)/g)) chunks.add(asset);
    }
    await cache.addAll([...chunks]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const active = new Set([SHELL_CACHE, ASSET_CACHE, OFFLINE_READERS]);
    for (const name of await caches.keys()) {
      if (name.startsWith('komikden-') && !active.has(name)) await caches.delete(name);
    }
    // Start the page request while the worker is still booting.
    await self.registration.navigationPreload?.enable();
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(navigate(event, url));
  } else if (SHELL_ASSETS.has(url.pathname + url.search)) {
    event.respondWith(freshShellAsset(request));
  } else if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(loadAsset(request, event));
  }
});

// These URLs have no content hash, so a cached copy is only the offline fallback.
async function freshShellAsset(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request, { cache: 'no-cache' });
    if (response.ok) await cache.put(request, response.clone()).catch(() => {});
    return response;
  } catch {
    return (await cache.match(request)) || Response.error();
  }
}

async function savedPage(url, request) {
  if (url.pathname === '/chapters/' && url.searchParams.get('offline') === 'true') {
    return caches.match(request.url, { cacheName: OFFLINE_READERS, ignoreVary: true });
  }
  if (!SHELLS.has(url.pathname)) return;
  return await caches.match(url.pathname, { cacheName: OFFLINE_READERS, ignoreVary: true })
    || caches.match(url.pathname, { cacheName: SHELL_CACHE, ignoreVary: true });
}

async function navigate(event, url) {
  const { request } = event;
  const network = (async () => {
    const response = await event.preloadResponse || await fetch(request);
    if (response.ok && SHELLS.has(url.pathname)) {
      const cache = await caches.open(SHELL_CACHE);
      await cache.put(url.pathname, response.clone()).catch(() => {});
    }
    return response;
  })();
  event.waitUntil(network.catch(() => {}));

  const saved = await savedPage(url, request);
  if (!saved) return network.catch(() => caches.match('/offline.html', { cacheName: SHELL_CACHE }));
  // A connection that hangs must not leave the installed app on a blank screen.
  const slow = new Promise(resolve => setTimeout(resolve, 4000, saved));
  return Promise.race([network, slow]).catch(() => saved);
}

async function loadAsset(request, event) {
  const cache = await caches.open(ASSET_CACHE);
  const cached = await cache.match(request)
    || await caches.match(request, { cacheName: SHELL_CACHE, ignoreVary: true })
    || await caches.match(request, { cacheName: OFFLINE_READERS });
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) event.waitUntil((async () => {
    await cache.put(request, response.clone());
    const keys = await cache.keys();
    await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_STATIC_ASSETS)).map(key => cache.delete(key)));
  })().catch(() => {}));
  return response;
}
