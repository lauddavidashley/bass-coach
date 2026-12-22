/* Learning away from the ladder: fretboard and ear drills, lessons, the line builder,
   and the numbers-to-tab translator. */
(function (root) {
  'use strict';
  const BC = root.BC = root.BC || {};
  const { h, swap, dockIn, btn, seg, icon, toast, field, select, sheet } = BC.kit;
  const { neck, tab, marksFor, LABELS, labelFor } = BC.neck;
  const T = BC.theory, P = BC.phrase, C = BC.content, K = BC.coach, St = BC.store, A = BC.audio, R = BC.runners;
  const rand = (n) => Math.floor(Math.random() * n), any = (l) => l[rand(l.length)];
  const mix = (l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const NAT = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  /* ask more often about the things you get wrong */
  const weighted = (list, keyOf) => { const w = list.map((x) => { const d = St.get('drills', keyOf(x)); if (!d) return 1.4; const t = d.right + d.wrong; return 0.5 + (t ? (d.wrong / t) * 4 : 1); }); let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < list.length; i++) { r -= w[i]; if (r <= 0) return list[i]; } return list[list.length - 1]; };
  function mark(id, ok, ms, extra) { const d = St.get('drills', id) || { id, right: 0, wrong: 0, ms: 0 }; St.put('drills', Object.assign({ id, right: d.right + (ok ? 1 : 0), wrong: d.wrong + (ok ? 0 : 1), ms: Math.round(d.ms ? d.ms * 0.7 + ms * 0.3 : ms) }, extra)); }

  const EAR_SETS = [['1', '4', '5'], ['1', '2', '4', '5', '6'], ['1', '2', '3', '4', '5', '6', '7']];
  function earLevel() { const rs = K.of(St.state, 'dr-ear').slice(-2); const good = K.of(St.state, 'dr-ear').filter((r) => r.right / r.n >= 0.8).length; return Math.max(0, Math.min(2, Math.floor(good / 2)) - (rs.length === 2 && rs.every((r) => r.right / r.n < 0.4) ? 1 : 0)); }

  /* one question of each type */
  function question(cfg) {
    const max = cfg.maxFret || 12;
    switch (cfg.type) {
      case 'name': { const pool = []; for (const s of cfg.strings || [0, 1, 2, 3]) for (let f = 0; f <= max; f++) { const n = T.nameOf(T.midiAt(s, f)); if (!cfg.naturals || n.length === 1) pool.push({ s, f, n }); } const q = weighted(pool, (x) => 'name:' + x.n); return { id: 'name:' + q.n, text: 'Which note is this?', marks: [{ s: q.s, f: q.f, role: 'root', label: '?' }], options: cfg.naturals ? NAT : T.SHARP, answer: q.n, said: `${q.n}: ${T.STRINGS[q.s].n} string, ${q.f ? 'fret ' + q.f : 'open'}.`, to: Math.max(7, max) }; }
      case 'find': { const n = weighted(cfg.naturals ? NAT : T.SHARP, (x) => 'find:' + x); return { id: 'find:' + n, text: `Find every ${n}`, targets: T.positionsOf(T.pcOf(n), max), label: n, to: max, said: '' }; }
      case 'scale': { const id = any(cfg.scales), root2 = any(['E', 'G', 'A', 'C', 'D']), base = T.positionsOf(T.pcOf(root2), 9, 2).filter((p) => p.s < 2)[0], from = Math.max(0, base.f - 1), to = from + (cfg.span || 4), pcs = T.scalePcs(root2, id); const targets = []; for (let s = 0; s < 4; s++) for (let f = from; f <= to; f++) if (pcs.includes(T.mod(T.midiAt(s, f), 12))) targets.push({ s, f }); return { id: 'scale:' + id, text: `Tap every note of ${root2} ${T.SCALES[id].name.toLowerCase()} between frets ${from} and ${to}`, hint: T.scaleNotes(root2, id).join(' '), targets, names: (s, f) => T.nameInKey(T.midiAt(s, f), root2, id === 'major' || id === 'majPent' ? 'major' : id), from: Math.max(0, from - 1), to: to + 1, said: '', marks: [Object.assign({ role: 'root', label: root2 }, base)] }; }
      case 'interval': { const d = weighted(cfg.degs || ['b3', '3', '4', '5', 'b7', '7', '6'], (x) => 'interval:' + x), r = any(['G', 'A', 'C', 'D', 'E', 'F', 'B', 'Bb']), n = T.noteFromDegree(r, d), rp = any(T.positionsOf(T.pcOf(r), 8, 1).filter((p) => p.s < 2)); return { id: 'interval:' + d, text: `Play the ${T.degName(d)} of ${r}`, tapPc: T.pcOf(n), marks: [{ s: rp.s, f: rp.f, role: 'root', label: r }], label: n, said: `The ${T.degName(d)} of ${r} is ${n}.`, to: 12 }; }
      case 'chord': { const c = T.parseChord(any(['G', 'Am', 'C', 'D', 'Em', 'F', 'Bm', 'A', 'E', 'Dm', 'G7', 'A7'])); return { id: 'chord:' + (c.q || 'major'), text: `Tap the notes of ${c.name}, root first`, seq: c.pcs, names2: c.notes, degs: c.degs, said: `${c.name}: ${c.notes.join(', ')}.`, to: 12 }; }
      case 'number': { const k = any(['C', 'G', 'D', 'A', 'E', 'F', 'Bb']), n = weighted(cfg.nums || ['1', '2', '3', '4', '5', '6'], (x) => 'number:' + x), ch = T.progression(k, n)[0], all = T.progression(k, '1 2 3 4 5 6'); return { id: 'number:' + n, text: `In the key of ${k}, which chord is the ${n}?`, options: mix([ch].concat(mix(all.filter((x) => x !== ch)).slice(0, 3))), answer: ch, said: `In ${k}: ${all.map((x, i) => `${i + 1} is ${x}`).join(', ')}.` }; }
      case 'slash': { const c = T.parseChord(any(['C', 'G', 'D', 'A', 'F', 'Am', 'Em'])), i = 1 + rand(2), b = c.notes[i]; return { id: 'slash:' + c.degs[i], text: `Your chart says ${c.name}/${b}. What does the bass play, and which part of the chord is it?`, options: mix([`${b}, the ${T.degName(c.degs[i])}`, `${c.root}, the root`, `${c.notes[i === 1 ? 2 : 1]}, the ${T.degName(c.degs[i === 1 ? 2 : 1])}`]), answer: `${b}, the ${T.degName(c.degs[i])}`, said: `${c.name} is ${c.notes.join(', ')}. The note after the slash is yours.` }; }
      case 'prog': { const pool = C.PROGS.filter((p) => !p.mode), p = any(pool), k = any(['C', 'G', 'D', 'A', 'E']); return { id: 'prog:' + p.nums, text: `${T.progression(k, p.nums).join('   ')}  in ${k}. What are the numbers?`, options: mix([p.name].concat(mix(pool.filter((x) => x !== p)).slice(0, 3).map((x) => x.name))), answer: p.name, said: `${T.progression(k, p.nums).join(', ')} is ${p.name} in ${k}.` }; }
      case 'ear': { const set = EAR_SETS[cfg.level === undefined ? earLevel() : cfg.level], k = any(['E', 'F', 'G', 'A']), d = weighted(set, (x) => 'ear:' + x), r = 28 + T.mod(T.pcOf(k) - 4, 12), m = r + T.degSemis(d) + (d === '1' && rand(2) ? 12 : 0); return { id: 'ear:' + d, text: 'First you hear home, the 1. Which number comes next?', options: set, answer: d, said: `That was the ${d}.`, sound: () => A.sequence([{ midi: r, at: 0, secs: 0.9 }, { midi: m, at: 1, secs: 1.3 }]) }; }
      default: throw new Error('No drill called ' + cfg.type);
    }
  }

  /* a short set of questions with a score. done({ n, right }) */
  function quiz(cfg, onEnd) {
    const n = cfg.n || 8, box = h('div', { class: 'stack' }); let i = 0, right = 0, t0 = 0, q = null, found = [], misses = 0, wrongs = [], timer = null, nk = null, locked = false;
    const count = h('p', { class: 'mute' }), ask = h('p', { class: 'big-msg', style: 'font-size:21px', 'aria-live': 'polite' }), area = h('div', { class: 'stack' }), say = h('div', { class: 'stack sm', 'aria-live': 'polite', style: 'min-height:84px' });
    swap(box, count, ask, area, say);
    function next() {
      clearTimeout(timer); if (i >= n) return end();
      let tries = 0, prev = q && q.id + q.text; do { q = question(cfg); } while (q.id + q.text === prev && tries++ < 6);
      found = []; misses = 0; wrongs = []; locked = false; t0 = performance.now(); nk = null; count.textContent = `Question ${i + 1} of ${n}`; ask.textContent = q.text; swap(say); swap(area);
      if (q.options) { if (q.marks) { nk = neck({ from: 0, to: q.to || 12, marks: q.marks }); area.append(nk.el); } if (q.sound) { area.append(btn('Play it again', () => q.sound(), '', 'ear')); q.sound(); } const an = seg('Answers', q.options.map((o) => [o, o]), null, answer, 'again'); an.classList.add('ans'); if (q.options.every((o) => o.length < 4)) an.classList.add('short'); area.append(an); }
      else { nk = neck({ from: q.from || 0, to: q.to, marks: q.marks || [], onTap: tap, label: q.text }); area.append(nk.el); if (q.hint) area.append(h('details', null, h('summary', { class: 'mute', text: 'Show me the note names' }), h('p', { text: q.hint }))); if (q.targets) say.append(h('p', { class: 'mute', id: 'q-left', text: `${q.targets.length} to find` })); }
    }
    function result(ok, text, wait) { if (locked) return; locked = true; const ms = performance.now() - t0; i++; if (ok) right++; mark(q.id, ok, ms, q.targets && cfg.type === 'find' ? { perfect: ok && (cfg.maxFret || 12) >= 12 ? true : (St.get('drills', q.id) || {}).perfect } : null); swap(say, h('p', { class: 'big-msg' }, h('span', { class: 'tag ' + (ok ? 'good' : 'bad'), text: ok ? 'Right' : 'Not quite' }), ' ', text), ok ? null : btn('Next', next, 'pri')); area.querySelectorAll('.seg button').forEach((b) => { b.disabled = true; if (b.textContent === q.answer) b.classList.add('right'); else if (b.getAttribute('aria-pressed') === 'true') b.classList.add('wrong'); }); if (ok) timer = setTimeout(next, wait || 950); }
    function answer(v) { const ok = v === q.answer; if (q.marks && nk) nk.set(q.marks.map((m) => Object.assign({}, m, { role: ok ? 'right' : 'wrong', label: q.answer }))); if (nk && q.marks) A.note(T.midiAt(q.marks[0].s, q.marks[0].f), 0.8); result(ok, q.said, 1100); }
    function tap(s, f) {
      if (locked || i >= n) return; const m = T.midiAt(s, f), pc = T.mod(m, 12); A.note(m, 0.8);
      if (q.targets) { const hit = q.targets.some((p) => p.s === s && p.f === f), had = found.some((p) => p.s === s && p.f === f); if (hit && !had) found.push({ s, f }); if (!hit) { misses++; wrongs = [{ s, f, role: 'wrong', label: T.nameOf(m) }]; } else wrongs = []; const lab = (p) => (q.names ? q.names(p.s, p.f) : q.label); nk.set((q.marks || []).concat(found.map((p) => ({ s: p.s, f: p.f, role: 'right', label: lab(p) })), wrongs)); const l = document.getElementById('q-left'); if (l) l.textContent = found.length < q.targets.length ? `${q.targets.length - found.length} to find${misses ? `, ${misses} wrong` : ''}` : ''; if (found.length === q.targets.length) result(misses === 0, misses ? `Found them all, with ${misses} wrong ${misses === 1 ? 'tap' : 'taps'}. It counts when there are none.` : 'All of them, no wrong taps.', 1300); return; }
      if (q.seq) { const k = found.length, ok = pc === q.seq[k]; if (ok) { found.push({ s, f }); nk.set(found.map((p, j) => ({ s: p.s, f: p.f, role: j ? 'chord' : 'root', label: q.names2[j] }))); if (found.length === q.seq.length) result(misses === 0, q.said, 1300); } else { misses++; nk.set(found.map((p, j) => ({ s: p.s, f: p.f, role: j ? 'chord' : 'root', label: q.names2[j] })).concat([{ s, f, role: 'wrong', label: T.nameOf(m) }])); if (misses >= 2) { result(false, q.said); } else swap(say, h('p', { text: `That is ${T.nameOf(m)}. You need the ${T.degName(q.degs[k])}.` })); } return; }
      const ok = pc === q.tapPc; const near = T.positionsOf(q.tapPc, 12).map((p) => ({ s: p.s, f: p.f, role: 'right', label: q.label })); nk.set((q.marks || []).concat(ok ? [{ s, f, role: 'right', label: q.label }] : near.concat([{ s, f, role: 'wrong', label: T.nameOf(m) }]))); result(ok, q.said, 1200);
    }
    function end() { count.textContent = ''; ask.textContent = right === n ? 'Every one right.' : `${right} of ${n} right.`; swap(area); swap(say); onEnd({ n, right }); }
    next();
    return { el: box, destroy: () => clearTimeout(timer), again: () => { i = 0; right = 0; next(); }, _q: () => q };
  }

  function drill(type, ctx, cfg) {
    const d = K.DRILLS[type], w = R.stopwatch(ctx.min || 4), dock = h('div', { class: 'dock', hidden: true }), qz = quiz(Object.assign({ type, n: type === 'find' ? 4 : type === 'chord' ? 5 : 8 }, cfg), (r) => { R.save(St.newId(), ctx, { ex: 'dr-' + type, kind: 'drill', skills: d.skills, n: r.n, right: r.right, secs: w.lap() }); if (ctx.finished) ctx.finished(); dock.hidden = false; dockIn(dock, h('div', { class: 'row', style: 'flex-wrap:nowrap' }, h('div', { class: 'grow' }, btn(ctx.nextLabel || 'Done', () => ctx.done({}), 'big', 'check', { id: 'go' })), btn('Again', () => { dock.hidden = true; qz.again(); }))); });
    return { el: h('div', { class: 'play wrap stack narrow', style: 'max-width:860px' }, h('p', { class: 'lead mute', text: d.does }), qz.el, dock), keys: () => false, destroy: () => { qz.destroy(); w.end(); } };
  }

  /* a phrase you can hear, with a moving cursor */
  function example(b, x) {
    const p = P.parse(b.tab, { ts: b.ts }), tb = tab(p, { labels: b.key ? (St.state.profile.labels === 'none' ? 'chord' : St.state.profile.labels) : 'notes', key: b.key, fingers: true }); let on = false;
    const go = btn('Hear it', async () => { if (on) return A.stop(); on = true; swap(go, icon('stop', 20), h('span', { text: 'Stop' })); await A.play({ bpm: b.bpm || 84, sub: 1, phrase: p, notes: true, pad: true, click: false, loops: 2, countIn: 0, onNote: (e) => tb.cursor(e.i), onEnd: () => { on = false; tb.clear(); swap(go, icon('ear', 20), h('span', { text: 'Hear it' })); } }); }, '', 'ear');
    return h('figure', { class: 'stack sm' }, h('div', { class: 'tabbox' }, tb.el, tb.legend), h('div', { class: 'row' }, go, b.cap ? h('figcaption', { class: 'mute grow', style: 'flex:1 1 200px', text: b.cap }) : null));
  }
  function block(b, x) {
    if (b.p) return h('p', { class: 'lead', text: b.p }); if (b.tip) return h('div', { class: 'note' }, h('p', { text: b.tip })); if (b.list) return h('ul', { class: 'stack sm', style: 'padding-left:20px;list-style:disc' }, b.list.map((t) => h('li', { text: t }))); if (b.tab) return example(b, x);
    if (b.table) return h('div', { class: 'scroll' }, h('table', { class: 'les' }, h('thead', null, h('tr', null, b.table.head.map((t) => h('th', { text: t })))), h('tbody', null, b.table.rows.map((r) => h('tr', null, r.map((t) => h('td', { text: t })))))));
    if (b.neck) { const mk = marksFor(b.neck), n = neck({ from: Math.max(0, (b.neck.from || 0) - (b.neck.from ? 1 : 0)), to: (b.neck.to || 12) + (b.neck.to && b.neck.to < 12 ? 1 : 0), marks: mk, onTap: (s, f) => { A.note(T.midiAt(s, f), 0.9); } }); return h('figure', { class: 'stack sm' }, n.el, h('figcaption', { class: 'mute', text: `${b.cap || ''} Tap to hear a note.` })); }
    return null;
  }
  function lesson(x, ctx) {
    const isP = C.PASSING.includes(x), w = R.stopwatch(ctx.min || x.minutes), dock = h('div', { class: 'dock' }), body = h('div', { class: 'stack lg' }); let inner = null; const had = K.passed(St.state, x.id);
    const pass = (score) => { St.put('lessons', { id: x.id, passed: true, score, d: St.day() }); };
    const doneBtn = (label) => dockIn(dock, btn(label || ctx.nextLabel || 'Done', () => ctx.done({}), 'big', 'check', { id: 'go' }));
    function task() {
      window.scrollTo(0, 0);
      if (isP) { inner = builder({ key: x.task.key, prog: x.task.prog, need: x.task.need, text: x.task.text, inline: true, onCheck: (res, m) => { R.save(St.newId(), ctx, { ex: x.id, kind: 'build', skills: ['passing', 'lines'], score: res.score, secs: w.lap() }); if (m.ok && res.pass) { pass(res.score); if (ctx.finished) ctx.finished(); toast('Lesson passed.'); doneBtn(); } } }); swap(body, inner.el); dockIn(dock, h('div', { class: 'row', style: 'flex-wrap:nowrap' }, h('div', { class: 'grow' }, btn('Check my line', () => inner.check(), 'big', 'check', { id: 'go' })), btn('Reread', read))); }
      else { inner = quiz(Object.assign({}, x.check), (r) => { R.save(St.newId(), ctx, { ex: x.id, kind: 'check', skills: ['theory', 'fretboard'], n: r.n, right: r.right, secs: w.lap() }); const ok = r.right / r.n >= 0.7; if (ok && ctx.finished) ctx.finished(); if (ok) pass(Math.round((r.right / r.n) * 100)); dockIn(dock, h('div', { class: 'row', style: 'flex-wrap:nowrap' }, h('div', { class: 'grow' }, ok ? btn(ctx.nextLabel || 'Done', () => ctx.done({}), 'big', 'check', { id: 'go' }) : btn('Read it again', read, 'big')), btn('Try again', task))); dock.hidden = false; }); swap(body, inner.el); dock.hidden = true; }
    }
    function read() { if (inner && inner.destroy) inner.destroy(); inner = null; A.stop(); dock.hidden = false; swap(body, x.blocks.map((b) => block(b, x)), h('section', null, h('h2', { text: 'Lessons on this' }), R.videoList(x))); dockIn(dock, btn(isP ? 'Now build one' : `Check yourself, ${x.check.n} questions`, task, 'big', 'more', { id: 'go' })); window.scrollTo(0, 0); }
    read(); return { el: h('div', { class: 'play wrap narrow', style: 'max-width:860px' }, had ? h('p', { class: 'mute', style: 'margin-bottom:10px', text: 'You have passed this one.' }) : null, body, dock), keys: () => false, destroy: () => { if (inner && inner.destroy) inner.destroy(); w.end(); A.stop(); } };
  }

  /* ================= build a line ================= */
  function lowRoot(chord, near) { const c = T.parseChord(chord), opts = T.positionsOf(c.pc, 8).filter((p) => p.s < 3).map((p) => Object.assign(p, { m: T.midiAt(p.s, p.f) })); return opts.sort((a, b) => (near ? Math.abs(a.m - near) - Math.abs(b.m - near) : a.m - b.m) || a.f - b.f)[0]; }
  function builder(o) {
    let key = o.key || 'D', nums = o.prog || '1 5 6 4', mode = o.mode || (C.PROGS.find((p) => p.nums === nums) || {}).mode || 'major', bpm = 84, sel = { b: 0, i: 1 }, res = null, showHints = false, playing = false, chords, bars;
    const fresh = () => { chords = T.progression(key, nums); let near = null; bars = chords.map((c) => { const r = lowRoot(c, near); near = r.m; return [{ s: r.s, f: r.f }, null, null, null]; }); res = null; sel = { b: 0, i: 1 }; };
    fresh(); if (o.line) { bars = o.line.map((b) => b.map((n) => (n ? Object.assign({}, n) : null))); }
    const nk = neck({ from: 0, to: 12, marks: [], onTap: put, label: 'Tap a fret to place the selected note' }), grid = h('div', { class: 'slots' }), info = h('div', { class: 'stack', 'aria-live': 'polite', style: 'scroll-margin:16px 0 130px' }), hint = h('p', { class: 'mute small' });
    const midi = (n) => (n ? T.midiAt(n.s, n.f) : null), dirName = (n, nx) => T.nameInKey(midi(n), key, mode, nx ? Math.sign(midi(nx) - midi(n)) : 0);
    const nextNote = (b, i) => { for (let k = b * 4 + i + 1; k < bars.length * 4; k++) { const n = bars[Math.floor(k / 4)][k % 4]; if (n) return n; } return bars[0][0]; };
    function put(s, f) { const cur = bars[sel.b][sel.i]; bars[sel.b][sel.i] = { s, f }; A.note(T.midiAt(s, f), 0.7); res = null; if (!cur || true) { const k = sel.b * 4 + sel.i + 1; if (k < bars.length * 4) { let j = k; if (j % 4 === 0 && bars[Math.floor(j / 4)][0]) j++; if (j < bars.length * 4) sel = { b: Math.floor(j / 4), i: j % 4 }; } } draw(); }
    function draw(play) {
      swap(grid, bars.map((b, bi) => h('div', { class: 'bar' }, h('strong', { class: 't' }, chords[bi], h('small', { text: T.parseChord(chords[bi]).notes.join(' ') })), h('div', { class: 'cells' }, b.map((n, i) => { const r = res && res.notes.find((q) => q.bar === bi && q.i === i); return h('button', { type: 'button', class: `${n ? 'has' : ''} ${sel.b === bi && sel.i === i ? 'sel' : ''} ${r && r.role !== 'chord' ? (r.ok ? 'ok' : 'no') : r && !r.ok ? 'no' : ''}`, 'aria-label': `Bar ${bi + 1}, beat ${i + 1}: ${n ? dirName(n, nextNote(bi, i)) : 'empty'}`, onClick: () => { sel = { b: bi, i }; if (n) A.note(midi(n), 0.6); draw(); } }, n ? dirName(n, nextNote(bi, i)) : String(i + 1)); })))));
      const ch = T.parseChord(chords[sel.b]), marks = marksFor({ chord: ch.name.split('/')[0], from: 0, to: 12, label: 'name' }).map((m) => Object.assign(m, { label: T.nameInKey(T.midiAt(m.s, m.f), key, mode, 0) })), cur = bars[sel.b][sel.i]; let extra = [];
      if (showHints) { const nb = (sel.b + 1) % bars.length, tgt = bars[nb][0]; if (tgt) T.suggestApproach(midi(tgt), key, mode).forEach((g) => T.positionsOf(T.mod(g.midi, 12), 12).filter((p) => T.midiAt(p.s, p.f) === g.midi).forEach((p) => extra.push({ s: p.s, f: p.f, role: 'chromatic', label: g.name }))); }
      const all = marks.filter((m) => !extra.some((e) => e.s === m.s && e.f === m.f)).concat(extra).filter((m) => !(cur && m.s === cur.s && m.f === cur.f)); if (cur) all.push({ s: cur.s, f: cur.f, role: 'right', label: dirName(cur, nextNote(sel.b, sel.i)) }); nk.set(all);
      hint.textContent = showHints ? `Blue notes lead into ${dirName(bars[(sel.b + 1) % bars.length][0] || { s: 0, f: 0 })}, the start of the next bar.` : `Placing bar ${sel.b + 1}, beat ${sel.i + 1}. Amber is the root of ${chords[sel.b]}, white is the rest of the chord.`;
    }
    function toPhrase() { const S = 'EADG'; return P.parse(bars.map((b, i) => `[${chords[i]}] ` + b.map((n) => (n ? `${S[n.s]}${n.f}/4` : '~/4')).join(' ')).join(' | ')); }
    async function hear() { if (playing) return A.stop(); playing = true; lab(); const p = toPhrase(); await A.play({ bpm, sub: 1, phrase: p, notes: true, pad: true, click: false, drums: 'pop', loops: 2, countIn: 0, onNote: (e) => { const b = grid.querySelectorAll('.cells button'); b.forEach((x) => x.classList.remove('sel')); if (b[e.i]) b[e.i].classList.add('sel'); }, onEnd: () => { playing = false; lab(); draw(); } }); }
    function check() {
      res = T.checkLine({ key, mode, bars: bars.map((b, i) => ({ chord: chords[i], notes: b.map(midi) })) }); const m = o.need ? K.meets(o.need, res) : { ok: true, list: [] };
      const bad = res.notes.filter((n) => !n.ok), good = res.notes.filter((n) => n.ok && n.role !== 'chord');
      swap(info, h('div', { class: 'row', style: 'align-items:baseline' }, h('span', { class: 'big-num', text: res.score }), h('p', { class: 'big-msg grow', text: res.verdict })),
        o.need ? h('ul', { class: 'stack sm' }, m.list.map((q) => h('li', { class: 'row tight' }, h('span', { class: 'tag ' + (q.ok ? 'good' : 'bad'), text: q.ok ? 'Yes' : 'Not yet' }), q.text)), m.clean ? null : h('li', { class: 'row tight' }, h('span', { class: 'tag bad', text: 'Not yet' }), 'every passing note resolves')) : null,
        bad.length ? h('div', { class: 'stack sm' }, h('h3', { text: 'Fix these' }), bad.map((n) => h('p', { text: `Bar ${n.bar + 1}, beat ${n.i + 1}: ${n.msg}` }))) : null,
        h('details', { class: 'more', open: !bad.length || null }, h('summary', { text: 'Into each chord' }), h('div', { class: 'stack sm' }, res.changes.map((c) => h('p', { text: c.msg })))),
        good.length ? h('details', { class: 'more' }, h('summary', { text: 'What your passing notes do' }), h('div', { class: 'stack sm' }, good.map((n) => h('p', { text: `Bar ${n.bar + 1}, beat ${n.i + 1}: ${n.msg}` })))) : null,
        h('div', { class: 'row' }, btn('Save this line', () => { St.put('lines', { id: St.newId(), kind: 'line', name: `${(C.PROGS.find((p) => p.nums === nums) || { name: nums }).name} in ${key}`, key, mode, nums, bars, score: res.score, d: St.day() }); toast('Saved in your library.', 'Open', () => { BC.app.go('#mine'); }); }, '', 'save'), btn('Try it in another key', () => { const k = any(['E', 'A', 'G', 'D', 'C'].filter((q) => q !== key)); move(k); }, '', 'swap')));
      draw(); info.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); if (o.onCheck) o.onCheck(res, m); return res;
    }
    function move(k) { let d = T.mod(T.pcOf(k) - T.pcOf(key), 12); if (d > 6) d -= 12; const p = toPhrase(), q = P.transpose(p, d, { toKey: k, maxFret: 12 }); key = k; chords = T.progression(key, nums); bars = bars.map((b, bi) => b.map((n, i) => { if (!n) return null; const e = q.events[bi * 4 + i]; return { s: e.s, f: e.f }; })); res = null; swap(info, h('p', { class: 'mute', text: `Moved to ${k}. Play it, then change one note.` })); if (keySel) keySel.value = k; draw(); }
    let keySel = null; const hb = btn('', hear), lab = () => swap(hb, icon(playing ? 'stop' : 'ear', 20), h('span', { text: playing ? 'Stop' : 'Hear it' })); lab();
    const tools = h('div', { class: 'row' }, hb, btn('Leading notes', (e) => { showHints = !showHints; e.currentTarget.setAttribute('aria-pressed', showHints); swap(e.currentTarget, icon('eye', 20), h('span', { text: showHints ? 'Hide leading notes' : 'Leading notes' })); draw(); }, '', 'eye'), btn('Clear this beat', () => { bars[sel.b][sel.i] = null; res = null; draw(); }, 'quiet'), btn('Start again', () => { fresh(); swap(info); draw(); }, 'quiet'));
    const head = o.inline ? h('div', { class: 'stack sm' }, h('p', { class: 'big-msg', text: o.text }), h('p', { class: 'mute', text: 'The roots are in place. Fill the other beats by tapping the neck.' })) : h('div', { class: 'row' }, h('div', { style: 'flex:1 1 200px' }, field('Progression', select(C.PROGS.map((p) => [p.nums, p.name]), nums, (v) => { nums = v; mode = (C.PROGS.find((p) => p.nums === v) || {}).mode || 'major'; if (mode === 'minor' && !T.MINOR_KEYS.includes(key)) key = 'A'; keySel.value = key; fresh(); swap(info); draw(); }, { id: 'b-prog' }))), h('div', { style: 'flex:1 1 110px' }, field('Key', keySel = select(T.KEYS.concat(['C#']).map((k) => [k, k]), key, (v) => { key = v; try { T.scaleNotes(v, mode); fresh(); } catch (e) { key = 'A'; fresh(); } swap(info); draw(); }, { id: 'b-key' }))));
    draw(); return { el: h('div', { class: 'stack' }, head, grid, hint, nk.el, tools, info), check, destroy: () => { A.stop(); }, _set: (rows) => { bars = rows; draw(); }, _bars: () => bars };
  }
  function build(it, ctx) {
    const w = R.stopwatch(ctx.min || 6), dock = h('div', { class: 'dock' }); let saved = false;
    const b = builder({ key: it.key || 'D', prog: it.prog || '1 5 6 4', line: it.line, mode: it.mode, onCheck: (res) => { R.save(St.newId(), ctx, { ex: 'build', kind: 'build', skills: ['lines', 'passing'], score: res.score, secs: w.lap() }); if (ctx.finished) ctx.finished(); saved = true; draw(); } });
    const draw = () => dockIn(dock, h('div', { class: 'row', style: 'flex-wrap:nowrap' }, h('div', { class: 'grow' }, btn(saved ? 'Check it again' : 'Check my line', () => b.check(), 'big', 'check', { id: 'go' })), saved ? btn(ctx.nextLabel || 'Done', () => ctx.done({})) : null)); draw();
    return { el: h('div', { class: 'play wrap stack narrow', style: 'max-width:900px' }, h('p', { class: 'lead mute', text: 'The roots are in place. Fill the other beats so every chord leads into the next, then check it.' }), b.el, dock), keys: () => false, destroy: () => { b.destroy(); w.end(); } };
  }

  /* ================= numbers and sol-fa into tab ================= */
  function translator() {
    let key = 'G', len = '8', shift = [], got = null, phrase = null, bpm = 80, tb = null, on = false; const S = St.state.profile, inp = h('input', { type: 'text', id: 'tr-in', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: '7 1 7 6 5 4   or   so la re do ti la' }), out = h('div', { class: 'stack' });
    const labels = { v: 'key' };
    function run() {
      got = BC.translate.read(inp.value); if (got.error) { swap(out, inp.value.trim() ? h('p', { class: 'mute', text: got.error }) : btn('Show me with 7 1 7 6 5 4', () => { inp.value = '7 1 7 6 5 4'; run(); })); return; }
      const n = (got.degs || got.names).length; if (shift.length !== n) shift = Array(n).fill(0); const m = BC.translate.pitches(got, key, shift); phrase = BC.translate.toPhrase(m, len, { maxFret: Math.min(14, S.frets) }); tb = tab(phrase, { labels: labels.v, key, fingers: true });
      const seen = new Set(), nk = neck({ from: 0, to: 14, marks: phrase.events.filter((e) => e.k === 'n').filter((e) => { const k = e.s + ':' + e.f; if (seen.has(k)) return false; seen.add(k); return true; }).map((e) => ({ s: e.s, f: e.f, role: T.mod(e.midi, 12) === T.pcOf(key) ? 'root' : 'chord', label: labelFor(labels.v, e.midi, { key }) })) });
      const hear = btn('Hear it', async () => { if (on) return A.stop(); on = true; swap(hear, icon('stop', 20), h('span', { text: 'Stop' })); await A.play({ bpm, sub: 1, phrase, notes: true, click: false, loops: 2, countIn: 0, onNote: (e) => { tb.cursor(e.i); if (e.s !== undefined) nk.active(e.s, e.f); }, onEnd: () => { on = false; tb.clear(); nk.active(null); swap(hear, icon('ear', 20), h('span', { text: 'Hear it' })); } }); }, 'pri', 'ear');
      swap(out, h('p', { class: 'mute', text: `Read as ${got.kind}, ${n} notes, in ${key}.` }), h('div', { class: 'tabbox' }, tb.el, tb.legend), nk.el,
        h('div', { class: 'row' }, hear, h('div', { style: 'flex:0 1 190px' }, select(LABELS.filter(([v]) => v !== 'chord'), labels.v, (v) => { labels.v = v; run(); }, { 'aria-label': 'Labels', id: 'tr-lab' })), btn('Save to my licks', save, '', 'save')),
        h('div', { class: 'stack sm' }, h('p', { class: 'lab', text: 'Wrong octave? Tap a note to move it.' }), h('div', { class: 'row tight' }, m.map((x, i) => h('button', { type: 'button', class: 'btn', onClick: () => { shift[i] = shift[i] === 0 ? 1 : shift[i] === 1 ? -1 : 0; run(); }, 'aria-label': `Note ${i + 1}, ${T.nameInKey(x, key)}. Change octave` }, `${labelFor(labels.v, x, { key })}${shift[i] > 0 ? ' up' : shift[i] < 0 ? ' down' : ''}`)))),
        h('p', { class: 'mute small', text: 'The rhythm here is even. Numbers do not carry rhythm, so copy that from the video by ear.' }));
    }
    function save() { const name = h('input', { type: 'text', id: 'lick-name', value: '', placeholder: 'Fill from Bass Lady, into the 4' }), from = h('input', { type: 'url', id: 'lick-url', placeholder: 'https://youtu.be/...' }); const sh = sheet('Save this lick', h('form', { class: 'stack', onSubmit: (e) => { e.preventDefault(); const id = 'my-' + St.newId(); St.put('lines', { id, kind: 'lick', name: name.value.trim() || `Lick ${inp.value.trim()}`, src: inp.value.trim(), key, len, shift: shift.slice(), url: from.value.trim(), tab: tabText(phrase), d: St.day() }); BC.library.register(); sh.close(); toast('Saved.', 'Practise it', () => { BC.app.go('#ex-' + id); }); } }, field('Name', name), field('Where it came from (optional)', from), h('button', { class: 'btn pri', type: 'submit', text: 'Save lick' }))); name.focus(); }
    inp.addEventListener('input', () => { A.stop(); run(); });
    const el = h('div', { class: 'stack' }, h('p', { class: 'lead mute', text: 'Your teachers write licks as numbers or sol-fa on the screen. Type what you see and get the tab, the sound and any key you want.' }), field('Numbers, sol-fa or note names', inp, 'Examples: 717654, 6 6 2 2# 3, so la do re, D M S S L S'),
      h('div', { class: 'row' }, h('div', { style: 'flex:1 1 110px' }, field('Key', select(T.KEYS.map((k) => [k, k]), key, (k) => { key = k; run(); }, { id: 'tr-key' }))), h('div', { style: 'flex:1 1 150px' }, field('Note length', select([['4', 'Quarter notes'], ['8', 'Eighth notes'], ['8t', 'Triplets'], ['16', 'Sixteenths']], len, (v) => { len = v; run(); }, { id: 'tr-len' }))), h('div', { style: 'flex:1 1 110px' }, field('Tempo', h('input', { type: 'number', id: 'tr-bpm', min: 40, max: 200, value: bpm, onChange: (e) => { bpm = Math.max(40, Math.min(200, +e.target.value || 80)); } })))), out);
    run(); return { el, destroy: () => A.stop(), _set: (t) => { inp.value = t; run(); } };
  }
  const tabText = (p) => p.bars.map((b) => p.events.slice(b.first, b.first + b.n).map((e) => (e.k === 'r' ? 'r' : `${'EADG'[e.s]}${e.f}`) + '/' + e.len).join(' ')).join(' | ');

  BC.study = { quiz, drill, lesson, builder, build, translator, example, tabText };
})(window);
