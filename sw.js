/* ==========================================================================
   sw.js — Zero-Build Offline-First PWA Service Worker
   Caches core studio shell and routes offline navigations to ./offline.html
   ========================================================================== */

const CACHE_NAME = 'ym-3dstudio-v11';
const SHELL = [
  './',
  './index.html',
  './offline.html',
  './404.html',
  './site.webmanifest',
  './assets/favicon.svg',
  './css/main.css',
  './css/tokens.css',
  './css/layout.css',
  './css/components.css',
  './css/cursor.css',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;

  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).catch(() => caches.match('./offline.html'))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then((cached) => cached || fetch(e.request).then((res) => {
      if (res && res.status === 200) {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
      }
      return res;
    }).catch(() => cached))
  );
});
