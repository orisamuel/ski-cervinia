// האתר נפתח גם בלי קליטה: מעטפת שמורה, ונתונים חיים מהרשת כשיש.
const V = 'ski-v3';
const SHELL = ['./', 'css/app.css?v=3', 'js/config.js?v=3', 'js/content.js?v=3', 'js/store.js?v=3', 'js/here.js?v=3', 'js/mountain.js?v=3', 'js/games.js?v=3', 'js/app.js?v=3', 'data/mountain.json?v=3', 'data/heights.bin?v=3', 'data/after.json?v=3', 'assets/hero.webp', 'assets/hero-wide.webp', 'assets/map.webp', 'assets/icon.svg', ...['karantina-700', 'karantina-400', 'plex-400', 'plex-500', 'plex-700'].flatMap(f => [`assets/fonts/${f}-he.woff2`, `assets/fonts/${f}-la.woff2`])];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const page = e.request.mode === 'navigate';
  e.respondWith((page ? fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(x => x.put('./', c)); return r; }).catch(() => caches.match('./'))
    : caches.match(e.request).then(h => h || fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; }))));
});
