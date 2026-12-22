/* Phrases: a small text notation for bass parts, and everything derived from it.
   One source feeds the tab, the fretboard, the sound and the note explanations,
   so what you see is always what you hear.

   Notation, one token per note, bars split by "|":
     A3/8      A string, 3rd fret, eighth note        E0/4   open E, quarter note
     A3/8.     dotted      A3/8t  triplet             A3/4+16  tied lengths added together
     A3/8=2    left-hand finger 2                     A3/8*4   repeat four times
     A5h/16    hammer-on   A3p/16 pull-off            A2s/16   slide into it
     A3-/8     short       A3^/8  accent              Ax/16    dead note
     r/4       rest        ~/4    hold the last note  [G7]     chord from here on          */
(function (root) {
  'use strict';
  const BC = root.BC = root.BC || {};
  const T = BC.theory;
  const Q = 48; // ticks in a quarter note
  const SI = { E: 0, A: 1, D: 2, G: 3 };

  function durTicks(txt) {
    return txt.split('+').reduce((sum, part) => {
      const m = /^(1|2|4|8|16|32)(t?)(\.?)$/.exec(part);
      if (!m) throw new Error('Bad note length: ' + txt);
      let t = (Q * 4) / +m[1];
      if (m[2]) t = (t * 2) / 3;
      if (m[3]) t *= 1.5;
      return sum + t;
    }, 0);
  }

  function parse(src, opts) {
    const ts = (opts && opts.ts) || [4, 4];
    const barTicks = (ts[0] * Q * 4) / ts[1];
    const bars = [], events = [];
    let chord = (opts && opts.chord) || null, t = 0;
    src.trim().split('|').map((b) => b.trim()).filter(Boolean).forEach((txt, bi) => {
      const start = bi * barTicks;
      t = start;
      const bar = { i: bi, start, chords: [], first: events.length, n: 0 };
      if (chord) bar.chords.push({ t: start, name: chord, carried: true });
      for (const tok of txt.split(/\s+/)) {
        const cm = /^\[(.+)\]$/.exec(tok);
        if (cm) {
          chord = cm[1]; T.parseChord(chord);
          if (bar.chords.length && bar.chords[bar.chords.length - 1].t === t) bar.chords.pop();
          bar.chords.push({ t, name: chord });
          continue;
        }
        const m = /^(?:(r|~)|([EADG])(\d{1,2}|x)([hps]?)([-^]*))\/([0-9t.+]+)(?:=([0-4]))?(?:\*(\d+))?$/.exec(tok);
        if (!m) throw new Error(`Bad token "${tok}" in bar ${bi + 1}`);
        const dur = durTicks(m[6]);
        for (let k = 0; k < (+m[8] || 1); k++) {
          const e = { i: events.length, bar: bi, t, dur, len: m[6], chord };
          if (m[1]) e.k = m[1] === 'r' ? 'r' : '~';
          else {
            e.k = m[3] === 'x' ? 'x' : 'n';
            e.s = SI[m[2]];
            if (e.k === 'n') { e.f = +m[3]; e.midi = T.midiAt(e.s, e.f); }
            if (m[4]) e.tech = m[4];
            if (m[5].includes('-')) e.short = true;
            if (m[5].includes('^')) e.accent = true;
            if (m[7] !== undefined) e.fing = +m[7]; else if (e.f === 0) e.fing = 0;
          }
          events.push(e); bar.n++;
          t += dur;
        }
      }
      if (Math.abs(t - start - barTicks) > 0.001) throw new Error(`Bar ${bi + 1} adds up to ${(t - start) / Q} beats, not ${barTicks / Q}`);
      bars.push(bar);
    });
    const p = { ts, barTicks, bars, events, ticks: bars.length * barTicks };
    if (!(opts && opts.keepFingers)) fillFingers(p);
    return p;
  }

  /* Left-hand fingers, one finger per fret, moving the hand as little as possible.
     Fingers written in the source are kept. */
  function fillFingers(p) {
    const ns = p.events.filter((e) => e.k === 'n' && e.f > 0);
    if (!ns.length || ns.every((e) => e.fing)) return p;
    let layer = [1, 2, 3, 4].map((fg) => cell(ns[0], fg, null));
    for (let i = 1; i < ns.length; i++) {
      const prev = layer;
      layer = [1, 2, 3, 4].map((fg) => {
        let best = null;
        for (const pr of prev) {
          if (!pr) continue;
          const c = cell(ns[i], fg, pr);
          if (c && (!best || c.cost < best.cost)) best = c;
        }
        return best;
      });
    }
    let end = layer.filter(Boolean).sort((a, b) => a.cost - b.cost)[0];
    for (let i = ns.length - 1; i >= 0 && end; i--) { ns[i].fing = end.fg; end = end.from; }
    return p;
    function cell(e, fg, from) {
      const pos = e.f - fg + 1;
      if (pos < 1 || (e.fing && e.fing !== fg)) return null;
      let cost = fg === 4 ? 0.08 : fg === 3 ? 0.04 : 0;
      if (from) {
        cost += from.cost + Math.abs(pos - from.pos);
        if (from.fg === fg && from.e.s !== e.s && from.e.f === e.f) cost += 0.15;
      }
      return { e, fg, pos, cost, from };
    }
  }

  /* Index and middle, strictly in turn. Hammer-ons, pull-offs and slides are not plucked. */
  function plucks(p, lead) {
    let turn = lead === 'm' ? 1 : 0;
    return p.events.map((e) => {
      if (e.k === 'r') { turn = lead === 'm' ? 1 : 0; return ''; } // after a rest the hand starts fresh
      if (e.k === '~' || e.tech) return '';
      return (turn++ % 2) === 0 ? 'i' : 'm';
    });
  }

  function clone(p) {
    return { ts: p.ts, barTicks: p.barTicks, ticks: p.ticks, bars: p.bars.map((b) => ({ ...b, chords: b.chords.map((c) => ({ ...c })) })), events: p.events.map((e) => ({ ...e })) };
  }

  function moveChord(name, semis, toKey) {
    const c = T.parseChord(name);
    const mv = (n) => T.nameInKey(T.pcOf(n) + semis, toKey, 'major', 0);
    return mv(c.root) + c.q + (c.bass ? '/' + mv(c.bass) : '');
  }

  /* Move a phrase to another key. Keeps the same shape when it fits on the neck,
     otherwise finds a new, close-together fingering. */
  function transpose(p, semis, opts) {
    const maxFret = (opts && opts.maxFret) || 15, toKey = opts && opts.toKey;
    const q = clone(p);
    if (!semis) return q;
    q.events.forEach((e) => { if (e.chord) e.chord = moveChord(e.chord, semis, toKey); });
    q.bars.forEach((b) => b.chords.forEach((c) => { c.name = moveChord(c.name, semis, toKey); }));
    const ns = q.events.filter((e) => e.k === 'n');
    const shifts = [semis, semis > 0 ? semis - 12 : semis + 12].sort((a, b) => Math.abs(a) - Math.abs(b));
    for (const s of shifts) {
      if (ns.every((e) => e.f + s >= 0 && e.f + s <= maxFret)) {
        const hadOpen = ns.some((e) => e.f === 0), getsOpen = ns.some((e) => e.f + s === 0);
        ns.forEach((e) => { e.f += s; e.midi += s; if (hadOpen || getsOpen) delete e.fing; if (e.f === 0) e.fing = 0; });
        if (hadOpen || getsOpen) fillFingers(q);
        return q;
      }
    }
    const lo = Math.min(...ns.map((e) => e.midi)), hi = Math.max(...ns.map((e) => e.midi));
    const fits = shifts.filter((s) => lo + s >= 28 && hi + s <= T.midiAt(3, maxFret));
    const s = fits.length ? fits[0] : semis;
    ns.forEach((e) => { e.midi += s; delete e.fing; });
    placeNotes(ns, maxFret);
    fillFingers(q);
    return q;
  }

  /* Choose a string and fret for each pitch so the hand travels as little as possible. */
  function placeNotes(ns, maxFret) {
    const opt = (m) => { const o = []; for (let s = 0; s < 4; s++) { const f = m - T.STRINGS[s].m; if (f >= 0 && f <= maxFret) o.push({ s, f }); } return o; };
    let layer = opt(ns[0].midi).map((o) => ({ ...o, cost: o.f * 0.02, from: null }));
    const rows = [layer];
    for (let i = 1; i < ns.length; i++) {
      layer = opt(ns[i].midi).map((o) => {
        let best = null;
        for (const pr of rows[i - 1]) {
          const reach = o.f === 0 || pr.f === 0 ? 0.6 : Math.max(0, Math.abs(o.f - pr.f) - 2) * 1.2 + Math.abs(o.f - pr.f) * 0.15;
          const c = pr.cost + reach + Math.abs(o.s - pr.s) * 0.35 + o.f * 0.02;
          if (!best || c < best.cost) best = { ...o, cost: c, from: pr };
        }
        return best;
      });
      rows.push(layer);
    }
    let end = rows[rows.length - 1].slice().sort((a, b) => a.cost - b.cost)[0];
    for (let i = ns.length - 1; i >= 0; i--) { ns[i].s = end.s; ns[i].f = end.f; if (end.f === 0) ns[i].fing = 0; end = end.from; }
  }

  /* What each note is doing against the chord under it. */
  function explain(p, key, mode) {
    const ns = p.events.filter((e) => e.k === 'n');
    const keyPcs = key ? T.scalePcs(key, mode || 'major') : null, home = key ? T.pcOf(key) : null;
    return ns.map((e, k) => {
      const nx = ns[k + 1];
      const c = e.chord ? T.parseChord(e.chord) : null;
      const dir = nx ? Math.sign(nx.midi - e.midi) : 0;
      const o = { i: e.i, midi: e.midi, name: T.nameInKey(e.midi, key, mode, dir), chord: e.chord, deg: '', role: '' };
      if (c) {
        o.deg = T.degreeIn(e.midi, c.pc);
        const ti = c.pcs.indexOf(T.mod(e.midi, 12));
        if (ti >= 0) { o.role = 'chord'; o.name = c.notes[ti]; }
        else o.role = !keyPcs || keyPcs.includes(T.mod(e.midi, 12)) ? 'scale' : 'chromatic';
        if (nx && nx.chord !== e.chord) {
          const d = nx.midi - e.midi, nc = T.parseChord(nx.chord);
          const ni = nc.pcs.indexOf(T.mod(nx.midi, 12));
          if (ni >= 0 && Math.abs(d) >= 1 && Math.abs(d) <= 2) o.into = { chord: nc.name, deg: nc.degs[ni], note: nc.notes[ni], semis: d };
        }
      } else if (keyPcs) { // no chord written, so count from the key
        o.deg = T.degreeIn(e.midi, home);
        o.role = keyPcs.includes(T.mod(e.midi, 12)) ? 'home' : 'chromatic';
      }
      return o;
    });
  }

  /* Plain-text tab, for copying into notes. */
  function toText(p) {
    const lines = ['', '', '', ''];
    p.bars.forEach((b) => {
      const evs = p.events.slice(b.first, b.first + b.n);
      evs.forEach((e) => {
        const w = Math.max(2, Math.round(e.dur / (Q / 4)) + 1);
        for (let s = 0; s < 4; s++) {
          const mark = e.s === s && (e.k === 'n' || e.k === 'x') ? (e.k === 'x' ? 'x' : (e.tech === 'h' ? 'h' : e.tech === 'p' ? 'p' : e.tech === 's' ? '/' : '') + e.f) : '';
          lines[s] += mark + '-'.repeat(Math.max(1, w - mark.length));
        }
      });
      for (let s = 0; s < 4; s++) lines[s] += '|';
    });
    return [3, 2, 1, 0].map((s) => T.STRINGS[s].n + '|' + lines[s]).join('\n');
  }

  const beatTicks = (ts) => (ts[1] === 8 && ts[0] % 3 === 0 ? Q * 1.5 : (Q * 4) / ts[1]);

  BC.phrase = { Q, parse, place: placeNotes, plucks, transpose, explain, toText, clone, fillFingers, beatTicks, durTicks, moveChord };
})(typeof window !== 'undefined' ? window : globalThis);
