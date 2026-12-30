// מצב משותף: נשמר במכשיר, נשלח לשרת ברקע, ועובד גם בלי קליטה על ההר.
const Store = (() => {
  // אורח: אותו אתר עם נתונים לדוגמה מ-content.js. לא פונה לשרת, ולא קורא או כותב את מה ששמור בטלפון הזה
  const guest = location.hash === '#guest';
  addEventListener('hashchange', () => { if (/[#&]k=/.test(location.hash) || (location.hash === '#guest') !== guest) location.reload(); });
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem('ski-' + k)) ?? d; } catch { return d; } };
  const put = (k, v) => { try { localStorage.setItem('ski-' + k, JSON.stringify(v)); } catch {} };
  const m = /[#&]k=([\w-]+)/.exec(location.hash);
  if (m) { put('key', m[1]); history.replaceState(null, '', location.pathname + location.search); }
  const takeLink = t => { const x = /[#&]k=([\w-]+)/.exec(t); if (x) { put('key', x[1]); return true; } return false; };
  let base = guest ? { rev: 0, data: guestData() } : get('state', { rev: 0, data: {} }), queue = guest ? [] : get('queue', []), data, busy = false, timer = 0, lastTouch = Date.now(), status = 'ok', tries = 0;
  const subs = [];
  // same rules as the server, so the screen shows what the server will decide
  function apply(d, op) {
    const col = d[op.c] || (d[op.c] = {}), cur = col[op.i];
    if (op.v === null) { delete col[op.i]; return; }
    if (op.min && cur && typeof cur.t === 'number' && !(op.v.t < cur.t)) return;
    if (op.free && cur && cur.by && op.v.by && cur.by !== op.v.by) return;
    const n = { ...cur }; for (const k in op.v) if (op.v[k] === null) delete n[k]; else n[k] = op.v[k];
    col[op.i] = n;
  }
  const rebuild = () => { data = JSON.parse(JSON.stringify(base.data)); queue.forEach(o => apply(data, o)); };
  rebuild();
  const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-5);
  const emit = () => subs.forEach(f => f());
  async function sync() {
    if (guest) return;
    const key = get('key'); if (!key || busy) return; busy = true;
    const ops = queue.slice(0, 50);
    try {
      const r = await fetch(CONFIG.API, { method: 'POST', body: JSON.stringify({ key, rev: base.rev, ops }), headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
      const j = JSON.parse(await r.text());
      if (j.authError) { status = 'auth'; emit(); return; }
      if (!j.ok) throw new Error(j.message || 'server');
      const before = JSON.stringify(data);
      queue = queue.filter(o => !j.done.includes(o.o)); put('queue', queue);
      if (j.data) base = { rev: j.rev, data: j.data }; else base.rev = j.rev;
      put('state', base); rebuild(); tries = 0;
      const was = status; status = 'ok';
      if (before !== JSON.stringify(data) || was !== 'ok') emit();
    } catch (e) { tries++; if (status !== 'offline' && tries > 1 || !Object.keys(base.data).length) { status = 'offline'; emit(); } }
    finally { busy = false; if (queue.length) plan(Math.min(30000, 800 * 2 ** tries)); }
  }
  const plan = ms => { clearTimeout(timer); timer = setTimeout(sync, ms); };
  ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { lastTouch = Date.now(); }, { passive: true }));
  setInterval(() => { if (!document.hidden && Date.now() - lastTouch < 6e5) sync(); }, 30000);
  addEventListener('online', sync);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return sync();
    const key = get('key'); if (queue.length && key && CONFIG.API) navigator.sendBeacon?.(CONFIG.API, JSON.stringify({ key, rev: -1, ops: queue.slice(0, 50) }));
  });
  return {
    get, put, uid, sync, takeLink, guest,
    get data() { return data; }, get status() { return status; }, get pending() { return queue.length; }, hasKey: () => guest || !!get('key'),
    on: f => subs.push(f),
    one: (c, i) => (data[c] || {})[i],
    list: c => Object.entries(data[c] || {}).map(([id, v]) => ({ id, ...v })),
    set(c, i, v, opt = {}) { const op = { o: uid(), c, i, v, ...opt }; if (guest) { apply(data, op); emit(); return i; } queue.push(op); put('queue', queue); apply(data, op); emit(); plan(500); return i; },
    add(c, v) { return this.set(c, uid(), { ...v, ts: Date.now() }); },
    del(c, i) { this.set(c, i, null); },
    get me() { if (guest) return 'me'; const id = get('me'); return id && data.people?.[id] ? id : null; }, set me(v) { if (!guest) put('me', v); emit(); },
  };
})();
