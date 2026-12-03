const CACHE_NAME = 'altiumlab-v4';
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.svg',
  './favicon.ico',
  './apple-touch-icon.png',
  './icons/icon-120.png',
  './icons/icon-152.png',
  './icons/icon-167.png',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/main.js',
  './js/store.js',
  './js/engine/calculators.js',
  './js/engine/sandbox_sim.js',
  './js/engine/cad_geometry.js',
  './js/engine/drc_engine.js',
  './js/engine/pcb_3d.js',
  './js/data/roadmap.js',
  './js/data/theory.js',
  './js/data/schematics.js',
  './js/data/lab_levels.js',
  './js/data/shortcuts.js',
  './js/data/quiz_bank.js',
  './js/views/roadmap_view.js',
  './js/views/schematic_view.js',
  './js/views/lab_view.js',
  './js/views/shortcuts_view.js',
  './js/views/calc_view.js',
  './js/views/assessment_view.js'
];

const CDN_HOSTS = ['cdn.tailwindcss.com', 'unpkg.com'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  const isSameOrigin = url.origin === self.location.origin;
  const isAllowedCdn = CDN_HOSTS.includes(url.hostname);
  if (!isSameOrigin && !isAllowedCdn) return;

  // Network-first for HTML & JS modules so GitHub Pages updates appear immediately
  const isNavOrCode = req.mode === 'navigate' || (isSameOrigin && (url.pathname.endsWith('/') || url.pathname.endsWith('.html') || url.pathname.endsWith('.js')));
  if (isNavOrCode) {
    event.respondWith(
      fetch(req)
        .then(resp => {
          if (resp && resp.status === 200) {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
          }
          return resp;
        })
        .catch(() => caches.match(req).then(cached => cached || caches.match('./index.html')))
    );
    return;
  }

  // Stale-while-revalidate for icons, manifest & CDN libraries
  event.respondWith(
    caches.match(req).then(cached => {
      const networkFetch = fetch(req)
        .then(resp => {
          if (resp && (resp.status === 200 || resp.type === 'opaque')) {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
          }
          return resp;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
