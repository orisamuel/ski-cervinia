// ההר: ציור מנתוני גובה, ומעליו כל המסלולים והרכבלים לפי המיקום האמיתי שלהם.
const Mountain = (() => {
  let D = null, st = { x: 0, y: 0, k: 1 }, box, stage, W, H, sel = null, raf = 0, cv, ctx, dpr = 1, root, V = null, TL = null, ap = null, tick = 0, late = 0, lbK = 0, lbX = 0, lbY = 0, only = null, home = null, pinEl = null, ptr = new Map(), pin = null, moved = 0, last = 0;
  const NS = 'http://www.w3.org/2000/svg', COL = ['#1767d8', '#d81f2a', '#17171f'];
  const MAXK = 9;
  const load = async () => {
    if (D) return D; const j = async f => (await fetch(`data/${f}.json?v=5`)).json(); D = await j('mountain');
    j('tiles').then(t => { TL = { s: t.s, 1: new Set(t.l1.map(String)), 2: new Set(t.l2.map(String)) }; sched(); }).catch(() => {}); j('detail').then(d => { V = d; V.build = V.build.map(b => ({ h: b[0] * .158, p: b.slice(1), x: b[1], y: b[2] })); sched(); }).catch(() => {}); return D;
  };
  // pictures: the whole mountain, then sharper tiles as they arrive. A missing tile just leaves the softer picture
  const pics = new Map();
  function pic(src) {
    let q = pics.get(src); if (q) { pics.delete(src); pics.set(src, q); return q.ok ? q : null; }
    q = new Image(); q.decoding = 'async'; q.onload = () => { q.ok = 1; sched(); }; q.src = src; pics.set(src, q); if (pics.size > 90) pics.delete(pics.keys().next().value); return null;
  }
  const sched = () => { if (!tick && ctx) tick = requestAnimationFrame(() => { tick = 0; paint(); }); };
  function paint() {
    const { x, y, k } = st, view = [-x / k, -y / k, (W - x) / k, (H - y) / k]; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#e9f0f9'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.setTransform(k * dpr, 0, 0, k * dpr, x * dpr, y * dpr); ctx.imageSmoothingQuality = 'high';
    const b = pic('assets/map2.webp'); if (b) ctx.drawImage(b, 0, 0, D.w, D.h);
    if (TL) for (const [l, f, from] of [[1, 2, .55], [2, 4, 1.15]]) if (k * dpr > from * 2) { const s = TL.s / f; for (let i = Math.max(0, Math.floor(view[0] / s)); i * s < view[2]; i++) for (let j = Math.max(0, Math.floor(view[1] / s)); j * s < view[3]; j++) if (TL[l].has(i + ',' + j)) { const q = pic(`assets/t1/${l}/${i}_${j}.webp`); if (q) ctx.drawImage(q, i * s, j * s, q.naturalWidth / f + .3 / k, q.naturalHeight / f + .3 / k); } }
    if (!V || k < .9) return;
    const line = (a, o) => { ctx.beginPath(); for (let i = o; i < a.length; i += 2) i === o ? ctx.moveTo(a[i], a[i + 1]) : ctx.lineTo(a[i], a[i + 1]); }, seen = (a, o, m = 40) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = o; i < a.length; i += 2) { x0 = Math.min(x0, a[i]); x1 = Math.max(x1, a[i]); y0 = Math.min(y0, a[i + 1]); y1 = Math.max(y1, a[i + 1]); } return x1 > view[0] - m && x0 < view[2] + m && y1 > view[1] - m && y0 < view[3] + m; };
    ctx.lineCap = ctx.lineJoin = 'round'; ctx.globalAlpha = Math.min(1, (k - .9) / .5);
    for (const [c, w] of [['#aab4cd', 1.1], ['#f4f1ec', .7]]) { ctx.strokeStyle = c; for (const r of V.road) if (seen(r, 1)) { ctx.lineWidth = (.6 + r[0] * .55) * w * 1.25; line(r, 1); ctx.stroke(); } }
    ctx.fillStyle = '#ffffff8c'; ctx.strokeStyle = '#ffffff8c'; for (const a of V.area) if (seen(a, 0)) { line(a, 0); ctx.fill(); }
    ctx.lineWidth = 5; for (const p of D.pistes) { const a = p.f || (p.f = p.p.flat()); if (seen(a, 0)) { line(a, 0); ctx.stroke(); } }
    if (k > 1.3) for (const h of V.build) {   // small houses with a snowy roof, back to front as they come
      if (h.x < view[0] - 12 || h.x > view[2] + 12 || h.y < view[1] - 12 || h.y > view[3] + 12) continue; const q = h.p, n = q.length;
      ctx.fillStyle = '#8d6f5c'; for (let i = 0; i < n - 2; i += 2) { ctx.beginPath(); ctx.moveTo(q[i], q[i + 1]); ctx.lineTo(q[i + 2], q[i + 3]); ctx.lineTo(q[i + 2], q[i + 3] - h.h); ctx.lineTo(q[i], q[i + 1] - h.h); ctx.fill(); }
      ctx.beginPath(); for (let i = 0; i < n; i += 2) i ? ctx.lineTo(q[i], q[i + 1] - h.h) : ctx.moveTo(q[i], q[i + 1] - h.h); ctx.closePath(); ctx.fillStyle = '#fdfdff'; ctx.fill(); ctx.strokeStyle = '#6b5a5f'; ctx.lineWidth = Math.min(.35, 1 / k); ctx.stroke();
    }
    if (k > 1.1) { ctx.strokeStyle = '#2c3364'; ctx.lineWidth = 1.7 / k; const u = Math.max(4.500 / k, 1.1); ctx.beginPath(); for (const [a, c] of V.pylon) if (a > view[0] && a < view[2] && c > view[1] && c < view[3] + 9) { ctx.moveTo(a, c); ctx.lineTo(a, c - u * 1.6); ctx.moveTo(a - u * .7, c - u * 1.6); ctx.lineTo(a + u * .7, c - u * 1.6); } ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  /* names along the lines: recomputed when the hand rests, anchored to the mountain so they don't jump while panning */
  const meas = document.createElement('canvas').getContext('2d'), fs = k => k < .45 ? 10.500 : k < .8 ? 11.500 : 13;
  function names() {
    const g = root?.querySelector('.names'); if (!g) return; const k = st.k, T = [], used = [], hit = (a, b, r) => used.some(u => Math.hypot(u[0] - a, u[1] - b) < u[2] + r); lbK = k; lbX = st.x; lbY = st.y;
    const X = v => v * k, vx0 = -st.x - W * .5, vx1 = -st.x + W * 1.5, vy0 = -st.y - H * .5, vy1 = -st.y + H * 1.5;
    if (home) { for (let i = 0; i < 5; i++) used.push([X(home[0]) - i * 13, X(home[1]) - 14, 13]); }
    D.places.forEach(p => { const n = p.n.length * 6.500, y = X(p.p[1]) + (p.n.startsWith('ברוי') ? 13 : -13); for (let a = -n / 2; a <= n / 2; a += 12) used.push([X(p.p[0]) + a, y, 8]); });
    root.querySelectorAll('.discs [data-at]').forEach(e => { if (e.classList.contains('minor') && stage.classList.contains('far') || only) return; const [a, b] = e.dataset.at.split(',').map(Number); used.push([X(a), X(b), 11]); });
    if (stage.classList.contains('near')) D.eats.forEach(e => { used.push([X(e.p[0]), X(e.p[1]), 10]); for (let a = -e.n.length * 2.800; a <= e.n.length * 2.800; a += 12) used.push([X(e.p[0]) + a, X(e.p[1]) + 17, 7]); });
    const put = (pt, txt, w, cls, off) => {
      const c = [0]; for (let i = 1; i < pt.length; i++) c.push(c[i - 1] + Math.hypot(pt[i][0] - pt[i - 1][0], pt[i][1] - pt[i - 1][1]) * k); const L = c.at(-1); if (L < w + 14) return;
      const at = d => { let i = 1; while (i < c.length - 1 && c[i] < d) i++; const f = (d - c[i - 1]) / ((c[i] - c[i - 1]) || 1); return [X(pt[i - 1][0] + (pt[i][0] - pt[i - 1][0]) * f), X(pt[i - 1][1] + (pt[i][1] - pt[i - 1][1]) * f)]; };
      const n = Math.max(1, Math.floor(L / 460));
      for (let j = 0; j < n; j++) for (const sh of [0, .14, -.14, .28, -.28]) {
        const m = (j + .5 + sh * (n > 1 ? .8 : 1)) * L / n; if (m - w / 2 < 5 || m + w / 2 > L - 5) continue; const q0 = at(m); if (q0[0] < vx0 || q0[0] > vx1 || q0[1] < vy0 || q0[1] > vy1) break;
        let q = []; for (let d = m - w / 2 - 8; d <= m + w / 2 + 8; d += 7) q.push(at(Math.max(0, Math.min(L, d)))); for (let z = 0; z < (k < .6 ? 14 : 5); z++) q = q.map((p, i) => i && i < q.length - 1 ? [(q[i - 1][0] + p[0] * 2 + q[i + 1][0]) / 4, (q[i - 1][1] + p[1] * 2 + q[i + 1][1]) / 4] : p);
        let turn = 0, worst = 0; for (let i = 2; i < q.length; i++) { let a = Math.atan2(q[i][1] - q[i - 1][1], q[i][0] - q[i - 1][0]) - Math.atan2(q[i - 1][1] - q[i - 2][1], q[i - 1][0] - q[i - 2][0]); a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); turn += a; worst = Math.max(worst, a); } if (worst > .5 || turn > (k < .6 ? 3 : 2.4)) continue;
        if (q[0][0] > q.at(-1)[0]) q.reverse(); let ok = false;
        for (const side of [-1, 1]) { const o = q.map((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] + (b[1] - a[1]) / l * (side < 0 ? off : -off - 9), p[1] - (b[0] - a[0]) / l * (side < 0 ? off : -off - 9)]; }); const mid = o.slice(); if (mid.some(p => hit(p[0], p[1], 6))) continue;
          let len = 0; for (let i = 1; i < o.length; i++) len += Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1]); const lack = Math.max(0, w + 14 - len) / 2 + 2, ext = (a, b) => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [a[0] + (a[0] - b[0]) / l * lack, a[1] + (a[1] - b[1]) / l * lack]; }; o.unshift(ext(o[0], o[1])); o.push(ext(o.at(-1), o.at(-2))); mid.forEach(p => used.push([p[0], p[1], 6])); const id = 'n' + T.length; T.push(`<path id="${id}" d="M${o.map(p => (p[0] / k).toFixed(2) + ' ' + (p[1] / k).toFixed(2)).join('L')}"/><text class="${cls}"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${txt}</textPath></text>`); ok = true; break; }
        if (ok) break;
      }
    };
    const wide = (t, f) => { meas.font = `${f === 'r' ? 600 : 500} ${fs(k)}px Plex,Arial`; return meas.measureText(t).width; }, band = Math.min(16, Math.max(5, 2.5 * k + 2));
    const runs = D.runs.map((q, i) => ({ q, i })).filter(({ i }) => !only || only.runs.has(i)).sort((a, b) => b.q.m - a.q.m), lifts = D.lifts.filter(l => l.n && (!only || only.lifts.has(l.n + l.z[0])));
    const doLifts = () => lifts.forEach(l => { const a = l.p[0], b = l.p.at(-1), t = '↑ ' + (l.lb || l.n); put(l.p.length > 2 ? l.p : [a, b], esc(t), wide(t, 'l'), 'nl', 5); }), doRuns = () => runs.forEach(({ q }) => q.pc.forEach(([l]) => { const t = q.r + ' ' + q.n; put(l, `<tspan fill="${COL[q.d]}" class="nn">${esc(q.r)}</tspan> ${esc(q.n)}`, wide(t, 'r') + 4, 'nr', band); }));
    if (k > .5) { doLifts(); doRuns(); } else { doRuns(); doLifts(); }
    // which way is down, once there is room for it
    let ar = ''; if (k > 1.1) for (const p of D.pistes) { if (only && !only.ids.has(p.id)) continue; let acc = 60; for (let i = 1; i < p.p.length; i++) { const [a, b] = [p.p[i - 1], p.p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) * k; while (acc < l) { const f = acc / l, x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f; if (X(x) > vx0 && X(x) < vx1 && X(y) > vy0 && X(y) < vy1) ar += `<path transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + (p.z[0] < p.z[1] - 3 ? 180 : 0)).toFixed(0)}) scale(${(1 / k).toFixed(4)})" d="M-6-6 7 0-6 6-3 0z" fill="${COL[p.d]}" stroke="#fff" stroke-width="1.6"/>`; acc += 150; } acc -= l; } }
    g.innerHTML = `<g fill="none">${T.filter(Boolean).join('').replace(/<text[\s\S]*?<\/text>/g, '')}</g><g class="arr">${ar}</g><g style="font-size:${(fs(k) / k).toFixed(3)}px;stroke-width:${(3.4 / k).toFixed(3)}px" direction="ltr">${T.join('').replace(/<path id[^>]*\/>/g, '')}</g>`; g.dataset.n = T.length;
  }
  const settle = () => { clearTimeout(late); late = setTimeout(names, 140); };
  const pts = p => p.map(q => q.join(',')).join(' ');
  const fitK = () => Math.max(W / D.w, H / D.h);
  function draw() {
    const min = fitK(); st.k = Math.min(Math.max(st.k, min), MAXK);
    st.x = Math.min(0, Math.max(W - D.w * st.k, st.x)); st.y = Math.min(0, Math.max(H - D.h * st.k, st.y));
    root.style.setProperty('--lw', Math.max(2.6, Math.min(5.5, 2.2 + st.k * .55)).toFixed(2) + 'px'); root.setAttribute('transform', `translate(${st.x.toFixed(2)},${st.y.toFixed(2)}) scale(${st.k.toFixed(5)})`); sched(); if (Math.abs(Math.log(st.k / (lbK || 1e-9))) > .04 || Math.hypot(st.x - lbX, st.y - lbY) > Math.min(W, H) * .4) settle();
    stage.style.setProperty('--ik', 1 / st.k);
    stage.classList.toggle('far', st.k < Math.max(min * 1.5, .42)); stage.classList.toggle('near', st.k > .82);
    stage.querySelectorAll('[data-at]').forEach(g => { const [x, y] = g.dataset.at.split(','); const sx = x * st.k + st.x, sy = y * st.k + st.y, out = sx < -90 || sx > W + 90 || sy < -60 || sy > H + 60; if (out) { if (g.style.display !== 'none') g.style.display = 'none'; return; } if (g.style.display) g.style.display = ''; g.setAttribute('transform', `translate(${x},${y}) scale(${1 / st.k})`); });
    root.querySelector('.mee .pt')?.setAttribute('transform', `scale(${1 / st.k})`);
    if (pinEl) {   // the flat is always on the map: a marker when it is in view, an arrow on the edge when it is not
      const x = home[0] * st.k + st.x, y = home[1] * st.k + st.y, out = x < 14 || x > W - 14 || y < 30 || y > H - 4; pinEl.hidden = !out;
      if (out) { const px = Math.max(50, Math.min(W - 50, x)), py = Math.max(24, Math.min(H - (box.querySelector('.tip') ? 92 : 24), y)); pinEl.style.transform = `translate(${px < 110 && py > H - 170 ? 110 : px}px,${py}px) translate(-50%,-50%)`; pinEl.firstChild.style.transform = `rotate(${Math.atan2(y - py, x - px) * 180 / Math.PI + 180}deg)`; }
    }
  }
  function zoomTo(b, pad = 40, ms = 500) {
    const k = Math.min(3, Math.max(fitK(), Math.min((W - pad * 2) / (b[2] - b[0]), (H - pad * 2) / (b[3] - b[1]))));
    go({ k, x: W / 2 - (b[0] + b[2]) / 2 * k, y: H / 2 - (b[1] + b[3]) / 2 * k }, ms);
  }
  function go(t, ms = 350) {
    const f = { ...st }, t0 = performance.now(); cancelAnimationFrame(raf);
    if (!ms || matchMedia('(prefers-reduced-motion:reduce)').matches || document.hidden) { st = t; return draw(); }
    (function step(n) { const p = Math.min(1, (n - t0) / ms), e = 1 - (1 - p) ** 3; st = { k: f.k + (t.k - f.k) * e, x: f.x + (t.x - f.x) * e, y: f.y + (t.y - f.y) * e }; draw(); if (p < 1) raf = requestAnimationFrame(step); })(t0);
  }
  const zoomAt = (cx, cy, m, ms) => { const k = Math.min(MAXK, Math.max(fitK(), st.k * m)), r = k / st.k; const t = { k, x: cx - (cx - st.x) * r, y: cy - (cy - st.y) * r }; ms ? go(t, ms) : (st = t, draw()); };
  function mount(el, onPiste, apt) {
    box = el; W = el.clientWidth; H = el.clientHeight; sel = null; ptr.clear();
    const seen = {}, discs = [];
    D.pistes.forEach(p => { if (!p.r || p.x || p.m < 240 || p.p.length < 2) return; const id = p.r + (p.s ? 's' : '') + p.n.slice(0, 6); if (seen[id] && seen[id].m >= p.m) return; seen[id] = p; });
    Object.values(seen).forEach(p => { const m = p.p[Math.floor(p.p.length / 2)]; if (!discs.some(d => Math.hypot(d.m[0] - m[0], d.m[1] - m[1]) < 46)) discs.push({ p, m }); });
    el.innerHTML = `<canvas class="ras"></canvas><svg class="stage" role="img" aria-label="הר צ׳רביניה עם המסלולים והרכבלים" fill="none" stroke-linecap="round" stroke-linejoin="round"><g class="root">
    <g class="base"><g stroke="#3a4170" style="stroke-width:calc(1.3px*var(--ik))" opacity=".7">${D.lifts.map(l => `<polyline points="${pts(l.p)}"/>`).join('')}</g>
    <g stroke="#fff" style="stroke-width:calc((var(--lw) + 2px)*var(--ik))" opacity=".9">${D.pistes.map(p => `<polyline points="${pts(p.p)}"/>`).join('')}</g>
    <g style="stroke-width:calc(var(--lw)*var(--ik))">${D.pistes.map(p => `<polyline stroke="${COL[p.d]}" ${p.x ? 'stroke-dasharray="9 13"' : ''} points="${pts(p.p)}"/>`).join('')}</g></g>
    <g stroke="transparent" style="stroke-width:calc(24px*var(--ik))" class="hit">${D.pistes.map((p, i) => `<polyline data-p="${i}" points="${pts(p.p)}"/>`).join('')}</g>
    <g class="sel"></g>
    <g class="names"></g>
    <g class="discs" font-family="Plex,Arial" font-weight="700" font-size="11.5" text-anchor="middle" fill="#fff">${discs.map(d => `<g data-at="${d.m}" ${d.p.m < 1000 || d.near ? 'class="minor"' : ''}><circle r="10" fill="${COL[d.p.d]}" stroke="#fff" stroke-width="1.6"/><text y="4" ${d.p.r.length > 2 ? 'font-size="8.5" y="3"' : ''}>${d.p.r}</text></g>`).join('')}</g>
    <g class="places">${D.places.map(p => `<g data-at="${p.p}"><circle r="3.5" fill="#171c48" stroke="#fff" stroke-width="1.5"/><text class="lab" text-anchor="middle" y="${p.n.startsWith('ברוי') ? 17 : -9}" direction="rtl">${p.n}</text></g>`).join('')}</g>
    ${apt ? `<g data-at="${apt}" class="apt"><path d="M0 0-7-9a11 11 0 1 1 14 0z" fill="#ff7a1a" stroke="#fff" stroke-width="1.8"/><path d="M-5.500-16 0-21l5.500 5v6h-3.500v-4h-4v4h-3.500z" fill="#241000"/><text class="lab" text-anchor="start" x="-14" y="-12" direction="rtl" style="font-weight:700;font-size:13px">הדירה</text></g>` : ''}
    <g class="eats">${D.eats.map(e => `<g data-at="${e.p}"><circle r="9" fill="#fff" stroke="#171c48" stroke-width="1.4"/><path d="M-3.500-5v3.500a1.700 1.700 0 0 0 3.400 0V-5M-1.800 0v5M3.200 5V-5c-1.800.6-2 3-2 5h2" stroke="#171c48" stroke-width="1.4"/><text class="lab" text-anchor="middle" y="21" style="font-size:11px" direction="ltr">${e.n}</text></g>`).join('')}</g>
    <g class="mee" hidden></g>
    <g class="runner" hidden><circle r="9" fill="#ff7a1a" stroke="#fff" stroke-width="3"/></g></g></svg>
    ${apt ? `<button class="aptpin" hidden aria-label="להראות את הדירה על המפה"><i>${icon('arrow', 18)}</i>הדירה</button>` : ''}
    <a class="osm" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>
    <div class="ctl"><button data-here aria-label="איפה אני" aria-pressed="false">${icon('here')}</button><button data-z="1.6" aria-label="להתקרב">${icon('plus')}</button><button data-z="0.62" aria-label="להתרחק">${icon('minus')}</button><button data-z="0" aria-label="כל ההר">${icon('fit')}</button></div>`;
    stage = el.querySelector('.stage'); root = el.querySelector('.root'); cv = el.querySelector('.ras'); ctx = cv.getContext('2d', { alpha: false }); lbK = 0; only = null; const size = () => { if (!el.isConnected) return removeEventListener('resize', size); W = el.clientWidth; H = el.clientHeight; dpr = Math.min(3, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; if (st.k) draw(); }; size(); addEventListener('resize', size); document.fonts?.load('700 12px Plex').then(() => { lbK = 0; settle(); }); home = apt; pinEl = el.querySelector('.aptpin'); if (pinEl) pinEl.onclick = () => go({ k: st.k, x: W / 2 - apt[0] * st.k, y: H * .6 - apt[1] * st.k }, 500);
    st = { k: fitK(), x: 0, y: 0 }; st.x = W / 2 - 1240 * st.k; draw(); zoomTo([560, 330, 1900, 1800], 0, 0);
    el.onpointerdown = e => { if (e.target.closest('.ctl,.tip,.aptpin,.osm')) return; el.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.offsetX, e.offsetY]); const r = el.getBoundingClientRect(); ptr.set(e.pointerId, [e.clientX - r.left, e.clientY - r.top]); moved = 0; pin = null; cancelAnimationFrame(raf); };
    el.onpointermove = e => {
      if (!ptr.has(e.pointerId)) return; const r = el.getBoundingClientRect(), n = [e.clientX - r.left, e.clientY - r.top], o = ptr.get(e.pointerId); ptr.set(e.pointerId, n);
      if (moved > 8) Here.follow = false; if (ptr.size === 1) { moved += Math.hypot(n[0] - o[0], n[1] - o[1]); st.x += n[0] - o[0]; st.y += n[1] - o[1]; draw(); }
      else { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; moved = 99; if (pin) { st.x += c[0] - pin.c[0]; st.y += c[1] - pin.c[1]; zoomAt(c[0], c[1], d / pin.d); } pin = { d, c }; }
    };
    el.onpointerup = el.onpointercancel = e => {
      if (!ptr.has(e.pointerId)) return; const at = ptr.get(e.pointerId); ptr.delete(e.pointerId); pin = null; if (e.type !== 'pointerup' || moved > 8 || ptr.size) return;
      const now = Date.now(); if (now - last < 300) { last = 0; return zoomAt(at[0], at[1], 1.9, 300); } last = now;
      const h = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-p]'); onPiste(h ? D.pistes[h.dataset.p] : null);
    };
    el.onwheel = e => { e.preventDefault(); const r = el.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, e.deltaY < 0 ? 1.18 : 0.85); };
    el.querySelector('.ctl').onclick = e => { const z = e.target.closest('[data-z]')?.dataset.z; if (z == null) return; if (z === '0') Here.follow = false; +z ? zoomAt(W / 2, H / 2, +z, 250) : go({ k: fitK(), x: W / 2 - D.w / 2 * fitK(), y: 0 }, 400); };
  }
  function show(id) {   // one route on the mountain, the rest fades
    sel = id; const g = stage.querySelector('.sel'), R = id && D.routes[id]; only = null; lbK = 0; settle();
    if (R) { only = { runs: new Set(), lifts: new Set(), ids: new Set() }; R.legs.forEach(l => { if (l.l) only.lifts.add(l.n + l.z[0]); else D.runs.forEach((q, i) => { if (q.pc.some(([p]) => p.some(a => l.p.some(b => Math.hypot(a[0] - b[0], a[1] - b[1]) < 3))) && l.n && q.n.slice(0, 5) === l.n.slice(0, 5)) only.runs.add(i); }); }); }
    stage.querySelector('.base').style.opacity = R ? .28 : 1; stage.querySelector('.discs').style.display = R ? 'none' : ''; stop();
    if (!R) { g.innerHTML = ''; return; }
    g.innerHTML = R.legs.map(l => l.l ? `<polyline points="${pts(l.p)}" stroke="#fff" style="stroke-width:calc(5.5px*var(--ik))"/><polyline points="${pts(l.p)}" stroke="#171c48" style="stroke-width:calc(2.6px*var(--ik));stroke-dasharray:calc(1px*var(--ik)) calc(6px*var(--ik))"/>`
      : `<polyline points="${pts(l.p)}" stroke="#fff" style="stroke-width:calc(9px*var(--ik))"/><polyline points="${pts(l.p)}" stroke="${COL[l.d]}" style="stroke-width:calc(5px*var(--ik))"/>`).join('');
    const a = R.legs.flatMap(l => l.p), xs = a.map(p => p[0]), ys = a.map(p => p[1]);
    zoomTo([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], 34);
  }
  function mark(ids) {   // single pistes from the full list
    const L = D.pistes.filter(p => ids.includes(p.id)); show(null); if (!L.length) return; only = { runs: new Set([D.runs.findIndex(q => q.i.includes(ids[0]))]), lifts: new Set(), ids: new Set(ids) }; stage.querySelector('.base').style.opacity = .28; stage.querySelector('.discs').style.display = 'none';
    stage.querySelector('.sel').innerHTML = L.map(p => `<polyline points="${pts(p.p)}" stroke="#fff" style="stroke-width:calc(9px*var(--ik))"/>`).join('') + L.map(p => `<polyline points="${pts(p.p)}" stroke="${COL[p.d]}" style="stroke-width:calc(5px*var(--ik))"/>`).join('');
    const a = L.flatMap(p => p.p), xs = a.map(p => p[0]), ys = a.map(p => p[1]); zoomTo([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], 70);
  }
  // me: my own disc, with a ring for how sure the GPS is
  function me(f, name, color) {
    const g = stage?.querySelector('.mee'); if (!g) return; if (!f?.p) return g.setAttribute('hidden', '');
    g.classList.toggle('old', !!f.old); const first = g.hasAttribute('hidden'); g.removeAttribute('hidden');
    if (first || g.dataset.n !== name) { g.dataset.n = name; g.innerHTML = `<circle class="acc" fill="${color}" opacity=".16"/><g class="pt"><circle r="15" fill="${color}" opacity=".3" class="pulse"/><circle r="11.500" fill="${color}" stroke="#fff" stroke-width="3"/><text y="4.500" text-anchor="middle" font-family="Plex,Arial" font-weight="700" font-size="13" fill="#fff">${name}</text></g>`; }
    g.querySelector('.acc').setAttribute('r', Math.max(4, Math.min(90, f.acc / D.geo.out))); g.setAttribute('transform', `translate(${f.p[0]},${f.p[1]})`); g.querySelector('.pt').setAttribute('transform', `scale(${1 / st.k})`);
    if (Here.follow && !run) { const k = first ? Math.max(st.k, .95) : st.k; go({ k, x: W / 2 - f.p[0] * k, y: H * .52 - f.p[1] * k }, first ? 700 : 450); }
  }
  const PW = 640, PH = 170;
  function meOn(at, name, color) {   // my disc on the height profile
    const s = document.querySelector('.prof'); if (!s) return; let g = s.querySelector('.pm'); if (at == null) return g?.remove(); const b = JSON.parse(s.dataset.b), e = b.e; let i = 1; while (i < e.length - 1 && e[i][0] < at) i++;
    const f = Math.max(0, Math.min(1, (at - e[i - 1][0]) / ((e[i][0] - e[i - 1][0]) || 1))), z = e[i - 1][1] + (e[i][1] - e[i - 1][1]) * f, x = PW - 4 - at / b.T * (PW - 8), y = PH - 22 - (z - b.lo) / (b.hi - b.lo) * (PH - 40);
    if (!g) { g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'pm'); s.append(g); g.innerHTML = `<line y2="${PH}" stroke="${color}" stroke-width="2.500" stroke-dasharray="4 5"/><circle r="17" fill="${color}" stroke="#fff" stroke-width="4"/><text y="7" text-anchor="middle" font-size="20" fill="#fff">${name}</text>`; }
    g.setAttribute('transform', `translate(${x},${y})`); g.firstChild.setAttribute('y2', PH - 20 - y);
  }
  // one run: its own colour on the line, and darker under it where it is steeper
  function runProfile(q) {
    const w = PW, h = PH, all = q.e.flat(), T = all.at(-1)[0], zs = all.map(e => e[1]), lo = Math.min(...zs) - 25, hi = Math.max(...zs) + 45, X = d => w - 4 - d / T * (w - 8), Y = z => h - 22 - (z - lo) / (hi - lo) * (h - 40), a = all[0], b = all.at(-1);
    const seg = q.e.map(e => e.slice(1).map((v, i) => { const u = e[i], s = (u[1] - v[1]) / ((v[0] - u[0]) || 1); return `<polygon fill="#171c48" opacity="${Math.max(.05, Math.min(.72, (s - .08) * 1.7)).toFixed(2)}" points="${X(u[0]).toFixed(1)},${h - 20} ${X(u[0]).toFixed(1)},${Y(u[1]).toFixed(1)} ${(X(v[0]) - .4).toFixed(1)},${Y(v[1]).toFixed(1)} ${(X(v[0]) - .4).toFixed(1)},${h - 20}"/>`; }).join('')).join('');
    return `<svg class="prof" viewBox="0 0 ${w} ${h}" role="img" aria-label="פרופיל הגובה של המסלול" font-family="Plex,Arial" font-weight="700" font-size="22" fill="#171c48" direction="ltr" data-b='${JSON.stringify({ T, lo, hi, e: all })}'>${seg}${q.e.map(e => `<polyline fill="none" stroke="${COL[q.d]}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" points="${e.map(v => `${X(v[0]).toFixed(1)},${Y(v[1]).toFixed(1)}`).join(' ')}"/>`).join('')}<text x="${w - 4}" y="${Y(a[1]) - 11}" text-anchor="end">${a[1].toLocaleString()}</text><text x="4" y="${Y(b[1]) - 11}" text-anchor="start">${b[1].toLocaleString()}</text></svg>`;
  }
  // profile: start on the right, lifts dotted, pistes in their colour
  function profile(id) {
    const R = D.routes[id], w = 640, h = 170, T = R.legs.at(-1).e.at(-1)[0], zs = R.legs.flatMap(l => l.e.map(e => e[1])), lo = Math.min(...zs) - 60, hi = Math.max(...zs) + 90;
    const X = d => w - 4 - d / T * (w - 8), Y = z => h - 22 - (z - lo) / (hi - lo) * (h - 40);
    const top = zs.reduce((a, z, i) => z > zs[a] ? i : a, 0), all = R.legs.flatMap(l => l.e), tp = all[top], a0 = all[0], a1 = all.at(-1);
    const lab = (p, an) => `<text x="${Math.min(w - 4, Math.max(4, X(p[0])))}" y="${Y(p[1]) - 9}" text-anchor="${an}">${p[1].toLocaleString()}</text>`;
    return `<svg class="prof" viewBox="0 0 ${w} ${h}" role="img" aria-label="פרופיל הגובה של המסלול" font-family="Plex,Arial" font-weight="700" font-size="22" fill="#171c48" direction="ltr" data-b='${JSON.stringify({ T, lo, hi, e: all })}'>
    ${R.legs.map(l => { const p = l.e.map(e => `${X(e[0]).toFixed(1)},${Y(e[1]).toFixed(1)}`).join(' '); const c = l.l ? '#c9d5ea' : COL[l.d]; return `<polygon fill="${c}" opacity="${l.l ? .35 : .16}" points="${X(l.e[0][0])},${h - 20} ${p} ${X(l.e.at(-1)[0])},${h - 20}"/><polyline fill="none" stroke="${l.l ? '#6a75a5' : c}" stroke-width="${l.l ? 3 : 6}" ${l.l ? 'stroke-dasharray="2 8"' : ''} stroke-linecap="round" stroke-linejoin="round" points="${p}"/>`; }).join('')}
    ${lab(tp, 'middle')}${tp[0] - a0[0] > T * .12 ? lab(a0, 'end') : ''}${a1[0] - tp[0] > T * .12 ? lab(a1, 'start') : ''}
    <circle class="pd" r="9" fill="#ff7a1a" stroke="#fff" stroke-width="3" cx="-50"/></svg>`;
  }
  let run = 0;
  function stop() { cancelAnimationFrame(run); run = 0; const r = stage?.querySelector('.runner'); if (r) r.setAttribute('hidden', ''); document.querySelector('.pd')?.setAttribute('cx', -50); }
  function ride(id, done) {   // a dot goes down the route, on the map and on the profile together
    stop(); const R = D.routes[id], T = R.legs.at(-1).e.at(-1)[0], dot = stage.querySelector('.runner'), pd = document.querySelector('.pd');
    const legs = R.legs.map(l => { const c = [0]; for (let i = 1; i < l.p.length; i++) c.push(c[i - 1] + Math.hypot(l.p[i][0] - l.p[i - 1][0], l.p[i][1] - l.p[i - 1][1])); return { ...l, c, ms: l.m / T * (l.l ? 5000 : 11000) }; });
    const zs = R.legs.flatMap(l => l.e.map(e => e[1])), lo = Math.min(...zs) - 60, hi = Math.max(...zs) + 90; let i = 0, t0 = performance.now(); dot.removeAttribute('hidden');
    (function step(n) {
      let f = (n - t0) / legs[i].ms; if (f >= 1) { t0 += legs[i].ms; i++; if (i >= legs.length) { stop(); return done?.(); } f = Math.min(1, (n - t0) / legs[i].ms); }
      f = Math.max(0, f); const l = legs[i], d = f * l.c.at(-1); let j = l.c.findIndex(v => v >= d); j = Math.max(1, j); const u = (d - l.c[j - 1]) / ((l.c[j] - l.c[j - 1]) || 1);
      dot.setAttribute('transform', `translate(${l.p[j - 1][0] + (l.p[j][0] - l.p[j - 1][0]) * u},${l.p[j - 1][1] + (l.p[j][1] - l.p[j - 1][1]) * u}) scale(${1 / st.k})`);
      const e = l.e, dd = e[0][0] + f * (e.at(-1)[0] - e[0][0]); let k = Math.max(1, e.findIndex(v => v[0] >= dd)); const q = (dd - e[k - 1][0]) / ((e[k][0] - e[k - 1][0]) || 1), z = e[k - 1][1] + (e[k][1] - e[k - 1][1]) * q;
      pd.setAttribute('cx', 636 - dd / T * 632); pd.setAttribute('cy', 148 - (z - lo) / (hi - lo) * 130); run = requestAnimationFrame(step);
    })(t0);
  }
  return { load, mount, show, mark, me, meOn, runProfile, draw: () => stage && draw(), names, paint: () => paint(), get st() { return st; }, look: (x, y, k) => { st = { k, x: W / 2 - x * k, y: H / 2 - y * k }; draw(); names(); }, profile, ride, stop, get data() { return D; }, get riding() { return !!run; } };
})();
