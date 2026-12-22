/* Practising. One runner for each kind of exercise. A runner draws itself, saves as you go,
   and calls ctx.done() when you finish. Controls sit at the bottom, large, for one free hand. */
(function (root) {
  'use strict';
  const BC = root.BC = root.BC || {};
  const { h, s, add, swap, dockIn, btn, iconBtn, icon, seg, clock, toast, sheet, plural, niceDay, lineChart, mins } = BC.kit;
  const { neck, tab, marksFor, LABELS, labelFor } = BC.neck;
  const T = BC.theory, P = BC.phrase, C = BC.content, K = BC.coach, St = BC.store, A = BC.audio;
  const SUBS = { 1: 'quarter notes', 2: 'eighth notes', 3: 'triplets', 4: 'sixteenths' };
  const RATE = [[1, 'Falling apart'], [2, 'Getting there'], [3, 'Solid'], [4, 'Ready for Sunday']];
  const videoOf = (id) => C.VIDEOS.find((v) => v.id === id) || (() => { const r = St.list('videos').find((x) => x.vid === id); return r ? { id, t: r.t || 'My video', d: '', by: null, ch: [], s: 0 } : null; })();

  /* time actually spent with this open and visible, never more than three times the plan */
  function stopwatch(planMin) { let sum = 0, from = document.hidden ? 0 : Date.now(); const vis = () => { if (document.hidden) { if (from) sum += Date.now() - from; from = 0; } else from = Date.now(); }; document.addEventListener('visibilitychange', vis); let used = 0; const secs = () => Math.min(Math.round((sum + (from ? Date.now() - from : 0)) / 1000), Math.max(300, (planMin || 5) * 180)); return { secs, lap: () => { const n = Math.max(0, secs() - used); used += n; return n; }, end: () => document.removeEventListener('visibilitychange', vis) }; }
  function save(id, ctx, rec) { const d = ctx.day || St.day(); return St.put('results', Object.assign({ id, d, t: Date.now(), src: ctx.source }, rec)); }

  /* the bar at the bottom: where you are, the beat, and the buttons. Always on screen, however long the tab is */
  const dockWith = (bar, line, lights, body) => h('div', { class: 'dock' }, bar, h('div', { class: 'now' }, line, lights.el), body);
  function beatLights(ts, accents) {
    const n = Math.round(((ts[0] * P.Q * 4) / ts[1]) / P.beatTicks(ts)), box = h('div', { class: 'beats', 'aria-hidden': 'true' }, Array.from({ length: n }, (_, i) => h('i', { class: accents && !accents[i] ? 'off' : '' })));
    return { el: box, hit: (b, on) => { box.classList.add('live'); [...box.children].forEach((x, i) => x.classList.toggle('on', on && i === b)); }, off: () => { box.classList.remove('live'); [...box.children].forEach((x) => x.classList.remove('on')); } };
  }
  function tempo(get, set, sub, o) {
    const num = h('button', { class: 'num', type: 'button', title: 'Type a tempo' }), line = h('p', { class: 'sub' });
    const draw = () => { num.textContent = get(); num.setAttribute('aria-label', `${get()} beats per minute. Tap to type a tempo`); line.textContent = `BPM, ${SUBS[sub] || 'one click a beat'}`; };
    const change = (v) => { set(Math.max(30, Math.min(260, Math.round(v)))); draw(); };
    num.onclick = () => { const i = h('input', { type: 'number', inputmode: 'numeric', min: 30, max: 260, value: get(), id: 'bpm-type' }); const sh = sheet('Set the tempo', h('form', { class: 'stack', onSubmit: (e) => { e.preventDefault(); if (+i.value >= 30) change(+i.value); sh.close(); } }, BC.kit.field('Beats per minute, 30 to 260', i), h('button', { class: 'btn pri', type: 'submit', text: 'Use this tempo' }))); i.focus(); i.select(); };
    const hold = (label, ic, dv) => { const b = h('button', { type: 'button', class: 'step', 'aria-label': label }, icon(ic, 28)); let t = null, r = null; const end = () => { clearTimeout(t); clearInterval(r); }; b.addEventListener('click', () => change(get() + dv)); b.addEventListener('pointerdown', () => { t = setTimeout(() => { r = setInterval(() => change(get() + dv), 70); }, 420); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((e) => b.addEventListener(e, end)); return b; };
    draw(); return { el: h('div', { class: 'bpm' }, hold('Slower', 'minus', -1), h('div', null, num, line), hold('Faster', 'plus', 1)), draw, change, line: (t) => { if (t) line.textContent = t; else draw(); }, o };
  }
  function labelMenu(tb, x) {
    const opts = [['none', 'Tab only']].concat(LABELS.filter(([id]) => id === 'notes' || (id === 'chord' ? /\[/.test(x.tab || '') : !!x.key))), now = labelsNow(x);
    return BC.kit.select(opts, now, (v) => { tb.set({ labels: v }); St.setProfile({ labels: v }); }, { 'aria-label': 'What to show under the tab', id: 'tab-labels' });
  }
  const labelsNow = (x) => { const l = St.state.profile.labels; if (l === 'none') return 'none'; if (l === 'notes') return 'notes'; if (l === 'chord' && /\[/.test(x.tab)) return 'chord'; return x.key ? (l === 'chord' ? 'key' : l) : 'none'; };
  function how(x) {
    const goals = x.goals || [], rows = [['Tempo', x.kind === 'lick' ? `Slow: ${x.slow} BPM. Full speed: ${x.full}.` : x.start ? `Starts at ${x.start} BPM, in ${SUBS[x.sub]}. Goals: ${goals.join(', ')}.` : x.range ? `${x.range[0]} to ${x.range[1]} BPM suits it.` : null], ['Difficulty', x.level ? `${x.level} of 5` : null], ['How much', x.sets ? `${plural(x.sets, 'set')} of ${x.loops ? 'about a minute' : x.reps}, ${x.rest} seconds of rest in between` : null], ['Left hand', x.left], ['Right hand', x.right], ['Play it', x.play], ['How', x.how], ['Aim for', x.target || x.aim], ['Watch out for', x.watch], ['Too easy?', x.up], ['Too hard?', x.down], ['Your bass', St.state.profile.highAction ? x.setup : null]].filter((r) => r[1]);
    return h('dl', { class: 'how' }, rows.map(([a, b]) => h('div', null, h('dt', { text: a }), h('dd', { text: b }))));
  }
  function videoList(x) {
    const mine = St.list('videos').filter((v) => (v.on || []).includes(x.id)).map((v) => v.vid || v.id), ids = [...new Set((x.videos || []).concat(mine))];
    return h('div', { class: 'stack sm' }, ids.map((id) => { const v = videoOf(id); return v ? h('a', { class: 'item', href: '#video-' + id }, h('span', { class: 'pip' }, icon('play', 14)), h('div', null, h('strong', { class: 't', text: v.t }), h('p', { text: v.by ? C.TEACHERS[v.by].name : 'Added by you' })), v.s ? h('span', { class: 'n', text: clock(v.s) }) : h('span')) : null; }), btn('Attach a video', () => BC.library.attach(x.id, x.name), 'quiet', 'plus'));
  }
  const more = (title, body, open) => h('details', { class: 'more', open: open || null }, h('summary', { text: title }), h('div', null, body));

  function historyBlock(x) {
    const r = K.records(St.state, x.id), pts = r.sessions.filter((z) => z.top); if (!r.n) return h('p', { class: 'mute', text: 'Nothing recorded yet. Your first session sets the baseline.' });
    const best = {}; pts.forEach((z) => { best[z.d] = Math.max(best[z.d] || 0, z.top); }); const loose = {}; r.sessions.forEach((z) => { if (z.loose) loose[z.d] = Math.max(loose[z.d] || 0, z.loose); });
    const goal = K.goalsOf(x).find((g) => g > (r.clean || 0));
    return h('div', { class: 'stack' },
      h('p', null, r.clean ? h('b', { text: `Fastest clean: ${r.clean} BPM. ` }) : 'No clean set of three yet. ', r.comfy ? `Comfortable: ${r.comfy}. ` : '', `Accuracy overall: ${r.accuracy}%. ${plural(r.cleanReps, 'clean repetition')}.`),
      pts.length ? lineChart([{ name: x.mode === 'burst' ? 'Fastest clean burst' : 'Fastest clean', cls: x.mode === 'burst' ? 'b' : 'a', points: Object.entries(best).map(([d, y]) => ({ d, y })) }].concat(x.mode !== 'burst' && Object.keys(loose).length ? [{ name: 'Clean and loose', cls: 'b', points: Object.entries(loose).map(([d, y]) => ({ d, y })) }] : []), { goal, goalName: 'Next step', unit: ' BPM', label: `Tempo history for ${x.name}` }) : null,
      h('div', { class: 'scroll' }, h('table', null, h('thead', null, h('tr', null, ['Date', 'Tempos', 'Clean', 'Hands'].map((t) => h('th', { text: t })))), h('tbody', null, r.sessions.slice(-8).reverse().map((z) => h('tr', null, h('td', { text: niceDay(z.d, true) }), h('td', { text: [...new Set(z.sets.map((q) => q.bpm))].join(', ') }), h('td', { text: `${z.cleanReps} of ${z.reps}` }), h('td', { text: { loose: 'Loose', ok: 'Working', tight: 'Tight', pain: 'Pain' }[z.sets[z.sets.length - 1].feel] || '' })))))));
  }

  /* a lick as numbers, chord by chord: "over A, 1 1 1 2 3, then over D, 1" */
  function numbersOf(p) { const parts = []; P.explain(p).forEach((n) => { const l = parts[parts.length - 1]; if (l && l.c === n.chord) l.d.push(n.deg); else parts.push({ c: n.chord, d: [n.deg] }); }); return parts.map((q) => `over ${q.c}, ${q.d.join(' ')}`).join(', then '); }

  /* ================= tempo ladder: speed drills and licks ================= */
  function ladder(x, ctx) {
    const rules = ctx.baseline ? { step: 10, need: 2, drop: 8 } : St.state.profile.rules, ex = ctx.baseline ? Object.assign({}, x, { reps: 2, loops: null, mode: 'sustained' }) : x;
    const isLick = x.kind === 'lick'; let key = ctx.key || x.key || null, phrase, hidden = !!(isLick && ctx.key && ctx.key !== x.key);
    const orig = P.parse(x.tab, { ts: x.ts });
    const build = () => { phrase = orig; if (isLick && key !== x.key) { let d = T.mod(T.pcOf(key) - T.pcOf(x.key), 12); if (d > 6) d -= 12; phrase = P.transpose(orig, d, { toKey: key, maxFret: Math.min(15, St.state.profile.frets) }); } };
    build();
    const planSets = ctx.sets || (ctx.baseline ? 6 : ex.sets), need = ctx.baseline ? 2 : K.needFor(ex, rules);
    let st = { bpm: ctx.baseline ? ex.start : K.startBpm(St.state, x, ctx.hands), streak: 0, miss: 0 }, sets = [], state = 'ready', clean = null, feel = null, resultId = null, restT = null, restLeft = 0, withNotes = false, setBpmAt = st.bpm, lastMsg = null, begun = false;
    const watch = stopwatch(ctx.min), lights = beatLights(phrase.ts), tb = tab(phrase, { labels: labelsNow(x), key, mode: x.mode, fingers: true, plucks: ['plucking', 'crossing', 'sync', 'bursts'].includes(x.area) }), tabHolder = h('div');
    const nk = isLick ? neck({ from: 0, to: 12, small: true, marks: [] }) : null;
    const tp = tempo(() => st.bpm, (v) => { st = { bpm: v, streak: 0, miss: 0 }; A.setBpm(v); if (state === 'playing') setBpmAt = Math.min(setBpmAt, v); const g = dock.querySelector('#go span'); if (g && state === 'ready') g.textContent = startWords(); }, ex.sub);
    const bar = h('div', { class: 'sets', role: 'img' }), line = h('p', { class: 'big-msg', 'aria-live': 'polite' }), dock = h('div'), bottom = dockWith(bar, line, lights, dock);
    const listen = btn('Hear it', () => hear(), '', 'ear', { id: 'hear' });

    function drawTab() { if (hidden) swap(tabHolder, h('div', { class: 'note' }, h('strong', { class: 't', text: `Work it out in ${key} first` }), h('p', { text: `Same idea, new root. Follow the numbers: ${numbersOf(phrase)}.` }), btn('Show me the tab', () => { hidden = false; drawTab(); lickMarks(); }, '', 'eye'))); else swap(tabHolder, h('div', { class: 'tabbox' }, tb.el, tb.legend)); }
    function drawBar() { bar.setAttribute('aria-label', `${sets.length} of ${planSets} sets done`); swap(bar, Array.from({ length: Math.max(planSets, sets.length + (state === 'done' ? 0 : 0)) }, (_, i) => h('i', { class: sets[i] ? sets[i].action : i === sets.length && state !== 'done' ? 'now' : '' }))); }
    const startWords = () => `Start set ${sets.length + 1} at ${st.bpm} BPM`;
    const repWord = ex.loops ? 'about a minute without stopping' : `play it ${ex.reps === 1 ? 'once' : ex.reps + ' times'}`;
    function draw() {
      drawBar();
      if (state === 'ready') { line.textContent = lastMsg || (ctx.baseline ? `Easy tempo first. Each clean set goes up ${rules.step}.` : `Set ${sets.length + 1} of ${planSets}: ${repWord}.`); dockIn(dock, h('div', { class: 'row', style: 'flex-wrap:nowrap' }, h('div', { class: 'grow' }, btn(startWords(), startSet, 'big', 'play', { id: 'go' })), sets.length ? btn('Finish', finish, '') : null)); }
      if (state === 'playing') dockIn(dock, btn('Stop', stopSet, 'big on', 'stop', { id: 'go' }));
      if (state === 'hearing') dockIn(dock, btn('Stop', () => A.stop(), 'big on', 'stop', { id: 'go' }));
      if (state === 'rating') {
        line.textContent = 'Clean means every note speaks, in time, with no buzz.';
        dockIn(dock, h('p', { class: 'q', id: 'q-clean', text: ex.reps === 1 ? 'Was it clean all the way through?' : `How many of the ${ex.reps} were clean?` }),
          seg('Clean repetitions', ex.reps === 1 ? [[0, 'No'], [1, 'Yes']] : Array.from({ length: ex.reps + 1 }, (_, i) => [i, String(i)]), clean, (v) => { clean = v; rate(); }, 'fill num'),
          h('p', { class: 'q', style: 'margin-top:12px', text: 'How did your hands feel?' }), seg('Hands', [['loose', 'Loose'], ['ok', 'Working'], ['tight', 'Tight'], ['pain', 'Pain']], feel, (v) => { feel = v; rate(); }, 'fill'), btn('That set did not count', () => { state = 'ready'; lastMsg = null; draw(); }, 'quiet'));
      }
      if (state === 'resting') { dockIn(dock, h('div', { class: 'rest-t' }, h('span', { class: 'big-num', id: 'rest-n', text: clock(restLeft) }), h('div', { class: 'row', style: 'flex-wrap:nowrap' }, h('div', { class: 'grow' }, btn('Start', startSet, 'big', 'play', { id: 'go' })), btn('Finish', finish, '')))); }
    }
    function rate() { if (clean === null || feel === null) return; const set = { bpm: setBpmAt, reps: ex.reps, clean, feel }; const nx = K.nextTempo(Object.assign({}, st, { bpm: setBpmAt }), set, rules, ctx.baseline ? Object.assign({}, ex, { mode: 'sustained' }) : ex); set.action = nx.action; sets.push(set); st = { bpm: nx.bpm, streak: nx.streak, miss: nx.miss }; tp.draw(); store();
      if (nx.action === 'stop') { state = 'done'; drawBar(); A.stop(); return painStop(); }
      if (ctx.baseline && clean < ex.reps) { line.textContent = 'That is your edge. Good to know.'; return finish(); }
      lastMsg = nx.msg; line.textContent = nx.msg; if (sets.length >= planSets) return finish(); rest(); }
    function store() { const q = K.sumSets(sets, need); resultId = resultId || St.newId(); save(resultId, ctx, { ex: x.id, kind: x.kind, mode: x.mode || null, skills: x.skills, sets: sets.slice(), top: q.top, loose: q.loose, acc: q.acc, reps: q.reps, cleanReps: q.clean, secs: watch.secs(), key: isLick ? key : undefined, base: ctx.baseline || undefined });
      if (isLick) { const L = St.get('licks', x.id) || { id: x.id }; const keys = new Set(L.keys || []); if (q.top && key !== x.key) keys.add(key); const learnt = L.status === 'learnt' || (key === x.key && q.top >= Math.round(x.full * 0.9)); St.put('licks', { id: x.id, status: learnt ? 'learnt' : 'learning', learntOn: L.learntOn || (learnt ? St.day() : null), keys: [...keys] }); if (learnt && L.status !== 'learnt') toast('Learnt. It will come back in a new key.'); }
      if (ctx.started) ctx.started(); }
    function rest() { state = 'resting'; restLeft = ex.rest; const until = Date.now() + ex.rest * 1000; draw(); clearInterval(restT); restT = setInterval(() => { restLeft = Math.round((until - Date.now()) / 1000); const n = document.getElementById('rest-n'); if (n) n.textContent = clock(restLeft); if (restLeft > 0 && restLeft <= 3) A.beep(0); if (restLeft <= 0) { clearInterval(restT); if (St.state.profile.autoNext && !document.hidden && !BC.kit.sheetOpen()) startSet(); else { state = 'ready'; draw(); } } }, 1000); }
    async function startSet() {
      clearInterval(restT); clean = null; feel = null; begun = false; state = 'playing'; setBpmAt = st.bpm; draw(); let rep = 1; const loops = ex.reps * (ex.loops || 1);
      line.textContent = 'Count in';
      const ok = await A.play({ bpm: st.bpm, sub: ex.sub, phrase, notes: withNotes, loops, countIn: 1, onBeat: (b, _, q) => { lights.hit(b, true); if (q.counting) line.textContent = String(b + 1); }, onBar: (n, q) => { if (!q.counting && n === 0) { begun = true; line.textContent = ex.loops ? 'Hold it steady' : `Repetition 1 of ${ex.reps}`; } },
        onNote: (e) => { if (!hidden) tb.cursor(e.i); if (nk && e.s !== undefined) nk.active(e.s, e.f); }, onLoop: (n) => { rep = n + 1; if (n < loops && !ex.loops) line.textContent = `Repetition ${rep} of ${ex.reps}`; else if (n < loops) line.textContent = `${Math.round((n / loops) * 100)}% there. Stay loose.`; },
        onEnd: (why) => { lights.off(); tb.clear(); if (nk) nk.active(null); if (why === 'end') { state = 'rating'; draw(); } else if (why === 'blocked') { state = 'ready'; line.textContent = 'Your browser blocked the sound. Tap Start again.'; draw(); } } });
      return ok;
    }
    function stopSet() { A.stop(); state = begun ? 'rating' : 'ready'; lastMsg = null; draw(); } // stopped before the first note: nothing to rate
    async function hear() { if (state === 'hearing') return A.stop(); if (state === 'playing') return; clearInterval(restT); const was = state; state = 'hearing'; draw(); listen.disabled = true;
      await A.play({ bpm: Math.max(40, st.bpm), sub: 1, phrase, notes: true, loops: 2, countIn: 0, pad: isLick, onNote: (e) => { if (!hidden) tb.cursor(e.i); if (nk && e.s !== undefined) nk.active(e.s, e.f); }, onBeat: (b) => lights.hit(b, true), onEnd: () => { lights.off(); tb.clear(); if (nk) nk.active(null); listen.disabled = false; state = was === 'resting' ? 'ready' : was; draw(); } }); }
    function painStop() { line.textContent = ''; St.put('checkins', { id: St.day(), d: St.day(), hands: 'symptoms' }); dockIn(dock, h('div', { class: 'stack sm' }, h('p', { class: 'big-msg', text: 'Stop here for today.' }), h('p', { text: 'Your workout has been changed to listening and theory. If the pain stays or comes back when you play, see a doctor or physiotherapist.' }), btn('See the new plan', () => { ctx.pain(); }, 'big'))); }
    function finish() { clearInterval(restT); A.stop(); state = 'done'; drawBar(); if (!sets.length) return ctx.done(null); store(); if (ctx.finished) ctx.finished();
      const q = K.sumSets(sets, need), before = K.records(St.state, x.id).sessions.filter((r) => r.id !== resultId && r.top).pop();
      line.textContent = q.top ? `Clean at ${q.top} BPM${q.loose && q.loose !== q.top ? `, loose at ${q.loose}` : ''}.` : 'No clean set of three yet. That is fine: next time starts lower.';
      dockIn(dock, h('div', { class: 'stack sm' }, h('p', { class: 'mute', text: `${q.clean} of ${q.reps} clean (${q.acc}%)${q.top && ex.sub > 1 ? `, up to ${((q.top * ex.sub) / 60).toFixed(1)} notes a second` : ''}.${before && q.top ? (q.top > before.top ? ` Up ${q.top - before.top} from last time.` : q.top === before.top ? ' Same as last time.' : ` Last time you reached ${before.top}.`) : ''}` }), h('div', { class: 'row', style: 'flex-wrap:nowrap' }, h('div', { class: 'grow' }, btn(ctx.nextLabel || 'Done', () => ctx.done({ q }), 'big', 'check', { id: 'go' })), ctx.baseline ? null : btn('One more set', () => { state = 'ready'; lastMsg = null; draw(); })))); }

    const lickMarks = () => { if (nk && hidden) { nk.set(T.positionsOf(T.pcOf(key), 12).filter((q) => q.s < 2).map((q) => ({ s: q.s, f: q.f, role: 'root', label: key }))); return; } if (nk) { const seen = new Set(); nk.set(P.explain(phrase, key, x.mode).map((n) => { const e = phrase.events[n.i]; return { s: e.s, f: e.f, role: n.role === 'chord' || n.role === 'home' ? (n.deg === '1' ? 'root' : 'chord') : n.role, label: labelFor(['chord', 'none'].includes(St.state.profile.labels) ? 'notes' : St.state.profile.labels, n.midi, { key, mode: x.mode, chord: n.chord, name: n.name }) }; }).filter((m) => { const k = m.s + ':' + m.f; if (seen.has(k)) return false; seen.add(k); return true; })); } };
    lickMarks(); drawTab(); draw();
    const setKey = (k) => { A.stop(); key = k; hidden = k !== x.key && !(St.get('licks', x.id) && (St.get('licks', x.id).keys || []).includes(k)); build(); const nt = tab(phrase, { labels: labelsNow(x), key, mode: x.mode, fingers: true, plucks: ['plucking', 'crossing', 'sync', 'bursts'].includes(x.area) }); tb.el.replaceWith(nt.el); Object.assign(tb, nt); sets = []; resultId = null; st = { bpm: k === x.key ? K.startBpm(St.state, x, ctx.hands) : x.slow, streak: 0, miss: 0 }; tp.draw(); state = 'ready'; lastMsg = null; lickMarks(); drawTab(); draw(); };
    const main = h('div', { class: 'stack' }, h('p', { class: 'lead mute', text: isLick ? x.context : x.builds }),
      isLick ? seg('Key', [[x.key, `${x.key}${x.mode === 'minor' ? ' minor' : ''}`]].concat(x.moveTo.map((k) => [k, k + (x.mode === 'minor' ? ' minor' : '')])).concat([['?', 'Another key']]), key, (k) => { if (k !== '?') return setKey(k); const sh = sheet('Play it in any key', seg('Key', T.KEYS.map((q) => [q, q]), key, (q) => { sh.close(); setKey(q); })); }, 'again') : null,
      tabHolder, tp.el,
      h('div', { class: 'row' }, listen, h('div', { style: 'flex:1 1 150px;max-width:220px' }, labelMenu(tb, Object.assign({}, x, { key: x.key }))), h('label', { class: 'check', style: 'padding:0;align-items:center' }, h('input', { type: 'checkbox', id: 'with-notes', onChange: (e) => { withNotes = e.target.checked; } }), 'Play the notes with me')),
      nk ? nk.el : null);
    const side = h('div', null, isLick ? more('Why it works', h('div', { class: 'stack sm' }, h('p', { text: x.why }), noteMap(phrase, x)), true) : null, more('How to play it', how(x), !isLick), isLick ? more('Make it yours', h('div', { class: 'stack sm' }, h('p', { text: 'Play each of these for a minute. Keep the one you like.' }), h('ul', { class: 'stack sm' }, x.vary.map((v) => h('li', null, v))), btn('Write my version down', () => BC.library.newNote({ title: `${x.name}: my version`, text: P.toText(phrase), about: x.id }), '', 'edit'))) : null, more('Your history', historyBlock(x)), more('Lessons on this', videoList(x)), isLick ? h('div', { class: 'row', style: 'padding-top:12px' }, lickButton(x)) : null);
    return { el: h('div', { class: 'play wrap' }, h('div', { class: 'playgrid' }, main, side), bottom), keys: (k) => {
      if (state === 'rating') { const n = k >= '0' && k <= '9' ? +k : null; if (clean === null) { if (n !== null && n <= ex.reps) clean = n; else if (k === 'next' || k === 'go') clean = ex.reps; else if (k === 'prev') clean = 0; else return false; draw(); rate(); return true; } const f = { 1: 'loose', 2: 'ok', 3: 'tight', next: 'loose', go: 'loose', prev: 'tight' }[k]; if (f) { feel = f; rate(); return true; } return false; }
      if (k === 'up') { tp.change(st.bpm + 1); return true; } if (k === 'down') { tp.change(st.bpm - 1); return true; } if (k === 'go' || k === 'next') { const b = document.getElementById('go'); if (b) { b.click(); return true; } } return false; },
    destroy: () => { clearInterval(restT); watch.end(); A.stop(); } };
  }
  function lickButton(x) { const L = St.get('licks', x.id) || {}; const b = btn('', () => { const c = St.get('licks', x.id) || {}, on = c.status === 'learnt'; St.put('licks', { id: x.id, status: on ? 'learning' : 'learnt', learntOn: on ? null : St.day(), keys: c.keys || [] }); draw(); }); const draw = () => { const on = (St.get('licks', x.id) || {}).status === 'learnt'; swap(b, icon(on ? 'check' : 'save', 20), h('span', { text: on ? 'Learnt. Tap to undo' : 'Mark as learnt' })); }; draw(); return b; }
  function noteMap(p, x) {
    const ex = P.explain(p, x.key, x.mode); let last; const parts = [];
    ex.forEach((n, i) => { if (n.chord !== last) { parts.push({ chord: n.chord, items: [] }); last = n.chord; } const pv = ex[i - 1]; if (pv && pv.midi === n.midi && pv.chord === n.chord) return; parts[parts.length - 1].items.push(n); });
    return h('ul', { class: 'stack sm' }, parts.map((q) => h('li', null, h('b', { text: q.chord ? `Over ${q.chord}: ` : `In ${x.key}: ` }), q.items.map((n) => `${n.name} (${n.deg}${n.role === 'chromatic' ? ', chromatic' : n.role === 'scale' ? ', passing' : ''})${n.into ? `, ${Math.abs(n.into.semis) === 1 ? 'one fret' : 'two frets'} from ${n.into.note}` : ''}`).join(', ') + '.')));
  }

  /* ================= timed pieces: warm-ups and grooves ================= */
  function groove(x, ctx) {
    const p = P.parse(x.tab, { ts: x.ts }), total = (ctx.min || x.minutes) * 60, last = K.of(St.state, x.id).filter((r) => r.bpm).pop();
    let bpm = last ? K.nextGrooveBpm(x, last) : x.bpm; if (ctx.hands === 'tired') bpm = Math.round(bpm * 0.92);
    let left = total, state = 'ready', tick = null, drums = !!x.drums, notes = false, gap = x.gap || null, rid = null; const watch = stopwatch(ctx.min || x.minutes);
    const lights = beatLights(p.ts, x.accents), tb = tab(p, { labels: labelsNow(x), key: x.key, fingers: true }), line = h('p', { class: 'big-msg', 'aria-live': 'polite' }), dock = h('div'), bottom = dockWith(null, line, lights, dock);
    const tp = tempo(() => bpm, (v) => { bpm = v; A.setBpm(v); }, x.sub || 1);
    const opts = () => ({ bpm, sub: drums && x.drums ? 1 : x.sub || 1, phrase: p, notes, accents: x.accents || null, click: !(drums && x.drums), drums: drums ? x.drums : null, gap, countIn: 1, onBeat: (b, _, q) => { lights.hit(b, !q.gapped); if (q.counting) line.textContent = String(b + 1); else line.textContent = q.gapped ? 'Click is off. Keep going.' : x.aim || 'Keep it easy.'; }, onNote: (e) => tb.cursor(e.i), onEnd: (why) => { lights.off(); tb.clear(); if (why !== 'replaced') { clearInterval(tick); if (state === 'playing') { state = 'paused'; line.textContent = 'Paused.'; draw(); } } } });
    async function start() { state = 'playing'; draw(); const ok = await A.play(opts()); if (ok === null) return; if (!ok) { state = 'ready'; line.textContent = 'Your browser blocked the sound. Tap Start again.'; draw(); return; } clearInterval(tick); tick = setInterval(() => { left--; const c = document.getElementById('left'); if (c) c.textContent = clock(left); if (left <= 0) { clearInterval(tick); state = 'rating'; A.stop(); draw(); } }, 1000); }
    async function again() { if (state === 'playing') { const st0 = state; state = 'switch'; await A.play(opts()); state = st0; } }
    function draw() {
      if (state === 'ready' || state === 'paused') dockIn(dock, h('div', { class: 'row', style: 'flex-wrap:nowrap' }, h('div', { class: 'grow' }, btn(state === 'ready' ? `Start ${clock(left)}` : `Carry on, ${clock(left)} left`, start, 'big', 'play', { id: 'go' })), state === 'paused' ? btn('Finish', () => { state = 'rating'; draw(); }) : null));
      if (state === 'playing') dockIn(dock, h('div', { class: 'rest-t' }, h('span', { class: 'big-num', id: 'left', text: clock(left) }), btn('Stop', () => { A.stop(); }, 'big on', 'stop', { id: 'go' })));
      if (state === 'rating') { if (x.kind === 'warm') { store(null); dockIn(dock, btn(ctx.nextLabel || 'Done', () => ctx.done({}), 'big', 'check', { id: 'go' })); line.textContent = 'Warm. Now the work starts.'; return; } line.textContent = 'Be honest. A low mark brings it back sooner.'; dockIn(dock, h('p', { class: 'q', text: 'How did it sit?' }), seg('Rating', RATE, null, (v) => { store(v); dockIn(dock, btn(ctx.nextLabel || 'Done', () => ctx.done({}), 'big', 'check', { id: 'go' })); line.textContent = v >= 3 ? 'Saved. It will start a little faster next time.' : 'Saved. It will come back soon at this tempo.'; }, 'fill')); }
    }
    function store(rating) { rid = rid || St.newId(); save(rid, ctx, { ex: x.id, kind: x.kind, skills: x.skills, rating, bpm, secs: watch.secs() }); if (ctx.finished) ctx.finished(); }
    draw(); line.textContent = x.builds;
    const tog = (label, id, on, set) => h('label', { class: 'check', style: 'padding:0;align-items:center' }, h('input', { type: 'checkbox', id, checked: on, onChange: (e) => { set(e.target.checked); again(); } }), label);
    const main = h('div', { class: 'stack' }, x.steps ? h('ol', { class: 'stack sm', style: 'padding-left:20px' }, x.steps.map((q) => h('li', { text: q }))) : null, h('div', { class: 'tabbox' }, tb.el, tb.legend), tp.el, h('div', { class: 'row' }, tog('Hear the line', 'g-notes', notes, (v) => { notes = v; }), x.drums ? tog(A.DRUMS[x.drums].name, 'g-drums', drums, (v) => { drums = v; }) : null, x.gap ? tog('Click drops out', 'g-gap', true, (v) => { gap = v ? x.gap : null; }) : null, h('div', { style: 'flex:1 1 150px;max-width:220px' }, labelMenu(tb, x))));
    const past = K.of(St.state, x.id).filter((r) => r.rating).slice(-6).reverse();
    return { el: h('div', { class: 'play wrap' }, h('div', { class: 'playgrid' }, main, h('div', null, more('How to play it', how(x), true), past.length ? more('Last times', h('ul', { class: 'stack sm' }, past.map((r) => h('li', { text: `${niceDay(r.d, true)}: ${RATE[r.rating - 1][1].toLowerCase()} at ${r.bpm} BPM` })))) : null, x.videos ? more('Lessons on this', videoList(x)) : null)), bottom),
      keys: (k) => { if (state === 'rating' && k >= '1' && k <= '4') { const b = dock.querySelectorAll('.seg button')[+k - 1]; if (b) { b.click(); return true; } } if (k === 'up') { tp.change(bpm + 1); return true; } if (k === 'down') { tp.change(bpm - 1); return true; } if (k === 'go' || k === 'next') { const b = document.getElementById('go'); if (b) { b.click(); return true; } } return false; }, destroy: () => { clearInterval(tick); watch.end(); A.stop(); } };
  }

  /* ================= improvising over chords ================= */
  function jam(x, ctx) {
    let key = x.key, bpm = x.bpm, left = (ctx.min || x.minutes) * 60, state = 'ready', tick = null, click = false; const watch = stopwatch(ctx.min || x.minutes), total = left;
    const chordsIn = () => T.progression(key, x.prog); let chords = chordsIn();
    const grid = h('div', { class: 'chords' }), lights = beatLights([4, 4]), line = h('p', { class: 'big-msg', 'aria-live': 'polite', text: x.prompts[0] }), dock = h('div'), bottom = dockWith(null, line, lights, dock), nk = neck({ from: 0, to: 12, marks: [] });
    const tp = tempo(() => bpm, (v) => { bpm = v; A.setBpm(v); }, 1); let showing = -1;
    function cells(on) { swap(grid, chords.map((c, i) => h('div', { class: i === on ? 'on' : '' }, c, h('small', { text: T.parseChord(c).notes.join(' ') })))); }
    function chordNow(i) { showing = i; cells(i); nk.set(marksFor({ chord: chords[Math.max(0, i)], from: 0, to: 12, label: 'deg' })); }
    async function start() { state = 'playing'; draw(); const ok = await A.play({ bpm, sub: 1, chords, pad: true, drums: x.drums, click, countIn: 1, onBeat: (b, _, q) => { lights.hit(b, true); if (q.counting) line.textContent = String(b + 1); }, onBar: (n, q) => { if (!q.counting) { chordNow(n % chords.length); const r = Math.min(x.prompts.length - 1, Math.floor(((total - left) / total) * x.prompts.length)); line.textContent = x.prompts[r]; } }, onEnd: (why) => { lights.off(); if (why !== 'replaced') { clearInterval(tick); if (state === 'playing') { state = 'paused'; line.textContent = 'Paused.'; draw(); } } } });
      if (ok === null) return; if (!ok) { state = 'ready'; line.textContent = 'Your browser blocked the sound. Tap Start again.'; draw(); return; } clearInterval(tick); tick = setInterval(() => { left--; const c = document.getElementById('left'); if (c) c.textContent = clock(left); if (left <= 0) { clearInterval(tick); state = 'rating'; A.stop(); draw(); } }, 1000); }
    function draw() {
      if (state === 'ready' || state === 'paused') dockIn(dock, h('div', { class: 'row', style: 'flex-wrap:nowrap' }, h('div', { class: 'grow' }, btn(state === 'ready' ? `Start ${clock(left)}` : `Carry on, ${clock(left)} left`, start, 'big', 'play', { id: 'go' })), state === 'paused' ? btn('Finish', () => { state = 'rating'; draw(); }) : null));
      if (state === 'playing') dockIn(dock, h('div', { class: 'rest-t' }, h('span', { class: 'big-num', id: 'left', text: clock(left) }), btn('Stop', () => A.stop(), 'big on', 'stop', { id: 'go' })));
      if (state === 'rating') { line.textContent = 'What was the best thing you played? Try to play it again now, before you forget it.'; dockIn(dock, h('p', { class: 'q', text: 'How did it go?' }), seg('Rating', RATE, null, (v) => { save(St.newId(), ctx, { ex: x.id, kind: 'jam', skills: x.skills, rating: v, bpm, key, secs: watch.secs() }); if (ctx.finished) ctx.finished(); dockIn(dock, h('div', { class: 'row', style: 'flex-wrap:nowrap' }, h('div', { class: 'grow' }, btn(ctx.nextLabel || 'Done', () => ctx.done({}), 'big', 'check', { id: 'go' })), btn('Write an idea down', () => BC.library.newNote({ title: `Idea from ${x.name} in ${key}` })))); }, 'fill')); }
    }
    chordNow(0); cells(-1); draw();
    return { el: h('div', { class: 'play wrap' }, h('div', { class: 'playgrid' }, h('div', { class: 'stack' }, h('p', { class: 'lead mute', text: x.job }), h('div', { class: 'row' }, h('div', { style: 'flex:0 1 180px' }, BC.kit.select((x.mode === 'minor' ? T.MINOR_KEYS : T.KEYS).map((k) => [k, `Key of ${k}${x.mode === 'minor' ? ' minor' : ''}`]), key, (k) => { key = k; chords = chordsIn(); A.stop(); state = left < total ? 'paused' : 'ready'; chordNow(0); draw(); }, { 'aria-label': 'Key', id: 'jam-key' })), h('label', { class: 'check', style: 'padding:0;align-items:center' }, h('input', { type: 'checkbox', id: 'jam-click', onChange: (e) => { click = e.target.checked; A.setLive({ click }); } }), 'Add a click')), grid, nk.el, tp.el), h('div', null, more('Three rounds', h('ul', { class: 'stack sm' }, x.prompts.map((q) => h('li', { text: q }))), true), more('Lessons on this', videoList(x)))), bottom),
      keys: (k) => { if (k === 'go' || k === 'next') { const b = document.getElementById('go'); if (b) { b.click(); return true; } } return false; }, destroy: () => { clearInterval(tick); watch.end(); A.stop(); } };
  }

  /* ================= listening, breaks, watching ================= */
  function listen(x, ctx) {
    let left = (ctx.min || x.minutes) * 60, on = false, tick = null; const watch = stopwatch(ctx.min || x.minutes), dock = h('div', { class: 'dock' }), ta = h('textarea', { id: 'listen-note', placeholder: 'What did you notice?' });
    const fin = () => { clearInterval(tick); save(St.newId(), ctx, { ex: x.id, kind: 'listen', skills: x.skills, secs: watch.secs() }); if (ta.value.trim()) St.put('notes', { id: St.newId(), title: x.name, text: ta.value.trim(), d: St.day() }); ctx.done({}); };
    const draw = () => dockIn(dock, h('div', { class: 'rest-t' }, h('span', { class: 'big-num', id: 'left', text: clock(left) }), h('div', { class: 'row', style: 'flex-wrap:nowrap' }, h('div', { class: 'grow' }, btn(on ? 'Pause' : 'Start timer', () => { on = !on; clearInterval(tick); if (on) tick = setInterval(() => { left--; const c = document.getElementById('left'); if (c) c.textContent = clock(left); if (left <= 0) { clearInterval(tick); on = false; A.beep(2); draw(); } }, 1000); draw(); }, on ? 'big on' : 'big', on ? 'stop' : 'play', { id: 'go' })), btn('Finish', fin))));
    draw(); return { el: h('div', { class: 'play wrap stack narrow', style: 'max-width:760px' }, h('p', { class: 'lead mute', text: x.builds }), h('ol', { class: 'stack sm', style: 'padding-left:20px' }, x.steps.map((q) => h('li', { text: q }))), BC.kit.field('Write it down. It goes into your notes.', ta), dock), keys: () => false, destroy: () => { clearInterval(tick); watch.end(); } };
  }
  function rest(it, ctx) {
    let left = it.min * 60; const dock = h('div', { class: 'dock' }), n = h('p', { class: 'big-num', text: clock(left) }); const tick = setInterval(() => { left--; n.textContent = clock(left); if (left === 0) { A.beep(2); clearInterval(tick); } }, 1000);
    dockIn(dock, btn('Back to the bass', () => ctx.done({}), 'big', 'check', { id: 'go' }));
    return { el: h('div', { class: 'play wrap stack narrow', style: 'max-width:760px' }, n, h('p', { class: 'lead', text: 'Put the bass down. Let your arms hang and shake your hands out. Have some water.' }), h('p', { class: 'mute', text: 'Tired hands practise mistakes. A five-minute break after 20 to 25 minutes of playing is what performing-arts physiotherapists suggest.' }), dock), keys: (k) => { if (k === 'go' || k === 'next') { ctx.done({}); return true; } return false; }, destroy: () => clearInterval(tick) };
  }
  function watchVideo(v, ctx) {
    const w = stopwatch(ctx.min), pl = BC.yt.player(v, { at: ctx.at }), rec = St.list('videos').find((r) => (r.vid || r.id) === v.id) || {}, ta = h('textarea', { id: 'watch-note', placeholder: 'One thing you will try today', value: rec.note || '' }), dock = h('div', { class: 'dock' });
    const keep = (patch) => St.put('videos', Object.assign({ id: rec.id || v.id, vid: v.id, t: v.t }, patch));
    ta.addEventListener('change', () => keep({ note: ta.value.trim() }));
    const sv = btn('', () => { const on = !(St.get('videos', rec.id || v.id) || {}).saved; keep({ saved: on }); lab(); }), lab = () => swap(sv, icon('save', 20), h('span', { text: (St.get('videos', rec.id || v.id) || {}).saved ? 'Saved' : 'Save' })); lab();
    dockIn(dock, btn(ctx.nextLabel || 'I watched it and tried it', () => { if (ta.value.trim()) keep({ note: ta.value.trim() }); keep({ watched: St.day() }); save(St.newId(), ctx, { ex: 'video-' + v.id, kind: 'watch', skills: [], secs: w.secs() }); ctx.done({}); }, 'big', 'check', { id: 'go' }));
    const uses = K.byId, related = Object.values(uses).filter((x) => (x.videos || []).includes(v.id)).slice(0, 5);
    return { el: h('div', { class: 'play wrap' }, h('div', { class: 'playgrid' }, h('div', { class: 'stack' }, pl.el, h('p', { class: 'lead', text: v.d || '' }), h('p', { class: 'mute', text: [v.by ? C.TEACHERS[v.by].name : 'Added by you', v.key ? `Key of ${v.key}` : '', v.prog || ''].filter(Boolean).join('. ') }), BC.kit.field('What did you take from it?', ta), h('div', { class: 'row' }, sv, btn('Attach to an exercise', () => BC.library.pickExercise(v), '', 'link'), btn('Turn its numbers into tab', () => { BC.app.go('#translate'); }, '', 'edit'))), related.length ? h('section', null, h('h2', { text: 'Practise what it teaches' }), h('div', { class: 'list' }, related.map((x) => h('a', { class: 'item li', href: BC.app.hrefOf(x.id) }, h('span', { class: 'pip' }), h('div', null, h('strong', { class: 't', text: x.name }), h('p', { text: x.builds || x.context || x.job || '' })), icon('more', 18))))) : null), dock), keys: () => false, destroy: () => { pl.destroy(); w.end(); } };
  }

  BC.runners = { ladder, groove, jam, listen, rest, watchVideo, videoOf, videoList, more, how, noteMap, stopwatch, save, tempo, beatLights, labelMenu, historyBlock, SUBS, RATE };
})(window);
