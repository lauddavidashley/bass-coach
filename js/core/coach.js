/* The coach. Decides the next tempo, rates each skill from real results, builds each day's
   workout, and explains its choices. Pure functions of the saved state and a date,
   so every decision can be tested. It never invents a number. */
(function (root) {
  'use strict';
  const BC = root.BC = root.BC || {};
  const C = BC.content;
  const { day, addDays, daysBetween, fromDay } = BC.store;

  const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const DAY_NAMES = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };
  const FOCUS = {
    speed: { name: 'Speed day', long: 'Speed and finger coordination', group: 'speed' },
    groove: { name: 'Groove day', long: 'Groove, timing and muting', group: 'groove' },
    licks: { name: 'Licks day', long: 'Licks, fills and runs', group: 'licks' },
    passing: { name: 'Passing notes day', long: 'Passing notes, fretboard and theory', group: 'passing' },
    speed2: { name: 'Crossing day', long: 'Speed and string crossing', group: 'speed' },
    songs: { name: 'Song day', long: 'Songs, improvising and putting it together', group: 'songs' },
    rest: { name: 'Rest day', long: 'Rest, with light listening if you want it', group: null }
  };
  /* A sensible plan for however many days you have, following your priority order. */
  const SPLITS = {
    1: { sat: 'licks' }, 2: { tue: 'speed', sat: 'licks' }, 3: { mon: 'speed', wed: 'licks', sat: 'passing' },
    4: { mon: 'speed', wed: 'licks', fri: 'passing', sat: 'groove' }, 5: { mon: 'speed', tue: 'groove', wed: 'licks', fri: 'passing', sat: 'songs' },
    6: { mon: 'speed', tue: 'groove', wed: 'licks', thu: 'passing', fri: 'speed2', sat: 'songs' }, 7: { mon: 'speed', tue: 'groove', wed: 'licks', thu: 'passing', fri: 'speed2', sat: 'songs', sun: 'groove' }
  };
  const makeWeek = (n, minutes) => { const w = {}; ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].forEach((d) => { w[d] = SPLITS[n][d] ? [SPLITS[n][d], minutes] : ['rest', 10]; }); return w; };

  const byId = {};
  const index = (list) => list.forEach((x) => { byId[x.id] = x; });
  [C.WARM, C.LADDERS, C.GROOVES, C.JAMS, C.LISTEN, C.LICKS, C.PASSING, C.THEORY, C.SONGS].forEach(index);
  const DRILLS = {
    name: { id: 'name', name: 'Name the note', skills: ['fretboard'], does: 'A dot appears on the neck. Say the note, then tap it.' },
    find: { id: 'find', name: 'Find every one', skills: ['fretboard'], does: 'Tap every place a note appears.' },
    interval: { id: 'interval', name: 'Find the interval', skills: ['theory', 'fretboard'], does: 'For example: play the major 3rd of D.' },
    chord: { id: 'chord', name: 'Spell the chord', skills: ['theory'], does: 'Tap the notes of a chord, root first.' },
    number: { id: 'number', name: 'Chord numbers', skills: ['theory'], does: 'In G, what is the 6?' },
    ear: { id: 'ear', name: 'Hear the bass note', skills: ['ear'], does: 'You hear home, then another note. Which number is it?' }
  };

  /* ---------- tempo progression ---------- */
  const needFor = (ex, rules) => (ex.loops ? 1 : ex.mode === 'burst' ? ex.reps : rules.need);

  /* st: {bpm, streak, miss}; set: {reps, clean, feel}. Returns the next st plus what happened and why. */
  function nextTempo(st, set, rules, ex) {
    const need = ex ? needFor(ex, rules) : rules.need, step = rules.step + (ex && ex.mode === 'burst' ? 1 : 0);
    const floor = 30;
    if (set.feel === 'pain') return { bpm: st.bpm, streak: 0, miss: 0, action: 'stop', msg: 'Stop here for today. Pain is not part of getting faster.' };
    if (set.clean >= set.reps) {
      const streak = st.streak + set.reps;
      if (streak >= need) {
        if (set.feel === 'tight') return { bpm: st.bpm, streak: Math.min(streak, need), miss: 0, action: 'hold', msg: 'Clean, but tight. Stay at this tempo until it feels loose.' };
        return { bpm: st.bpm + step, streak: 0, miss: 0, action: 'up', msg: `${streak} clean in a row. Up ${step} to ${st.bpm + step}.` };
      }
      return { bpm: st.bpm, streak, miss: 0, action: 'hold', msg: `${streak} clean in a row. ${need - streak} more to move up.` };
    }
    const drop = Math.max(floor, Math.min(st.bpm - 2, Math.round(st.bpm * (1 - rules.drop / 100))));
    if (set.clean / set.reps < 0.5) return { bpm: drop, streak: 0, miss: 0, action: 'down', msg: `Down to ${drop}. Make it easy, then climb again.` };
    if (st.miss + 1 >= 2) return { bpm: drop, streak: 0, miss: 0, action: 'down', msg: `Two uneven sets, so back to ${drop} to settle it.` };
    return { bpm: st.bpm, streak: 0, miss: st.miss + 1, action: 'hold', msg: 'Nearly. Same tempo again, a little lighter.' };
  }

  /* From the sets of one session: the fastest tempo repeated cleanly, the fastest that also felt loose, and accuracy. */
  function sumSets(sets, need) {
    let top = null, loose = null, reps = 0, clean = 0; const run = {}, runLoose = {};
    sets.forEach((s) => {
      reps += s.reps; clean += s.clean;
      if (s.clean >= s.reps && s.feel !== 'pain') {
        run[s.bpm] = (run[s.bpm] || 0) + s.reps; if (run[s.bpm] >= need && (top === null || s.bpm > top)) top = s.bpm;
        runLoose[s.bpm] = s.feel === 'loose' ? (runLoose[s.bpm] || 0) + s.reps : 0; if (runLoose[s.bpm] >= need && (loose === null || s.bpm > loose)) loose = s.bpm;
      } else { run[s.bpm] = 0; runLoose[s.bpm] = 0; }
    });
    return { top, loose, reps, clean, acc: reps ? Math.round((clean / reps) * 100) : null };
  }

  /* ---------- reading the history ---------- */
  const live = (m) => Object.values(m || {}).filter((r) => r && !r.gone);
  /* Sorted once and kept until a result changes. After a few years there are thousands of results,
     and one screen asks for them hundreds of times. Records are replaced, never edited in place, so comparing them is enough. */
  const kept = new WeakMap();
  function indexOf(S) {
    const all = S.results || {}, had = kept.get(all), saved = BC.store.state === S ? BC.store.rev : null;
    if (had && saved !== null && had.rev === saved) return had;
    const vals = Object.values(all);
    if (had && had.vals.length === vals.length && had.vals.every((v, i) => v === vals[i])) { had.rev = saved; return had; }
    const list = vals.filter((r) => r && !r.gone).sort((a, b) => a.t - b.t), by = new Map();
    list.forEach((r) => { if (!by.has(r.ex)) by.set(r.ex, []); by.get(r.ex).push(r); });
    const now = { vals, list, by, rev: saved }; if (S.results) kept.set(all, now); return now;
  }
  const history = (S) => indexOf(S).list.slice();
  const of = (S, exId) => (indexOf(S).by.get(exId) || []).slice();
  const levelAt = (ex, bpm) => (bpm ? (ex.goals || []).filter((g) => g <= bpm).length : 0);
  const goalsOf = (ex) => ex.goals || (ex.kind === 'lick' ? [0, 0.25, 0.5, 0.75, 1].map((k) => Math.round(ex.slow + (ex.full - ex.slow) * k)) : []);

  function records(S, exId) {
    const rs = of(S, exId).filter((r) => r.sets && r.sets.length);
    const out = { n: rs.length, sessions: rs, clean: null, comfy: null, last: rs[rs.length - 1] || null, accuracy: null, cleanReps: 0, gain: 0 };
    let reps = 0;
    rs.forEach((r) => { if (r.top && (!out.clean || r.top > out.clean)) out.clean = r.top; if (r.loose) out.comfy = r.loose; out.cleanReps += r.cleanReps || 0; reps += r.reps || 0; });
    if (!out.comfy && out.clean) out.comfy = Math.round(out.clean * 0.92);
    if (reps) out.accuracy = Math.round((out.cleanReps / reps) * 100);
    const tops = rs.filter((r) => r.top).map((r) => r.top);
    if (tops.length > 1) out.gain = tops[tops.length - 1] - tops[0];
    out.stuck = tops.length >= 3 && tops.slice(-3).every((t) => t === tops[tops.length - 1]) ? tops[tops.length - 1] : null;
    return out;
  }
  function startBpm(S, ex, hands) {
    const r = records(S, ex.id), base = ex.start || ex.slow || ex.bpm || 60;
    let b = r.comfy || (r.last ? Math.min(...r.last.sets.map((s) => s.bpm)) : base);
    if (r.last && r.last.acc !== null && r.last.acc < 60) b = Math.round(b * 0.94);
    if (hands === 'tired') b = Math.round(b * 0.9);
    return Math.max(30, b);
  }

  /* One number per result, 0 to 1, comparable across kinds of practice.
     The first skill an exercise lists is its main one and counts double. */
  function performance(r) {
    const ex = byId[r.ex];
    if (r.sets && r.sets.length && r.acc !== null) { const g = ex ? goalsOf(ex) : []; const lv = g.length ? g.filter((x) => x <= (r.top || 0)).length / 5 : 0.4; return 0.6 * (r.acc / 100) + 0.4 * lv; }
    if (r.rating) return [0.15, 0.45, 0.75, 1][r.rating - 1];
    if (r.n) return r.right / r.n;
    if (typeof r.score === 'number') return r.score / 100;
    return null;
  }
  function skills(S) {
    const out = {};
    for (const id of Object.keys(C.SKILLS)) out[id] = { id, name: C.SKILLS[id].name, group: C.SKILLS[id].group, n: 0, score: null, trend: 0, last: null, vals: [] };
    history(S).forEach((r) => { const p = performance(r); if (p === null) return; (r.skills || []).forEach((s, i) => { if (out[s]) { out[s].vals.push({ p, k: i ? 0.5 : 1 }); out[s].n += i ? 0.5 : 1; out[s].last = r.d; } }); });
    for (const s of Object.values(out)) {
      if (!s.n) continue;
      const v = s.vals.slice(-6).reverse(); let w = 1, sum = 0, tot = 0;
      v.forEach((o) => { sum += o.p * w * o.k; tot += w * o.k; w *= 0.72; }); s.score = sum / tot;
      const a = s.vals.slice(-2), b = s.vals.slice(-5, -2), mean = (l) => l.reduce((x, y) => x + y.p, 0) / l.length;
      if (b.length) s.trend = mean(a) - mean(b);
      s.label = s.n < 2 ? 'Too early to say' : s.score < 0.5 ? 'Needs work' : s.score < 0.75 ? 'Getting there' : 'Strong';
    }
    return out;
  }
  /* Weak means missing notes, or clearly behind everything else. Clean but slow is not weak, it is early. */
  function weakest(sk) {
    const known = Object.values(sk).filter((s) => s.n >= 2); if (!known.length) return null;
    const avg = known.reduce((a, s) => a + s.score, 0) / known.length;
    return known.filter((s) => s.score < 0.58 || (s.score < 0.7 && s.score < avg - 0.12)).sort((a, b) => a.score - b.score || b.n - a.n)[0] || null;
  }
  const strongest = (sk) => Object.values(sk).filter((s) => s.n >= 2 && s.score >= 0.6).sort((a, b) => b.score - a.score)[0] || null;
  const userLevel = (sk, id) => { const s = sk[id]; return !s || s.n < 2 ? 2 : Math.max(1, Math.min(5, Math.round(1 + s.score * 4))); };

  /* ---------- the weekly plan ---------- */
  const weekday = (d) => DAYS[fromDay(d).getDay()];
  const planned = (S, d) => S.profile.week[weekday(d)] || ['rest', 10];
  const monday = (d) => addDays(d, -((fromDay(d).getDay() + 6) % 7));
  function genreFor(S, d) {
    const wk = monday(d), g = S.profile.genre;
    if (g && g.week === wk) return g.id;
    const n = Math.floor(daysBetween('2026-12-21', wk) / 7), L = C.GENRE_WEEKS.length;
    return C.GENRE_WEEKS[((n % L) + L) % L];
  }
  /* completed: everything except the break and any video. trained: at least half, enough for the day not to count as missed */
  const itemsOn = (S, d) => { const w = S.workouts[d]; return w && !w.gone ? w.items.filter((i) => i.kind !== 'break' && i.kind !== 'watch') : []; };
  const doneOn = (S, d) => { const l = itemsOn(S, d); return l.length > 0 && l.every((i) => i.status === 'done'); };
  const trainedOn = (S, d) => { const l = itemsOn(S, d); return l.length > 0 && l.filter((i) => i.status === 'done').length >= l.length / 2; };
  const firstDay = (S) => { const h = history(S); return h.length ? h[0].d : null; };
  function missed(S, today) {
    const first = firstDay(S); if (!first) return null;
    const done = new Set(); let best = null;
    for (let i = 1; i <= 6; i++) {
      const d = addDays(today, -i); if (d < first) break;
      const w = S.workouts[d], f = planned(S, d)[0];
      if (trainedOn(S, d)) { done.add(w.focus); continue; }
      if (f === 'rest' || done.has(f)) continue;
      const pr = S.profile.priorities.indexOf(FOCUS[f].group);
      if (!best || pr < best.pr) best = { d, focus: f, pr };
    }
    const now = planned(S, today)[0];
    if (best && best.focus !== now && (now === 'rest' || best.pr < S.profile.priorities.indexOf(FOCUS[now].group))) return best;
    return null;
  }

  /* the built-in licks plus the ones you typed in from videos */
  const licksOf = (S) => C.LICKS.concat(live(S.lines).filter((l) => l.kind === 'lick' && byId[l.id]).map((l) => byId[l.id]));

  /* ---------- choosing exercises ---------- */
  function rng(txt) { let h = 2166136261; for (const c of txt) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
  const lastDone = (S, exId, today) => { const r = of(S, exId).filter((x) => x.d < today).pop(); return r ? daysBetween(r.d, today) : null; };

  function scoreItem(S, x, ctx) {
    const { sk, today, rnd } = ctx;
    const main = x.skills[0], lv = main ? userLevel(sk, main) : 2;
    if (x.level > lv + 1) return null;
    let s = -Math.abs(x.level - lv) * 0.7 + rnd() * 1.3;
    /* like a gym plan: a couple of exercises come back each week so you can beat last week, the rest rotate */
    const ago = lastDone(S, x.id, today);
    if (ago === null) s += 0.9;
    else if (ago <= 1) s -= 6; else if (ago <= 3) s -= 3; else if (ago <= 14) s += ctx.carried < 2 ? 1.8 : -1.5; else s += 1;
    if (x.goals || x.kind === 'lick') { const r = records(S, x.id); if (r.clean && levelAt({ goals: goalsOf(x) }, r.clean) >= 4) s -= 2.2; if (r.stuck) s -= 1.2; }
    if (x.prev && x.level >= 3 && !of(S, x.prev).length) s -= 2.5;
    (x.skills || []).forEach((id) => { const k = sk[id]; if (k && k.n >= 2 && k.score < 0.7) s += (0.7 - k.score) * 4; });
    if (x.mine) s += 1.6; // you went to the trouble of writing it down
    if (x.genre && ctx.genre) s += x.genre === ctx.genre ? 2.2 : 0;
    if (x.genres && ctx.genre) s += x.genres.includes(ctx.genre) ? 1.6 : 0;
    if (ctx.hands === 'tired' && x.load && x.load.r + x.load.l >= 4) s -= 4;
    return s;
  }
  function pick(S, list, ctx) {
    let best = null;
    list.filter((x) => !ctx.used.has(x.id)).forEach((x) => { const s = scoreItem(S, x, ctx); if (s !== null && (!best || s > best.s)) best = { x, s }; });
    if (!best) { const rest = list.filter((x) => !ctx.used.has(x.id)).sort((a, b) => a.level - b.level); if (rest[0]) best = { x: rest[0] }; }
    if (best) { ctx.used.add(best.x.id); const ago = lastDone(S, best.x.id, ctx.today); if (ago !== null && ago <= 14) ctx.carried++; }
    return best ? best.x : null;
  }
  const bars = (x) => (x.tab ? x.tab.split('|').filter((b) => b.trim()).length : 2) * (x.loops || 1);
  function ladderMinutes(S, x, sets, hands) {
    const bpm = startBpm(S, x, hands), beats = x.ts ? (x.ts[1] === 8 ? x.ts[0] / 3 : x.ts[0]) : 4;
    const setSecs = (beats + x.reps * bars(x) * beats) * (60 / bpm) + 8;
    return Math.max(3, Math.round((sets * (setSecs + x.rest) + 25) / 60));
  }

  const ladderItem = (S, x, ctx, slot) => { const sets = Math.max(2, x.sets - (ctx.hands === 'tired' ? 1 : 0)); return { kind: x.kind === 'lick' ? 'lick' : 'ladder', ref: x.id, sets, min: ladderMinutes(S, x, sets, ctx.hands), slot }; };
  function lickKeyDue(S, x) { const r = S.licks[x.id]; const did = (r && r.keys) || []; return x.moveTo.find((k) => !did.includes(k)) || null; }

  function slotItem(S, slot, ctx) {
    const L = (areas) => C.LADDERS.filter((x) => areas.includes(x.area));
    const mk = (x, extra) => (x ? Object.assign({ kind: x.kind, ref: x.id, min: x.minutes || 4, slot: slot.id }, extra) : null);
    switch (slot.id) {
      case 'warm': return mk(pick(S, slot.only ? C.WARM.filter((w) => slot.only.includes(w.id)) : C.WARM, ctx));
      case 'ladder': case 'musical': { const x = pick(S, L(slot.areas), ctx); return x ? ladderItem(S, x, ctx, slot.id) : null; }
      case 'burst': { if (ctx.hands !== 'fine' || ctx.speedYesterday) return null; const x = pick(S, L(['bursts']), ctx); return x ? ladderItem(S, x, ctx, 'burst') : null; }
      case 'groove': return mk(pick(S, C.GROOVES.filter((g) => (slot.skill ? g.skills[0] === slot.skill || g.skills.includes(slot.skill) : true) && (slot.style ? !!g.genre : true)), ctx));
      case 'jam': return mk(pick(S, C.JAMS, ctx));
      case 'newlick': {
        const all = licksOf(S), learning = all.filter((l) => { const r = S.licks[l.id]; return r && !r.gone && r.status === 'learning' && lastDone(S, l.id, ctx.today) !== 0; });
        const fresh = all.filter((l) => { const r = S.licks[l.id]; return !r || r.gone || !r.status; });
        const x = (learning.length ? pick(S, learning, ctx) : null) || pick(S, fresh, ctx) || pick(S, all, ctx);
        return x ? ladderItem(S, x, ctx, 'newlick') : null;
      }
      case 'movelick': {
        const known = licksOf(S).filter((l) => { const r = S.licks[l.id]; return r && !r.gone && r.status === 'learnt' && lickKeyDue(S, l); });
        const x = known.length ? pick(S, known, ctx) : null;
        return x ? Object.assign(ladderItem(S, x, ctx, 'movelick'), { key: lickKeyDue(S, x), sets: 2, min: 4 }) : null;
      }
      case 'plesson': { const x = C.PASSING.find((l) => !passed(S, l.id) && !ctx.used.has(l.id)); if (!x) return { kind: 'build', ref: 'build', min: 6, slot: slot.id, prog: C.PROGS[Math.floor(ctx.rnd() * 9)].nums }; ctx.used.add(x.id); return { kind: 'plesson', ref: x.id, min: x.minutes, slot: slot.id }; }
      case 'build': return { kind: 'build', ref: 'build', min: 6, slot: slot.id, prog: C.PROGS[Math.floor(ctx.rnd() * 7)].nums, key: ['E', 'A', 'G', 'D', 'C'][Math.floor(ctx.rnd() * 5)] };
      case 'tlesson': { const x = C.THEORY.find((l) => !passed(S, l.id) && !ctx.used.has(l.id)); if (!x) return null; ctx.used.add(x.id); return { kind: 'tlesson', ref: x.id, min: x.minutes, slot: slot.id }; }
      case 'drill': { const t = drillDue(S, slot.types || ['name', 'find', 'interval', 'chord', 'number'], ctx); ctx.used.add('dr-' + t); return { kind: 'drill', ref: t, min: 4, slot: slot.id }; }
      case 'song': { const cur = S.profile.currentSong, id = cur && !finished(S, cur) ? cur : suggestSong(S, ctx); const step = nextStep(S, id, slot.skip || 0); return { kind: 'song', ref: id, step, min: 8, slot: slot.id }; }
      case 'listen': return mk(pick(S, C.LISTEN, ctx));
      case 'watch': {
        const seen = (id) => { const r = S.videos[id]; return r && r.watched; };
        const long = (v) => Math.ceil(v.s / 60) + 2, room = Math.max(10, (ctx.left || 0) + 2);
        const pool = C.VIDEOS.filter((v) => !seen(v.id) && long(v) <= room && v.sk.some((k) => slot.skills.includes(k)));
        const best = pool.map((v) => ({ v, s: (C.TEACHERS[v.by].pref ? 2 : 0) + (v.g.includes(ctx.genre) ? 2 : 0) - Math.abs(v.lv - userLevel(ctx.sk, slot.skills[0]) + 0.5) + ctx.rnd() })).sort((a, b) => b.s - a.s)[0];
        return best ? { kind: 'watch', ref: best.v.id, min: long(best.v), slot: slot.id } : null;
      }
      default: return null;
    }
  }
  const passed = (S, id) => { const l = S.lessons[id]; return !!l && !l.gone && !!l.passed; };
  function drillDue(S, types, ctx) {
    const free = types.filter((t) => !ctx.used.has('dr-' + t));
    const score = (t) => { const rs = of(S, 'dr-' + t); if (!rs.length) return 1 + ctx.rnd() * 0.5; const l = rs[rs.length - 1], ago = daysBetween(l.d, ctx.today); return (1 - (l.n ? l.right / l.n : 0.5)) * 2 + Math.min(ago, 7) * 0.12 + ctx.rnd() * 0.3; };
    return (free.length ? free : types).map((t) => ({ t, s: score(t) })).sort((a, b) => b.s - a.s)[0].t;
  }
  const stepsDone = (S, id) => { const r = S.songs[id]; return r && !r.gone && r.steps ? Object.keys(r.steps).length : 0; };
  const finished = (S, id) => stepsDone(S, id) >= C.STEPS.length;
  function suggestSong(S, ctx) {
    let open = C.SONGS.concat(live(S.songs).filter((s) => s.custom).map((s) => Object.assign({ lessons: [], level: 2 }, s))).filter((s) => !finished(S, s.id)); if (!open.length) open = C.SONGS;
    return open.map((s) => ({ s, v: (stepsDone(S, s.id) ? 4 : 0) + (s.custom ? 2 : 0) + (s.genre === ctx.genre ? 3 : 0) + (s.lessons.length ? 1 : 0) - Math.abs(s.level - 1.6) + ctx.rnd() })).sort((a, b) => b.v - a.v)[0].s.id;
  }
  function nextStep(S, songId, skip) { const r = S.songs[songId], done = (r && r.steps) || {}; const open = C.STEPS.filter((s) => !done[s.id]); return (open[skip] || open[open.length - 1] || C.STEPS[C.STEPS.length - 1]).id; }

  /* must: always in. The rest are added in order while there is time. */
  const PLAN = {
    speed: [{ id: 'warm', must: 1, only: ['wu-hands', 'wu-chrom', 'wu-touch'] }, { id: 'ladder', areas: ['fretting'], must: 1 }, { id: 'ladder', areas: ['plucking'], must: 1 }, { id: 'burst' }, { id: 'ladder', areas: ['sync', 'shifting'] }, { id: 'musical', areas: ['runs'] }, { id: 'newlick', must: 30 }],
    speed2: [{ id: 'warm', must: 1, only: ['wu-hands', 'wu-pent', 'wu-touch'] }, { id: 'ladder', areas: ['crossing'], must: 1 }, { id: 'ladder', areas: ['shifting'], must: 1 }, { id: 'burst' }, { id: 'musical', areas: ['runs'], must: 30 }, { id: 'ladder', areas: ['crossing', 'sync'] }, { id: 'groove', style: true }],
    groove: [{ id: 'warm', must: 1, only: ['wu-hands', 'wu-touch'] }, { id: 'groove', skill: 'timing', must: 1 }, { id: 'groove', skill: 'muting', must: 1 }, { id: 'groove', style: true, must: 1 }, { id: 'groove', style: true }, { id: 'ladder', areas: ['plucking', 'crossing'] }, { id: 'jam', must: 30 }, { id: 'watch', skills: ['groove', 'timing', 'muting'] }],
    licks: [{ id: 'warm', must: 1, only: ['wu-pent', 'wu-hands'] }, { id: 'movelick', must: 1 }, { id: 'newlick', must: 1 }, { id: 'jam', must: 1 }, { id: 'musical', areas: ['runs'] }, { id: 'watch', skills: ['fills'] }, { id: 'newlick' }],
    passing: [{ id: 'warm', must: 1, only: ['wu-hands', 'wu-touch', 'wu-pent'] }, { id: 'plesson', must: 1 }, { id: 'build', must: 30 }, { id: 'drill', must: 1 }, { id: 'tlesson', must: 30 }, { id: 'groove', skill: 'passing' }, { id: 'watch', skills: ['passing', 'lines'] }, { id: 'drill', types: ['ear', 'number'] }],
    songs: [{ id: 'warm', must: 1 }, { id: 'song', must: 1 }, { id: 'song', skip: 1, must: 30 }, { id: 'jam', must: 1 }, { id: 'movelick' }, { id: 'groove', style: true }, { id: 'drill', types: ['ear'] }, { id: 'newlick' }],
    rest: [{ id: 'listen', must: 1 }, { id: 'drill', types: ['ear', 'number'] }],
    hands: [{ id: 'listen', must: 1 }, { id: 'drill', types: ['ear'], must: 1 }, { id: 'tlesson', must: 1 }, { id: 'watch', skills: ['theory', 'songs', 'passing', 'fills'], must: 30 }, { id: 'drill', types: ['number', 'name', 'find'] }, { id: 'listen' }]
  };

  /* more of the same kind of work, for the days you have extra time */
  const MORE = {
    speed: [{ id: 'musical', areas: ['runs'] }, { id: 'groove', style: true }, { id: 'ladder', areas: ['crossing', 'shifting'] }, { id: 'jam' }, { id: 'newlick' }],
    speed2: [{ id: 'jam' }, { id: 'musical', areas: ['runs'] }, { id: 'groove', style: true }, { id: 'newlick' }, { id: 'ladder', areas: ['shifting'] }],
    groove: [{ id: 'groove', style: true }, { id: 'jam' }, { id: 'groove', skill: 'timing' }, { id: 'newlick' }, { id: 'drill', types: ['ear'] }],
    licks: [{ id: 'groove', style: true }, { id: 'build' }, { id: 'jam' }, { id: 'newlick' }, { id: 'musical', areas: ['runs'] }, { id: 'drill', types: ['ear', 'number'] }],
    passing: [{ id: 'jam' }, { id: 'groove', skill: 'passing' }, { id: 'newlick' }, { id: 'drill' }, { id: 'musical', areas: ['runs'] }],
    songs: [{ id: 'groove', style: true }, { id: 'musical', areas: ['runs'] }, { id: 'jam' }, { id: 'newlick' }, { id: 'build' }]
  };
  /* Five minutes off after about 22 to 25 minutes of playing, as often as the session needs it.
     Watching a lesson or working through theory rests the hands too. */
  const PLAYS = ['ladder', 'lick', 'groove', 'jam', 'warm', 'song'];
  function withBreaks(items) {
    const out = []; let played = 0;
    items.forEach((it, i) => {
      out.push(it);
      if (!PLAYS.includes(it.kind)) { if (it.min >= 5) played = 0; return; }
      played += it.min;
      const left = items.slice(i + 1), more = left.filter((x) => PLAYS.includes(x.kind)).reduce((a, b) => a + b.min, 0);
      if (played >= 22 && more >= 5 && !(left[0].min >= 5 && !PLAYS.includes(left[0].kind))) { out.push({ kind: 'break', ref: 'break', min: 5, slot: 'break', pos: it.pos + 0.01 }); played = 0; }
    });
    return out;
  }

  function buildWorkout(S, today, opt) {
    opt = opt || {};
    const hands = opt.hands || (S.checkins[today] && !S.checkins[today].gone && S.checkins[today].hands) || 'fine';
    const p = planned(S, today), focus = opt.focus || p[0], minutes = opt.minutes || p[1];
    const noPlay = hands === 'sore' || hands === 'symptoms';
    const y = S.workouts[addDays(today, -1)];
    const ctx = {
      sk: skills(S), today, hands, genre: genreFor(S, today), used: new Set(opt.avoid || []), carried: 0, rnd: rng(today + focus + minutes + (opt.salt || '')),
      speedYesterday: !!(y && !y.gone && /^speed/.test(y.focus) && y.items.some((i) => i.slot === 'burst' && i.status === 'done'))
    };
    const plan = noPlay ? PLAN.hands : PLAN[focus];
    const out = [], extras = []; let total = 0;
    const keep = (opt.keep || []).slice();
    keep.forEach((k) => { ctx.used.add(k.ref); total += k.min; });
    const add = (slot, i, force) => { if (keep.some((k) => k.pos === i)) return; ctx.left = minutes - total; const it = slotItem(S, slot, ctx); if (!it) return; if (!force && total + it.min > minutes + 2) { ctx.used.delete(it.ref); return; } it.pos = i; out.push(it); total += it.min; if (!force) extras.push(it); };
    plan.forEach((s, i) => { if (s.must && s.must <= minutes) add(s, i, total < minutes || s.must === 1 && out.length < 3); });
    /* one slot aimed at the weakest thing you have actually measured */
    const weak = !noPlay && focus !== 'rest' ? weakest(ctx.sk) : null;
    if (weak && !keep.some((k) => k.slot === 'weak') && !out.some((i) => (byId[i.ref] && (byId[i.ref].skills || []).includes(weak.id)) || (DRILLS[i.ref] && DRILLS[i.ref].skills.includes(weak.id)))) {
      const it = itemFor(S, weak.id, ctx);
      if (it && total + it.min <= minutes + 5) { it.slot = 'weak'; it.pos = 0.5; it.weak = weak.id; out.push(it); total += it.min; }
    }
    plan.forEach((s, i) => { if (!(s.must && s.must <= minutes)) add(s, i, false); });
    if (!noPlay && MORE[focus]) MORE[focus].forEach((s, i) => { if (minutes - total >= 5) add(s, plan.length + i, false); });
    let items = keep.concat(out).sort((a, b) => a.pos - b.pos);
    /* breaks count as part of your time, so drop the last optional exercise if they push it over */
    const sum = (l) => l.reduce((a, b) => a + b.min, 0);
    if (!noPlay && focus !== 'rest') { const base = items; let l = base; items = withBreaks(l); while (sum(items) > minutes + 4 && extras.length) { const x = extras.pop(); l = l.filter((i) => i !== x); items = withBreaks(l); }
      /* if that left a hole, look for something shorter */
      if (MORE[focus] && minutes - sum(items) >= 6) { total = sum(items); const had = out.length; MORE[focus].forEach((s, i) => { if (minutes - total >= 5) add(s, plan.length + 10 + i, false); }); const full = withBreaks(l.concat(out.slice(had)).sort((a, b) => a.pos - b.pos)); if (sum(full) <= minutes + 4) items = full; } }
    items = items.map((it, i) => Object.assign({ status: 'todo' }, it, { k: it.k || `${it.ref}-${i}` }));
    return { id: today, d: today, focus: noPlay ? 'rest' : focus, planned: p[0], hands, minutes, genre: ctx.genre, items, total: items.reduce((a, b) => a + b.min, 0) };
  }
  /* any exercise that trains one skill */
  function itemFor(S, skill, ctx) {
    const lad = C.LADDERS.filter((x) => x.mode !== 'burst' && x.skills.includes(skill));
    if (lad.length) { const x = pick(S, lad, ctx); return x ? ladderItem(S, x, ctx, 'weak') : null; }
    if (['timing', 'groove', 'muting'].includes(skill)) { const x = pick(S, C.GROOVES.filter((g) => g.skills.includes(skill)), ctx); return x ? { kind: 'groove', ref: x.id, min: x.minutes } : null; }
    if (skill === 'fills') return slotItem(S, { id: 'newlick' }, ctx);
    if (['passing', 'lines'].includes(skill)) return slotItem(S, { id: 'build' }, ctx);
    if (skill === 'improv') return slotItem(S, { id: 'jam' }, ctx);
    if (skill === 'songs') return slotItem(S, { id: 'song' }, ctx);
    return slotItem(S, { id: 'drill', types: skill === 'ear' ? ['ear'] : skill === 'theory' ? ['interval', 'chord', 'number'] : ['name', 'find'] }, ctx);
  }
  function swapItem(S, w, k) {
    const i = w.items.findIndex((x) => x.k === k); if (i < 0) return w;
    const old = w.items[i];
    const ctx = { sk: skills(S), today: w.d, hands: w.hands, genre: w.genre, used: new Set(w.items.map((x) => x.ref)), carried: 2, rnd: rng(w.d + k + (w.swaps || 0)), speedYesterday: false, left: w.items[i].min };
    let it = null; const x = byId[old.ref];
    if (old.kind === 'ladder' && x) { const n = pick(S, C.LADDERS.filter((l) => l.area === x.area), ctx); it = n && ladderItem(S, n, ctx, old.slot); }
    else if (old.kind === 'lick') { const n = pick(S, licksOf(S), ctx); it = n && ladderItem(S, n, ctx, old.slot); }
    else if (old.kind === 'groove' && x) { const n = pick(S, C.GROOVES.filter((g) => (x.genre ? g.genre : g.skills.includes(x.skills[0]))), ctx); it = n && { kind: 'groove', ref: n.id, min: n.minutes, slot: old.slot }; }
    else if (old.kind === 'jam') { const n = pick(S, C.JAMS, ctx); it = n && { kind: 'jam', ref: n.id, min: n.minutes, slot: old.slot }; }
    else if (old.kind === 'warm') { const n = pick(S, C.WARM, ctx); it = n && { kind: 'warm', ref: n.id, min: n.minutes, slot: old.slot }; }
    else if (old.kind === 'listen') { const n = pick(S, C.LISTEN, ctx); it = n && { kind: 'listen', ref: n.id, min: n.minutes, slot: old.slot }; }
    else if (old.kind === 'drill') { const types = Object.keys(DRILLS).filter((t) => t !== old.ref); it = { kind: 'drill', ref: drillDue(S, types, ctx), min: 4, slot: old.slot }; }
    else if (old.kind === 'watch') { const sk = C.VIDEOS.find((v) => v.id === old.ref).sk; it = slotItem(Object.assign({}, S, { videos: Object.assign({}, S.videos, { [old.ref]: { watched: 1 } }) }), { id: 'watch', skills: sk }, ctx); }
    if (!it || it.ref === old.ref) return w;
    const items = w.items.slice(); items[i] = Object.assign(it, { pos: old.pos, status: 'todo', k: `${it.ref}-${i}s${(w.swaps || 0) + 1}` });
    return Object.assign({}, w, { items, swaps: (w.swaps || 0) + 1, total: items.reduce((a, b) => a + b.min, 0) });
  }

  /* ---------- words ---------- */
  const title = (it) => {
    if (it.kind === 'break') return 'Five-minute break';
    if (it.kind === 'drill') return DRILLS[it.ref].name;
    if (it.kind === 'build') return 'Build a line';
    if (it.kind === 'watch') { const v = C.VIDEOS.find((x) => x.id === it.ref); return v ? v.t : 'Watch a lesson'; }
    if (it.kind === 'song') { const st = C.STEPS.find((q) => q.id === it.step); return songOf(it.ref).title + (st ? `: ${st.name.charAt(0).toLowerCase() + st.name.slice(1)}` : ''); }
    const x = byId[it.ref]; return x ? x.name + (it.key ? ` in ${it.key}` : '') : it.ref;
  };
  let songLookup = null;
  const songOf = (id) => byId[id] || (songLookup && songLookup(id)) || { id, title: 'Your song', artist: '', genre: 'pop', lessons: [], sections: [] };

  /* a groove you had under control starts a little faster next time, inside the range that suits the style */
  const nextGrooveBpm = (x, l) => (l.rating >= 3 ? Math.max(l.bpm, Math.min(l.bpm + 4, (x.range || [0, 300])[1])) : l.bpm);
  /* Why this exercise, today. Only ever states things that are in the history. */
  function why(S, it, today) {
    const x = byId[it.ref];
    if (it.kind === 'break') return 'Put the bass down, shake your hands out, drink some water.';
    if (it.kind === 'song') { const st = C.STEPS.find((s) => s.id === it.step); return `Step ${C.STEPS.indexOf(st) + 1} of 10. ${st.do}`; }
    if (it.kind === 'watch') { const v = C.VIDEOS.find((q) => q.id === it.ref); return v ? `${C.TEACHERS[v.by].name}. ${v.d}` : ''; }
    if (it.kind === 'drill') { const rs = of(S, 'dr-' + it.ref), l = rs[rs.length - 1]; return l && l.n ? `Last time you got ${l.right} of ${l.n}.` : DRILLS[it.ref].does; }
    if (it.kind === 'build') { const p = C.PROGS.find((q) => q.nums === it.prog); return `Build your own bassline over ${p ? p.name : it.prog} and have it checked.`; }
    if (it.kind === 'plesson') return `Passing notes, lesson ${C.PASSING.indexOf(x) + 1} of ${C.PASSING.length}.`;
    if (it.kind === 'tlesson') return `Fretboard and theory, lesson ${C.THEORY.indexOf(x) + 1} of ${C.THEORY.length}.`;
    if (!x) return '';
    if (it.slot === 'movelick') return `You know this one. Now play it in ${it.key} without looking first.`;
    if (it.weak) { const l = of(S, it.ref).pop(); return `${C.SKILLS[it.weak].name} is your weakest area right now.${l && l.acc !== null && l.acc !== undefined ? ` This exercise was ${l.acc}% clean last time.` : ''}`; }
    if (it.kind === 'ladder' || it.kind === 'lick') {
      const r = records(S, it.ref);
      if (!r.n) return x.builds || x.why;
      const ago = daysBetween(r.last.d, today || day());
      const when = ago === 0 ? 'Earlier today' : ago === 1 ? 'Yesterday' : `${ago} days ago`;
      if (r.last.top) return `${when}: clean at ${r.last.top}, ${r.last.acc}% accurate. ${r.stuck ? 'Same tempo three times, so go lighter, not harder.' : `Aim for ${r.last.top + S.profile.rules.step}.`}`;
      return `${when}: ${r.last.acc}% clean. Get three in a row before you speed up.`;
    }
    const l = of(S, it.ref).pop();
    if (l && l.rating && it.kind === 'jam') return l.rating <= 2 ? 'Shaky last time. Play less, and leave more space.' : 'You had this last time. Play something you have not played over it before.';
    if (l && l.rating && l.bpm) return l.rating <= 2 ? `Shaky at ${l.bpm} last time. It starts there again. Drop lower if you need to.` : `${l.rating === 4 ? 'Ready for Sunday' : 'Solid'} at ${l.bpm} last time. Today it starts at ${nextGrooveBpm(x, l)}.`;
    return x.builds || x.job || '';
  }
  function objective(S, w) {
    if (w.hands === 'symptoms' || w.hands === 'sore') return 'Rest your hands. Train your ears and your knowledge instead.';
    if (w.focus === 'rest') return 'Nothing is required today. Recovery is part of getting faster.';
    const first = { speed: ['ladder'], speed2: ['ladder'], groove: ['groove'], licks: ['movelick', 'newlick'], passing: ['plesson', 'build'], songs: ['song'] }[w.focus] || [];
    const m = first.map((s) => w.items.find((i) => i.slot === s)).find(Boolean) || w.items.find((i) => i.slot !== 'warm') || w.items[0];
    const x = byId[m.ref];
    if (m.kind === 'ladder') { const r = records(S, m.ref); return r.clean ? `Play ${x.name} clean and relaxed at ${r.clean + S.profile.rules.step} BPM.` : `Find your comfortable tempo for ${x.name}.`; }
    if (m.slot === 'movelick') return `Play "${x.name}" in ${m.key}, from the idea, not from the tab.`;
    if (m.kind === 'lick') return `Learn "${x.name}" slowly in ${x.key}${x.mode === 'minor' ? ' minor' : ''}, then try it in ${x.moveTo[0]}.`;
    if (m.kind === 'build') return 'Build one line where every passing note has somewhere to go.';
    if (m.kind === 'plesson') return `Learn "${x.name}" and build one line that uses it.`;
    if (m.kind === 'song') { const st = C.STEPS.find((s) => s.id === m.step); return `${songOf(m.ref).title}: ${st.name.toLowerCase()}.`; }
    if (m.kind === 'groove') return `${x.name}: ${x.aim.charAt(0).toLowerCase() + x.aim.slice(1)}`;
    return x ? x.builds || '' : '';
  }

  /* What the coach says on the Today screen, most important first. */
  function advice(S, today) {
    const out = [], sk = skills(S), hist = history(S), ci = S.checkins[today];
    const hands = ci && !ci.gone ? ci.hands : null;
    const recent = live(S.checkins).filter((c) => c.hands === 'symptoms' && daysBetween(c.d, today) <= 7 && c.d <= today);
    if (hands === 'symptoms') {
      out.push({ id: 'stop', tone: 'stop', title: 'Put the bass down today', text: recent.length > 1 ? `You have reported this on ${recent.length} days in the last week. Please have a doctor or physiotherapist look at it before you play again. This app cannot tell you the cause.` : 'Burning, numbness, tingling or pain that stays with you is a reason to stop, not to push through. If it is still there in a day or two, or comes back when you play, see a doctor or physiotherapist. This app cannot tell you the cause.' });
      return out;
    }
    if (hands === 'sore') out.push({ id: 'sore', tone: 'care', title: 'No fretting today', text: 'Today is ears, theory and watching. If the soreness has not eased in a couple of days, get it looked at.' });
    else if (recent.length && !hands) out.push({ id: 'ask', tone: 'care', title: 'How are your hands now?', text: 'You reported burning, numbness or lasting pain this week. Check in below before you play.' });
    if (!hist.length) { out.push({ id: 'base', tone: 'go', title: 'Start by measuring', text: 'Four short exercises find your real starting tempos, so nothing here is guesswork. It takes about ten minutes.', act: 'baseline', label: 'Find my tempos' }); return out; }
    const yd = addDays(today, -1), yr = hist.filter((r) => r.d === yd), yw = S.workouts[yd];
    const m = missed(S, today);
    if (m) out.push({ id: 'missed', tone: 'go', title: `You missed ${FOCUS[m.focus].name.toLowerCase()}`, text: planned(S, today)[0] === 'rest' ? `It was planned for ${DAY_NAMES[weekday(m.d)]}. Today is for resting, so only if your hands are fresh.` : `It was planned for ${DAY_NAMES[weekday(m.d)]} and it matters more to you than today's session.`, act: 'focus:' + m.focus, label: 'Do it today instead' });
    /* one thing that improved, one thing that has not */
    const up = C.LADDERS.concat(C.LICKS).map((x) => ({ x, r: records(S, x.id) })).filter((o) => o.r.gain >= 3 && daysBetween(o.r.last.d, today) <= 21).sort((a, b) => b.r.gain - a.r.gain)[0];
    const weak = weakest(sk);
    if (up && weak) {
      const l = hist.filter((r) => (r.skills || []).includes(weak.id) && r.acc !== null && r.acc !== undefined).slice(-6), avg = l.length ? Math.round(l.reduce((a, r) => a + r.acc, 0) / l.length) : null;
      const wk = S.workouts[today], mine = wk && !wk.gone ? wk.items.find((i) => i.weak === weak.id) || wk.items.find((i) => byId[i.ref] && (byId[i.ref].skills || []).includes(weak.id)) : null;
      const first = up.r.sessions.find((s) => s.top).top;
      out.push({ id: 'contrast', tone: 'go', title: `${weak.name} is holding you back`, text: `"${up.x.name}" has gone from ${first} to ${first + up.r.gain} BPM. ${weak.name} is still uneven${avg === null ? '' : l.length === 1 ? `: ${avg}% clean last time` : `: ${avg}% clean across your last ${l.length} tries`}.${mine ? ` Today, "${title(mine)}" works on it.` : ''}` });
    } else if (weak) out.push({ id: 'weak', tone: 'go', title: `Give ${weak.name.toLowerCase()} some time`, text: 'It has the lowest scores of everything you have practised so far. There is an extra exercise for it in your workouts.' });
    else if (up) out.push({ id: 'up', tone: 'go', title: `"${up.x.name}" is moving`, text: `Up ${up.r.gain} BPM since you started it. Keep the hand loose and let the tempo follow.` });
    const stuck = C.LADDERS.map((x) => ({ x, r: records(S, x.id) })).filter((o) => o.r.stuck && daysBetween(o.r.last.d, today) <= 14)[0];
    if (stuck) out.push({ id: 'stuck', tone: 'go', title: `"${stuck.x.name}" has stopped at ${stuck.r.stuck}`, text: `Three sessions at the same tempo. ${stuck.x.mode === 'burst' ? 'Leave bursts for a week.' : `Try it at ${Math.round(stuck.r.stuck * 0.8)} with half the pressure, or work on bursts instead.`}` });
    /* licks learnt but not used */
    const learnt = C.LICKS.filter((l) => S.licks[l.id] && !S.licks[l.id].gone && S.licks[l.id].status === 'learnt');
    const same = {}; learnt.forEach((l) => { (same[l.concept] = same[l.concept] || []).push(l); });
    const pack = Object.entries(same).filter(([, v]) => v.length >= 2).sort((a, b) => b[1].length - a[1].length)[0];
    if (pack) { const j = C.JAMS[(fromDay(today).getDate()) % C.JAMS.length]; out.push({ id: 'use', tone: 'go', title: 'Use what you know', text: `You have learnt ${pack[1].length} licks built on ${C.CONCEPTS[pack[0]].toLowerCase()}. Today's challenge: fit one of them into "${j.name}".`, act: 'open:' + j.id, label: 'Open the backing' }); }
    if (yr.length) {
      const min = Math.round(yr.reduce((a, r) => a + (r.secs || 0), 0) / 60), done = yw && !yw.gone ? yw.items.filter((i) => i.status === 'done').length : 0;
      out.push({ id: 'yesterday', tone: 'plain', title: 'Yesterday', text: `${min < 1 ? 'Less than a minute' : min === 1 ? '1 minute' : min + ' minutes'} of practice${yw && done ? `, ${done} of ${yw.items.length} done on ${FOCUS[yw.focus].name.toLowerCase()}` : ''}.` });
    }
    return out;
  }

  /* ---------- totals ---------- */
  const secsOn = (S, d) => history(S).filter((r) => r.d === d).reduce((a, r) => a + (r.secs || 0), 0);
  function period(S, from, to) {
    const rs = history(S).filter((r) => r.d >= from && r.d <= to), n = daysBetween(from, to) + 1;
    const days = Array.from({ length: n }, (_, i) => { const d = addDays(from, i); return { d, secs: rs.filter((r) => r.d === d).reduce((a, r) => a + (r.secs || 0), 0), focus: planned(S, d)[0], done: doneOn(S, d), some: trainedOn(S, d) }; });
    const gains = C.LADDERS.concat(licksOf(S)).map((x) => {
      const before = of(S, x.id).filter((r) => r.d < from && r.top).map((r) => r.top), now = rs.filter((r) => r.ex === x.id && r.top).map((r) => r.top);
      if (!now.length) return null;
      const base = before.length ? Math.max(...before) : now[0], best = Math.max(...now);
      return { x, from: base, to: best, gain: best - base };
    }).filter((g) => g && g.gain > 0).sort((a, b) => b.gain - a.gain);
    return {
      from, to, days, secs: rs.reduce((a, r) => a + (r.secs || 0), 0), active: days.filter((d) => d.secs > 0).length, workouts: days.filter((d) => d.done).length, gains,
      licks: live(S.licks).filter((l) => l.learntOn && l.learntOn >= from && l.learntOn <= to).length,
      songs: live(S.songs).filter((s) => s.steps && s.steps.memory && day(s.steps.memory) >= from && day(s.steps.memory) <= to).length, results: rs.length
    };
  }
  const weekOf = (S, d) => period(S, monday(d), addDays(monday(d), 6));
  function monthOf(S, d) { const x = fromDay(d), a = new Date(x.getFullYear(), x.getMonth(), 1, 12), b = new Date(x.getFullYear(), x.getMonth() + 1, 0, 12); return period(S, day(a), day(b)); }

  /* Musical milestones. Each one is counted from saved results. */
  function milestones(S, today) {
    const top = (id) => records(S, id).clean || 0;
    const measured = C.LADDERS.filter((x) => records(S, x.id).clean).length;
    const best = Math.max(0, ...C.LADDERS.map((x) => records(S, x.id).gain));
    const learnt = live(S.licks).filter((l) => l.status === 'learnt').length;
    const keys = Math.max(0, ...live(S.licks).map((l) => (l.keys || []).length + (l.status === 'learnt' ? 1 : 0)));
    const lines = history(S).filter((r) => r.kind === 'build'), bestLine = Math.max(0, ...lines.map((r) => r.score || 0));
    const found = live(S.drills).filter((d) => /^find:[A-G]$/.test(d.id) && d.perfect).length;
    const styles = new Set(history(S).filter((r) => r.rating >= 3 && byId[r.ex] && byId[r.ex].genre).map((r) => byId[r.ex].genre)).size;
    const mem = live(S.songs).filter((s) => s.steps && s.steps.memory).length, own = live(S.songs).filter((s) => s.steps && s.steps.own).length;
    const month = new Set(history(S).filter((r) => daysBetween(r.d, today) < 30 && r.d <= today).map((r) => r.d)).size;
    const M = (id, name, note, now, goal) => ({ id, name, note, now: Math.min(now, goal), goal, done: now >= goal });
    return [
      M('m-base', 'Know where you stand', 'Clean tempos recorded for four exercises', measured, 4),
      M('m-ten', 'Ten faster', 'One exercise up 10 BPM, still clean', best, 10),
      M('m-80', 'Sixteenths at 80', 'Clean sixteenths on one string at 80 BPM', top('rh-alt-16'), 80),
      M('m-100', 'Sixteenths at 100', 'The same at 100 BPM', top('rh-alt-16'), 100),
      M('m-lick5', 'Five licks', 'Five licks learnt at full tempo', learnt, 5),
      M('m-keys', 'One idea, three keys', 'The same lick played in three keys', keys, 3),
      M('m-lick15', 'A real vocabulary', 'Fifteen licks learnt', learnt, 15),
      M('m-line', 'A line that works', 'A bassline of your own scoring 90 or more', bestLine, 90),
      M('m-neck', 'No more guessing', 'Every natural note found on the whole neck without a miss', found, 7),
      M('m-style', 'Four styles', 'Grooves rated solid in four different styles', styles, 4),
      M('m-song', 'From memory', 'One song played without looking', mem, 1),
      M('m-own', 'Your version', 'One song with something of your own in it', own, 1),
      M('m-month', 'A steady month', 'Practice on 12 of the last 30 days', month, 12)
    ];
  }

  /* Does a built line meet a lesson's aim? need: ['lead:2', 'chromatic:1', ...] */
  function meets(need, res) {
    const c = res.changes, n = res.notes, lead = c.filter((x) => x.type === 'half step' || x.type === 'whole step');
    const count = {
      passing: res.passing, lead: lead.length, half: c.filter((x) => x.type === 'half step').length, whole: c.filter((x) => x.type === 'whole step').length,
      above: lead.filter((x) => x.semis < 0).length, below: lead.filter((x) => x.semis > 0).length,
      diatonic: n.filter((x) => x.role === 'diatonic' && x.ok).length, chromatic: n.filter((x) => x.role === 'chromatic' && x.ok).length,
      inversion: n.filter((x) => x.i === 0 && x.ok && x.deg !== '1').length,
      run: n.filter((x, i) => x.role !== 'chord' && x.ok && n[i + 1] && n[i + 1].role !== 'chord' && n[i + 1].ok && Math.sign(n[i + 1].midi - x.midi) !== 0).length,
      enclosure: n.filter((x) => /enclosure/.test(x.msg)).length + n.filter((x, i) => { const a = n[i + 1], b = n[i + 2]; return a && b && b.i === 0 && a.bar === x.bar && Math.sign(x.midi - b.midi) === -Math.sign(a.midi - b.midi) && Math.sign(x.midi - b.midi) !== 0 && Math.abs(x.midi - b.midi) <= 2 && Math.abs(a.midi - b.midi) <= 2; }).length
    };
    const words = { passing: 'passing notes that land', lead: 'changes approached by one or two frets', half: 'half steps into a chord', whole: 'whole steps into a chord', above: 'approach from above', below: 'approach from below', diatonic: 'scale passing note', chromatic: 'chromatic passing note', inversion: 'chord starting on its 3rd or 5th', run: 'run of two passing notes', enclosure: 'enclosure' };
    const list = need.map((t) => { const [k, v] = t.split(':'); return { k, goal: +v, now: count[k] || 0, ok: (count[k] || 0) >= +v, text: `${words[k]}: ${Math.min(count[k] || 0, +v)} of ${v}` }; });
    return { ok: list.every((x) => x.ok) && res.unresolved === 0, list, clean: res.unresolved === 0 };
  }

  BC.coach = {
    DAYS, DAY_NAMES, FOCUS, SPLITS, DRILLS, makeWeek, byId, needFor, nextTempo, sumSets, history, of, levelAt, goalsOf, records, startBpm, performance, skills, weakest, strongest, userLevel,
    weekday, planned, monday, genreFor, doneOn, trainedOn, missed, licksOf, finished, buildWorkout, swapItem, title, why, objective, advice, secsOn, period, weekOf, monthOf, milestones, meets, passed, nextStep, lickKeyDue, nextGrooveBpm,
    songOf, setSongLookup: (f) => { songLookup = f; }, live
  };
})(typeof window !== 'undefined' ? window : globalThis);
