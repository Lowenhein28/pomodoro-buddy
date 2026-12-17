// Service worker: lets the app install and work offline.
// Network first, so people online always get the newest files; the saved copy is only for offline.
// When you bump ?v= in index.html, bump CACHE and FILES here too (tests/pwa.test.js checks).
// Offline fallback for pages is ./ not index.html: Cloudflare answers index.html with a redirect, and browsers refuse a saved redirect for a page.
const CACHE = 'pomodoro-buddy-v14';
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'style.css?v=14',
  'timer.js?v=14',
  'lang.js?v=14',
  'lines.js?v=14',
  'lines-en.js?v=14',
  'buddy.js?v=14',
  'face.js?v=14',
  'sound.js?v=14',
  'notify.js?v=14',
  'app.js?v=14',
  'icons/favicon.svg',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png'
];

if (typeof self !== 'undefined' && self.addEventListener) {
  self.addEventListener('install', (event) => {
    // cache: 'reload' skips the browser's own cache, so an update never saves old files.
    event.waitUntil(caches.open(CACHE)
      .then((c) => c.addAll(FILES.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting()));
  });

  self.addEventListener('activate', (event) => {
    event.waitUntil(
      caches.keys()
        // Only our own old copies: other projects on the same site have their own caches.
        .then((keys) => Promise.all(keys.filter((k) => k.startsWith('pomodoro-buddy-') && k !== CACHE)
          .map((k) => caches.delete(k))))
        .then(() => self.clients.claim())
    );
  });

  self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) =>
          hit || (req.mode === 'navigate' ? caches.match('./') : Response.error())))
    );
  });
}

if (typeof module !== 'undefined') module.exports = { CACHE, FILES };
