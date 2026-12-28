// ההר: ציור מנתוני גובה, ומעליו כל המסלולים והרכבלים לפי המיקום האמיתי שלהם.
const Mountain = (() => {
  let D = null, st = { x: 0, y: 0, k: 1 }, box, stage, W, H, sel = null, raf = 0, ptr = new Map(), pin = null, moved = 0, last = 0;
  const NS = 'http://www.w3.org/2000/svg', COL = ['#1767d8', '#d81f2a', '#17171f'];
  const load = async () => D || (D = await (await fetch('data/mountain.json')).json());
  const pts = p => p.map(q => q.join(',')).join(' ');
  const fitK = () => Math.max(W / D.w, H / D.h);
  function draw() {
    const min = fitK(); st.k = Math.min(Math.max(st.k, min), 2.4);
    st.x = Math.min(0, Math.max(W - D.w * st.k, st.x)); st.y = Math.min(0, Math.max(H - D.h * st.k, st.y));
    stage.style.transform = `translate(${st.x}px,${st.y}px) scale(${st.k})`;
    stage.style.setProperty('--ik', 1 / st.k);
    stage.classList.toggle('far', st.k < Math.max(min * 1.5, .42));
    stage.querySelectorAll('[data-at]').forEach(g => { const [x, y] = g.dataset.at.split(','); g.setAttribute('transform', `translate(${x},${y}) scale(${1 / st.k})`); });
  }
  function zoomTo(b, pad = 40, ms = 500) {
    const k = Math.min(2, Math.max(fitK(), Math.min((W - pad * 2) / (b[2] - b[0]), (H - pad * 2) / (b[3] - b[1]))));
    go({ k, x: W / 2 - (b[0] + b[2]) / 2 * k, y: H / 2 - (b[1] + b[3]) / 2 * k }, ms);
  }
  function go(t, ms = 350) {
    const f = { ...st }, t0 = performance.now(); cancelAnimationFrame(raf);
    if (!ms || matchMedia('(prefers-reduced-motion:reduce)').matches || document.hidden) { st = t; return draw(); }
    (function step(n) { const p = Math.min(1, (n - t0) / ms), e = 1 - (1 - p) ** 3; st = { k: f.k + (t.k - f.k) * e, x: f.x + (t.x - f.x) * e, y: f.y + (t.y - f.y) * e }; draw(); if (p < 1) raf = requestAnimationFrame(step); })(t0);
  }
  const zoomAt = (cx, cy, m, ms) => { const k = Math.min(2.4, Math.max(fitK(), st.k * m)), r = k / st.k; const t = { k, x: cx - (cx - st.x) * r, y: cy - (cy - st.y) * r }; ms ? go(t, ms) : (st = t, draw()); };
  function mount(el, onPiste) {
    box = el; W = el.clientWidth; H = el.clientHeight; sel = null; ptr.clear();
    const seen = {}, discs = [];
    D.pistes.forEach(p => { if (!p.r || p.x || p.m < 240 || p.p.length < 2) return; const id = p.r + (p.s ? 's' : '') + p.n.slice(0, 6); if (seen[id] && seen[id].m >= p.m) return; seen[id] = p; });
    Object.values(seen).forEach(p => { const m = p.p[Math.floor(p.p.length / 2)]; if (!discs.some(d => Math.hypot(d.m[0] - m[0], d.m[1] - m[1]) < 46)) discs.push({ p, m }); });
    el.innerHTML = `<div class="stage" style="width:${D.w}px;height:${D.h}px"><img src="assets/map.webp" alt="הר צ׳רביניה עם המסלולים והרכבלים" draggable="false">
    <svg viewBox="0 0 ${D.w} ${D.h}" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g class="base"><g stroke="#3a4170" style="stroke-width:calc(1.3px*var(--ik))" opacity=".7">${D.lifts.map(l => `<polyline points="${pts(l.p)}"/>`).join('')}</g>
    <g stroke="#fff" style="stroke-width:calc(4.6px*var(--ik))" opacity=".9">${D.pistes.map(p => `<polyline points="${pts(p.p)}"/>`).join('')}</g>
    <g style="stroke-width:calc(2.6px*var(--ik))">${D.pistes.map(p => `<polyline stroke="${COL[p.d]}" ${p.x ? 'stroke-dasharray="9 13"' : ''} points="${pts(p.p)}"/>`).join('')}</g></g>
    <g stroke="transparent" style="stroke-width:calc(24px*var(--ik))" class="hit">${D.pistes.map((p, i) => `<polyline data-p="${i}" points="${pts(p.p)}"/>`).join('')}</g>
    <g class="sel"></g>
    <g class="discs" font-family="Plex,Arial" font-weight="700" font-size="11.5" text-anchor="middle" fill="#fff">${discs.map(d => `<g data-at="${d.m}" ${d.p.m < 1000 || d.near ? 'class="minor"' : ''}><circle r="10" fill="${COL[d.p.d]}" stroke="#fff" stroke-width="1.6"/><text y="4" ${d.p.r.length > 2 ? 'font-size="8.5" y="3"' : ''}>${d.p.r}</text></g>`).join('')}</g>
    <g class="places">${D.places.map(p => `<g data-at="${p.p}"><circle r="3.5" fill="#171c48" stroke="#fff" stroke-width="1.5"/><text class="lab" text-anchor="middle" y="-9" direction="rtl">${p.n}</text></g>`).join('')}</g>
    <g class="runner" hidden><circle r="9" fill="#ff7a1a" stroke="#fff" stroke-width="3"/></g></svg></div>
    <div class="ctl"><button data-z="1.6" aria-label="להתקרב">${icon('plus')}</button><button data-z="0.62" aria-label="להתרחק">${icon('minus')}</button><button data-z="0" aria-label="כל ההר">${icon('fit')}</button></div>`;
    stage = el.querySelector('.stage');
    st = { k: fitK(), x: 0, y: 0 }; st.x = W / 2 - 1240 * st.k; draw(); zoomTo([560, 330, 1900, 1800], 0, 0);
    el.onpointerdown = e => { if (e.target.closest('.ctl,.tip')) return; el.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.offsetX, e.offsetY]); const r = el.getBoundingClientRect(); ptr.set(e.pointerId, [e.clientX - r.left, e.clientY - r.top]); moved = 0; pin = null; cancelAnimationFrame(raf); };
    el.onpointermove = e => {
      if (!ptr.has(e.pointerId)) return; const r = el.getBoundingClientRect(), n = [e.clientX - r.left, e.clientY - r.top], o = ptr.get(e.pointerId); ptr.set(e.pointerId, n);
      if (ptr.size === 1) { moved += Math.hypot(n[0] - o[0], n[1] - o[1]); st.x += n[0] - o[0]; st.y += n[1] - o[1]; draw(); }
      else { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; moved = 99; if (pin) { st.x += c[0] - pin.c[0]; st.y += c[1] - pin.c[1]; zoomAt(c[0], c[1], d / pin.d); } pin = { d, c }; }
    };
    el.onpointerup = el.onpointercancel = e => {
      if (!ptr.has(e.pointerId)) return; const at = ptr.get(e.pointerId); ptr.delete(e.pointerId); pin = null; if (e.type !== 'pointerup' || moved > 8 || ptr.size) return;
      const now = Date.now(); if (now - last < 300) { last = 0; return zoomAt(at[0], at[1], 1.9, 300); } last = now;
      const h = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-p]'); onPiste(h ? D.pistes[h.dataset.p] : null);
    };
    el.onwheel = e => { e.preventDefault(); const r = el.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, e.deltaY < 0 ? 1.18 : 0.85); };
    el.querySelector('.ctl').onclick = e => { const z = e.target.closest('[data-z]')?.dataset.z; if (z == null) return; +z ? zoomAt(W / 2, H / 2, +z, 250) : go({ k: fitK(), x: W / 2 - D.w / 2 * fitK(), y: 0 }, 400); };
  }
  function show(id) {   // one route on the mountain, the rest fades
    sel = id; const g = stage.querySelector('.sel'), R = id && D.routes[id];
    stage.querySelector('.base').style.opacity = R ? .28 : 1; stage.querySelector('.discs').style.display = R ? 'none' : ''; stop();
    if (!R) { g.innerHTML = ''; return; }
    g.innerHTML = R.legs.map(l => l.l ? `<polyline points="${pts(l.p)}" stroke="#fff" style="stroke-width:calc(5.5px*var(--ik))"/><polyline points="${pts(l.p)}" stroke="#171c48" style="stroke-width:calc(2.6px*var(--ik));stroke-dasharray:calc(1px*var(--ik)) calc(6px*var(--ik))"/>`
      : `<polyline points="${pts(l.p)}" stroke="#fff" style="stroke-width:calc(9px*var(--ik))"/><polyline points="${pts(l.p)}" stroke="${COL[l.d]}" style="stroke-width:calc(5px*var(--ik))"/>`).join('');
    const a = R.legs.flatMap(l => l.p), xs = a.map(p => p[0]), ys = a.map(p => p[1]);
    zoomTo([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], 34);
  }
  // profile: start on the right, lifts dotted, pistes in their colour
  function profile(id) {
    const R = D.routes[id], w = 640, h = 170, T = R.legs.at(-1).e.at(-1)[0], zs = R.legs.flatMap(l => l.e.map(e => e[1])), lo = Math.min(...zs) - 60, hi = Math.max(...zs) + 90;
    const X = d => w - 4 - d / T * (w - 8), Y = z => h - 22 - (z - lo) / (hi - lo) * (h - 40);
    const top = zs.reduce((a, z, i) => z > zs[a] ? i : a, 0), all = R.legs.flatMap(l => l.e), tp = all[top], a0 = all[0], a1 = all.at(-1);
    const lab = (p, an) => `<text x="${Math.min(w - 4, Math.max(4, X(p[0])))}" y="${Y(p[1]) - 9}" text-anchor="${an}">${p[1].toLocaleString()}</text>`;
    return `<svg class="prof" viewBox="0 0 ${w} ${h}" role="img" aria-label="פרופיל הגובה של המסלול" font-family="Plex,Arial" font-weight="700" font-size="22" fill="#171c48" direction="ltr">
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
  return { load, mount, show, profile, ride, stop, get data() { return D; }, get riding() { return !!run; } };
})();
