/* Keeps the whole hub on the phone so it works in the car with no signal.
   After changing any file in family/, raise VERSION or phones keep the old copy. */
const VERSION = 'family-3';
const FILES = ['./', 'style.css', 'app.js', 'guess.js', 'trails.js', 'data/words.js', 'data/boards.js', 'data/dict.js', 'fonts/grandstander.woff2', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('family-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(u.pathname.endsWith('/index.html') ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
