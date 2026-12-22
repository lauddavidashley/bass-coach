/* Saved data. Records live in small collections, each record stamped with when it last changed,
   so two copies (phone and laptop, or an old backup) can be merged without losing anything.

   Where it saves, in order of preference:
     - this browser (localStorage), always tried first
     - the page's own online database, when the app is opened as a Claude artifact
     - memory only, with a clear warning, if the browser refuses to store data            */
(function (root) {
  'use strict';
  const BC = root.BC = root.BC || {};
  const KEY = 'bassCoach.v2', OLD_KEY = 'bassStudy';
  const MAPS = ['results', 'workouts', 'licks', 'songs', 'videos', 'notes', 'checkins', 'lessons', 'drills', 'lines'];
  const MONTHLY = ['results', 'workouts', 'checkins'];

  const defaults = () => ({
    v: 2,
    profile: {
      u: 0, setUp: false, frets: 20, highAction: true,
      week: { mon: ['speed', 45], tue: ['groove', 45], wed: ['licks', 45], thu: ['passing', 45], fri: ['speed2', 45], sat: ['songs', 60], sun: ['rest', 10] },
      priorities: ['speed', 'licks', 'passing', 'groove', 'theory', 'songs'],
      rules: { step: 3, need: 3, drop: 8 }, autoNext: true, labels: 'chord', genre: null, currentSong: null,
      vol: { click: 0.8, bass: 0.9, drums: 0.7, pad: 0.5 }, click: 'sticks'
    },
    results: {}, workouts: {}, licks: {}, songs: {}, videos: {}, notes: {}, checkins: {}, lessons: {}, drills: {}, lines: {},
    old: null
  });

  const pad2 = (n) => String(n).padStart(2, '0');
  /* Local calendar date. Never toISOString, which gives the UTC day. */
  const day = (d) => { const x = d instanceof Date ? d : new Date(d === undefined ? Date.now() : d); return `${x.getFullYear()}-${pad2(x.getMonth() + 1)}-${pad2(x.getDate())}`; };
  const fromDay = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const addDays = (s, n) => { const d = fromDay(s); d.setDate(d.getDate() + n); return day(d); };
  const daysBetween = (a, b) => Math.round((fromDay(b) - fromDay(a)) / 86400000);
  let seq = 0;
  const newId = () => Date.now().toString(36) + (seq++ % 1296).toString(36).padStart(2, '0') + Math.floor(Math.random() * 1296).toString(36).padStart(2, '0');

  /* Newest record wins, record by record. Works in either order and any number of times. */
  function merge(a, b) {
    const out = defaults();
    a = a || {}; b = b || {};
    const pa = a.profile || { u: 0 }, pb = b.profile || { u: 0 };
    const np = (pb.u || 0) > (pa.u || 0) ? pb : pa;
    out.profile = Object.assign(out.profile, np, { rules: Object.assign(out.profile.rules, np.rules), week: Object.assign(out.profile.week, np.week), vol: Object.assign(out.profile.vol, np.vol) });
    for (const m of MAPS) {
      const x = a[m] || {}, y = b[m] || {}, o = out[m];
      for (const id of new Set([...Object.keys(x), ...Object.keys(y)])) {
        const p = x[id], q = y[id];
        o[id] = !p ? q : !q ? p : ((q.u || 0) > (p.u || 0) ? q : p);
      }
    }
    out.old = a.old || b.old || null;
    return out;
  }

  /* The first version of this app saved { done, notes, pins, week }. Keep everything the player typed. */
  const OLD_WEEKS = { w1: 'Worship licks and fills', w2: 'Ghanaian praise', w3: 'Reggae', w4: 'Pop', w5: 'Funk' };
  const OLD_TITLES = {
    w1: ['Pocket first: root, fifth, octave', 'Walk-ups and passing notes', 'Octave patterns and slides', 'Pentatonic fills', 'Full song part: How Great Is Our God', 'Jam day'],
    w2: ['Ghanaian praise bass 1: the 1-4-1-5 progression', 'African praise: beginner to intermediate, 1-4-5-1', 'Step-by-step: play African praise bass right', 'The seben groove on a 1-4-5 progression', 'Hot African praise bassline groove, part 1', 'Listen and copy: Sammy Otoo style', 'Jam day'],
    w3: ['Reggae basics: space and the one drop', 'Stir It Up', 'Three Little Birds', 'Reggae bass fundamentals', 'No Woman No Cry', 'Jam day'],
    w4: ['Pop bass lines: root, fifth, octave', 'Billie Jean', 'Get Lucky', 'Pop fills and passing tones', 'Locking with the kick drum', 'Jam day'],
    w5: ['Funk groove breakdown', 'Ghost notes in funk', 'Fire by Ohio Players', '16th-note funk groove', 'Slap and pop for beginners', 'Jam day']
  };
  function migrateOld(state, old) {
    if (!old || state.old) return state;
    const done = old.done || {}, notes = old.notes || {}, pins = old.pins || {};
    const title = (id) => { const [w, i] = id.split('-'); return ((OLD_TITLES[w] || [])[+i] || id) + ' (' + (OLD_WEEKS[w] || 'old plan') + ')'; };
    for (const id of Object.keys(notes)) if (String(notes[id]).trim()) state.notes['old-' + id] = { id: 'old-' + id, title: title(id), text: String(notes[id]), d: day(), u: 1 };
    for (const id of Object.keys(pins)) { const vid = videoId(pins[id]); if (vid) state.videos['my-' + vid] = { id: 'my-' + vid, vid, t: title(id), saved: true, mine: true, u: 1 }; }
    state.old = { doneLessons: Object.keys(done).filter((k) => done[k]).map(title), at: day() };
    return state;
  }
  function videoId(url) {
    const s = String(url || '').trim();
    const m = /(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/.exec(s) || /^([A-Za-z0-9_-]{11})$/.exec(s);
    return m ? m[1] : null;
  }

  /* ---- the live store ---- */
  let state = defaults(), mode = 'memory', remote = null, listeners = [], timer = null, dirty = new Set(), online = 'off', lastError = null;

  function readLocal() {
    let raw = null;
    try { raw = root.localStorage.getItem(KEY); return raw ? JSON.parse(raw) : null; } catch (e) {
      lastError = 'read'; // unreadable: keep a copy before anything is written over it
      if (raw) try { root.localStorage.setItem(KEY + '.damaged', raw); } catch (err) { /* no room for a copy */ }
      return null;
    }
  }
  function readOld() { try { const raw = root.localStorage.getItem(OLD_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; } }
  function writeLocal() {
    try {
      const txt = JSON.stringify(state);
      root.localStorage.setItem(KEY, txt);
      if (root.localStorage.getItem(KEY) !== txt) throw new Error('not stored');
      mode = 'browser'; lastError = null; return true;
    } catch (e) { if (mode !== 'memory') lastError = 'write'; mode = 'memory'; return false; }
  }

  function init() {
    const raw = readLocal();
    state = merge(defaults(), raw && raw.v === 2 ? raw : {});
    migrateOld(state, readOld());
    writeLocal();
    if (root.addEventListener) {
      root.addEventListener('storage', (e) => { if (e.key === KEY && e.newValue) { try { state = merge(state, JSON.parse(e.newValue)); tell('sync'); } catch (err) { /* ignore a bad write from elsewhere */ } } });
      root.addEventListener('pagehide', flush);
    }
    return state;
  }

  /* Change something. `touch` lists what changed, so only that is sent online. */
  let asked = false, rev = 0; // rev goes up with every change, so others can tell whether anything moved
  function keepIt() { // ask the browser not to clear this data when space runs low, once there is something worth keeping
    if (asked) return; asked = true;
    try { const s = root.navigator && root.navigator.storage; if (s && s.persist) s.persist().catch(() => {}); } catch (e) { /* optional */ }
  }
  function put(coll, rec) {
    if (coll === 'results') keepIt();
    const r = Object.assign({}, state[coll][rec.id], rec, { u: Date.now() });
    state[coll][rec.id] = r; rev++;
    dirty.add(docFor(coll, r)); schedule(); tell(coll);
    return r;
  }
  function remove(coll, id) { const old = state[coll][id]; if (!old) return; state[coll][id] = { id, d: old.d, gone: true, u: Date.now() }; rev++; dirty.add(docFor(coll, old)); schedule(); tell(coll); }
  function setProfile(patch) { state.profile = Object.assign({}, state.profile, patch, { u: Date.now() }); dirty.add('profile'); schedule(); tell('profile'); }
  const list = (coll) => Object.values(state[coll]).filter((r) => r && !r.gone);
  const get = (coll, id) => { const r = state[coll][id]; return r && !r.gone ? r : null; };

  /* Several changes made by one tap are written once, straight after it, before anything else can run */
  let due = false;
  function schedule() { if (!due) { due = true; Promise.resolve().then(() => { due = false; const was = mode + lastError; writeLocal(); if (mode + lastError !== was) tell('status'); }); } if (remote) { clearTimeout(timer); timer = setTimeout(push, 700); } }
  function flush() { writeLocal(); if (remote && dirty.size) push(); }
  function subscribe(fn) { listeners.push(fn); return () => { listeners = listeners.filter((x) => x !== fn); }; }
  function tell(what) { listeners.slice().forEach((fn) => fn(what)); }

  /* ---- online copy: one document for settings, one for the library, one per month of practice ---- */
  const docFor = (coll, r) => (MONTHLY.includes(coll) ? 'log-' + String(r.d || r.id || day()).slice(0, 7) : 'library');
  function docData(name) {
    if (name === 'profile') return { kind: 'profile', profile: state.profile, old: state.old };
    if (name === 'library') { const o = { kind: 'library' }; MAPS.filter((m) => !MONTHLY.includes(m)).forEach((m) => { o[m] = state[m]; }); return o; }
    const month = name.slice(4), o = { kind: 'log', month };
    MONTHLY.forEach((m) => { o[m] = {}; for (const [id, r] of Object.entries(state[m])) if (docFor(m, r) === name) o[m][id] = r; });
    return o;
  }
  let pushing = false;
  async function push() {
    if (!remote || pushing) return;
    pushing = true;
    try {
      while (dirty.size) {
        const name = dirty.values().next().value; dirty.delete(name);
        try { await remote.set(name, JSON.parse(JSON.stringify(docData(name)))); online = 'on'; } catch (e) { dirty.add(name); online = 'error'; break; }
      }
    } finally { pushing = false; tell('status'); }
  }
  /* adapter: { all(): [{id, data}], set(id, data), old(): data|null, watch?(fn) } */
  async function connect(adapter) {
    remote = adapter; online = 'connecting'; tell('status');
    try {
      const docs = await adapter.all();
      let theirs = {};
      docs.forEach((d) => { theirs = merge(theirs, Object.assign({ v: 2 }, d.data)); });
      const before = JSON.stringify(state);
      state = merge(state, theirs);
      if (!state.old && adapter.old) migrateOld(state, await adapter.old().catch(() => null));
      const have = new Set(docs.map((d) => d.id));
      const names = new Set(['profile', 'library']);
      MONTHLY.forEach((m) => Object.values(state[m]).forEach((r) => names.add(docFor(m, r))));
      names.forEach((n) => { const d = docs.find((x) => x.id === n); if (!have.has(n) ? hasContent(n) : JSON.stringify(docData(n)) !== JSON.stringify(d.data)) dirty.add(n); });
      writeLocal(); online = 'on';
      if (JSON.stringify(state) !== before) tell('sync');
      await push();
      if (adapter.watch) adapter.watch((d) => { const b = JSON.stringify(state); state = merge(state, Object.assign({ v: 2 }, d.data)); if (JSON.stringify(state) !== b) { writeLocal(); tell('sync'); } });
    } catch (e) { online = 'error'; }
    tell('status');
  }
  const hasContent = (n) => (n === 'profile' ? state.profile.u > 0 : n === 'library' ? MAPS.some((m) => !MONTHLY.includes(m) && Object.keys(state[m]).length) : true);

  /* Opened as a Claude artifact with its database switched on. */
  async function connectClaude() {
    const cl = root.claude;
    if (!cl || typeof cl.use !== 'function') return false;
    const db = await cl.use('db').catch(() => null);
    if (!db) return false;
    const coll = db.collection('coach');
    await connect({
      all: async () => { const s = await coll.get(); return s.docs.map((d) => ({ id: d.id, data: d.data() })); },
      set: (id, data) => db.doc('coach/' + id).set(data),
      old: async () => { const s = await db.doc('state/main').get(); return s.exists ? s.data() : null; },
      watch: (fn) => coll.onSnapshot((s) => { if (s.metadata && s.metadata.hasPendingWrites) return; s.docs.forEach((d) => fn({ id: d.id, data: d.data() })); }, () => {})
    });
    return true;
  }

  function exportText() { return JSON.stringify(Object.assign({ app: 'bass-coach', savedAt: new Date().toISOString() }, state), null, 1); }
  function importText(txt) {
    let x; try { x = JSON.parse(txt); } catch (e) { return { ok: false, msg: 'That is not a Bass Coach backup. Nothing was changed.' }; }
    if (!x || x.app !== 'bass-coach' || x.v !== 2) return { ok: false, msg: 'That is not a Bass Coach backup. Nothing was changed.' };
    const n = Object.keys(state.results).length;
    state = merge(state, x);
    ['profile', 'library'].forEach((d) => dirty.add(d)); MONTHLY.forEach((m) => Object.values(state[m]).forEach((r) => dirty.add(docFor(m, r))));
    schedule(); tell('sync');
    return { ok: true, msg: `Backup added. ${Object.keys(state.results).length - n} new practice results.` };
  }
  function reset() {
    const now = Date.now(); rev++;
    MAPS.forEach((m) => { for (const id of Object.keys(state[m])) { const old = state[m][id]; dirty.add(docFor(m, old)); state[m][id] = { id, d: old.d, gone: true, u: now }; } });
    state.profile = Object.assign(defaults().profile, { u: now });
    dirty.add('profile'); schedule(); tell('sync');
  }

  BC.store = {
    KEY, defaults, merge, migrateOld, videoId, day, fromDay, addDays, daysBetween, newId, init, put, remove, setProfile, list, get, subscribe, connect, connectClaude, flush,
    exportText, importText, reset, get state() { return state; }, get mode() { return mode; }, get online() { return online; }, get error() { return lastError; }, get rev() { return rev; }, _load: (s) => { state = merge(defaults(), s); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
