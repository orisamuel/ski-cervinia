// איפה אני: ה-GPS של הטלפון, מוקרן על הציור של ההר. המיקום לא נשלח ולא נשמר בשום מקום.
const Here = (() => {
  let id = null, H = null, fix = null, err = '', hist = [], follow = false, prog = null, tick = 0;
  const G = () => Mountain.data.geo;
  async function heights() { if (!H) { const b = await (await fetch('data/heights.bin?v=3')).arrayBuffer(); H = new Uint16Array(b); } return H; }
  // same formulas as _work/geo/render_map.py
  function place(lat, lon) {
    const g = G(), n = 2 ** g.z, r = lat * Math.PI / 180, x = ((lon + 180) / 360 * n - g.x0) * 256, y = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n - g.y0) * 256;
    const u = (y - g.Y0) * g.mpp / g.out, d = (x - g.X0) * g.mpp / g.out, a = u / 12, b = d / 12, i = Math.floor(a), j = Math.floor(b);
    if (i < 0 || j < 0 || i >= g.nu - 1 || j >= g.nd - 1) return null;
    const h = (p, q) => H[p * g.nd + q] / 4, f = a - i, k = b - j, z = h(i, j) * (1 - f) * (1 - k) + h(i, j + 1) * (1 - f) * k + h(i + 1, j) * f * (1 - k) + h(i + 1, j + 1) * f * k;
    return { p: [u, g.hh - 15 - (d * g.out * g.s + (z - g.zmin) * g.c) / g.out], z };
  }
  const metres = (a, b) => { const R = Math.PI / 180, x = (b[1] - a[1]) * R * Math.cos((a[0] + b[0]) / 2 * R), y = (b[0] - a[0]) * R; return Math.hypot(x, y) * 6371000; };
  // nearest point on a drawn line, with the true distance travelled up to it
  function on(line, cum, p) {
    let o = { d: 1e9, m: 0 };
    for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], vx = b[0] - a[0], vy = b[1] - a[1], q = vx * vx + vy * vy, t = q ? Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / q)) : 0, d = Math.hypot(a[0] + vx * t - p[0], a[1] + vy * t - p[1]); if (d < o.d) o = { d, m: cum[i - 1] + (cum[i] - cum[i - 1]) * t }; }
    return o;
  }
  const near = () => Math.min(26, 11 + (fix?.acc || 0) / 10);        // drawing pixels, about 5 m each
  const trend = () => { const a = hist[0], b = hist.at(-1); return a && b && b.t - a.t > 4000 ? Math.sign(Math.round((b.z - a.z) / 7)) : 0; };   // 1 going up, -1 going down
  function run() {   // which run am I on
    if (!fix?.p) return null; let o = null;
    Mountain.data.runs.forEach((q, i) => q.pc.forEach(([l, c]) => { const r = on(l, c, fix.p); if (r.d < (o?.d ?? near())) o = { ...r, i }; })); return o;
  }
  function lift() { if (!fix?.p) return null; let o = null; Mountain.data.lifts.forEach(l => { const r = on(l.gp, l.gp.map((_, i) => i), fix.p); if (r.d < (o?.d ?? 9)) o = { ...r, l }; }); return o; }
  function along(key, legs) {   // where am I on a chosen loop: closest leg, helped by going up or down and by where I was a moment ago
    if (!fix?.p) return prog = null; const up = trend(), was = prog?.key === key ? prog.at : null; let best = null;
    legs.forEach((l, i) => { const r = on(l.gp || l.p, l.gc || l.c, fix.p); if (r.d > near()) return; const at = l.e[0][0] + r.m, s = r.d + (up > 0 && !l.l || up < 0 && l.l ? 30 : 0) + (was == null ? 0 : at < was - 250 ? 14 : at > was + 2500 ? 10 : 0); if (!best || s < best.s) best = { s, i, m: r.m, at, key }; });
    return prog = best;
  }
  function got(e) {
    const c = e.coords, r = place(c.latitude, c.longitude); err = '';
    fix = { ll: [c.latitude, c.longitude], acc: c.accuracy, v: c.speed, hd: c.heading, t: Date.now(), p: r?.p || null, z: r?.z ?? c.altitude };
    if (r) { hist.push({ t: fix.t, z: r.z }); hist = hist.filter(h => fix.t - h.t < 25000); }
    App.here();
  }
  async function start() {
    if (id != null) return; if (!('geolocation' in navigator)) { err = 'הדפדפן הזה לא יודע לתת מיקום.'; return App.here(); }
    await heights(); follow = true; id = navigator.geolocation.watchPosition(got, e => { err = e.code === 1 ? 'הטלפון חוסם את המיקום. מאשרים אותו לדפדפן בהגדרות, ולוחצים שוב.' : fix ? '' : 'עוד אין קליטת GPS. זה עובד טוב יותר בחוץ.'; if (e.code === 1) { stop(); Store.put('here', 0); } App.here(); }, { enableHighAccuracy: true, maximumAge: 1500, timeout: 30000 });
    clearInterval(tick); tick = setInterval(() => { if (!fix) return; const s = Math.round((Date.now() - fix.t) / 1000), was = fix.old; fix.old = s > 20 ? s : 0; if (fix.old || was) App.here(); }, 5000);   // a dot that stopped moving says so
    Store.put('here', 1); App.here();
  }
  function stop() { if (id != null) navigator.geolocation.clearWatch(id); clearInterval(tick); id = null; fix = null; hist = []; follow = false; prog = null; }
  return { start, stop, place, run, lift, along, metres, get live() { return id != null; }, get fix() { return fix; }, get err() { return err; }, get follow() { return follow; }, set follow(v) { follow = v; }, get wanted() { return Store.get('here', 0); } };
})();
