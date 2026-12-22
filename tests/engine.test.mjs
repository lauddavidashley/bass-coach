import test from 'node:test'; import assert from 'node:assert/strict';
import { load, ALL } from '../tools/load.mjs';
const BC = load(ALL); const { theory: T, phrase: P, content: C, store: St, coach: K } = BC;
const plain = (x) => JSON.parse(JSON.stringify(x));
const eq = (a, b, m) => assert.deepEqual(plain(a), plain(b), m);
const PHRASES = [...C.WARM, ...C.LADDERS, ...C.GROOVES, ...C.LICKS];

/* ---------------- music theory ---------------- */
test('notes are spelled the way musicians write them', () => {
  assert.equal(T.noteFromDegree('D', '3'), 'F#'); assert.equal(T.noteFromDegree('Eb', '3'), 'G'); assert.equal(T.noteFromDegree('F', '4'), 'Bb');
  assert.equal(T.noteFromDegree('G', 'b3'), 'Bb'); assert.equal(T.noteFromDegree('E', 'b7'), 'D');
  eq(T.scaleNotes('E', 'major'), ['E', 'F#', 'G#', 'A', 'B', 'C#', 'D#']); eq(T.scaleNotes('Bb', 'major'), ['Bb', 'C', 'D', 'Eb', 'F', 'G', 'A']);
  eq(T.scaleNotes('A', 'minPent'), ['A', 'C', 'D', 'E', 'G']); eq(T.scaleNotes('C', 'majPent'), ['C', 'D', 'E', 'G', 'A']); eq(T.scaleNotes('A', 'blues'), ['A', 'C', 'D', 'Eb', 'E', 'G']);
  eq(T.scaleNotes('A', 'dorian'), ['A', 'B', 'C', 'D', 'E', 'F#', 'G']); eq(T.scaleNotes('A', 'mixolydian'), ['A', 'B', 'C#', 'D', 'E', 'F#', 'G']);
});
test('chords and progressions', () => {
  eq(T.parseChord('A7').notes, ['A', 'C#', 'E', 'G']); eq(T.parseChord('Bm').notes, ['B', 'D', 'F#']); eq(T.parseChord('Dm7').notes, ['D', 'F', 'A', 'C']);
  eq(T.progression('D', '1 5 6 4'), ['D', 'A', 'Bm', 'G']); eq(T.progression('E', '1 4 5'), ['E', 'A', 'B']); eq(T.progression('C', '6 4 1 5'), ['Am', 'F', 'C', 'G']);
  eq(T.progression('C', '1 6 2 57'), ['C', 'Am', 'Dm', 'G7']); eq(T.progression('A', '1m b7 b6 b7'), ['Am', 'G', 'F', 'G']); eq(T.progression('A', '1m 4m 1m b7'), ['Am', 'Dm', 'Am', 'G']);
  assert.throws(() => T.progression('C', '9')); assert.throws(() => T.parseChord('H7'));
});
test('the neck: standard four-string tuning', () => {
  eq([0, 1, 2, 3].map((s) => T.nameOf(T.midiAt(s, 0))), ['E', 'A', 'D', 'G']);
  assert.equal(T.midiAt(0, 5), T.midiAt(1, 0)); assert.equal(T.midiAt(2, 5), T.midiAt(3, 0));
  eq(T.positionsOf(T.pcOf('A'), 12), [{ s: 0, f: 5 }, { s: 1, f: 0 }, { s: 1, f: 12 }, { s: 2, f: 7 }, { s: 3, f: 2 }]);
  assert.ok(Math.abs(T.freq(28) - 41.2) < 0.01);
});

/* ---------------- phrases ---------------- */
test('every tab adds up, stays on the neck and is playable', () => {
  for (const x of PHRASES) {
    const p = P.parse(x.tab, { ts: x.ts });
    assert.ok(p.bars.length >= 2, x.id);
    const ns = p.events.filter((e) => e.k === 'n');
    for (const e of ns) { assert.ok(e.f >= 0 && e.f <= 12, `${x.id} fret ${e.f}`); assert.ok(e.fing >= (e.f ? 1 : 0) && e.fing <= 4, `${x.id} finger`); if (e.f === 0) assert.equal(e.fing, 0, x.id); }
    for (let i = 1; i < ns.length; i++) { // inside one hand position the fingers must agree with the frets
      const a = ns[i - 1], b = ns[i]; if (!a.f || !b.f) continue;
      const pa = a.f - a.fing, pb = b.f - b.fing; assert.ok(Math.abs(pa - pb) <= 7, `${x.id} impossible shift at note ${i}`);
      if (a.fing !== b.fing && Math.abs(a.f - b.f) <= 3 && pa === pb) assert.ok((b.f - a.f) === (b.fing - a.fing), `${x.id} fingering at ${i}`);
    }
  }
});
test('moving to any key keeps the tune and stays on the neck', () => {
  for (const x of C.LICKS) {
    const p = P.parse(x.tab, { ts: x.ts }), src = p.events.filter((e) => e.k === 'n').map((e) => e.midi);
    for (const key of T.KEYS) {
      let semis = T.mod(T.pcOf(key) - T.pcOf(x.key), 12); if (semis > 6) semis -= 12;
      const q = P.transpose(p, semis, { toKey: key, maxFret: 15 }), out = q.events.filter((e) => e.k === 'n');
      assert.equal(out.length, src.length);
      const shift = out[0].midi - src[0]; assert.equal(T.mod(shift, 12), T.mod(semis, 12), `${x.id} to ${key}`);
      out.forEach((e, i) => { assert.equal(e.midi - src[i], shift, `${x.id} to ${key} note ${i}`); assert.equal(e.midi, T.midiAt(e.s, e.f)); assert.ok(e.f >= 0 && e.f <= 15, `${x.id} to ${key} fret ${e.f}`); assert.ok(e.fing >= 0 && e.fing <= 4); });
      assert.equal(p.events.filter((e) => e.k === 'n')[0].midi, src[0], 'original untouched');
    }
  }
  const w = P.parse(C.LICKS.find((l) => l.id === 'lk-walk4').tab), a = P.transpose(w, 5, { toKey: 'A' });
  eq(a.events.filter((e) => e.k === 'n').map((e) => T.nameInKey(e.midi, 'A')), ['A', 'A', 'A', 'B', 'C#', 'D']); eq(a.bars.map((b) => b.chords[0].name), ['A', 'D']);
});
test('licks land on a chord note, and the explanations agree with the notes', () => {
  for (const x of C.LICKS) {
    const p = P.parse(x.tab, { ts: x.ts }), ex = P.explain(p, x.key, x.mode);
    const lastBar = p.bars[p.bars.length - 1], first = p.events.slice(lastBar.first).find((e) => e.k === 'n') || ex[ex.length - 1];
    const o = ex.find((e) => e.i === first.i) || first; assert.equal(o.role, 'chord', `${x.id} should land on a chord note`);
    assert.ok(x.moveTo.length >= 2 && x.vary.length >= 3 && x.slow < x.full, x.id); assert.ok(!x.moveTo.includes(x.key), x.id);
  }
  const e = P.explain(P.parse('[E] E0/4 E0/4 E2/4 E4/4 | [A] E5/1'), 'E');
  eq(e.map((n) => n.name + n.deg), ['E1', 'E1', 'F#2', 'G#3', 'A1']); eq(e[3].into, { chord: 'A', deg: '1', note: 'A', semis: 1 });
});
test('plucking alternates strictly and skips hammer-ons', () => {
  eq(P.plucks(P.parse('A5/8*4 r/8 A5/8*3')), ['i', 'm', 'i', 'm', '', 'i', 'm', 'i']); eq(P.plucks(P.parse('A5/4=1 A7h/4=3 A5/4 A5/4')), ['i', '', 'm', 'i']);
});
test('bad tab is refused with a clear message', () => { assert.throws(() => P.parse('E0/4 E0/4'), /adds up to 2 beats/); assert.throws(() => P.parse('Z9/4'), /Bad token/); });

/* ---------------- content ---------------- */
test('content is complete and every link inside it exists', () => {
  const ids = new Set(); const vids = new Map(C.VIDEOS.map((v) => [v.id, v]));
  for (const x of [...PHRASES, ...C.JAMS, ...C.LISTEN, ...C.PASSING, ...C.THEORY, ...C.SONGS]) {
    assert.ok(!ids.has(x.id), 'duplicate ' + x.id); ids.add(x.id);
    (x.skills || []).forEach((s) => assert.ok(C.SKILLS[s], `${x.id} skill ${s}`));
    (x.videos || []).forEach((v) => assert.ok(vids.has(v), `${x.id} links to unknown video ${v}`));
  }
  for (const x of C.LADDERS) {
    for (const f of ['builds', 'left', 'right', 'target', 'up', 'down', 'watch']) assert.ok(x[f] && x[f].length > 8, `${x.id} needs ${f}`);
    assert.equal(x.goals.length, 5); assert.ok(x.goals.every((g, i) => i === 0 || g > x.goals[i - 1]), x.id); assert.ok(x.start <= x.goals[0], x.id);
    for (const r of [x.prev, x.next]) if (r) assert.ok(ids.has(r), `${x.id} -> ${r}`); assert.ok(C.AREAS[x.area]);
  }
  for (const g of [...C.GROOVES, ...C.JAMS]) if (g.genre) assert.ok(C.GENRES[g.genre], g.id);
  for (const g of Object.keys(C.GENRES)) { assert.ok([...C.GROOVES, ...C.JAMS].some((x) => x.genre === g), 'no groove for ' + g); assert.ok(C.SONGS.some((s) => s.genre === g), 'no song for ' + g); }
  for (const j of C.JAMS) assert.ok(T.progression(j.key, j.prog).length >= 1, j.id);
});
test('videos: real ids, sensible lengths, chapters inside the video', () => {
  const seen = new Set();
  for (const v of C.VIDEOS) {
    assert.match(v.id, /^[A-Za-z0-9_-]{11}$/); assert.ok(!seen.has(v.id), v.id); seen.add(v.id); assert.ok(C.TEACHERS[v.by], v.by); assert.ok(v.d.length > 15 && v.s > 60);
    v.sk.forEach((s) => assert.ok(C.SKILLS[s], `${v.id} ${s}`)); v.g.forEach((g) => assert.ok(C.GENRES[g], `${v.id} ${g}`));
    (v.ch || []).forEach(([t], i) => { assert.ok(t < v.s, `${v.id} chapter past the end`); assert.ok(i === 0 || t > v.ch[i - 1][0], `${v.id} chapter order`); });
  }
  for (const s of C.SONGS) for (const l of s.lessons) { const v = C.VIDEOS.find((x) => x.id === l.v); assert.ok(v && l.at < v.s, s.id); }
  assert.equal(C.TEACHERS.tonnies.url, null, 'no invented link for Tonnies Campus');
});
test('course examples parse and each task can be passed', () => {
  for (const l of [...C.PASSING, ...C.THEORY]) for (const b of l.blocks) if (b.tab) P.parse(b.tab);
  // a brute-force player: for each task there must be at least one line that meets the aim
  for (const l of C.PASSING) {
    const chords = T.progression(l.task.key, l.task.prog); let ok = false;
    const roots = chords.map((c) => { const pc = T.parseChord(c).pc; let m = 28 + T.mod(pc - 4, 12); if (m < 30 && l.id !== 'pn-2') m += 0; return m; });
    let seed = 7; const rnd = (n) => { seed = (seed * 16807) % 2147483647; return seed % n; };
    for (let tries = 0; tries < 60000 && !ok; tries++) {
      const bars = chords.map((c, i) => { const ch = T.parseChord(c); const start = roots[i] + (rnd(3) === 0 ? ch.semis[1 + rnd(2)] : 0) + (rnd(4) === 0 ? 12 : 0); const n = [start]; for (let k = 1; k < 4; k++) n.push(Math.max(28, n[k - 1] + rnd(5) - 2)); return { chord: c, notes: n }; });
      const r = T.checkLine({ key: l.task.key, bars }); if (K.meets(l.task.need, r).ok && r.pass) ok = true;
    }
    assert.ok(ok, `${l.id} task should be possible`);
  }
});

/* ---------------- the line checker ---------------- */
const line = (key, prog, rows, mode) => ({ key, mode, bars: T.progression(key, prog).map((c, i) => ({ chord: c, notes: rows[i] })) });
test('line checker: resolves, clashes, jumps', () => {
  const good = T.checkLine(line('D', '1 5 6 4', [[38, 38, 37, 35], [33, 33, 33, 34], [35, 35, 33, 32], [31, 33, 35, 37]]));
  assert.ok(good.score >= 95 && good.pass && good.unresolved === 0); eq(good.changes.map((c) => c.type), ['whole step', 'half step', 'half step', 'half step']);
  const roots = T.checkLine(line('D', '1 5 6 4', [[38, 38, 38, 38], [33, 33, 33, 33], [35, 35, 35, 35], [31, 31, 31, 31]])); assert.ok(roots.score <= 60 && !roots.pass);
  const clash = T.checkLine(line('C', '1 4', [[37, 36, 36, 40], [41, 41, 41, 41]])); assert.equal(clash.notes[0].ok, false); assert.match(clash.notes[0].msg, /not in C/);
  const hang = T.checkLine(line('E', '1 4', [[28, 28, 30, 37], [33, 33, 33, 33]])); assert.equal(hang.notes[2].ok, false); assert.match(hang.notes[2].msg, /jumps/);
  const encl = T.checkLine(line('C', '1 4', [[36, 40, 42, 40], [41, 41, 40, 38]])); assert.ok(K.meets(['enclosure:1'], encl).ok);
  const sg = T.suggestApproach(33, 'E', 'major'); eq(sg.map((s) => s.name).slice(0, 2), ['G#', 'Bb']);
});

/* ---------------- tempo progression ---------------- */
const R = { step: 3, need: 3, drop: 8 };
test('three clean in a row moves up by the step you chose', () => {
  let s = { bpm: 60, streak: 0, miss: 0 }; s = K.nextTempo(s, { reps: 3, clean: 3, feel: 'loose' }, R); assert.equal(s.bpm, 63); assert.equal(s.action, 'up');
  s = K.nextTempo({ bpm: 60, streak: 0, miss: 0 }, { reps: 2, clean: 2, feel: 'ok' }, R); assert.equal(s.bpm, 60); assert.equal(s.streak, 2); s = K.nextTempo(s, { reps: 2, clean: 2, feel: 'ok' }, R); assert.equal(s.bpm, 63);
  assert.equal(K.nextTempo({ bpm: 60, streak: 0, miss: 0 }, { reps: 3, clean: 3, feel: 'ok' }, { ...R, step: 2 }).bpm, 62);
});
test('clean but tight does not move up; poor accuracy moves down; pain stops', () => {
  const t = K.nextTempo({ bpm: 90, streak: 0, miss: 0 }, { reps: 3, clean: 3, feel: 'tight' }, R); assert.equal(t.bpm, 90); assert.equal(t.action, 'hold');
  assert.equal(K.nextTempo(t, { reps: 3, clean: 3, feel: 'loose' }, R).bpm, 93);
  const d = K.nextTempo({ bpm: 90, streak: 0, miss: 0 }, { reps: 3, clean: 1, feel: 'ok' }, R); assert.equal(d.action, 'down'); assert.equal(d.bpm, 83);
  let m = K.nextTempo({ bpm: 90, streak: 0, miss: 0 }, { reps: 3, clean: 2, feel: 'ok' }, R); assert.equal(m.action, 'hold'); m = K.nextTempo(m, { reps: 3, clean: 2, feel: 'ok' }, R); assert.equal(m.action, 'down');
  assert.equal(K.nextTempo({ bpm: 90, streak: 0, miss: 0 }, { reps: 3, clean: 3, feel: 'pain' }, R).action, 'stop'); assert.ok(K.nextTempo({ bpm: 30, streak: 0, miss: 0 }, { reps: 3, clean: 0, feel: 'ok' }, R).bpm >= 30);
});
test('session summary separates loose tempo from fastest clean tempo', () => {
  const s = K.sumSets([{ bpm: 60, reps: 3, clean: 3, feel: 'loose' }, { bpm: 63, reps: 3, clean: 3, feel: 'ok' }, { bpm: 66, reps: 3, clean: 2, feel: 'tight' }], 3); eq(s, { top: 63, loose: 60, reps: 9, clean: 8, acc: 89 });
  assert.equal(K.sumSets([{ bpm: 80, reps: 3, clean: 3, feel: 'pain' }], 3).top, null); assert.equal(K.sumSets([{ bpm: 80, reps: 2, clean: 2, feel: 'ok' }], 3).top, null);
});

/* ---------------- coach ---------------- */
let clock = 0;
const ladder = (S, ex, d, sets) => { const x = K.byId[ex], q = K.sumSets(sets, K.needFor(x, S.profile.rules)), id = 'r' + clock++; S.results[id] = { id, u: 1, ex, kind: x.kind, d, t: +St.fromDay(d) + clock, skills: x.skills, secs: 300, sets, top: q.top, loose: q.loose, acc: q.acc, reps: q.reps, cleanReps: q.clean }; };
const sets = (bpm, clean, feel) => [1, 2, 3].map(() => ({ bpm, reps: 3, clean, feel: feel || 'ok' }));
const fresh = () => plain(St.defaults());
test('Monday is speed, Tuesday groove, Wednesday licks, and so on', () => {
  const S = fresh(); eq(['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27'].map((d) => K.buildWorkout(S, d).focus), ['speed', 'groove', 'licks', 'passing', 'speed2', 'songs', 'rest']);
});
test('a workout is real exercises, fits the time, and is the same when rebuilt', () => {
  const S = fresh();
  for (const d of ['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26']) for (const min of [15, 20, 30, 45, 60]) {
    const w = K.buildWorkout(S, d, { minutes: min }); const label = `${d} ${min}`;
    assert.ok(w.items.length >= 3, `${label} only ${w.items.length} items`); assert.ok(w.total <= min + 9, `${label} runs to ${w.total}`); if (min >= 30) assert.ok(w.total >= min * 0.6, `${label} only fills ${w.total}`);
    eq(w, K.buildWorkout(S, d, { minutes: min })); assert.equal(new Set(w.items.map((i) => i.k)).size, w.items.length);
    for (const i of w.items) { assert.ok(K.title(i).length > 3); assert.ok(K.why(S, i, d).length > 10, i.ref); }
    if (min >= 45 && !['licks'].includes(w.focus)) assert.ok(w.items.some((i) => i.kind === 'break') || w.items.filter((i) => ['ladder', 'groove', 'jam', 'lick', 'warm', 'song'].includes(i.kind)).reduce((a, i) => a + i.min, 0) < 27, label + ' needs a break');
  }
});
test('the same day next week is not the same workout', () => {
  const S = fresh(); let prev = null;
  for (let w = 0; w < 6; w++) { const d = St.addDays('2026-12-21', w * 7), x = K.buildWorkout(S, d); x.items.filter((i) => i.kind === 'ladder').forEach((i) => ladder(S, i.ref, d, sets(60 + w * 3, 3))); const refs = x.items.map((i) => i.ref); if (prev) assert.ok(refs.filter((r) => prev.includes(r)).length <= refs.length * 0.7, `week ${w} repeats too much`); prev = refs; S.workouts[d] = Object.assign(x, { u: 1 }); }
});
test('results change what comes next', () => {
  const S = fresh(); ladder(S, 'lh-1234', '2026-12-14', sets(60, 3)); ladder(S, 'lh-1234', '2026-12-18', sets(75, 3)); ladder(S, 'cr-two', '2026-12-15', sets(70, 1)); ladder(S, 'cr-one', '2026-12-18', sets(60, 1));
  const sk = K.skills(S); assert.equal(K.weakest(sk).id, 'crossing'); assert.equal(sk.crossing.label, 'Needs work');
  const w = K.buildWorkout(S, '2026-12-22'); assert.ok(w.items.some((i) => (K.byId[i.ref].skills || []).includes('crossing')), 'groove day should include string crossing');
  const a = K.advice(S, '2026-12-22').find((x) => x.id === 'contrast'); assert.ok(a, 'should contrast the gain and the weakness'); assert.match(a.text, /60 to 75 BPM/); assert.match(a.text, /33% clean/);
  assert.match(K.why(S, { kind: 'ladder', ref: 'lh-1234' }, '2026-12-22'), /4 days ago: clean at 75, 100% accurate/); assert.equal(K.startBpm(S, K.byId['lh-1234']), 69);
});
test('burning or numbness removes every playing exercise', () => {
  const S = fresh();
  for (const h of ['symptoms', 'sore']) { S.checkins['2026-12-21'] = { id: '2026-12-21', d: '2026-12-21', hands: h, u: 1 }; const w = K.buildWorkout(S, '2026-12-21'); assert.ok(w.items.length >= 3); w.items.forEach((i) => assert.ok(['listen', 'drill', 'tlesson', 'watch'].includes(i.kind), `${h}: ${i.kind}`)); }
  S.checkins['2026-12-21'].hands = 'symptoms'; const a = K.advice(S, '2026-12-21'); assert.equal(a.length, 1); assert.match(a[0].text, /doctor or physiotherapist/);
  S.checkins['2026-12-21'].hands = 'tired'; const t = K.buildWorkout(S, '2026-12-21'); assert.ok(!t.items.some((i) => i.slot === 'burst')); assert.ok(t.items.filter((i) => i.kind === 'ladder').every((i) => i.sets <= 3));
});
test('a missed speed day is offered back, but only once the app has been used', () => {
  const S = fresh(); assert.equal(K.missed(S, '2026-12-22'), null); ladder(S, 'lh-1234', '2026-12-18', sets(60, 3)); assert.equal(K.missed(S, '2026-12-22').focus, 'speed');
  S.workouts['2026-12-21'] = { id: '2026-12-21', d: '2026-12-21', focus: 'speed', items: [{ status: 'done' }], u: 1 }; const m = K.missed(S, '2026-12-22'); assert.ok(!m || m.focus !== 'speed');
});
test('learnt licks come back in a new key', () => {
  const S = fresh(); S.licks['lk-walk4'] = { id: 'lk-walk4', status: 'learnt', keys: ['A'], learntOn: '2026-12-10', u: 1 };
  const w = K.buildWorkout(S, '2026-12-23'), i = w.items.find((x) => x.slot === 'movelick'); assert.equal(i.ref, 'lk-walk4'); assert.equal(i.key, 'G'); assert.match(K.why(S, i), /in G/);
});
test('nothing is counted before it happens', () => {
  const S = fresh(); K.milestones(S, '2026-12-22').forEach((m) => { assert.equal(m.done, false); assert.equal(m.now, 0); }); const w = K.weekOf(S, '2026-12-22'); assert.equal(w.secs, 0); assert.equal(w.workouts, 0); assert.equal(w.days.length, 7);
  Object.values(K.skills(S)).forEach((s) => assert.equal(s.score, null)); assert.equal(K.advice(S, '2026-12-22')[0].act, 'baseline');
});
test('three months of use never breaks the coach', () => {
  const S = fresh(); let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; const styles = new Set(); const seen = new Set();
  for (let n = 0; n < 90; n++) {
    const d = St.addDays('2026-12-21', n); if (rnd() < 0.2) continue; if (rnd() < 0.06) S.checkins[d] = { id: d, d, hands: ['tired', 'sore', 'symptoms'][Math.floor(rnd() * 3)], u: 1 };
    let w = K.buildWorkout(S, d); assert.ok(w.items.length, d); styles.add(w.genre); K.advice(S, d).forEach((a) => assert.ok(a.text && !/undefined|NaN|null/.test(a.text + a.title), a.text)); assert.ok(!/undefined|NaN/.test(K.objective(S, w)), K.objective(S, w));
    if (rnd() < 0.3) { const i = w.items.find((x) => ['ladder', 'groove', 'jam'].includes(x.kind)); if (i) { const v = K.swapItem(S, w, i.k); assert.equal(v.items.length, w.items.length); w = v; } }
    w.items.forEach((i) => { seen.add(i.ref); assert.ok(!/undefined|NaN/.test(K.why(S, i, d) + K.title(i)), i.ref); if (rnd() < 0.1) return; i.status = 'done'; const id = 'z' + clock++, base = { id, u: 1, d, t: +St.fromDay(d) + clock, secs: i.min * 60 };
      if (i.kind === 'ladder' || i.kind === 'lick') { const x = K.byId[i.ref], b = K.startBpm(S, x, w.hands); let s = { bpm: b, streak: 0, miss: 0 }; const ss = []; for (let k = 0; k < i.sets; k++) { const set = { bpm: s.bpm, reps: x.reps, clean: rnd() < 0.7 ? x.reps : Math.floor(rnd() * x.reps), feel: rnd() < 0.5 ? 'loose' : 'ok' }; ss.push(set); s = K.nextTempo(s, set, S.profile.rules, x); } const q = K.sumSets(ss, K.needFor(x, S.profile.rules)); S.results[id] = { ...base, ex: i.ref, kind: x.kind, skills: x.skills, sets: ss, top: q.top, loose: q.loose, acc: q.acc, reps: q.reps, cleanReps: q.clean }; if (x.kind === 'lick') { const L = S.licks[x.id] || { id: x.id, keys: [] }; S.licks[x.id] = { ...L, u: 1, status: q.top && q.top >= x.full * 0.8 ? 'learnt' : L.status || 'learning', keys: i.key ? [...new Set([...(L.keys || []), i.key])] : L.keys }; } }
      else if (i.kind === 'drill') S.results[id] = { ...base, ex: 'dr-' + i.ref, kind: 'drill', skills: K.DRILLS[i.ref].skills, n: 8, right: Math.floor(rnd() * 9) };
      else if (i.kind === 'plesson' || i.kind === 'tlesson') S.lessons[i.ref] = { id: i.ref, passed: true, u: 1 };
      else if (i.kind === 'song') { const s = S.songs[i.ref] || { id: i.ref, steps: {} }; S.songs[i.ref] = { ...s, u: 1, steps: { ...s.steps, [i.step]: +St.fromDay(d) } }; }
      else if (i.kind === 'watch') S.videos[i.ref] = { id: i.ref, watched: 1, u: 1 };
      else if (K.byId[i.ref]) S.results[id] = { ...base, ex: i.ref, kind: i.kind, skills: K.byId[i.ref].skills || [], rating: 1 + Math.floor(rnd() * 4) }; });
    S.workouts[d] = { ...w, u: 1 };
  }
  assert.ok(styles.size >= 8, 'styles should rotate: ' + [...styles]); assert.ok(seen.size >= 70, 'variety: ' + seen.size); K.milestones(S, '2027-03-20'); K.monthOf(S, '2027-02-14');
});

/* ---------------- saved data ---------------- */
test('breaks come after about 25 minutes of playing, however long the session', () => {
  const S = fresh(), plays = ['ladder', 'lick', 'groove', 'jam', 'warm', 'song'];
  for (let n = 0; n < 60; n++) for (const min of [30, 45, 60]) { const d = St.addDays('2026-12-21', n), w = K.buildWorkout(S, d, { minutes: min }); if (w.focus === 'rest') continue; let run = 0; w.items.forEach((i) => { if (plays.includes(i.kind)) run += i.min; else if (i.min >= 5) run = 0; assert.ok(run <= 32, `${d} ${min}: ${run} minutes without a rest`); }); assert.ok(Math.abs(w.total - min) <= 9, `${d}: ${w.total} for ${min}`); }
});
test('completed means everything, half is enough not to be called missed', () => {
  const S = fresh(), d = '2026-12-21', w = K.buildWorkout(S, d); const mark = (n) => { let c = 0; S.workouts[d] = { ...w, u: 1, items: w.items.map((i) => ({ ...i, status: i.kind !== 'break' && c++ < n ? 'done' : 'todo' })) }; }; const real = w.items.filter((i) => i.kind !== 'break' && i.kind !== 'watch').length;
  mark(0); eq([K.doneOn(S, d), K.trainedOn(S, d)], [false, false]); mark(real - 1); eq([K.doneOn(S, d), K.trainedOn(S, d)], [false, true]); mark(real); eq([K.doneOn(S, d), K.trainedOn(S, d)], [true, true]);
});
test('a lick you typed in turns up in your workouts, and can be moved to other keys', () => {
  const S = fresh(); K.byId['my-x'] = { id: 'my-x', kind: 'lick', mine: true, name: 'Mine', level: 2, key: 'G', mode: 'major', genres: [], skills: ['fills'], load: { r: 1, l: 1 }, reps: 3, sets: 4, rest: 35, sub: 2, slow: 60, full: 100, tab: 'A9/8 A10/8 A9/8 A7/8 A5/8 A3/8 r/4', moveTo: ['A', 'D'] }; S.lines['my-x'] = { id: 'my-x', kind: 'lick', u: 1 };
  let seen = 0; for (let n = 0; n < 14; n++) { const w = K.buildWorkout(S, St.addDays('2026-12-21', n)); if (w.items.some((i) => i.ref === 'my-x')) seen++; } assert.ok(seen >= 1, 'never offered'); S.licks['my-x'] = { id: 'my-x', status: 'learnt', keys: [], u: 1 }; const w = K.buildWorkout(S, '2026-12-23'); const mv = w.items.find((i) => i.slot === 'movelick'); eq([mv.ref, mv.key], ['my-x', 'A']); delete K.byId['my-x'];
});
test('a song in progress stays until it is finished, then the next one starts', () => {
  const S = fresh(), d = '2026-12-26'; S.songs['sg-lady'] = { id: 'sg-lady', steps: { listen: 1, key: 1 }, u: 1 }; let it = K.buildWorkout(S, d).items.find((i) => i.kind === 'song'); eq([it.ref, it.step], ['sg-lady', 'chords']); S.profile.currentSong = 'sg-lady'; C.STEPS.forEach((s) => { S.songs['sg-lady'].steps[s.id] = 1; }); it = K.buildWorkout(S, d).items.find((i) => i.kind === 'song'); assert.notEqual(it.ref, 'sg-lady'); eq(it.step, 'listen');
});
test('a suggested lesson fits in the time that is left', () => {
  const S = fresh(); for (let n = 0; n < 30; n++) for (const min of [30, 45]) K.buildWorkout(S, St.addDays('2026-12-21', n), { minutes: min }).items.filter((i) => i.kind === 'watch').forEach((i) => { const v = C.VIDEOS.find((q) => q.id === i.ref); assert.ok(i.min >= v.s / 60, `${v.t} is ${Math.round(v.s / 60)} min, planned ${i.min}`); });
});
test('merging two devices keeps everything and the newest edit', () => {
  const a = fresh(), b = fresh(); a.results.x = { id: 'x', d: '2026-12-20', t: 1, u: 5 }; b.results.y = { id: 'y', d: '2026-12-21', t: 2, u: 6 }; a.notes.n = { id: 'n', text: 'old', u: 1 }; b.notes.n = { id: 'n', text: 'new', u: 9 }; a.licks.l = { id: 'l', gone: true, u: 10 }; b.licks.l = { id: 'l', status: 'learnt', u: 3 }; a.profile.u = 1; b.profile.u = 2; b.profile.frets = 24;
  const m = St.merge(a, b), n = St.merge(b, a); eq(m, n); eq(St.merge(m, m), m); assert.equal(Object.keys(m.results).length, 2); assert.equal(m.notes.n.text, 'new'); assert.equal(m.licks.l.gone, true); assert.equal(m.profile.frets, 24); assert.equal(m.profile.rules.need, 3);
});
test('your old plan moves across: notes, pinned videos and finished lessons', () => {
  const S = St.migrateOld(fresh(), { done: { 'w1-0': true, 'w2-3': false }, notes: { 'w1-1': 'use ring finger', 'w3-0': '  ' }, pins: { 'w5-0': 'https://youtu.be/AvIma2WIgws?t=9', 'w1-2': 'not a link' }, week: 1 });
  assert.equal(S.notes['old-w1-1'].text, 'use ring finger'); assert.match(S.notes['old-w1-1'].title, /Walk-ups and passing notes/); assert.equal(Object.keys(S.notes).length, 1); assert.equal(S.videos['my-AvIma2WIgws'].vid, 'AvIma2WIgws'); assert.equal(Object.keys(S.videos).length, 1); assert.equal(S.old.doneLessons.length, 1);
  const again = St.migrateOld(S, { notes: { 'w1-1': 'changed' } }); assert.equal(again.notes['old-w1-1'].text, 'use ring finger', 'only once');
});
test('YouTube links in every common form', () => {
  for (const u of ['https://www.youtube.com/watch?v=QKGfcdKgdsw', 'https://youtu.be/QKGfcdKgdsw?si=abc', 'https://m.youtube.com/watch?feature=share&v=QKGfcdKgdsw', 'https://www.youtube.com/shorts/QKGfcdKgdsw', 'https://www.youtube.com/embed/QKGfcdKgdsw', 'QKGfcdKgdsw']) assert.equal(St.videoId(u), 'QKGfcdKgdsw', u);
  for (const u of ['', 'https://www.youtube.com/@yawbass', 'hello', 'https://example.com']) assert.equal(St.videoId(u), null, u);
});
test('dates are local calendar days', () => { assert.equal(St.day(new Date(2026, 11, 22, 23, 59)), '2026-12-22'); assert.equal(St.addDays('2026-12-31', 1), '2027-01-01'); assert.equal(St.daysBetween('2026-12-22', '2027-01-02'), 11); assert.equal(K.monday('2026-12-27'), '2026-12-21'); assert.equal(K.weekday('2026-12-22'), 'tue'); });

/* ---------------- numbers and sol-fa into tab ---------------- */
test('reads what the teachers write on screen', () => {
  const X = BC.translate; eq(X.read('717654').degs, ['7', '1', '7', '6', '5', '4']); eq(X.read('4514').degs, ['4', '5', '1', '4']); eq(X.read('2#3').degs, ['2#', '3'].map((d) => (d === '2#' ? '#2' : d))); eq(X.read('66 2 2#3').degs, ['6', '6', '2', '#2', '3']); eq(X.read('6-7b-7-5').degs, ['6', 'b7', '7', '5']); eq(X.read('b7 1').degs, ['b7', '1']);
  eq(X.read('so, la, so, do, re, do, la, so, fa').degs, ['5', '6', '5', '1', '2', '1', '6', '5', '4']); eq(X.read('Re,Do,Ti-La').degs, ['2', '1', '7', '6']); eq(X.read('D,M,SS,L,S').degs, ['1', '3', '5', '5', '6', '5']); eq(X.read('E F# G').names, ['E', 'F#', 'G']);
  assert.ok(X.read('').error); assert.match(X.read('hello').error, /cannot read/); assert.match(X.read('19').error, /cannot read/);
});
test('and puts it on the neck in any key', () => {
  const X = BC.translate; const names = (txt, key) => { const m = X.pitches(X.read(txt), key); const p = X.toPhrase(m, '8'); return p.events.filter((e) => e.k === 'n').map((e) => T.nameInKey(e.midi, key)); };
  eq(names('5 6 1 1 2 1 6 5 4', 'A'), ['E', 'F#', 'A', 'A', 'B', 'A', 'F#', 'E', 'D']); eq(names('5 6 1 1 2 1 6 5 4', 'G'), ['D', 'E', 'G', 'G', 'A', 'G', 'E', 'D', 'C']); eq(names('1 7 b7 6', 'C'), ['C', 'B', 'A#', 'A']);
  for (const k of T.KEYS) for (const t of ['717654', '1234567', '66 2 2#3', '5 6 1 1 2 1 6 5 4', '1 3 5 6 7b 6 5 3']) { const m = X.pitches(X.read(t), k), p = X.toPhrase(m, '16'); const ns = p.events.filter((e) => e.k === 'n'); eq(ns.map((e) => e.midi), m); ns.forEach((e, i) => { assert.ok(e.f >= 0 && e.f <= 14); if (i) assert.ok(Math.abs(e.midi - ns[i - 1].midi) <= 6); }); }
});
