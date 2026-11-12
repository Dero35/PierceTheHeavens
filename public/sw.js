// Pierce The Heavens: service worker
//
// What it does:
// - App pages: network first, cached copy only when offline (the app still opens in a gym basement).
// - Build assets (/_next/static: file names contain a content hash, never change): cache first.
// - Icons, manifest, fonts: cached, refreshed in the background.
// - Everything else is NOT touched: Supabase API and auth requests (your workouts, your session),
//   other sites, and any non-GET request go straight to the network and are never stored.
//
// Bump VERSION when this file's caching rules change; old caches are removed on activate.
const VERSION = 'v3';
const PAGES_CACHE = `pth-pages-${VERSION}`;
const ASSETS_CACHE = `pth-assets-${VERSION}`;
const CURRENT_CACHES = [PAGES_CACHE, ASSETS_CACHE];

const PRECACHE_PAGES = ['/', '/calendar/'];
const PRECACHE_ASSETS = ['/logo.png', '/manifest.json', '/favicon.ico'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      caches.open(PAGES_CACHE).then((cache) => cache.addAll(PRECACHE_PAGES)),
      caches.open(ASSETS_CACHE).then((cache) => cache.addAll(PRECACHE_ASSETS)),
    ])
      .catch(() => undefined) // offline during install: caches fill up later
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => !CURRENT_CACHES.includes(name)).map((name) => caches.delete(name))))
      .then(() => self.clients.claim())
  );
});

const isCacheable = (response) => response && response.ok && response.type === 'basic';

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // Supabase, fonts CDN, other sites: never cached
  if (url.pathname.startsWith('/api/')) return;

  // App pages: network first, offline fallback to the cached copy
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (isCacheable(response) && !response.redirected) {
            const copy = response.clone();
            caches.open(PAGES_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        // Offline: the cached copy of this page (visited pages are kept), else the browser's offline error
        .catch(() => caches.match(request).then((cached) => cached || Response.error()))
    );
    return;
  }

  // Hashed build assets never change: cache first
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (isCacheable(response)) {
              const copy = response.clone();
              caches.open(ASSETS_CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          })
      )
    );
    return;
  }

  // Icons, manifest, fonts and other public files: serve cached, refresh in the background
  if (/\.(png|jpg|jpeg|gif|svg|ico|webp|woff2?|json)$/.test(url.pathname)) {
    event.respondWith(
      caches.open(ASSETS_CACHE).then((cache) =>
        cache.match(request).then((cached) => {
          const network = fetch(request)
            .then((response) => {
              if (isCacheable(response)) cache.put(request, response.clone());
              return response;
            })
            .catch(() => cached);
          return cached || network;
        })
      )
    );
  }
  // Anything else: no respondWith → normal network request
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
