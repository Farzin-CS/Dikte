// Dikte service worker: keeps the app on the device so it works offline.
// Pages: network first, so a new version shows as soon as it is online.
// Everything else (hashed build files, fonts, icons): cache first.
// Bump VERSION when a file below changes.
const VERSION = 'dikte-v4.2.0';
// The in-phone natural voice (/voices/) is kept by the app itself in the 'dikte-voices' cache.
const KEEP = 'dikte-voices';
const FILES = [
  '/',
  '/index.html',
  '/manifest.json',
  '/assets/fonts/lalezar-arabic-400-normal.woff2',
  '/assets/fonts/lalezar-latin-400-normal.woff2',
  '/assets/fonts/mirza-arabic-400-normal.woff2',
  '/assets/fonts/mirza-arabic-600-normal.woff2',
  '/assets/fonts/mirza-latin-400-normal.woff2',
  '/assets/fonts/mirza-latin-600-normal.woff2',
  '/assets/fonts/vazirmatn-arabic-400-normal.woff2',
  '/assets/fonts/vazirmatn-arabic-600-normal.woff2',
  '/assets/fonts/vazirmatn-arabic-800-normal.woff2',
  '/assets/fonts/vazirmatn-latin-400-normal.woff2',
  '/assets/fonts/vazirmatn-latin-600-normal.woff2',
  '/assets/fonts/vazirmatn-latin-800-normal.woff2',
  '/assets/icons/apple-touch-icon.png',
  '/assets/icons/favicon-32.png',
  '/assets/icons/icon-192.png',
  '/assets/icons/icon-512.png',
  '/assets/icons/icon-maskable-512.png',
  '/assets/icons/icon.svg',
];

// The build's own script and style names change with every build, so read them from index.html.
async function buildFiles() {
  try {
    const html = await (await fetch('/index.html', { cache: 'no-store' })).text();
    return [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]);
  } catch (e) { return []; }
}

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll([...FILES, ...(await buildFiles())]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== KEEP).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/voices/')) return;
  const put = (res) => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); } return res; };
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(put).catch(() => caches.match('/index.html')));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then(put).catch(() => Response.error())));
});
