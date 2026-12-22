/* Music theory: note names, scales, chords, the fretboard, progressions,
   and the checker that judges a bassline built by the player.
   Pure functions only. No DOM, no storage. */
(function (root) {
  'use strict';
  const BC = root.BC = root.BC || {};

  const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const MAJOR = [0, 2, 4, 5, 7, 9, 11];
  const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  const DEG = ['1', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7'];
  const DEG_NAME = {
    '1': 'root', 'b2': 'flat 2nd', '2': '2nd', 'b3': 'minor 3rd', '3': 'major 3rd', '4': '4th', '#4': 'sharp 4th',
    'b5': 'flat 5th', '5': '5th', 'b6': 'minor 6th', '6': 'major 6th', 'b7': 'minor 7th', '7': 'major 7th'
  };

  /* Four-string bass, standard tuning. Index 0 is the thickest string. */
  const STRINGS = [{ n: 'E', m: 28 }, { n: 'A', m: 33 }, { n: 'D', m: 38 }, { n: 'G', m: 43 }];

  const mod = (a, n) => ((a % n) + n) % n;

  function pcOf(name) {
    const m = /^([A-G])(##|bb|#|b)?$/.exec(name);
    if (!m) throw new Error('Not a note name: ' + name);
    let p = LETTER_PC[m[1]];
    for (const c of (m[2] || '')) p += c === '#' ? 1 : -1;
    return mod(p, 12);
  }

  const parseDeg = (d) => {
    const m = /^([#b]*)([1-7])$/.exec(d);
    if (!m) throw new Error('Not a scale degree: ' + d);
    let a = 0;
    for (const c of m[1]) a += c === '#' ? 1 : -1;
    return { acc: a, num: +m[2] };
  };
  const degSemis = (d) => { const p = parseDeg(d); return mod(MAJOR[p.num - 1] + p.acc, 12); };

  /* Spell a degree above a root with the correct letter: the major 3rd of D is F#, never Gb. */
  function noteFromDegree(rootName, deg) {
    const p = parseDeg(deg);
    const letter = LETTERS[(LETTERS.indexOf(rootName[0]) + p.num - 1) % 7];
    const target = mod(pcOf(rootName) + MAJOR[p.num - 1] + p.acc, 12);
    let diff = mod(target - LETTER_PC[letter], 12);
    if (diff > 6) diff -= 12;
    if (diff === 0) return letter;
    if (diff === 1) return letter + '#';
    if (diff === -1) return letter + 'b';
    return (p.acc < 0 ? FLAT : SHARP)[target]; // double accidentals read badly, so use the plain name
  }

  const SCALES = {
    major: { name: 'Major', degs: '1 2 3 4 5 6 7' },
    minor: { name: 'Natural minor', degs: '1 2 b3 4 5 b6 b7' },
    majPent: { name: 'Major pentatonic', degs: '1 2 3 5 6' },
    minPent: { name: 'Minor pentatonic', degs: '1 b3 4 5 b7' },
    blues: { name: 'Blues', degs: '1 b3 4 b5 5 b7' },
    dorian: { name: 'Dorian', degs: '1 2 b3 4 5 6 b7' },
    mixolydian: { name: 'Mixolydian', degs: '1 2 3 4 5 6 b7' },
    lydian: { name: 'Lydian', degs: '1 2 3 #4 5 6 7' },
    phrygian: { name: 'Phrygian', degs: '1 b2 b3 4 5 b6 b7' },
    locrian: { name: 'Locrian', degs: '1 b2 b3 4 b5 b6 b7' }
  };
  const CHORDS = {
    '': { name: 'major', degs: '1 3 5' },
    m: { name: 'minor', degs: '1 b3 5' },
    '7': { name: 'dominant 7th', degs: '1 3 5 b7' },
    maj7: { name: 'major 7th', degs: '1 3 5 7' },
    m7: { name: 'minor 7th', degs: '1 b3 5 b7' },
    dim: { name: 'diminished', degs: '1 b3 b5' },
    m7b5: { name: 'half-diminished', degs: '1 b3 b5 b7' }
  };
  for (const s of Object.values(SCALES)) { s.list = s.degs.split(' '); s.semis = s.list.map(degSemis); }
  for (const c of Object.values(CHORDS)) { c.list = c.degs.split(' '); c.semis = c.list.map(degSemis); }

  function parseChord(name) {
    const m = /^([A-G](?:#|b)?)(maj7|m7b5|m7|dim|m|7)?(?:\/([A-G](?:#|b)?))?$/.exec(name);
    if (!m) throw new Error('Not a chord name: ' + name);
    const q = m[2] || '', def = CHORDS[q];
    return {
      name, root: m[1], q, quality: def.name, pc: pcOf(m[1]), bass: m[3] || null,
      degs: def.list, semis: def.semis,
      pcs: def.semis.map((s) => mod(pcOf(m[1]) + s, 12)),
      notes: def.list.map((d) => noteFromDegree(m[1], d)),
      minor: def.semis.includes(3)
    };
  }

  const scaleNotes = (rootName, id) => SCALES[id].list.map((d) => noteFromDegree(rootName, d));
  const scalePcs = (rootName, id) => SCALES[id].semis.map((s) => mod(pcOf(rootName) + s, 12));

  /* ---- keys and the number system ---- */
  const KEYS = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'F', 'Bb', 'Eb', 'Ab', 'Db'];
  const MINOR_KEYS = ['A', 'E', 'B', 'F#', 'C#', 'D', 'G', 'C', 'F', 'Bb'];
  const DIATONIC = { 1: '', 2: 'm', 3: 'm', 4: '', 5: '', 6: 'm', 7: 'dim' };

  function progression(key, nums) {
    return nums.split(/[\s-]+/).filter(Boolean).map((tok) => {
      const m = /^([b#]?)([1-7])(maj7|m7b5|m7|dim|m|7)?(?:\/([b#]?[1-7]))?$/.exec(tok);
      if (!m) throw new Error('Not a chord number: ' + tok);
      const q = m[3] !== undefined ? m[3] : (m[1] ? '' : DIATONIC[m[2]]);
      const bass = m[4] ? '/' + noteFromDegree(key, m[4]) : '';
      return noteFromDegree(key, m[1] + m[2]) + q + bass;
    });
  }

  /* ---- fretboard ---- */
  const midiAt = (s, f) => STRINGS[s].m + f;
  const freq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

  function positionsOf(pc, maxFret, minFret) {
    const out = [];
    for (let s = 0; s < 4; s++) for (let f = minFret || 0; f <= maxFret; f++) if (mod(midiAt(s, f), 12) === pc) out.push({ s, f });
    return out;
  }

  function nameOf(midiOrPc, flats) { return (flats ? FLAT : SHARP)[mod(midiOrPc, 12)]; }

  /* Name a pitch the way it would be written in a key. Notes outside the key
     are written as sharps when the line rises and flats when it falls. */
  function nameInKey(midi, key, mode, dir) {
    const pc = mod(midi, 12);
    if (key) {
      const names = scaleNotes(key, mode || 'major');
      for (const n of names) if (pcOf(n) === pc) return n;
    }
    if (dir > 0) return SHARP[pc];
    if (dir < 0) return FLAT[pc];
    const flatKey = key && /b|^F$/.test(key);
    return (flatKey ? FLAT : SHARP)[pc];
  }

  const degreeIn = (midi, rootPc) => DEG[mod(midi - rootPc, 12)];
  const degName = (d) => DEG_NAME[d] || d;
  const isChordTone = (midi, chord) => chord.pcs.includes(mod(midi, 12));

  /* ---- the line checker ----
     bars: [{ chord: 'E', notes: [midi|null, ...] }] with the same number of equal slots in each bar.
     The bars loop, so the last bar is also judged on how it returns to the first. */
  function checkLine(input) {
    const key = input.key, mode = input.mode || 'major', loop = input.loop !== false;
    const per = input.bars[0].notes.length;
    const keyPcs = scalePcs(key, mode);
    const flat = [];
    input.bars.forEach((b, bi) => {
      const chord = parseChord(b.chord);
      b.notes.forEach((m, i) => { if (m !== null && m !== undefined) flat.push({ bar: bi, i, midi: m, chord, tone: isChordTone(m, chord), inKey: keyPcs.includes(mod(m, 12)) }); });
    });
    const notes = [], changes = [];
    let score = 100, passing = 0, unresolved = 0;
    const nm = (n, dir) => nameInKey(n.midi, key, mode, dir);
    const strong = (i) => i === 0 || (per % 2 === 0 && i === per / 2);
    const nextOf = (k) => (k + 1 < flat.length ? flat[k + 1] : (loop ? flat[0] : null));

    flat.forEach((n, k) => {
      const nx = nextOf(k), pv = k > 0 ? flat[k - 1] : null;
      const step = nx ? nx.midi - n.midi : 0;
      const dir = Math.sign(step);
      const deg = degreeIn(n.midi, n.chord.pc);
      const out = { bar: n.bar, i: n.i, midi: n.midi, name: nm(n, dir), deg, ok: true, role: 'chord', msg: '' };
      if (n.i === 0) {
        if (n.tone) {
          out.msg = deg === '1' ? `Root of ${n.chord.name}. The chord is clear.` : `The ${degName(deg)} of ${n.chord.name} on beat 1. That is an inversion: it works when the line is on its way somewhere.`;
        } else {
          out.ok = false; out.role = 'clash'; score -= 20;
          out.msg = `${out.name} is not in ${n.chord.name}. Beat 1 should name the chord: use ${n.chord.notes.join(', ')}.`;
        }
      } else if (n.tone) {
        out.msg = `The ${degName(deg)} of ${n.chord.name}.`;
      } else {
        out.role = n.inKey ? 'diatonic' : 'chromatic';
        const kind = n.inKey ? 'from the scale' : 'chromatic';
        const abs = Math.abs(step);
        const landing = nx && nx.tone;
        const nn = nx && nextOf(k + 1 < flat.length ? k + 1 : 0);
        const run = nx && !nx.tone && abs >= 1 && abs <= 2 && nn && nn.tone && Math.abs(nn.midi - nx.midi) <= 2 && nn.midi !== nx.midi;
        const enclose = nx && nn && nn.tone && abs >= 2 && abs <= 4 &&
          Math.sign(nn.midi - n.midi) !== Math.sign(nn.midi - nx.midi) && Math.abs(nn.midi - n.midi) <= 2 && Math.abs(nn.midi - nx.midi) <= 2;
        const repeat = nx && nx.midi === n.midi;
        if (landing && abs >= 1 && abs <= 2) {
          passing++;
          const lands = `${nameInKey(nx.midi, key, mode, dir)}, the ${degName(degreeIn(nx.midi, nx.chord.pc))} of ${nx.chord.name}`;
          out.msg = abs === 1
            ? `A ${kind} note a half step ${step > 0 ? 'below' : 'above'} ${lands}. Strong pull, and it lands.`
            : `A ${kind} note a whole step ${step > 0 ? 'below' : 'above'} ${lands}. Smooth, and it lands.`;
          if (!n.inKey && abs === 2) { score -= 6; out.msg = `${out.name} is outside the key and moves a whole step to ${nameInKey(nx.midi, key, mode, dir)}. A half step would pull harder.`; }
        } else if (run) {
          passing++;
          out.msg = `Part of a run ${step > 0 ? 'up' : 'down'} to ${nameInKey(nn.midi, key, mode, dir)}. It keeps moving by step, so it works.`;
        } else if (enclose) {
          passing++;
          out.msg = `One side of an enclosure: you play above and below ${nameInKey(nn.midi, key, mode, 0)}, then land on it.`;
        } else {
          out.ok = false; unresolved++; score -= 15;
          out.msg = repeat ? `${out.name} is not in ${n.chord.name} and it repeats instead of moving. Let it step to a chord note.`
            : nx ? `${out.name} is not in ${n.chord.name} and it jumps to ${nameInKey(nx.midi, key, mode, dir)}. A passing note should move by one or two frets into a chord note.`
              : `${out.name} is left hanging. Move it by one or two frets into a chord note.`;
        }
        if (out.ok && strong(n.i) && !n.inKey) { score -= 4; out.msg += ' It sits on a strong beat, so it will stand out. Try it on beat 2 or 4.'; }
      }
      if (pv && Math.abs(n.midi - pv.midi) > 12) { score -= 5; out.msg += ' That is more than an octave from the note before it.'; }
      notes.push(out);
    });

    /* how each bar hands over to the next */
    for (let b = 0; b < input.bars.length; b++) {
      const nb = b + 1 < input.bars.length ? b + 1 : (loop ? 0 : -1);
      if (nb < 0) break;
      const last = flat.filter((n) => n.bar === b).pop(), first = flat.find((n) => n.bar === nb && n.i === 0);
      if (!last || !first) continue;
      if (last.chord.name === first.chord.name && last.midi === first.midi) continue;
      const d = first.midi - last.midi, a = Math.abs(d);
      const to = `${nameInKey(first.midi, key, mode, Math.sign(d))} (${first.chord.name})`;
      const c = { bar: b, to: nb, semis: d, ok: true, type: '', msg: '' };
      const isFifth = mod(last.midi - first.chord.pc, 12) === 7 && mod(first.midi, 12) === first.chord.pc;
      if (a === 0) { c.type = 'held'; c.msg = `You are already on ${to}. Clear, but there is no movement into it.`; score -= 3; }
      else if (a === 1) { c.type = 'half step'; c.msg = `Half step ${d > 0 ? 'up' : 'down'} into ${to}. The strongest approach there is.`; }
      else if (a === 2) { c.type = 'whole step'; c.msg = `Whole step ${d > 0 ? 'up' : 'down'} into ${to}. Smooth.`; }
      else if (isFifth) { c.type = 'fifth'; c.msg = `From the 5th into ${to}. A solid, classic move.`; }
      else { c.type = 'leap'; c.ok = false; c.msg = `You jump ${a} frets' worth into ${to}. Try ${suggestApproach(first.midi, key, mode).map((s) => s.name).slice(0, 2).join(' or ')} just before it.`; score -= 8; }
      changes.push(c);
    }

    const complete = flat.length === input.bars.length * per;
    const rootsOnly = passing === 0;
    if (rootsOnly) score = Math.min(score, 60);
    score = Math.max(0, Math.min(100, Math.round(score)));
    let verdict;
    if (!complete && flat.length < input.bars.length * Math.min(per, 2)) verdict = 'Add more notes, then check it again.';
    else if (score >= 90) verdict = 'This line works. Every passing note has somewhere to go.';
    else if (score >= 75) verdict = 'Good line. One or two spots could pull harder.';
    else if (rootsOnly && unresolved === 0) verdict = 'Safe, but nothing passes yet. Put a note on beat 4 that is one or two frets from the next root.';
    else verdict = 'The idea is there, but some notes do not resolve. Fix the ones marked below.';
    return { score, pass: score >= 75, verdict, notes, changes, passing, unresolved, complete };
  }

  /* Good notes to play just before a target, best first. */
  function suggestApproach(targetMidi, key, mode) {
    const pcs = scalePcs(key, mode || 'major');
    const out = [];
    for (const [d, w] of [[-1, 0], [1, 1], [-2, 2], [2, 3]]) {
      const m = targetMidi + d;
      if (m < 28) continue;
      const inKey = pcs.includes(mod(m, 12));
      if (Math.abs(d) === 2 && !inKey) continue;
      out.push({ midi: m, name: nameInKey(m, key, mode, -d), inKey, semis: d, w });
    }
    return out.sort((a, b) => a.w - b.w);
  }

  BC.theory = {
    LETTERS, SHARP, FLAT, DEG, STRINGS, SCALES, CHORDS, KEYS, MINOR_KEYS, mod, pcOf, degSemis, noteFromDegree, parseChord,
    scaleNotes, scalePcs, progression, midiAt, freq, positionsOf, nameOf, nameInKey, degreeIn, degName, isChordTone,
    checkLine, suggestApproach
  };
})(typeof window !== 'undefined' ? window : globalThis);
