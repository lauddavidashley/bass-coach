/* Runs inside a real browser page and measures the sound the app makes. Used by browser.test.mjs. */
window.audioChecks = async function () {
  const A = BC.audio, P = BC.phrase, out = {};
  /* start of each sound: the first sample that rises after 25 ms of quiet */
  const onsets = (buf, floor = 0.004) => { const d = buf.getChannelData(0), sr = buf.sampleRate, hold = Math.floor(sr * 0.025), list = []; let quiet = hold; for (let i = 0; i < d.length; i++) { if (Math.abs(d[i]) > floor) { if (quiet >= hold) list.push(i / sr); quiet = 0; } else quiet++; } return list; };
  const gaps = (l) => l.slice(1).map((x, i) => x - l[i]);
  const worst = (l, want) => Math.max(...l.map((x) => Math.abs(x - want))) * 1000;

  // 1. steady clicks at several tempos
  out.click = {};
  for (const bpm of [40, 60, 97, 120, 183, 240]) { const r = await A.renderOffline({ bpm, ts: [4, 4], sub: 1 }, 9), o = onsets(r.buffer); out.click[bpm] = { n: o.length, worstMs: +worst(gaps(o), 60 / bpm).toFixed(3) }; }
  // 2. subdivisions land exactly between beats
  out.sub = {};
  for (const sub of [2, 3, 4]) { const r = await A.renderOffline({ bpm: 80, ts: [4, 4], sub }, 7), o = onsets(r.buffer); out.sub[sub] = { n: o.length, worstMs: +worst(gaps(o), 60 / 80 / sub).toFixed(3) }; }
  // 3. compound time counts the dotted beat
  { const r = await A.renderOffline({ bpm: 60, ts: [12, 8], sub: 1 }, 9), o = onsets(r.buffer); out.compound = { n: o.length, worstMs: +worst(gaps(o), 1).toFixed(3) }; }
  // 4. the click drops out for whole bars
  { const r = await A.renderOffline({ bpm: 120, ts: [4, 4], sub: 1, gap: { on: 1, off: 1 } }, 8.05), o = onsets(r.buffer).map((x) => Math.floor((x - 0.099) / 0.5)); out.gap = o; }
  // 5. count-in, then the written notes in time
  { const p = P.parse('E5/8 E7/8 A5/8 A7/8 D5/8 D7/8 G5/8 G7/8'); const r = await A.renderOffline({ bpm: 100, phrase: p, click: false, notes: true, countIn: 1, loops: 1 }, 6), o = onsets(r.buffer, 0.012); out.phraseFirst = +(o[4] - o[0]).toFixed(4); out.phraseCount = o.length; }
  { const p = P.parse('E5-/8 E7-/8 A5-/8 A7-/8 D5-/8 D7-/8 G5-/8 G7-/8'); const r = await A.renderOffline({ bpm: 100, phrase: p, click: false, notes: true, countIn: 0, loops: 1 }, 3.5), o = onsets(r.buffer, 0.012); out.shortNotes = o.map((x) => +(x - o[0]).toFixed(4)); }
  // 6. every open string and fretted note is in tune
  const pitch = (m) => { const b = A.pluckBuffer(new OfflineAudioContext(1, 128, 44100), m), d = b.getChannelData(0), sr = 44100, f = 440 * Math.pow(2, (m - 69) / 12), T0 = sr / f, st = Math.floor(sr * 0.35), n = Math.floor(sr * 0.5); let best = -2, at = T0; const corr = (lag) => { let s = 0, a = 0, c = 0; const L = Math.floor(lag), fr = lag - L; for (let i = st; i < st + n; i += 2) { const y = d[i + L] * (1 - fr) + d[i + L + 1] * fr; s += d[i] * y; a += d[i] * d[i]; c += y * y; } return s / Math.sqrt(a * c); }; const k = Math.max(1, Math.floor(sr * 0.1 / T0)); for (let q = -0.012; q <= 0.012; q += 0.0004) { const lag = T0 * k * (1 + q), v = corr(lag); if (v > best) { best = v; at = lag / k; } } return 1200 * Math.log2(T0 / at); };
  out.cents = {}; for (const m of [28, 33, 38, 43, 45, 50, 55, 60, 63]) out.cents[m] = +pitch(m).toFixed(1);
  // 7. every drum loop and the chords make sound, and nothing clips
  out.drums = {}; for (const id of Object.keys(A.DRUMS)) { const r = await A.renderOffline({ bpm: 100, ts: id === 'twelve' ? [12, 8] : [4, 4], drums: id, click: false, chords: ['G', 'D', 'Em', 'C'], pad: true }, 5), d = r.buffer.getChannelData(0); let pk = 0; for (let i = 0; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i])); out.drums[id] = +pk.toFixed(2); }
  { const p = P.parse('E0/8*8'); const r = await A.renderOffline({ bpm: 120, phrase: p, drums: 'funk', notes: true, sub: 1 }, 5), d = r.buffer.getChannelData(0); let pk = 0; for (let i = 0; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i])); out.full = +pk.toFixed(2); }
  // 8. the click has no note of its own: compare it with itself at every musical pitch. 1 is a pure note
  out.noteLike = {}; const was = A.clickSound();
  for (const id of Object.keys(A.CLICKS)) { A.setClick(id); const r = await A.renderOffline({ bpm: 60, ts: [4, 4], sub: 1 }, 1.6), d = r.buffer.getChannelData(0), sr = r.buffer.sampleRate; let s = 0; while (Math.abs(d[s]) < 0.01) s++; const N = Math.floor(sr * 0.03); let best = 0; for (let lag = Math.floor(sr / 5000); lag < sr / 150; lag++) { let a = 0, e = 0; for (let i = s; i < s + N; i++) { a += d[i] * d[i + lag]; e += d[i] * d[i]; } best = Math.max(best, a / e); } out.noteLike[id] = +best.toFixed(2); }
  A.setClick(was);
  return out;
};
