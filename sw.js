/* =========================================================================
 * ML STUDY – SERVICE WORKER (PWA OFFLINE CACHE · STALE-WHILE-REVALIDATE)
 * ========================================================================= */
const CACHE_NAME = 'ml-study-v20261213e';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/ml.css',
  './js/syntax.js',
  './js/ml/syllabus.js',
  './js/ml/app.js'
];

self.addEventListener('install', evt => {
  evt.waitUntil(
    caches.open(CACHE_NAME).then(c => c.addAll(CORE_ASSETS).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', evt => {
  evt.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', evt => {
  const req = evt.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML/JS/CSS so updates appear immediately; cache-first for static images/data
  const isCode = req.mode === 'navigate' || /\.(html|js|css)(\?|$)/i.test(url.pathname + url.search);
  if (isCode) {
    evt.respondWith(
      fetch(req).then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, clone)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(req))
    );
    return;
  }

  evt.respondWith(
    caches.match(req).then(cached => {
      const net = fetch(req).then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, clone)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
