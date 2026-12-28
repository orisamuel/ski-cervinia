// האתר נפתח גם בלי קליטה: מעטפת שמורה, ונתונים חיים מהרשת כשיש.
const V = 'ski-v4';
const TILES = 'ski-tiles-1';   // the sharp pictures live apart: kept between versions, and one that fails never blocks the site
const SHELL = ['./', 'css/app.css?v=4', 'js/config.js?v=4', 'js/content.js?v=4', 'js/store.js?v=4', 'js/here.js?v=4', 'js/mountain.js?v=4', 'js/games.js?v=4', 'js/app.js?v=4', 'data/mountain.json?v=4', 'data/heights.bin?v=4', 'data/after.json?v=4', 'assets/hero.webp', 'assets/hero-wide.webp', 'assets/map2.webp', 'data/tiles.json?v=4', 'data/detail.json?v=4', 'assets/icon.svg', ...['karantina-700', 'karantina-400', 'plex-400', 'plex-500', 'plex-700'].flatMap(f => [`assets/fonts/${f}-he.woff2`, `assets/fonts/${f}-la.woff2`])];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== TILES).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const page = e.request.mode === 'navigate';
  e.respondWith((page ? fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(x => x.put('./', c)); return r; }).catch(() => caches.match('./'))
    : caches.match(e.request).then(h => h || fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(u.pathname.includes('/t1/') ? TILES : V).then(x => x.put(e.request, c)); } return r; }))));
});
self.addEventListener('message', e => {
  if (e.data !== 'tiles') return;
  e.waitUntil((async () => {
    const t = await (await caches.match('data/tiles.json?v=4') || await fetch('data/tiles.json?v=4')).json(), c = await caches.open(TILES), have = new Set((await c.keys()).map(r => new URL(r.url).pathname));
    const want = [...t.l1.map(a => `assets/t1/1/${a[0]}_${a[1]}.webp`), ...t.l2.map(a => `assets/t1/2/${a[0]}_${a[1]}.webp`)].filter(p => !have.has(new URL(p, self.registration.scope).pathname));
    for (let i = 0; i < want.length; i += 6) await Promise.all(want.slice(i, i + 6).map(p => fetch(p).then(r => r.ok && c.put(p, r)).catch(() => {})));
    (await self.clients.matchAll()).forEach(x => x.postMessage({ tiles: want.length }));
  })());
});
