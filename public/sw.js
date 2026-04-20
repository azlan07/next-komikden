// Service Worker for KomikDen PWA
const CACHE_NAME = 'komikden-v2';
const STATIC_CACHE = 'komikden-static-v2';
const DYNAMIC_CACHE = 'komikden-dynamic-v2';
const IMAGE_CACHE = 'komikden-images-v2';

// Pages to pre-cache so they're available offline
const STATIC_ASSETS = [
    '/',
    '/downloads',
    '/manifest.json',
    '/favicon.ico',
    '/icons/icon-192x192.png',
    '/icons/icon-512x512.png',
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
    console.log('[SW] Installing Service Worker...');
    event.waitUntil(
        caches.open(STATIC_CACHE).then((cache) => {
            console.log('[SW] Caching static assets');
            return cache.addAll(STATIC_ASSETS);
        })
    );
    // Activate immediately
    self.skipWaiting();
});

// Activate event - clean old caches
self.addEventListener('activate', (event) => {
    console.log('[SW] Activating Service Worker...');
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cache) => {
                    if (
                        cache !== STATIC_CACHE &&
                        cache !== DYNAMIC_CACHE &&
                        cache !== IMAGE_CACHE
                    ) {
                        console.log('[SW] Deleting old cache:', cache);
                        return caches.delete(cache);
                    }
                })
            );
        })
    );
    // Take control of all pages immediately
    self.clients.claim();
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }

    // Skip chrome-extension and other non-http(s) requests
    if (!url.protocol.startsWith('http')) {
        return;
    }

    // Handle API requests - Network first, with cache fallback
    if (url.pathname.startsWith('/api/')) {
        event.respondWith(networkFirst(request, DYNAMIC_CACHE));
        return;
    }

    // Handle image requests - Cache first with network fallback
    if (
        request.destination === 'image' ||
        url.pathname.match(/\.(png|jpg|jpeg|gif|webp|svg|avif)$/i)
    ) {
        event.respondWith(cacheFirst(request, IMAGE_CACHE));
        return;
    }

    // Handle navigation to /downloads and /chapters/* → offline fallback from cache
    if (request.mode === 'navigate') {
        event.respondWith(navigationWithOfflineFallback(request));
        return;
    }

    // Handle other requests - Stale-while-revalidate
    event.respondWith(staleWhileRevalidate(request, DYNAMIC_CACHE));
});

// Cache strategies
async function cacheFirst(request, cacheName) {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
        return cachedResponse;
    }

    try {
        const networkResponse = await fetch(request);
        if (networkResponse.ok) {
            const cache = await caches.open(cacheName);
            cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    } catch (error) {
        console.log('[SW] Cache first failed:', error);
        // Return a placeholder or offline image if available
        return caches.match('/icons/icon-192x192.png');
    }
}

async function networkFirst(request, cacheName) {
    try {
        const networkResponse = await fetch(request);
        if (networkResponse.ok) {
            const cache = await caches.open(cacheName);
            cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    } catch (error) {
        console.log('[SW] Network first failed, trying cache:', error);
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        // Return offline response for API calls
        return new Response(
            JSON.stringify({ error: 'Offline', message: 'No internet connection' }),
            {
                status: 503,
                headers: { 'Content-Type': 'application/json' },
            }
        );
    }
}

async function staleWhileRevalidate(request, cacheName) {
    const cachedResponse = await caches.match(request);

    const fetchPromise = fetch(request)
        .then((networkResponse) => {
            if (networkResponse.ok) {
                const cache = caches.open(cacheName);
                cache.then((c) => c.put(request, networkResponse.clone()));
            }
            return networkResponse;
        })
        .catch(() => {
            console.log('[SW] Stale-while-revalidate network failed');
            return cachedResponse;
        });

    return cachedResponse || fetchPromise;
}

/**
 * Navigation fallback: try network first, then serve cached version of the
 * SAME URL (for pages we pre-cached like /downloads), then fall back to '/'.
 */
async function navigationWithOfflineFallback(request) {
    const url = new URL(request.url);

    try {
        const networkResponse = await fetch(request);
        if (networkResponse.ok) {
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    } catch {
        // Offline — try the exact URL first, then root
        const exactCache = await caches.match(request);
        if (exactCache) return exactCache;

        // For /chapters/* offline reading — serve /downloads page
        if (url.pathname.startsWith('/chapters/')) {
            const downloadsCache = await caches.match('/downloads');
            if (downloadsCache) return downloadsCache;
        }

        const rootCache = await caches.match('/');
        return rootCache || new Response('Offline', { status: 503 });
    }
}

// Push notification handler (optional)
self.addEventListener('push', (event) => {
    if (event.data) {
        const data = event.data.json();
        const options = {
            body: data.body,
            icon: '/icons/icon-192x192.png',
            badge: '/icons/icon-72x72.png',
            vibrate: [100, 50, 100],
            data: {
                url: data.url || '/',
            },
        };
        event.waitUntil(self.registration.showNotification(data.title, options));
    }
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const url = event.notification.data?.url || '/';
    event.waitUntil(
        clients.matchAll({ type: 'window' }).then((windowClients) => {
            // Check if there is already a window/tab open with the target URL
            for (const client of windowClients) {
                if (client.url === url && 'focus' in client) {
                    return client.focus();
                }
            }
            // If not, open a new window/tab
            if (clients.openWindow) {
                return clients.openWindow(url);
            }
        })
    );
});
