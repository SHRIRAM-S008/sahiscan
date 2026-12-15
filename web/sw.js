// The page works with no signal after the first visit. Text reading is saved on first use.
const V = 'sahiscan-v2';
const SHELL = ['./', 'data.js', 'logic.js', 'app.js', 'style.css', 'samples/label.png', 'samples/bill.png', 'icon.svg', 'manifest.webmanifest',
  'fonts/space-grotesk-latin-wght-normal.woff2', 'fonts/space-grotesk-latin-ext-wght-normal.woff2',
  'fonts/barlow-condensed-latin-600-normal.woff2',
  'fonts/barlow-condensed-latin-700-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const save = r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(V).then(x => x.put(e.request, c))); } return r; };
  // Large engine files never change: cache first. Everything else: network first, so updates arrive.
  e.respondWith(u.pathname.includes('/vendor/')
    ? caches.match(e.request).then(h => h || fetch(e.request).then(save))
    : fetch(e.request).then(save).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
