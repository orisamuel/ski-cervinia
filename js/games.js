const Games = {
  time: ms => { const s = ms / 1000; return Math.floor(s / 60) + ':' + (s % 60).toFixed(1).padStart(4, '0'); },
  lines() { const L = []; for (let i = 0; i < 4; i++) { L.push([0, 1, 2, 3].map(j => i * 4 + j)); L.push([0, 1, 2, 3].map(j => j * 4 + i)); } L.push([0, 5, 10, 15], [3, 6, 9, 12]); return L; },
  view() {
    const sc = Store.list('scores').filter(s => s.t && P(s.id).n !== '?').sort((a, b) => a.t - b.t), bg = Store.data.bingo || {}, hit = i => bg['b' + i], win = new Set(this.lines().filter(l => l.every(hit)).flat()), n = this.lines().filter(l => l.every(hit)).length;
    const fl = Store.list('falls'), cnt = id => fl.filter(f => f.by === id).length, mx = Math.max(1, ...people().map(p => cnt(p.id))), lastFall = fl.sort((a, b) => b.ts - a.ts)[0], beds = Store.one('info', 'beds')?.l || [], draw = Store.one('beds', 'draw');
    return `<div class="wrap"><div class="pagehead"><h1>משחקים</h1></div>
    <button class="play" data-act="play"><h2>לרדת בוונטינה</h2><p style="margin:10px 0 18px;max-width:17em">המסלול האמיתי, מהקרחון ועד הכפר. מי מגיע ראשון?</p><span class="btn go">${icon('play', 18)}יוצאים</span></button>
    ${sc.length ? `<div class="list" style="margin-top:10px">${sc.map((s, i) => `<div class="row"><span class="num" style="font-weight:700;width:14px">${i + 1}</span>${av(s.id)}<span class="g">${esc(P(s.id).n)}</span><b class="num" dir="ltr">${this.time(s.t)}</b></div>`).join('')}</div>` : ''}
    <div class="two"><section class="sec"><header><h2>מי נפל</h2></header><div class="card"><div class="pod">${people().map(p => `<button data-act="fall" data-id="${p.id}" style="--c:${p.c}" aria-label="${esc(p.n)}, ${cnt(p.id)} נפילות. להוסיף נפילה">${esc(p.n)}<i class="num" style="height:${22 + cnt(p.id) / mx * 58}%">${cnt(p.id)}</i></button>`).join('')}</div><p class="sm mute" style="margin-top:12px">${lastFall ? `אחרונה: ${esc(P(lastFall.by).n)}, ${FALLS[lastFall.w] || ''}. <button class="link" style="min-height:0" data-act="unfall" data-id="${lastFall.id}">לא נחשב</button>` : 'לוחצים על שם כשזה קורה.'}</p></div></section>
    ${beds.length ? `<section class="sec"><header><h2>מי ישן איפה</h2></header><div class="list">${beds.map((b, i) => { const id = draw?.o?.split(',')[i]; return `<div class="bed"><span class="g" style="flex:1">${esc(b)}</span><span class="slot" data-slot="${i}">${id ? av(id, 'sm') + esc(P(id).n) : ''}</span></div>`; }).join('')}<div style="padding:12px"><button class="btn ${draw ? 'soft' : 'go'} w" data-act="beds">${draw ? 'להגריל מחדש' : 'להגריל מיטות'}</button></div></div></section>` : ''}</div>
    <section class="sec"><header><h2>בינגו הר</h2><span class="mute">${n ? (n === 1 ? 'שורה אחת' : n + ' שורות') : `${BINGO.filter((_, i) => hit(i)).length} מתוך 16`}</span></header><div class="bingo">${BINGO.map((t, i) => { const h = hit(i); return `<button class="cell ${h ? 'on' : ''} ${win.has(i) ? 'win' : ''}" ${h ? `style="--c:${P(h.by).c}"` : ''} data-act="bingo" data-i="${i}" aria-pressed="${!!h}">${t}${h ? `<small>${esc(P(h.by).n)}</small>` : ''}</button>`; }).join('')}</div></section>
    <section class="sec"><header><h2>מי מזמין?</h2></header><div class="card" style="text-align:center"><div id="pay" style="min-height:108px;display:grid;place-content:center;justify-items:center;gap:8px;font-weight:700">${people().map(p => av(p.id, 'sm')).join('').replace(/^/, '<span style="display:flex;gap:6px">') + '</span>'}</div><button class="btn w" data-act="pay">שהגורל יחליט</button></div></section></div>`;
  },
  act: {
    play() { Game.start(); },
    fall(b) { const id = b.dataset.id; Sheet.open('נפילה של ' + P(id).n, `<div class="chips">${FALLS.map((f, i) => `<button class="chip" data-w="${i}">${f}</button>`).join('')}</div>`, e => { const w = e.target.closest('[data-w]')?.dataset.w; if (w == null) return; const k = Store.add('falls', { by: id, w: +w }); Sheet.close(); toast('נרשם', () => Store.del('falls', k)); }); },
    unfall(b) { const id = b.dataset.id, o = Store.one('falls', id); Store.del('falls', id); toast('הנפילה נמחקה', () => Store.set('falls', id, o)); },
    bingo(b) { const k = 'b' + b.dataset.i, h = Store.one('bingo', k); if (h) { Store.del('bingo', k); toast('הסימון ירד', () => Store.set('bingo', k, h)); return; } const was = Games.lines().filter(l => l.every(i => Store.one('bingo', 'b' + i))).length; Store.set('bingo', k, { by: Store.me, ts: Date.now() }, { free: 1 }); if (Games.lines().filter(l => l.every(i => Store.one('bingo', 'b' + i))).length > was) toast('בינגו! שורה שלמה'); },
    beds() {
      const run = () => { const ids = people().map(p => p.id); const sh = () => { const a = [...ids]; for (let i = a.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }; const end = sh(); let n = 0;
        document.querySelector('[data-act=beds]').disabled = true; const t = setInterval(() => { n++; const s = sh(); document.querySelectorAll('[data-slot]').forEach((el, i) => { const id = n > 8 + i * 4 ? end[i] : s[i]; el.innerHTML = av(id, 'sm') + esc(P(id).n); }); if (n > 27) { clearInterval(t); Store.set('beds', 'draw', { o: end.join(','), by: Store.me, ts: Date.now() }); } }, 90); };
      if (!Store.one('beds', 'draw')) return run();
      Sheet.open('להגריל מחדש?', '<p>ההגרלה הקודמת תימחק אצל כולם.</p><button class="btn go w" data-ok style="margin-top:16px">להגריל</button>', e => { if (e.target.closest('[data-ok]')) { Sheet.close(); run(); } });
    },
    pay(b) { const ps = people(), el = document.getElementById('pay'), w = ps[crypto.getRandomValues(new Uint32Array(1))[0] % ps.length]; let n = 0; b.disabled = true; const t = setInterval(() => { const p = ++n > 16 ? w : ps[n % ps.length]; el.innerHTML = av(p.id, 'lg') + esc(p.n); if (n > 16) { clearInterval(t); b.disabled = false; } }, 95); },
  },
};

/* ── הוונטינה ── */
const Game = {
  on: false,
  async start() {
    await Mountain.load(); const C = Mountain.data.course, L = (C.x.length - 1) * C.step, me = Store.me; this.on = true;
    const el = document.createElement('div'); el.id = 'game'; el.innerHTML = `<canvas></canvas><div class="hud"><div><b class="num" data-t>0:00.0</b><span class="sm">זמן</span></div><button data-q aria-label="יציאה">${icon('x')}</button><div><b class="num" data-z>3,435</b><span class="sm">גובה</span></div></div><div class="call"></div><div class="mid"></div>`;
    document.body.append(el); document.body.style.overflow = 'hidden';
    const cv = el.querySelector('canvas'), g = cv.getContext('2d'), mid = el.querySelector('.mid'), call = el.querySelector('.call'), T = el.querySelector('[data-t]'), Z = el.querySelector('[data-z]'); let W, H, mx, my, dpr;
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = el.clientWidth; H = el.clientHeight; cv.width = W * dpr; cv.height = H * dpr; mx = Math.min(W, 620) / 74; my = H / 330; }; size(); addEventListener('resize', size);
    // same mountain for everybody: obstacles come from a fixed seed
    let sd = 77; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, lerp = (a, s) => { const i = Math.max(0, Math.min(a.length - 2, Math.floor(s / C.step))), f = s / C.step - i; return a[i] + (a[i + 1] - a[i]) * Math.max(0, Math.min(1, f)); };
    const cx = s => lerp(C.x, s) * .4, zz = s => lerp(C.z, s), hw = s => 17 + 4 * Math.sin(s / 310) + 3 * Math.sin(s / 97 + 1);
    const ob = []; for (let s = 330; s < L - 220;) { const r = rnd(), e = hw(s) - 4, x = (rnd() * 2 - 1) * e, p = s / L; ob.push(r < .42 ? { k: 'skier', s, x, a: rnd() * 6, w: 3 + rnd() * 5, c: ['#e4572e', '#8a4fd3', '#1e9e7a', '#c98a00', '#e83f8b'][Math.floor(rnd() * 5)] } : r < .56 ? { k: 'school', s, x: x * .5, d: rnd() < .5 ? 1 : -1 } : r < .7 ? { k: 'ice', s, x, } : r < .8 ? { k: 'cat', s, x: x * .8 } : r < .9 ? { k: 'rock', s, x } : { k: 'boost', s, x: x * .7 }); s += 112 - p * 42 + rnd() * 34; }
    const side = []; for (let s = -100; s < L + 400; s += 17) for (const d of [-1, 1]) if (rnd() < .72) side.push({ s: s + rnd() * 14, x: cx(Math.max(0, s)) + d * (hw(s) + 7 + rnd() * 24), r: .7 + rnd() * .8, z: zz(Math.max(0, Math.min(L, s))) });
    const marks = [[2810, 'צ׳ימה ביאנקה לאגי'], [2430, 'הפנייה לצ׳יילו אלטו'], [2120, 'רואים את הכפר']].map(m => ({ s: C.z.findIndex(z => z <= m[0]) * C.step, t: m[1] }));
    let s, x, vx, v, t, fell, fall, inv, ice, boost, target, keys, tr, spray, done, raf, prev, live;
    const reset = () => { s = 0; x = cx(0); vx = 0; v = 0; t = 0; fell = 0; fall = 0; inv = 0; ice = 0; boost = 0; target = null; keys = 0; tr = []; spray = []; done = 0; live = 0; ob.forEach(o => { o.hit = 0; }); marks.forEach(m => { m.d = 0; }); };
    const px = X => W / 2 + (X - cam) * mx, py = S => H * .27 + (S - s) * my; let cam = 0;
    const say = q => { call.textContent = q; call.style.opacity = 1; clearTimeout(say.t); say.t = setTimeout(() => { call.style.opacity = 0; }, 1500); };
    function crash() { fell++; fall = 1.05; v = 0; vx = 0; inv = 2.3; navigator.vibrate?.(70); for (let i = 0; i < 26; i++) spray.push({ x, s, a: rnd2() * 6.3, q: 8 + rnd2() * 26, l: 1 }); }
    const rnd2 = Math.random;
    function update(d) {
      if (live) t += d * 1000; if (inv > 0) inv -= d; if (ice > 0) ice -= d; if (boost > 0) boost -= d;
      if (fall > 0) { fall -= d; } else if (live) {
        const off = Math.abs(x - cx(s)) > hw(s); let want = 0; if (keys) want = keys * 62; else if (target != null) want = Math.max(-62, Math.min(62, ((target - W / 2) / mx + cam - x) * 5.2));
        vx += (want - vx) * Math.min(1, d * (ice > 0 ? 1.1 : 8)); const top = off ? 34 : (boost > 0 ? 158 : 112) - Math.abs(vx) * .38; v += (top - v) * Math.min(1, d * (v > top ? 3.2 : .95)); s += v * d; x += vx * d;
        const lim = hw(s) + 13; if (Math.abs(x - cx(s)) > lim) { x = cx(s) + Math.sign(x - cx(s)) * lim; vx *= .5; }
        if (Math.abs(vx) > 22 || off) for (let i = 0; i < 2; i++) spray.push({ x: x - Math.sign(vx) * .8, s: s - 1, a: Math.PI + Math.atan2(4, vx) + (rnd2() - .5), q: 5 + rnd2() * 10, l: .5 });
        tr.push([x, s, vx]); if (tr.length > 90) tr.shift();
        for (const o of ob) { const oy = Math.abs(o.s - s); if (oy > 14 || o.hit) continue; const X = ox(o), dx = Math.abs(X - x); if (o.k === 'boost') { if (oy < 5 && dx < 4.5) { boost = 1.5; v = 150; o.hit = 1; } } else if (o.k === 'ice') { if (oy < 7 && dx < 6) ice = .55; } else if (inv <= 0 && oy < (o.k === 'cat' ? 6 : 3.4) && (o.k === 'school' ? school(o).some(q => Math.abs(q - x) < 1.5) : dx < (o.k === 'cat' ? 4.2 : o.k === 'rock' ? 2.6 : 2))) crash(); }
        for (const m of marks) if (!m.d && s > m.s) { m.d = 1; say(m.t); }
        if (s >= L && !done) finish();
      }
      cam += ((x * .72 + cx(s) * .28) - cam) * Math.min(1, d * 7); spray = spray.filter(p => (p.l -= d * 1.7) > 0); spray.forEach(p => { p.x += Math.cos(p.a) * p.q * d; p.s += Math.sin(p.a) * p.q * d * 1.6; });
    }
    const ox = o => cx(o.s) + (o.k === 'skier' ? Math.max(-hw(o.s) + 3, Math.min(hw(o.s) - 3, o.x + Math.sin(o.a + (o.s - s) / 38) * o.w)) : o.x), school = o => [0, 1, 2, 3, 4].map(i => cx(o.s) + o.x + o.d * (i * 3.1 - 6 + (o.s - s) * .035));
    const rr = (X, Y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(X, Y, w, h, r); g.fill(); };
    function skier(X, Y, a, c, k = 1, down) {   // seen from above and behind: two skis, shoulders, helmet
      g.save(); g.translate(X, Y); g.fillStyle = '#171c4826'; g.beginPath(); g.ellipse(3 * k, 4 * k, 10 * k, 13 * k, 0, 0, 7); g.fill(); g.rotate(down ? 1.2 + Math.sin(t / 60) * .5 : -a); g.lineCap = 'round'; g.strokeStyle = '#171c48'; g.lineWidth = 2.6 * k;
      for (const d of [-3.6, 3.6]) { g.beginPath(); g.moveTo((d + (down ? d * 2 : 0)) * k, -12 * k); g.lineTo((d - (down ? d : 0)) * k, 14 * k); g.stroke(); } g.lineWidth = 1.5 * k; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 8 * k, 0); g.lineTo(d * 12 * k, -11 * k); g.stroke(); }
      rr(-8.5 * k, -5 * k, 17 * k, 10.500 * k, 5 * k, c); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 1 * k, 5.2 * k, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(0, .4 * k, 4 * k, 0, 7); g.fill(); g.restore();
    }
    function render() {
      g.setTransform(dpr, 0, 0, dpr, 0, 0); const alt = Math.max(0, Math.min(1, (zz(s) - 2050) / 1350)); g.fillStyle = `rgb(${196 + alt * 18},${212 + alt * 10},${234 + alt * 6})`; g.fillRect(0, 0, W, H);
      const a = s - H * .27 / my - 20, b = s + H * .73 / my + 20, S = []; for (let q = a; q <= b; q += 12) S.push(q); const band = (e, c) => { g.fillStyle = c; g.beginPath(); S.forEach((q, i) => { const X = px(cx(Math.max(0, q)) - hw(q) - e); i ? g.lineTo(X, py(q)) : g.moveTo(X, py(q)); }); [...S].reverse().forEach(q => g.lineTo(px(cx(Math.max(0, q)) + hw(q) + e), py(q))); g.fill(); };
      band(1.6, '#dfe8f6'); band(0, '#fbfdff'); g.strokeStyle = '#e3ebf7'; g.lineWidth = 1.5; for (let k = -.8; k <= .81; k += .2) { g.beginPath(); S.forEach((q, i) => { const X = px(cx(Math.max(0, q)) + hw(q) * k); i ? g.lineTo(X, py(q)) : g.moveTo(X, py(q)); }); g.stroke(); }
      for (let q = Math.ceil(a / 46) * 46; q < b; q += 46) for (const d of [-1, 1]) { const X = px(cx(Math.max(0, q)) + d * hw(q)), Y = py(q); g.strokeStyle = '#d81f2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y - 17); g.stroke(); if (Math.round(q / 46) % 5 === 0) { g.fillStyle = '#d81f2a'; g.beginPath(); g.arc(X, Y - 25, 11, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 18px Karantina'; g.textAlign = 'center'; g.fillText('7', X, Y - 19); } }
      if (L > a && L < b) { const Y = py(L), A = px(cx(L) - hw(L)), B = px(cx(L) + hw(L)), n = 12; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#171c48' : '#fff'; g.fillRect(A + (B - A) / n * i, Y + j * 11, (B - A) / n + .5, 11); } }
      if (tr.length > 1) for (const o of [-3.4, 3.4]) { g.strokeStyle = '#b9c9e4'; g.lineWidth = 1.8; g.beginPath(); tr.forEach((q, i) => { const X = px(q[0]) + o, Y = py(q[1]); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); }
      const vis = o => o.s > a - 10 && o.s < b + 10; for (const o of side) if (vis(o)) { const X = px(o.x), Y = py(o.s), k = o.r * mx / 5; if (o.z < 2330) { g.fillStyle = '#171c4822'; g.beginPath(); g.ellipse(X + 5 * k, Y + 3 * k, 14 * k, 6 * k, 0, 0, 7); g.fill(); [['#1f4a4d', 15, 0], ['#2a5f5f', 12, 12], ['#387572', 8, 23]].forEach(([c, w, h]) => { g.fillStyle = c; g.beginPath(); g.moveTo(X - w * k, Y - h * k); g.lineTo(X + w * k, Y - h * k); g.lineTo(X, Y - (h + 20) * k); g.fill(); }); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(X - 4 * k, Y - 36 * k); g.lineTo(X + 4 * k, Y - 36 * k); g.lineTo(X, Y - 43 * k); g.fill(); } else if (o.r > 1.05) { g.fillStyle = '#77809f'; g.beginPath(); g.moveTo(X - 12 * k, Y); g.lineTo(X - 5 * k, Y - 13 * k); g.lineTo(X + 4 * k, Y - 10 * k); g.lineTo(X + 12 * k, Y); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(X - 8 * k, Y - 7 * k); g.lineTo(X - 5 * k, Y - 13 * k); g.lineTo(X + 4 * k, Y - 10 * k); g.lineTo(X, Y - 7 * k); g.fill(); } }
      const u = mx / 5; for (const o of ob) if (vis(o)) { const X = px(ox(o)), Y = py(o.s);
        if (o.k === 'ice') { g.fillStyle = '#a9dcf2'; g.beginPath(); g.ellipse(X, Y, 6 * mx, 7 * my, .2, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(X - 14 * u, Y + 3); g.lineTo(X + 4 * u, Y - 6); g.moveTo(X - 2 * u, Y + 8); g.lineTo(X + 15 * u, Y); g.stroke(); }
        else if (o.k === 'boost') { if (!o.hit) { g.strokeStyle = '#ff7a1a'; g.lineWidth = 5; g.lineJoin = 'round'; for (let i = 0; i < 3; i++) { g.globalAlpha = .35 + .65 * ((Math.floor(t / 110) + 3 - i) % 3 === 0); g.beginPath(); g.moveTo(X - 15 * u, Y + i * 11 - 14); g.lineTo(X, Y + i * 11 - 4); g.lineTo(X + 15 * u, Y + i * 11 - 14); g.stroke(); } g.globalAlpha = 1; } }
        else if (o.k === 'cat') { rr(X - 19 * u, Y - 17 * u, 38 * u, 34 * u, 5, '#171c48'); rr(X - 14 * u, Y - 14 * u, 28 * u, 26 * u, 5, '#d81f2a'); rr(X - 10 * u, Y + 1, 20 * u, 8 * u, 3, '#bfe0ff'); rr(X - 23 * u, Y + 14 * u, 46 * u, 7 * u, 3, '#ffb300'); }
        else if (o.k === 'rock') { g.fillStyle = '#5b6386'; g.beginPath(); g.moveTo(X - 13 * u, Y + 6 * u); g.lineTo(X - 7 * u, Y - 9 * u); g.lineTo(X + 5 * u, Y - 11 * u); g.lineTo(X + 13 * u, Y + 6 * u); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(X - 9 * u, Y - 3 * u); g.lineTo(X - 7 * u, Y - 9 * u); g.lineTo(X + 5 * u, Y - 11 * u); g.lineTo(X + 7 * u, Y - 4 * u); g.fill(); }
        else if (o.k === 'school') school(o).forEach((q, i) => skier(px(q), Y + Math.sin(i + t / 260) * 2, 0, i === (o.d > 0 ? 4 : 0) ? '#d81f2a' : '#ffb300', i === (o.d > 0 ? 4 : 0) ? u : u * .72)); else skier(X, Y, Math.cos(o.a + (o.s - s) / 38) * .5, o.c, u); }
      g.fillStyle = '#9fb3d8'; spray.forEach(p => { g.globalAlpha = Math.min(1, p.l * 1.6); g.beginPath(); g.arc(px(p.x), py(p.s), 2.6, 0, 7); g.fill(); }); g.globalAlpha = 1; if (!(inv > 0 && fall <= 0 && Math.floor(inv * 9) % 2)) skier(px(x), py(s), Math.atan2(vx, 60) * .9, P(me).c, u * 1.5, fall > 0);
      T.textContent = Games.time(t); Z.textContent = Math.round(zz(Math.min(s, L))).toLocaleString();
    }
    const loop = n => { if (!this.on) return; const d = Math.min(.05, (n - prev) / 1000 || 0); prev = n; update(d); render(); raf = requestAnimationFrame(loop); };
    const count = () => { mid.hidden = false; let c = 3; const tick = () => { if (!this.on) return; if (!c) { mid.hidden = true; live = 1; say('הוונטינה'); return; } mid.innerHTML = `<h2 style="font-size:150px">${c}</h2>${c === 3 ? '<p>מחזיקים אצבע על המסך, והגלישה הולכת אחריה.</p>' : '<p>&nbsp;</p>'}`; c--; setTimeout(tick, 800); }; tick(); };
    const finish = () => { done = 1; live = 0; v = 0; const old = Store.one('scores', me)?.t, best = !old || t < old; t = Math.round(t); Store.set('scores', me, { t, f: fell, ts: Date.now() }, { min: 1 }); const sc = Store.list('scores').sort((a, b) => a.t - b.t), pl = sc.findIndex(q => q.id === me) + 1; mid.hidden = false; mid.innerHTML = `${av(me, 'lg')}<h2 class="num" dir="ltr" style="font:700 54px/1.1 Plex">${Games.time(t)}</h2><p>${fell ? (fell === 1 ? 'נפילה אחת בדרך.' : fell + ' נפילות בדרך.') : 'בלי אף נפילה.'} ${best ? (sc.length > 1 ? 'מקום ' + pl + ' מתוך ' + sc.length + '.' : 'הזמן הראשון על הלוח.') : 'השיא שלך: ' + Games.time(old) + '.'}</p><button class="btn go" data-again>עוד פעם</button><button class="btn soft" data-q>סיימתי</button>`; };
    const quit = () => { this.on = false; cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('keydown', kd); removeEventListener('keyup', ku); el.remove(); document.body.style.overflow = ''; App.render(); };
    const kd = e => { if (e.key === 'ArrowLeft') keys = -1; else if (e.key === 'ArrowRight') keys = 1; else if (e.key === 'Escape') quit(); }, ku = e => { if (/^Arrow(Left|Right)$/.test(e.key)) keys = 0; }; addEventListener('keydown', kd); addEventListener('keyup', ku);
    el.onclick = e => { if (e.target.closest('[data-q]')) quit(); else if (e.target.closest('[data-again]')) { reset(); cam = x; count(); } };
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); target = e.offsetX; }; cv.onpointermove = e => { if (target != null) target = e.offsetX; }; cv.onpointerup = cv.onpointercancel = () => { target = null; };
    this.debug = { get s() { return s; }, get t() { return t; }, L, get fell() { return fell; }, set target(v) { target = v; }, ob, ox, cx, hw, get x() { return x; }, px: X => px(X), step: d => update(d), draw: () => render(), W: () => W };
    reset(); cam = x; prev = performance.now(); raf = requestAnimationFrame(loop); count();
  },
};
window.Game = Game;
