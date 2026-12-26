// Unnmegh offline service worker.
// Keeps only Unnmegh's own app shell and static assets so the mobile and
// desktop websites open without internet. Never caches Supabase API calls,
// cross-origin requests, or the APK download.
const CACHE_NAME = 'unnmegh-web-v2';
const APP_SHELL = ['/', '/manifest.webmanifest', '/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => Promise.allSettled(APP_SHELL.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k.startsWith('unnmegh-web-') && k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

function isCacheableStatic(pathname) {
  return (
    pathname === '/' ||
    pathname === '/favicon.ico' ||
    pathname === '/icon-512.png' ||
    pathname === '/manifest.webmanifest' ||
    pathname.startsWith('/_expo/') ||
    pathname.startsWith('/assets/')
  );
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/downloads/') || url.pathname === '/sw.js') return;

  // HTML navigations: try network first, fall back to cached app shell offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/', copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match('/'))
    );
    return;
  }

  // Static app bundles, icons, fonts & illustrations: cache-first, refresh if missing.
  if (!isCacheableStatic(url.pathname)) return;
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
