const CACHE_NAME = 'propcraft-ai-v1';
const DRAFT_CACHE = 'propcraft-offline-drafts-v1';
const APP_SHELL = [
  '/',
  '/manifest.json',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(APP_SHELL).catch(() => undefined);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== DRAFT_CACHE)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Support offline auto-save messages from the app
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SAVE_DRAFT') {
    const payload = JSON.stringify({
      savedAt: Date.now(),
      draft: event.data.payload
    });
    event.waitUntil(
      caches.open(DRAFT_CACHE).then((cache) =>
        cache.put(
          new Request('/__offline-draft__'),
          new Response(payload, {
            headers: { 'Content-Type': 'application/json' }
          })
        )
      )
    );
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Skip API calls and external currency calls from precache hijack
  if (url.pathname.startsWith('/api/')) {
    return;
  }

  // Navigation requests: network first, fallback to cached shell
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          return res;
        })
        .catch(() => caches.match('/') || caches.match(req))
    );
    return;
  }

  // Static assets: stale-while-revalidate
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && url.origin === self.location.origin) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
