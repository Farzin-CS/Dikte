// Dikte service worker: keeps the whole app on the device so it works offline.
// Bump VERSION whenever a cached file changes.
const VERSION = 'dikte-v3.0.0';
const FILES = [
  './',
  'index.html',
  'manifest.json',
  'assets/css/app.css',
  'assets/js/app.js',
  'assets/js/check.js',
  'assets/js/lessons.js',
  'assets/js/store.js',
  'assets/js/speech.js',
  'assets/fonts/lalezar-arabic-400-normal.woff2',
  'assets/fonts/lalezar-latin-400-normal.woff2',
  'assets/fonts/mirza-arabic-400-normal.woff2',
  'assets/fonts/mirza-arabic-600-normal.woff2',
  'assets/fonts/mirza-latin-400-normal.woff2',
  'assets/fonts/mirza-latin-600-normal.woff2',
  'assets/fonts/vazirmatn-arabic-400-normal.woff2',
  'assets/fonts/vazirmatn-arabic-600-normal.woff2',
  'assets/fonts/vazirmatn-arabic-800-normal.woff2',
  'assets/fonts/vazirmatn-latin-400-normal.woff2',
  'assets/fonts/vazirmatn-latin-600-normal.woff2',
  'assets/fonts/vazirmatn-latin-800-normal.woff2',
  'assets/icons/apple-touch-icon.png',
  'assets/icons/favicon-32.png',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png',
  'assets/icons/icon-maskable-512.png',
  'assets/icons/icon.svg',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Cache first for the app's own files; pages fall back to the cached app when offline.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => (req.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
