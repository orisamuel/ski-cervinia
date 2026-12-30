const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PATHS = {
  home: 'M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-6h4v6', mount: 'M2 20 9 6l4 7 2-3 7 10zM7 10l2 2 1.800-2', bag: 'M6 8h12l1 12H5zM9 8V6a3 3 0 0 1 6 0v2', coin: 'M4 7h16v11H4zM4 11h16M8 15h3', game: 'M4 20 20 9M6 20h14M13 6.500a2 2 0 1 0 .1 0M9 11l4-1 3 3-2 4',
  fork: 'M7 3v5a2.500 2.500 0 0 0 5 0V3M9.500 3v18M17 21V3c-3 1-3.500 5-3.500 9H17', here: 'M12 8.500a3.500 3.500 0 1 0 .01 0M12 2v4M12 18v4M2 12h4M18 12h4', arrow: 'M20 12H4M10.500 5.500 4 12l6.500 6.500', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', fit: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', x: 'M6 6l12 12M18 6 6 18', check: 'M5 12.500 10 17.500 19.500 7', left: 'M14.500 5 8 12l6.500 7', right: 'M9.500 5 16 12l-6.500 7', trash: 'M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13',
  sun: 'M12 8a4 4 0 1 0 .01 0M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300 19 19M19 5l-1.700 1.700M6.700 17.300 5 19', cloud: 'M7 18h10a4 4 0 0 0 .6-7.950A6 6 0 0 0 6.200 10.500 3.800 3.800 0 0 0 7 18z', snow: 'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500', fog: 'M4 8h16M4 12h12M8 16h12', wind: 'M3 9h11a2.500 2.500 0 1 0-2.500-2.500M3 14h15a2.500 2.500 0 1 1-2.500 2.500M3 18.500h7',
  phone: 'M6 3h4l1.500 5-2.500 1.500a11 11 0 0 0 5 5L15.500 12l5 1.500v4c0 1.500-1.200 2.500-2.700 2.500C10 20 4 14 3.500 5.700 3.500 4.200 4.500 3 6 3z', plane: 'M3 14.500 21 6l-6 14-3.500-6z', play: 'M8 5v14l11-7z', edit: 'M4 20h4L19 9l-4-4L4 16z',
};
function icon(n, s = 22) { return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PATHS[n]}"/></svg>`; }
const DAY = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const eur = n => (Math.abs(n) >= 100 ? Math.round(n) : Math.round(n * 100) / 100).toLocaleString('en-US') + ' €';
const P = id => Store.one('people', id) || { n: '?', c: '#8a93b5' };
const av = (id, cls = '') => `<span class="av ${cls}" style="--c:${P(id).c}" aria-hidden="true">${esc(P(id).i || P(id).n[0])}</span>`;
const people = () => Store.list('people').sort((a, b) => a.s - b.s);
const trip = () => Store.one('info', 'trip');
const tripDays = () => { const t = trip(), o = []; if (!t) return o; for (let d = parse(t.from); d <= parse(t.to); d.setDate(d.getDate() + 1)) o.push(iso(d)); return o; };
const isSki = d => { const t = trip(); return d > t.from && d < t.to; };
const route = id => ROUTES.find(r => r.id === id);
const disc = (r, lv, cls = '') => `<span class="disc ${cls} ${lv == null ? '' : 'l' + lv} ${String(r).length > 2 ? 'long' : ''}">${esc(r)}</span>`;

function toast(t, undo) {
  $('#toast').innerHTML = `<div><span>${esc(t)}</span>${undo ? '<button>ביטול</button>' : ''}</div>`;
  if (undo) $('#toast button').onclick = () => { undo(); $('#toast').innerHTML = ''; };
  clearTimeout(toast.t); toast.t = setTimeout(() => { $('#toast').innerHTML = ''; }, undo ? 6000 : 2600);
}
const Sheet = {
  open(title, html, on) {
    this.from = document.activeElement; const s = $('#sheet');
    s.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h3>${esc(title)}</h3><button class="xbtn" data-close aria-label="סגירה">${icon('x')}</button></header>${html}</div>`; s.hidden = false; document.body.style.overflow = 'hidden';
    s.onclick = e => { if (e.target === s || e.target.closest('[data-close]')) return this.close(); on?.(e); }; $('.xbtn', s).focus({ preventScroll: true });
  },
  close() { $('#sheet').hidden = true; $('#sheet').innerHTML = ''; document.body.style.overflow = ''; this.from?.focus?.({ preventScroll: true }); },
};
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) Sheet.close(); });

/* ── מזג אוויר: שלושה גבהים ── */
const ALT = [['למעלה', 3480, 45.9345, 7.7077], ['פלאן מזון', 2550, 45.9412, 7.6555], ['הכפר', 2050, 45.9336, 7.63]];
const Wx = {
  d: Store.get('wx'), err: 0,
  async load() {
    if (this.d && Date.now() - this.d.ts < 36e5) return;
    try {
      const u = `https://api.open-meteo.com/v1/forecast?latitude=${ALT.map(a => a[2])}&longitude=${ALT.map(a => a[3])}&elevation=${ALT.map(a => a[1])}&daily=temperature_2m_max,temperature_2m_min,snowfall_sum,wind_gusts_10m_max,weather_code,sunset&timezone=Europe%2FRome&forecast_days=16`;
      const j = await (await fetch(u)).json(); if (!Array.isArray(j)) throw 0;
      this.d = { ts: Date.now(), a: j.map(x => x.daily) }; this.err = 0; Store.put('wx', this.d);
    } catch { this.err = 1; clearTimeout(this.again); this.again = setTimeout(() => this.load(), 60000); }
    App.render();
  },
  at(day, i) { const a = this.d?.a[i], k = a?.time.indexOf(day); return a && k >= 0 && a.temperature_2m_max[k] != null ? { hi: Math.round(a.temperature_2m_max[k]), lo: Math.round(a.temperature_2m_min[k]), snow: Math.round(a.snowfall_sum[k]), gust: Math.round(a.wind_gusts_10m_max[k]), code: a.weather_code[k] > 48 && a.snowfall_sum[k] < .5 ? 3 : a.weather_code[k], set: a.sunset[k].slice(11) } : null; },
  ic(c) { return c <= 1 ? 'sun' : c <= 3 ? 'cloud' : c <= 48 ? 'fog' : 'snow'; },
  age() { const h = Math.round((Date.now() - this.d.ts) / 36e5); return h < 1 ? 'עודכן עכשיו' : h < 24 ? `עודכן לפני ${h} שעות` : `עודכן לפני ${Math.round(h / 24)} ימים`; },
};
/* ── שער המרה ── */
const Fx = {
  r: Store.get('fx', { EUR: 1, ILS: 3.55, CHF: null, date: '2026-12-28' }),
  async load() { try { const j = await (await fetch('https://api.frankfurter.dev/v1/latest?base=EUR&symbols=ILS,CHF')).json(); this.r = { EUR: 1, ILS: j.rates.ILS, CHF: j.rates.CHF, date: j.date }; Store.put('fx', this.r); } catch {} },
};

const Touch = { down: 0, late: 0, free() { this.down = 0; if (this.late) { this.late = 0; App.render(); } } };
document.addEventListener('pointerdown', () => { Touch.down = 1; }, true);
document.addEventListener('click', () => { Touch.down = 0; }, true);
['pointerup', 'pointercancel'].forEach(e => document.addEventListener(e, () => setTimeout(() => Touch.free(), 80), true));

const App = {
  view: 'home', day: null, seg: { mount: 'map', gear: 'us' }, rt: null, run: null, tab: 0, lv: null, all: 0, for: null, after: [],
  async start() {
    if (!Store.hasKey()) return this.gate();
    if (Store.guest) ROUTES.forEach(r => Object.assign(r, GUEST_ROUTES[r.id]));
    Store.on(() => this.render());
    addEventListener('popstate', e => { const s = e.state || { view: 'home' }; this.view = s.view; this.rt = s.rt || null; this.run = s.run ?? null; this.for = s.for || null; this.tab = 0; Sheet.close(); this.render(true); });
    history.replaceState({ view: 'home' }, ''); this.render(true); Store.sync(); Wx.load(); Fx.load();
    fetch('data/after.json?v=5').then(r => r.json()).then(j => { this.after = Store.guest ? j.items.map(a => ({ ...a, days: null, warn: /לחמישה|בינואר/.test(a.warn) ? null : a.warn })) : j.items; this.no = Store.guest ? [] : j.no; this.render(); }).catch(() => {});
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.search === '?sw')) { const had = navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js'); navigator.serviceWorker.ready.then(r => setTimeout(() => r.active?.postMessage('tiles'), 6000)); navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !Game.on && $('#sheet').hidden) location.reload(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) { navigator.serviceWorker.getRegistration().then(r => r?.update()); Wx.load(); } }); }
  },
  gate() {
    $('#app').innerHTML = `<div class="gate"><div><h1>צ׳רביניה</h1><p>${Store.status === 'auth' ? 'הקישור הזה כבר לא פותח את האתר. הקישור החדש נמצא בקבוצה.' : 'האתר נפתח מהקישור שנשלח בקבוצה. נכנסים ממנו פעם אחת, והטלפון זוכר.'}</p></div><form data-gate><label for="gk" style="display:block;margin-bottom:8px;font-weight:500">אפשר גם להדביק אותו כאן</label><div style="display:flex;gap:8px"><input id="gk" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn go" style="flex:none">להיכנס</button></div><button type="button" class="btn soft w" style="margin-top:22px" data-guest>להיכנס כאורח</button><span class="sm" style="display:block;margin-top:8px;text-align:center">רואים את כל האתר, עם נתונים לדוגמה</span></form></div>`; $('#nav').hidden = true;
    $('[data-guest]').onclick = () => { location.hash = 'guest'; };
    $('[data-gate]').onsubmit = e => { e.preventDefault(); if (Store.takeLink($('#gk').value)) location.reload(); else toast('זה לא הקישור מהקבוצה'); };
  },
  who() {
    $('#nav').hidden = true;
    $('#app').innerHTML = `<div class="gate"><div><h1>צ׳רביניה</h1><p>של מי הטלפון הזה?</p></div><div class="who">${people().map(p => `<button data-act="iam" data-id="${p.id}">${av(p.id, 'lg')}${esc(p.n)}</button>`).join('') || `<p>${Store.status === 'offline' ? 'אין כרגע חיבור. ברגע שיהיה, השמות יופיעו כאן.' : 'טוען. בפעם הראשונה זה יכול לקחת חצי דקה.'}</p>`}</div></div>`;
  },
  go(view, o = {}) { this.view = view; this.rt = o.rt || null; this.run = null; this.for = o.for || null; this.tab = 0; if (o.seg) this.seg[view] = o.seg; history.pushState({ view, rt: this.rt, for: this.for }, ''); this.render(true); },
  render(top) {
    if (!Store.hasKey() || Store.status === 'auth') return this.gate();
    if (!Store.me) return this.who();
    const a = document.activeElement; if (!top && a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && $('#app').contains(a)) { this.stale = 1; return; }
    if (!top && this.view === 'mount' && this.seg.mount === 'map' && $('.map')) return this.mountBody();
    if (window.Game?.on) return;
    if (!top && Touch.down) { Touch.late = 1; return; }   // never swap the screen under a finger
    const y = scrollY, sx = [...document.querySelectorAll('.scroll')].map(e => e.scrollLeft);
    $('#app').innerHTML = this[this.view](); $('#nav').hidden = false; this.nav();
    if (this.view === 'mount' && this.seg.mount === 'map') this.mapInit(); else Here.stop();
    if (top) scrollTo(0, 0); else { scrollTo(0, y); document.querySelectorAll('.scroll').forEach((e, i) => { e.scrollLeft = sx[i] || 0; }); }
  },
  nav() {
    const cur = this.view === 'aft' ? 'home' : this.view;
    $('#nav').innerHTML = [['home', 'בית', 'home'], ['mount', 'ההר', 'mount'], ['gear', 'רשימות', 'bag'], ['money', 'קופה', 'coin'], ['games', 'משחקים', 'game']].map(n => `<button data-act="nav" data-v="${n[0]}" ${cur === n[0] ? 'aria-current="page"' : ''}>${icon(n[2], 26)}${n[1]}</button>`).join('');
  },
  syncText() { return Store.guest ? 'נתונים לדוגמה' : Store.status === 'offline' ? (Store.pending ? `בלי קליטה, ${Store.pending} שינויים מחכים` : 'בלי קליטה') : ''; },

  /* ── בית ── */
  home() {
    const t = trip(), days = tripDays(), today = iso(new Date()); if (!t) return `<div class="wrap pagehead"><h1>רגע</h1><p>טוען את הנסיעה</p></div>`;
    if (!this.day) this.day = days.includes(today) ? today : days[1];
    const left = Math.round((parse(t.from) - parse(today)) / 864e5), ski = days.filter(isSki);
    const cd = left > 1 ? `עוד ${left} ימים` : left === 1 ? 'מחר' : today < t.to ? (isSki(today) ? `יום סקי ${ski.indexOf(today) + 1} מתוך ${ski.length}` : 'היום') : 'עד הפעם הבאה';
    const gearOpen = Store.list('gear').filter(g => !g.by).sort((a, b) => (a.s || a.ts) - (b.s || b.ts)), todoOpen = Store.list('todo').filter(x => !x.ok).sort((a, b) => (a.s || a.ts) - (b.s || b.ts)), apt = Store.one('info', 'apt');
    return `<header class="hero"><div class="wrap" style="width:100%"><div class="top"><button class="me" data-act="whoami">${av(Store.me, 'sm')}${esc(P(Store.me).n)}</button><span class="sync">${this.syncText()}</span></div>
      <h1>צ׳רביניה</h1><div class="cd">${cd}</div></div>
      <div class="wrap days" style="width:100%" role="group" aria-label="ימי הנסיעה">${days.map(d => { const r = route(Store.one('days', d)?.r); return `<button class="day" data-act="day" data-d="${d}" aria-pressed="${d === this.day}">${isSki(d) ? disc(+d.slice(8), r?.lv) : `<span class="disc t">${icon('plane', 20)}</span>`}${DAY[parse(d).getDay()]}</button>`; }).join('')}</div></header>
      <div class="wrap">${this.dayCard(this.day)}
      <div class="two"><section class="sec"><header><h2>צריך לסגור</h2><button class="link" data-act="nav" data-v="gear" data-seg="todo">הכול (${todoOpen.length})</button></header>
      <div class="list">${todoOpen.slice(0, 3).map(x => this.todoRow(x)).join('') || '<div class="row">הכול סגור.</div>'}</div></section>
      <section class="sec"><header><h2>מי מביא</h2><button class="link" data-act="nav" data-v="gear" data-seg="us">הכול (${gearOpen.length})</button></header>
      <div class="list">${gearOpen.slice(0, 3).map(x => this.gearRow(x)).join('') || '<div class="row">לכל דבר יש מי שמביא אותו.</div>'}</div></section></div>
      <section class="sec"><header><h2>אחרי הסקי</h2><button class="link" data-act="after">הכול (${this.after.length})</button></header><div class="scroll">${this.after.slice(0, 5).map(a => this.tile(a)).join('')}</div></section>
      ${apt ? `<section class="sec"><header><h2>הדירה</h2></header><div class="card"><b>${esc(apt.name)}</b><p class="mute sm">${esc(apt.area)}</p><table class="p sm" style="margin:10px 0">${apt.facts.map(f => `<tr><td style="width:74px"><b>${esc(f[0])}</b></td><td>${esc(f[1])}</td></tr>`).join('')}</table><div class="chips"><a class="btn soft" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${apt.lat},${apt.lon}">ניווט</a><a class="btn soft" target="_blank" rel="noopener" href="${esc(apt.url)}">הדף באיירבנב</a></div></div></section>` : Store.guest ? '<section class="sec"><header><h2>הדירה</h2></header><div class="card"><p>כאן נמצאים הניווט, החניה, המפתחות ושעות השקט. רק מי שבנסיעה רואה אותם.</p></div></section>' : ''}
      <section class="sec"><header><h2>מה קורה שם עכשיו</h2></header><div class="chips">${PASS.links.map(l => `<a class="btn soft" target="_blank" rel="noopener" href="${l[1]}">${l[0]}</a>`).join('')}</div></section></div>`;
  },
  dayCard(d) {
    const t = trip(), s = Store.one('days', d) || {}, w = ALT.map((_, i) => Wx.at(d, i)), n = parse(d), r = route(s.r), a = this.after.find(x => x.id === s.a), gust = Math.max(...w.map(x => x?.gust || 0)), snow = w[1]?.snow;
    const edge = d === t.from ? 'in' : d === t.to ? 'out' : null, f = edge && Store.one('info', edge);
    return `<section class="card" style="margin-top:6px"><h2>יום ${DAY[n.getDay()]}, ${n.getDate()}.${n.getMonth() + 1}</h2>
      ${edge ? `<p style="margin-top:6px">${edge === 'in' ? t.arrive : t.leave}</p>` : ''}
      ${w[0] ? `<div class="wx">${w.map((x, i) => `<div><span class="sm"><b style="font:700 14px Plex">${ALT[i][0]}</b><span class="mute">${ALT[i][1].toLocaleString()} מ׳</span></span><b class="num">${x.hi}°</b><span class="sm">עד <span dir="ltr">${x.lo}°</span> בלילה</span></div>`).join('')}</div>
      <p class="sm mute">${snow ? `צפויים ${snow} ס״מ שלג בפלאן מזון. ` : 'לא צפוי שלג. '}רוח עד ${gust} קמ״ש. שקיעה ב-${w[1].set}.</p>
      ${!edge && gust >= 70 ? `<div class="flag">${icon('wind', 20)}<span>רוח כזאת סוגרת לפעמים את הרכבלים הגבוהים. כדאי להסתכל בבוקר מה פתוח.</span></div>` : ''}` : `<p class="sm mute" style="margin:10px 0">${Wx.err ? 'התחזית תגיע כשתהיה קליטה.' : 'התחזית ליום הזה עוד לא הגיעה.'}</p>`}
      <div style="margin-top:12px">${edge ? `<button class="pick" data-act="flight" data-e="${edge}">${`<span class="disc s lift">${icon('plane', 16)}</span>`}<span><b>${f?.no || f?.time ? esc([f.no, f.from, f.time].filter(Boolean).join(', ')) : 'פרטי הטיסה'}</b><span class="sm mute">${f?.note ? esc(f.note) : f?.no || f?.time ? 'לחיצה לעריכה' : 'עוד לא מולאו'}</span></span><span class="chev">${icon('left', 20)}</span></button>`
      : `<button class="pick" data-act="${r ? 'openroute' : 'pickroute'}" data-d="${d}" data-r="${r?.id || ''}">${r ? `<span class="disc s l${r.lv}">${icon('mount', 17)}</span>` : `<span class="disc s lift">${icon('mount', 17)}</span>`}<span><b>${r ? r.name : 'לבחור סיבוב ליום הזה'}</b><span class="sm mute">${r ? 'הסיבוב של היום' : `${ROUTES.length} סיבובים מומלצים, מקל עד קשה`}</span></span><span class="chev">${icon('left', 20)}</span></button>`}
      ${edge === 'out' ? '' : `<button class="pick" data-act="pickeve" data-d="${d}"><span class="disc s lift">${icon('sun', 16)}</span><span><b>${a ? esc(a.n) : 'מה עושים אחר כך'}</b><span class="sm mute">${a ? esc(a.w) : 'לבחור משהו לאחר הצהריים או לערב'}</span></span><span class="chev">${icon('left', 20)}</span></button>`}
      <button class="pick" data-act="note" data-d="${d}"><span class="disc s lift">${icon('edit', 15)}</span><span><b style="font-weight:${s.n ? 700 : 500}">${s.n ? esc(s.n) : 'הערה ליום הזה'}</b></span></button></div></section>`;
  },
  tile(a) { const d = tripDays().find(x => Store.one('days', x)?.a === a.id); return `<article class="tile"><h3>${esc(a.n)}</h3><p class="sm">${esc(a.t)}</p><p class="sm mute">${esc(a.w)}</p><p class="sm"><b>${esc(a.p)}</b></p><button class="btn soft w" style="margin-top:auto" data-act="aft1" data-id="${a.id}">${d ? 'ביום ' + DAY[parse(d).getDay()] : 'פרטים'}</button></article>`; },

  /* ── אחרי הסקי ── */
  aft() {
    const d = this.for;
    return `<div class="wrap"><div class="pagehead"><button class="link" data-act="back">${icon('right', 18)} חזרה</button><h1>אחרי הסקי</h1>${d ? `<p style="margin-top:10px">בוחרים ליום ${DAY[parse(d).getDay()]}.</p>` : ''}</div>
    ${this.after.map(a => { const off = d && a.days && !a.days.includes(d); return `<article class="card" style="margin-bottom:12px"><h3>${esc(a.n)}</h3><p style="margin:8px 0">${esc(a.t)}</p><p class="sm mute">${esc(a.w)}. ${esc(a.h)}.</p><p class="sm" style="margin-top:4px"><b>${esc(a.p)}</b></p>${a.warn ? `<div class="flag"><span>${esc(a.warn)}</span></div>` : ''}${off ? '<div class="flag"><span>סגור ביום הזה.</span></div>' : ''}
      <div class="chips" style="margin-top:12px">${d ? (off ? '' : `<button class="btn go" data-act="seteve" data-id="${a.id}">לבחור</button>`) : `<button class="btn" data-act="aft1" data-id="${a.id}">להכניס ליום</button>`}${a.tel ? `<a class="btn soft" href="tel:${a.tel.replace(/ /g, '')}">${icon('phone', 18)}להתקשר</a>` : ''}<a class="btn soft" href="${a.u}" target="_blank" rel="noopener">לאתר</a></div></article>`; }).join('')}
    ${this.no?.length ? `<section class="sec"><header><h3>מה לא קורה בימים שלנו</h3></header><ul class="sm mute" style="margin:0;padding-inline-start:18px">${this.no.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''}<p class="credit" style="margin-top:20px">מחירים ושעות מאתרי המפעילים, נקראו ב-28 בדצמבר. לפני שיוצאים, להתקשר.</p></div>`;
  },

  /* ── ההר ── */
  segs(k, o) { return `<div class="seg" role="group">${o.map(x => `<button data-act="seg" data-k="${k}" data-s="${x[0]}" aria-pressed="${this.seg[k] === x[0]}">${x[1]}</button>`).join('')}</div>`; },
  mount() {
    const s = this.seg.mount, head = `<div class="wrap" style="padding-top:calc(12px + env(safe-area-inset-top,0px))">${this.segs('mount', [['map', 'מפה'], ['wx', 'תחזית'], ['pass', 'סקיפס']])}</div>`;
    if (s === 'wx') return head + this.forecast(); if (s === 'pass') return head + this.pass();
    return head + `<div class="map"></div><div class="wrap" id="hb"></div><div class="wrap" id="mb" style="padding-top:12px"></div><p class="credit" style="padding-top:20px">מסלולים, רכבלים ובקתות: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>. ההר: <a href="https://tinitaly.pi.ingv.it/" target="_blank" rel="noopener">TINITALY</a> של INGV (CC BY 4.0) ו-Mapzen Terrain Tiles.</p>`;
  },
  async mapInit() {
    await Mountain.load(); const el = $('.map'); if (!el || el.firstChild) return;
    Mountain.mount(el, p => this.tip(p), Store.one('info', 'apt')?.p); this.mountBody(); if (this.rt) Mountain.show(this.legId()); else if (this.run != null) Mountain.mark(Mountain.data.runs[this.run].i); if (Here.live) this.here(); else if (Here.wanted) Here.start(); $('[data-here]').onclick = () => { if (!Here.live) Here.start(); else if (!Here.follow && Here.fix?.p) { Here.follow = true; this.here(); } else { Here.stop(); Store.put('here', 0); this.here(); } };
  },
  legId() { return route(this.rt).legs[this.tab]; },
  tip(p) {
    $('.map .tip')?.remove(); if (!p) return Mountain.draw(); const el = document.createElement('div'); el.className = 'tip';
    el.innerHTML = `${disc(p.r || '·', p.d, 's')}<div style="min-width:0"><b dir="ltr">${esc(p.n || 'קטע קישור')}</b><div class="sm mute">${LV[p.d]}, ${p.m >= 1000 ? (p.m / 1000).toFixed(1) + ' ק״מ' : p.m + ' מ׳'}${p.x ? '. לא ברשימה הרשמית לעונה' : ''}</div></div>`; const k = p.e ? -1 : Mountain.data.runs.findIndex(q => q.i.includes(p.id)); if (k >= 0) { el.dataset.act = 'run'; el.dataset.k = k; el.setAttribute('role', 'button'); el.tabIndex = 0; el.insertAdjacentHTML('beforeend', `<span class="link" style="margin-inline-start:auto">פרטים</span>`); } $('.map').append(el); Mountain.draw();
  },
  mountBody() {
    const el = $('#mb'); if (!el || !Mountain.data) return; if (Mountain.riding && el.dataset.r === this.rt) return; el.dataset.r = this.rt || '';
    if (this.run != null) { el.innerHTML = this.runPage(this.run); return this.here(); }
    if (!this.rt) {
      const rs = ROUTES.filter(r => this.lv == null || r.lv === this.lv || (r.id === 'split' && this.lv === 1));
      el.innerHTML = `${this.for ? `<p style="margin-bottom:10px"><b>בוחרים סיבוב ליום ${DAY[parse(this.for).getDay()]}.</b></p>` : ''}${this.for ? '' : `<div class="seg" role="group"><button data-act="all" data-v="0" aria-pressed="${!this.all}">סיבובים מומלצים</button><button data-act="all" data-v="1" aria-pressed="${!!this.all}">כל המסלולים</button></div>`}<p class="mute" style="margin-bottom:12px">${this.all && !this.for ? `${Mountain.data.runs.length} מסלולים בשני צידי הגבול. לוחצים על אחד ורואים איפה הוא.` : `${ROUTES.length} סיבובים מוכנים, כל אחד מחבר כמה רכבלים ומסלולים ליציאה אחת.`}</p><div class="chips" style="margin-bottom:14px">${LV.map((l, i) => `<button class="chip" data-act="lv" data-l="${i}" aria-pressed="${this.lv === i}"><span class="disc s l${i}" style="width:16px;height:16px"></span>${l}</button>`).join('')}</div>
      ${this.all && !this.for ? this.runList() : rs.map(r => { const q = r.legs.map(l => Mountain.data.routes[l]), use = tripDays().filter(d => Store.one('days', d)?.r === r.id); const alt = r.id === 'split'; return `<button class="route" data-act="route" data-r="${r.id}"><span class="lvbar l${r.lv}b"></span><span><h3>${r.name}</h3><span class="stats num"><span>${LV[r.lv]}${alt ? ' או בינוני' : ''}</span><span>${(alt ? q[0].km : q.reduce((a, b) => a + b.km, 0)).toFixed(1)} ק״מ גלישה</span><span>${(alt ? q[0].drop : q.reduce((a, b) => a + b.drop, 0)).toLocaleString()} מ׳ ירידה</span></span>${use.length ? `<span class="sm" style="display:block;margin-top:4px;color:var(--ok);font-weight:700">ביום ${use.map(d => DAY[parse(d).getDay()]).join(' וביום ')}</span>` : ''}</span></button>`; }).join('')}`;
      return;
    }
    const r = route(this.rt), R = Mountain.data.routes[this.legId()], days = tripDays().filter(isSki);
    el.innerHTML = `${Mountain.profile(this.legId())}<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><button class="link" data-act="routes">${icon('right', 18)} כל הסיבובים</button><button class="btn soft" data-act="ride">${icon('play', 18)}לראות את הירידה</button></div><h2 style="margin-top:8px">${r.name}</h2><p style="margin:10px 0 14px">${r.text}</p>
      ${r.tabs ? `<div class="seg">${r.tabs.map((t, i) => `<button data-act="tab" data-i="${i}" aria-pressed="${this.tab === i}">${t}</button>`).join('')}</div>` : ''}
      <div class="big3 num"><div><b>${R.km}</b><span class="sm mute">ק״מ גלישה</span></div><div><b>${R.drop.toLocaleString()}</b><span class="sm mute">מ׳ ירידה</span></div><div><b>${R.lifts}</b><span class="sm mute">${R.lifts === 1 ? 'רכבל' : 'רכבלים'}</span></div></div>
      ${(r.warn || []).map(w => `<div class="flag"><span>${w}</span></div>`).join('')}
      <h3 style="margin:22px 0 10px">צעד אחר צעד</h3><ol class="steps">${this.legs(R).map(l => this.step(l)).join('')}</ol>
      <h3 style="margin:20px 0 10px">לאיזה יום?</h3><div class="chips">${days.map(d => `<button class="chip" data-act="setroute" data-d="${d}" aria-pressed="${Store.one('days', d)?.r === r.id}">${DAY[parse(d).getDay()]}, ${+d.slice(8)}.${+d.slice(5, 7)}</button>`).join('')}</div>`;
  },
  runList() {
    const L = Mountain.data.runs.map((q, i) => ({ ...q, k: i })).filter(q => this.lv == null || q.d === this.lv);
    return [['IT', 'צ׳רביניה'], ['VT', 'ולטורננש'], ['CH', 'הצד השווייצרי']].map(([a, t]) => { const g = L.filter(q => q.a === a); return g.length ? `<section style="margin-bottom:22px"><h3 style="margin-bottom:10px">${t} <span class="mute num" style="font:500 16px Plex">${g.length}</span></h3>${a === 'CH' ? '<p class="sm mute" style="margin:-4px 0 10px">רק החלק שקרוב לגבול. צריך סקיפס בינלאומי.</p>' : ''}<div class="list">${g.map(q => `<button class="row" data-act="run" data-k="${q.k}">${disc(q.r, q.d, 's')}<span class="g"><b dir="ltr" style="font-weight:500">${esc(q.n)}</b><span class="sm mute num" style="display:block">${q.m >= 1000 ? (q.m / 1000).toFixed(1) + ' ק״מ' : q.m + ' מ׳'}, מ-${q.z[0].toLocaleString()} ל-${q.z[1].toLocaleString()} מ׳${q.x ? '. לא ברשימה הרשמית לעונה' : ''}</span></span><span class="chev mute">${icon('left', 18)}</span></button>`).join('')}</div></section>` : ''; }).join('');
  },
  legs(R) {   // OSM pieces of the same run become one step
    const o = [], base = l => l.r.replace(/[()]/g, '').replace(/ .*/, '').replace(/\/.*/, ''), nm = n => n.replace(/ [123]$/, '').replace(/ \/.*/, '').replace('Pirovano - ', 'Pirovano-').replace('Plan Maison - ', 'Plan Maison-').replace(' (currently both ways)', '');
    R.legs.forEach((l, i) => { const p = o.at(-1), q = { ...l, r: base(l), n: nm(l.n), k: [i], eat: [...(l.eat || [])] };
      if (p && !p.l && !l.l && (p.r === q.r || !l.n || l.m < 130)) { if ((l.sm || 0) > (p.sm || 0)) { p.sm = l.sm; p.st = l.st; } p.m += l.m; p.z = [p.z[0], l.z[1]]; p.k.push(i); p.eat.push(...q.eat); }
      else if (p && !p.l && !l.l && !p.n && p.m < 200) { o[o.length - 1] = { ...q, m: q.m + p.m, z: [p.z[0], q.z[1]], k: [...p.k, i], walk: p.walk, eat: [...p.eat, ...q.eat] }; }
      else o.push(q); });
    return o.map(l => ({ ...l, eat: [...new Set(l.eat)] }));
  },
  eatTags: a => a.map(n => `<span class="eat">${icon('fork', 13)}${esc(n)}</span>`).join(''),
  runOf(l) { return Mountain.data.runs.findIndex(q => q.r === l.r && q.pc.some(([p]) => p.some(a => l.p.some(b => Math.hypot(a[0] - b[0], a[1] - b[1]) < 3)))); },
  km: m => m >= 1000 ? (m / 1000).toFixed(1) + ' ק״מ' : Math.round(m / 10) * 10 + ' מ׳',
  step(l) {
    const w = l.walk ? `<li class="walk sm mute">מעבר קצר בתחנה, בערך ${l.walk} מ׳</li>` : '', id = `data-legs="${l.k.join(',')}"`;
    if (l.l) return w + `<li class="step" ${id}>${disc('↑', null, 's lift')}<div><b dir="ltr">${esc(l.n)}</b><span class="sm mute num">${({ chair_lift: 'רכבל כיסא', gondola: 'גונדולה', cable_car: 'רכבל' })[l.k0] || 'רכבל'}, עולה ${(l.z[1] - l.z[0]).toLocaleString()} מ׳${l.h ? `. פועל ${l.h[0]} עד ${l.h[1]}` : ''}</span></div></li>`;
    const k = this.runOf(l); return w + `<li class="step" ${id}>${disc(l.r || '·', l.d, 's')}<div><b dir="ltr">${esc(l.n || 'קטע קישור')}</b><span class="sm mute num">${this.km(l.m)}${l.z[0] - l.z[1] > 5 ? `, יורד ${(l.z[0] - l.z[1]).toLocaleString()} מ׳` : ', כמעט ישר'}${l.sm >= 20 ? `. בתלול ${l.sm}%, סביב ${l.st.toLocaleString()} מ׳` : ''}</span>${l.eat?.length ? `<span class="sm">${this.eatTags(l.eat.slice(0, 3))}</span>` : ''}</div>${k >= 0 ? `<button class="x" data-act="run" data-k="${k}" aria-label="פרטים על ${esc(l.n)}">${icon('left', 18)}</button>` : ''}</li>`;
  },
  runPage(i) {
    const q = Mountain.data.runs[i], R = Mountain.data.runs, t = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'), lifts = a => a.map(l => `<div class="step">${disc('↑', null, 's lift')}<div><b dir="ltr">${esc(l.n)}</b><span class="sm mute num">${l.h ? `פועל ${l.h[0]} עד ${l.h[1]}` : 'שעות: באתר של צרמט'}</span></div></div>`).join(''), link = a => a.length ? `<div class="chips" style="margin:8px 0">${a.map(k => `<button class="chip" data-act="run" data-k="${k}">${disc(R[k].r, R[k].d, 's')}<bdi>${esc(R[k].n)}</bdi></button>`).join('')}</div>` : '';
    const loops = ROUTES.filter(r => r.legs.some(id => Mountain.data.routes[id].legs.some(l => !l.l && this.runOf({ ...l, r: l.r.replace(/[()]/g, '').replace(/ .*/, '').replace(/\/.*/, '') }) === i)));
    const box = (h, b) => b ? `<section style="margin-top:22px"><h3 style="margin-bottom:8px">${h}</h3>${b}</section>` : '';
    return `${Mountain.runProfile(q)}<p class="sm mute" style="text-align:center;margin-top:-2px">כהה יותר, תלול יותר</p><button class="link" data-act="runs">${icon('right', 18)} כל המסלולים</button><div style="display:flex;gap:12px;align-items:center">${disc(q.r, q.d, 's m')}<h2 dir="ltr" style="font:700 25px/1.15 Plex">${esc(q.n)}</h2></div>
      ${q.x ? '<div class="flag"><span>לא מופיע ברשימה הרשמית לעונה. לבדוק בבוקר אם הוא פתוח.</span></div>' : ''}
      <div class="big3 num"><div><b>${q.m >= 1000 ? (q.m / 1000).toFixed(1) : q.m}</b><span class="sm mute">${q.m >= 1000 ? 'ק״מ' : 'מ׳'} אורך</span></div><div><b>${(q.z[0] - q.z[1]).toLocaleString()}</b><span class="sm mute">מ׳ ירידה</span></div><div><b>${q.avg}%</b><span class="sm mute">שיפוע ממוצע</span></div></div>
      <p>${LV[q.d]}, פונה ל${q.face}.${q.max ? ` הקטע הכי תלול הוא ${q.max}%${q.max >= 40 ? ', וזה תלול באמת' : ''}, סביב ${q.at.toLocaleString()} מ׳.` : ''}</p>
      ${box('שמש', q.sun ? `<div class="sunbar"><i style="right:${(q.sun[0] - 480) / 5.4}%;width:${(q.sun[1] - q.sun[0]) / 5.4}%"></i></div><div class="sunh sm mute num"><span>8:00</span><span>12:30</span><span>17:00</span></div><p class="sm">ביום בהיר בתחילת ינואר, בערך מ-${t(q.sun[0])} עד ${t(q.sun[1])}.</p>` : '<p class="sm">רוב היום בצל.</p>')}
      ${box('איך מגיעים', lifts(q.up) + link(q.fr))}${box('לאן ממשיכים', link(q.to) + lifts(q.down))}${box('יציאות באמצע', link(q.mid))}${box('לעצור בדרך', q.eat.length ? this.eatTags(q.eat) : '')}${box('בסיבובים', loops.map(r => `<button class="chip" data-act="route" data-r="${r.id}" style="margin:0 0 8px 8px">${r.name}</button>`).join(''))}
      <p class="credit" style="padding-top:18px">שיפוע ושמש מחושבים ממפת גבהים, אז הם בערך.</p>`;
  },
  // my place: the map, the card on it, the profile and the current step. Only these change, not the whole screen
  here() {
    if (this.view !== 'mount' || !$('.map')) return; const f = Here.fix, me = P(Store.me), n = me.i || me.n[0]; const b = $('[data-here]'); if (b) { b.setAttribute('aria-pressed', Here.live); b.classList.toggle('fol', Here.follow); }
    Mountain.me(Here.live ? f : null, n, me.c); $('#hb').innerHTML = ''; document.querySelectorAll('.step.now').forEach(e => e.classList.remove('now')); 
    const card = (t, d, act) => { const e = document.createElement(act ? 'button' : 'div'); e.className = 'hc'; e.innerHTML = (d || '') + `<span>${t}</span>`; if (act) { e.dataset.act = 'run'; e.dataset.k = act - 1; } $('#hb').append(e); };
    if (!Here.live) { Mountain.meOn(null); if (Here.err) card(Here.err); return; }
    if (!f) return card(Here.err || 'מחפש אותך');
    const apt = Store.one('info', 'apt');
    if (!f.p) { Mountain.meOn(null); const d = Here.metres(f.ll, apt ? [apt.lat, apt.lon] : [45.9345, 7.6315]); return card(`אתם במרחק ${Math.round(d / 1000).toLocaleString()} ק״מ מצ׳רביניה. כשתגיעו להר, תופיע כאן נקודה.`); }
    if (f.old) { Mountain.meOn(null); return card(`<b>המיקום מלפני ${f.old < 100 ? f.old + ' שניות' : Math.round(f.old / 60) + ' דקות'}</b>מחכה לקליטת GPS חדשה`); }
    if (f.acc > 80) { Mountain.meOn(null); return card(`<b>המיקום לא מדויק כרגע</b>בטווח של ${this.km(f.acc)}. בחוץ, עם שמיים פתוחים, זה משתפר.`); }
    const r = Here.run(), l = Here.lift(), v = f.v > 1 ? `, ${Math.round(f.v * 3.6)} קמ״ש` : '', z = Math.round(f.z).toLocaleString() + ' מ׳', q = r && Mountain.data.runs[r.i];
    if (l && (!r || l.d < r.d)) card(`<b dir="ltr">${esc(l.l.n)}</b>ברכבל, גובה ${z}${v}`, disc('↑', null, 's lift')); else if (q) card(`<b dir="ltr">${esc(q.n)}</b>גובה ${z}${v}`, disc(q.r, q.d, 's'), r.i + 1); else card(`<b>לא על מסלול</b>גובה ${z}${v}${apt ? `. ${this.km(Here.metres(f.ll, [apt.lat, apt.lon]))} מהדירה בקו ישר` : ''}`);
    let left = null;
    if (this.rt) { const L = Mountain.data.routes[this.legId()].legs, a = Here.along(this.legId(), L); if (a) { const run = L.slice(a.i).filter(x => !x.l), cur = L[a.i], rest = (cur.l ? 0 : cur.m - a.m) + run.reduce((s, x) => s + (x === cur ? 0 : x.m), 0); Mountain.meOn(a.at, n, me.c); const s = [...document.querySelectorAll('.step')].find(e => (e.dataset.legs || '').split(',').includes(String(a.i))); s?.classList.add('now'); const nx = s?.nextElementSibling?.classList.contains('walk') ? s.nextElementSibling.nextElementSibling : s?.nextElementSibling; left = `נשארו ${this.km(rest)} גלישה עד הסוף.${nx ? ` אחרי הקטע הזה: <bdi>${nx.querySelector('b').textContent}</bdi>.` : ' זה הקטע האחרון.'}`; } else Mountain.meOn(null); }
    else if (this.run != null) { const Q = Mountain.data.runs[this.run]; let a = null, off = 0; Q.pc.forEach(([p, c], i) => { const x = Here.along('run' + this.run + '_' + i, [{ p, c, e: [[Q.e[i][0][0], 0]] }]); if (x && (!a || x.s < a.s)) a = x; }); if (a) { Mountain.meOn(a.at, n, me.c); left = `עברת ${this.km(a.at)}, נשארו ${this.km(Math.max(0, Q.m - a.at))}.`; } else Mountain.meOn(null); }
    if (left) $('#hb .hc span:last-child')?.insertAdjacentHTML('beforeend', `<i>${left}</i>`);
  },
  forecast() {
    const days = tripDays(); if (!Wx.d) return `<div class="wrap"><p>${Wx.err ? 'אין קליטה, והתחזית עוד לא נשמרה בטלפון הזה.' : 'טוען תחזית'}</p></div>`;
    const ski = days.filter(isSki), sc = d => { const t = Wx.at(d, 0), m = Wx.at(d, 1); return t ? t.gust + (t.code > 48 ? 30 : t.code > 2 ? 12 : 0) + Math.max(0, -m.hi) : 999; }, best = ski.filter(d => Wx.at(d, 0)).sort((a, b) => sc(a) - sc(b))[0];
    return `<div class="wrap">${best ? `<h2>${DAY[parse(best).getDay()]} נראה הכי טוב</h2><p class="mute" style="margin:8px 0 18px">הכי פחות רוח וענן מבין ימי הסקי, לפי התחזית כרגע. ${Wx.age()}.</p>` : ''}
    ${ALT.map((a, i) => `<section class="card" style="margin-bottom:12px"><h3>${a[0]} <span class="mute num" style="font:500 16px Plex">${a[1].toLocaleString()} מ׳</span></h3><table class="fc num"><thead><tr><th>יום</th><th></th><th>מעלות</th><th>שלג</th><th>רוח</th></tr></thead><tbody>${days.map(d => { const w = Wx.at(d, i); return `<tr class="${d === best ? 'cur' : ''}"><td>${DAY[parse(d).getDay()]}</td>${w ? `<td>${icon(Wx.ic(w.code), 20)}</td><td dir="ltr">${w.lo}° / ${w.hi}°</td><td>${w.snow ? w.snow + ' ס״מ' : '0'}</td><td>${w.gust >= 70 ? `<b style="color:#a3400a">${w.gust}</b>` : w.gust}</td>` : '<td colspan="4" class="mute">עוד אין</td>'}</tr>`; }).join('')}</tbody></table></section>`).join('')}
    <p class="credit">רוח: המשבים החזקים ביום, בקמ״ש. נתונים: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></p></div>`;
  },
  pass() {
    return `<div class="wrap"><h2>סקיפס</h2><p style="margin:8px 0 16px">המקומי פותח את צ׳רביניה ואת ולטורננש. הבינלאומי מוסיף את צרמט.</p><div class="card"><table class="p num"><thead><tr><th>מבוגר</th><th>מקומי</th><th>בינלאומי</th></tr></thead>${PASS.rows.map(r => `<tr><td>${r[0]}</td><td><b dir="ltr">${r[1].toFixed(2).replace('.00', '')} €</b></td><td><b dir="ltr">${r[2]} €</b></td></tr>`).join('')}</table></div>
    <p class="sm mute" style="margin:10px 2px">אפשר לקנות מקומי ולהוסיף יום אחד בצרמט, 52 € ליום.</p>
    <section class="sec"><header><h2>מה חובה לדעת</h2></header><div class="card"><table class="p">${PASS.rules.map(r => `<tr><td style="width:112px;vertical-align:top"><b>${r[0]}</b></td><td class="sm">${r[1]}</td></tr>`).join('')}</table></div></section>
    <p class="credit" style="margin-top:14px">לפי האתר הרשמי של צ׳רביניה ומדריכי העונה, נקרא ב-28 בדצמבר.</p></div>`;
  },

  /* ── רשימות ── */
  gearRow(g) { return `<div class="row"><button class="g" data-act="drop" data-id="${g.id}">${esc(g.t)}${g.h && !g.by ? ' <span class="sug">הצעה</span>' : ''}</button>${g.by ? `<button class="held" data-act="drop" data-id="${g.id}" aria-label="${esc(g.t)}, אצל ${esc(P(g.by).n)}">${av(g.by, 'sm')}${esc(P(g.by).n)}</button>` : `<button class="take" data-act="take" data-id="${g.id}" aria-label="עליי: ${esc(g.t)}">עליי</button>`}</div>`; },
  todoRow(t) { return `<button class="row ${t.ok ? 'on' : ''}" data-act="todo" data-id="${t.id}" aria-pressed="${!!t.ok}"><span class="chk">${icon('check', 18)}</span><span class="g">${esc(t.t)}${t.d && !t.ok ? `<span class="sm mute" style="display:block">${esc(t.d)}</span>` : ''}</span>${t.ok ? av(t.ok, 'sm') : ''}</button>`; },
  gear() {
    const s = this.seg.gear, me = Store.me, head = `<div class="wrap"><div class="pagehead"><h1>רשימות</h1></div>${this.segs('gear', [['us', 'ביחד'], ['me', 'התיק שלי'], ['todo', 'לסגור']])}`, by = (a, b) => (a.s || a.ts) - (b.s || b.ts);
    const add = (act, ph) => `<form class="add" data-form="${act}"><input name="t" maxlength="90" autocomplete="off" placeholder="${ph}" aria-label="${ph}"><button class="btn">להוסיף</button></form>`;
    if (s === 'us') {
      const g = Store.list('gear').sort(by), o = g.filter(x => !x.by), h = g.filter(x => x.by), n = people().map(p => [p, h.filter(x => x.by === p.id).length]);
      return head + `<div class="chips" style="margin-bottom:16px" ${h.length ? '' : 'hidden'}>${n.map(([p, c]) => `<span class="held">${av(p.id, 'sm')}<span class="num">${c}</span></span>`).join('')}</div><div class="list">${o.map(x => this.gearRow(x)).join('') || '<div class="row"><b>לכל דבר יש מי שמביא אותו.</b></div>'}${add('gear', 'עוד משהו שצריך')}</div>${h.length ? `<section class="sec"><header><h3>כבר אצל מישהו</h3></header><div class="list">${h.map(x => this.gearRow(x)).join('')}</div></section>` : ''}</div>`;
    }
    if (s === 'todo') { const t = Store.list('todo').sort(by); return head + `<div class="list">${t.filter(x => !x.ok).map(x => this.todoRow(x)).join('') || '<div class="row"><b>הכול סגור.</b></div>'}${add('todo', 'עוד משהו לסגור')}</div>${t.some(x => x.ok) ? `<section class="sec"><header><h3>סגור</h3></header><div class="list">${t.filter(x => x.ok).map(x => this.todoRow(x)).join('')}</div></section>` : ''}</div>`; }
    const pk = Store.one('pack', me) || {}, notes = Store.one('info', 'packnotes') || {}, mine = Object.keys(pk).filter(k => k.startsWith('x_')), all = PACK.flatMap(c => c[1].map(i => i[0])).concat(mine), done = all.filter(i => pk['d_' + i]).length;
    const row = (id, t, x) => `<div class="row ${pk['d_' + id] ? 'on' : ''}" style="padding-inline-end:4px"><button data-act="pack" data-id="${id}" aria-pressed="${!!pk['d_' + id]}" class="${pk['d_' + id] ? 'on' : ''}" style="display:flex;align-items:center;gap:12px;flex:1;min-height:44px"><span class="chk">${icon('check', 18)}</span><span class="g">${esc(t)}${notes[id] ? `<span class="sm mute" style="display:block">${esc(notes[id])}</span>` : ''}</span></button>${x ? `<button class="x" data-act="unpack" data-id="${id}" aria-label="למחוק ${esc(t)}">${icon('trash', 19)}</button>` : ''}</div>`;
    return head + `<p><b class="num">${done} מתוך ${all.length}</b> בתיק</p><div class="bar"><i style="width:${done / all.length * 100}%"></i></div>${PACK.map(c => `<section style="margin-bottom:22px"><h3 style="margin-bottom:10px">${c[0]}</h3><div class="list">${c[1].map(i => row(i[0], i[1])).join('')}</div></section>`).join('')}<section><h3 style="margin-bottom:10px">רק שלי</h3><div class="list">${mine.map(k => row(k, pk[k], 1)).join('')}${add('pack', 'עוד משהו לתיק')}</div></section></div>`;
  },

  /* ── קופה ── */
  balances() {
    const ids = people().map(p => p.id), net = Object.fromEntries(ids.map(i => [i, 0])); let tot = 0;
    Store.list('exp').forEach(x => { const f = x.f ? x.f.split(',').filter(i => i in net) : ids; if (!f.length || !(x.by in net)) return; tot += x.e; net[x.by] += x.e; f.forEach(i => { net[i] -= x.e / f.length; }); });
    const c = ids.filter(i => net[i] > .005).map(i => [i, net[i]]).sort((a, b) => b[1] - a[1]), d = ids.filter(i => net[i] < -.005).map(i => [i, -net[i]]).sort((a, b) => b[1] - a[1]), tr = [];
    while (c.length && d.length) { const v = Math.min(c[0][1], d[0][1]); if (v > .01) tr.push([d[0][0], c[0][0], v]); c[0][1] -= v; d[0][1] -= v; if (c[0][1] < .01) c.shift(); if (d[0][1] < .01) d.shift(); }
    return { tot, net, tr };
  },
  money() {
    const { tot, net, tr } = this.balances(), ex = Store.list('exp').sort((a, b) => b.ts - a.ts), me = Store.me;
    return `<div class="wrap"><div class="pagehead"><h1>קופה</h1></div><div class="card"><div class="tot num">${eur(tot)}</div><p class="mute" style="margin-top:10px">${tot ? `יצא עד עכשיו, בערך <span dir="ltr">₪${Math.round(tot * Fx.r.ILS).toLocaleString()}</span>` : 'ההוצאה הראשונה פותחת את הקופה.'}</p><button class="btn go w" style="margin-top:14px" data-act="exp">${icon('plus', 20)}הוצאה</button></div>
    ${tot ? `<div class="two"><section class="sec"><header><h2>מאזן</h2></header><div class="card" style="padding-block:6px">${people().map(p => { const n = net[p.id]; return `<div class="bal">${av(p.id)}<span class="g">${esc(p.n)}${p.id === me ? ' <span class="mute">(הטלפון הזה)</span>' : ''}</span><span class="num ${n > .01 ? 'pos' : n < -.01 ? 'neg' : 'mute'}" dir="ltr">${Math.abs(n) < .01 ? '0' : (n > 0 ? '+' : '−') + eur(Math.abs(n))}</span></div>`; }).join('')}</div></section>
    <section class="sec"><header><h2>ככה נסגרים</h2>${tr.length ? '<button class="link" data-act="copy">להעתיק לקבוצה</button>' : ''}</header><div class="card">${tr.map(t => `<div class="bal">${av(t[0], 'sm')}<span class="g">${esc(P(t[0]).n)} ← ${esc(P(t[1]).n)}</span><b class="num" dir="ltr">${eur(t[2])}</b></div>`).join('') || 'אף אחד לא חייב כלום.'}</div></section></div>
    <section class="sec"><header><h2>הוצאות</h2></header><div class="list">${ex.map(x => `<button class="row" data-act="exp" data-id="${x.id}">${av(x.by)}<span class="g"><b>${esc(x.t)}</b><span class="sm mute" style="display:block">${x.f ? 'על ' + x.f.split(',').map(i => esc(P(i).n)).join(', ') : 'על כולם'}</span></span><b class="num" dir="ltr">${x.a.toLocaleString()} ${({ EUR: '€', ILS: '₪', CHF: 'CHF' })[x.c]}</b></button>`).join('')}</div></section>` : ''}</div>`;
  },
  expForm(id) {
    const x = id ? Store.one('exp', id) : { by: Store.me, c: 'EUR' }; let by = x.by, f = new Set(x.f ? x.f.split(',') : people().map(p => p.id)); const chip = (p, on, k) => `<button type="button" class="chip" data-${k}="${p.id}" aria-pressed="${on}">${av(p.id, 'sm')}${esc(p.n)}</button>`;
    Sheet.open(id ? 'הוצאה' : 'הוצאה חדשה', `<form><div style="display:flex;gap:8px"><input name="a" inputmode="decimal" placeholder="כמה" aria-label="סכום" value="${x.a ?? ''}" style="font-weight:700;font-size:28px;height:64px" autocomplete="off"><select name="c" aria-label="מטבע" style="width:100px;height:64px"><option value="EUR">€ יורו</option><option value="ILS">₪ שקל</option><option value="CHF">פרנק</option></select></div>
      <label for="xt">על מה</label><input id="xt" name="t" maxlength="70" value="${esc(x.t)}" placeholder="פיצה, מונית, סקיפסים" autocomplete="off"><label>מי שילם</label><div class="chips" data-g="by">${people().map(p => chip(p, p.id === by, 'by')).join('')}</div><label>על מי</label><div class="chips" data-g="f">${people().map(p => chip(p, f.has(p.id), 'f')).join('')}</div>
      <button class="btn go w" style="margin-top:20px">${id ? 'לשמור' : 'להוסיף'}</button>${id ? '<button type="button" class="btn bad w" style="margin-top:8px" data-del>למחוק</button>' : ''}</form>`, e => {
      const b = e.target.closest('[data-by]'), g = e.target.closest('[data-f]');
      if (b) { by = b.dataset.by; $('#sheet').querySelectorAll('[data-by]').forEach(k => k.setAttribute('aria-pressed', k === b)); }
      if (g) { const i = g.dataset.f; f.has(i) ? f.delete(i) : f.add(i); g.setAttribute('aria-pressed', f.has(i)); }
      if (e.target.closest('[data-del]')) { const old = Store.one('exp', id); Store.del('exp', id); Sheet.close(); toast('ההוצאה נמחקה', () => Store.set('exp', id, old)); }
    });
    const form = $('#sheet form'); form.c.value = x.c; if (!id) form.a.focus();
    form.onsubmit = e => {
      e.preventDefault(); const a = parseFloat(form.a.value.replace(/,/g, '')), c = form.c.value, t = form.t.value.trim(), rate = Fx.r[c];
      if (!(a > 0)) return toast('חסר סכום'); if (!t) return toast('חסר על מה'); if (!f.size) return toast('לסמן על מי ההוצאה'); if (!rate) return toast('אין כרגע שער לפרנק. אפשר לרשום ביורו');
      const v = { a, c, t, by, f: f.size === people().length ? null : [...f].join(','), e: Math.round(a / rate * 100) / 100 }; if (!v.f && !id) delete v.f;
      id ? Store.set('exp', id, v) : Store.add('exp', v); Sheet.close();
    };
  },
  games() { return Games.view(); },

  act: {
    nav(b) { const v = b.dataset.v; if (b.dataset.seg) App.seg[v] = b.dataset.seg; if (App.view === v && v === 'mount' && App.run != null) return App.act.runs(); if (App.view === v && v === 'mount' && App.rt) return App.act.routes(); App.go(v); },
    back() { history.back(); }, iam(b) { Store.me = b.dataset.id; App.render(true); },
    whoami() {
      if (Store.guest) return Sheet.open('אתם כאן כאורחים', '<p>אפשר ללחוץ על הכול. השמות, התאריכים והסכומים הם לדוגמה, ומה שמשנים נמחק כשסוגרים.</p><button class="btn w" style="margin-top:16px" data-exit>לצאת ממצב אורח</button>', e => { if (e.target.closest('[data-exit]')) { history.replaceState(null, '', location.pathname + location.search); location.reload(); } });
      Sheet.open('של מי הטלפון?', `<div class="chips">${people().map(p => `<button class="chip" data-id="${p.id}" aria-pressed="${p.id === Store.me}">${av(p.id, 'sm')}${esc(p.n)}</button>`).join('')}</div><button class="btn soft w" style="margin-top:20px" data-asguest>לראות את האתר כאורח</button>`, e => { if (e.target.closest('[data-asguest]')) { location.hash = 'guest'; return; } const b = e.target.closest('[data-id]'); if (b) { Store.me = b.dataset.id; Sheet.close(); } }); },
    day(b) { App.day = b.dataset.d; App.render(); }, seg(b) { App.seg[b.dataset.k] = b.dataset.s; Mountain.stop(); App.render(true); },
    take(b) { const id = b.dataset.id; Store.set('gear', id, { by: Store.me }, { free: 1 }); toast('עליך', () => Store.set('gear', id, { by: null })); },
    drop(b) { const g = Store.one('gear', b.dataset.id), id = b.dataset.id; Sheet.open(g.t, `<p>${g.by ? 'אצל ' + esc(P(g.by).n) + '.' : 'עוד אין מי שמביא.'}</p>${g.by ? '<button class="btn w" style="margin-top:16px" data-k="free">לשחרר, שמישהו אחר יביא</button>' : ''}<button class="btn bad w" style="margin-top:8px" data-k="del">להוריד מהרשימה</button>`, e => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return; const old = { ...g }; k === 'free' ? Store.set('gear', id, { by: null }) : Store.del('gear', id); Sheet.close(); toast(k === 'free' ? 'חזר לרשימה' : 'ירד מהרשימה', () => Store.set('gear', id, old)); }); },
    todo(b) { const t = Store.one('todo', b.dataset.id); Store.set('todo', b.dataset.id, { ok: t.ok ? null : Store.me }); },
    pack(b) { const id = 'd_' + b.dataset.id; Store.set('pack', Store.me, { [id]: Store.one('pack', Store.me)?.[id] ? null : 1 }); },
    unpack(b) { const id = b.dataset.id; Store.set('pack', Store.me, { [id]: null, ['d_' + id]: null }); },
    exp(b) { App.expForm(b.dataset.id); },
    async copy() { const { tr, tot } = App.balances(), t = `קופה צ׳רביניה, סה״כ ${eur(tot)}\n` + tr.map(x => `מ${P(x[0]).n} ל${P(x[1]).n}: ${eur(x[2])}`).join('\n'); try { await navigator.clipboard.writeText(t); toast('הועתק'); } catch { toast('ההעתקה לא הצליחה'); } },
    after() { App.go('aft'); }, pickeve(b) { App.go('aft', { for: b.dataset.d }); },
    seteve(b) { Store.set('days', App.for, { a: b.dataset.id }); App.day = App.for; history.back(); },
    aft1(b) { const a = App.after.find(x => x.id === b.dataset.id); Sheet.open(a.n, `<p>${esc(a.t)}</p><p class="mute sm" style="margin-top:8px">${esc(a.w)}. ${esc(a.h)}.</p><p style="margin-top:6px"><b>${esc(a.p)}</b></p>${a.warn ? `<div class="flag"><span>${esc(a.warn)}</span></div>` : ''}<label>לאיזה יום</label><div class="chips">${tripDays().slice(0, -1).map(d => { const off = a.days && !a.days.includes(d); return `<button class="chip" data-d="${d}" ${off ? 'disabled style="opacity:.4"' : ''} aria-pressed="${Store.one('days', d)?.a === a.id}">${DAY[parse(d).getDay()]}</button>`; }).join('')}</div><div class="chips" style="margin-top:18px">${a.tel ? `<a class="btn soft" href="tel:${a.tel.replace(/ /g, '')}">${icon('phone', 18)}<span dir="ltr">${a.tel}</span></a>` : ''}<a class="btn soft" href="${a.u}" target="_blank" rel="noopener">לאתר</a></div>`, e => { const d = e.target.closest('[data-d]')?.dataset.d; if (!d) return; const on = Store.one('days', d)?.a === a.id; Store.set('days', d, { a: on ? null : a.id }); Sheet.close(); toast(on ? 'ירד מהיום הזה' : `נכנס ליום ${DAY[parse(d).getDay()]}`); }); },
    note(b) { const d = b.dataset.d; Sheet.open('הערה ליום ' + DAY[parse(d).getDay()], `<form><textarea name="n" maxlength="240" aria-label="הערה">${esc(Store.one('days', d)?.n)}</textarea><button class="btn go w" style="margin-top:12px">לשמור</button></form>`); $('#sheet textarea').focus(); $('#sheet form').onsubmit = e => { e.preventDefault(); Store.set('days', d, { n: e.target.n.value.trim() || null }); Sheet.close(); }; },
    flight(b) { const k = b.dataset.e, f = Store.one('info', k) || {}; Sheet.open(k === 'in' ? 'הטיסה הלוך' : 'הטיסה חזור', `<form><label for="f1">מספר טיסה</label><input id="f1" name="no" dir="ltr" maxlength="12" value="${esc(f.no)}" autocomplete="off"><label for="f2">שדות תעופה</label><input id="f2" name="from" maxlength="50" value="${esc(f.from)}" autocomplete="off"><label for="f3">המראה ונחיתה</label><input id="f3" name="time" dir="ltr" maxlength="30" value="${esc(f.time)}" autocomplete="off"><label for="f4">הערה</label><input id="f4" name="note" maxlength="90" value="${esc(f.note)}" autocomplete="off"><button class="btn go w" style="margin-top:18px">לשמור</button></form>`); $('#sheet form').onsubmit = e => { e.preventDefault(); const v = {}; ['no', 'from', 'time', 'note'].forEach(n => { v[n] = e.target[n].value.trim() || null; }); Store.set('info', k, v); Sheet.close(); }; },
    pickroute(b) { App.seg.mount = 'map'; App.go('mount', { for: b.dataset.d }); }, openroute(b) { App.seg.mount = 'map'; App.go('mount', { rt: b.dataset.r }); },
    all(b) { App.all = +b.dataset.v; Mountain.show(null); App.tip(null); App.mountBody(); },
    run(b) { App.run = +b.dataset.k; App.rt = null; Mountain.stop(); Here.follow = false; history.pushState({ view: 'mount', run: App.run }, ''); App.tip(null); App.mountBody(); Mountain.mark(Mountain.data.runs[App.run].i); scrollTo(0, 0); },
    runs() { App.run = null; App.all = 1; App.mountBody(); Mountain.show(null); App.here(); },
    lv(b) { const l = +b.dataset.l; App.lv = App.lv === l ? null : l; App.mountBody(); },
    route(b) { App.run = null; Here.follow = false; App.rt = b.dataset.r; App.tab = 0; history.pushState({ view: 'mount', rt: App.rt, for: App.for }, ''); App.tip(null); App.mountBody(); Mountain.show(App.legId()); scrollTo(0, 0); App.here(); },
    routes() { App.rt = null; Mountain.stop(); App.mountBody(); Mountain.show(null); App.here(); }, tab(b) { App.tab = +b.dataset.i; Mountain.stop(); App.mountBody(); Mountain.show(App.legId()); App.here(); },
    ride() { scrollTo(0, 0); Mountain.ride(App.legId()); },
    setroute(b) { const d = b.dataset.d, on = Store.one('days', d)?.r === App.rt; Store.set('days', d, { r: on ? null : App.rt }); App.day = d; App.mountBody(); toast(on ? 'ירד מהיום הזה' : `הסיבוב של יום ${DAY[parse(d).getDay()]}`); },
  },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b || $('#sheet').contains(b)) return; (App.act[b.dataset.act] || Games.act[b.dataset.act])?.(b); });
document.addEventListener('submit', e => { const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault(); const t = f.t.value.trim(); if (!t) return; const k = f.dataset.form; f.t.blur(); if (k === 'pack') Store.set('pack', Store.me, { ['x_' + Store.uid()]: t }); else Store.add(k, { t }); App.render(); $(`[data-form="${k}"] input`)?.focus(); });
document.addEventListener('focusout', () => { if (App.stale) { App.stale = 0; setTimeout(() => App.render(), 50); } });
App.start();
