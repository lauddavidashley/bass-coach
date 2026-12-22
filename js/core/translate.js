/* Turns what a teacher writes on screen ("717654", "so la re do ti la", "D,M,SS,L,S", "G A B C")
   into notes on the neck, in any key. */
(function (root) {
  'use strict';
  const BC = root.BC = root.BC || {};
  const T = BC.theory, P = BC.phrase;
  const SYL = { do: '1', di: '#1', ra: 'b2', re: '2', ri: '#2', ma: 'b3', me: 'b3', mi: '3', fa: '4', fi: '#4', fe: '#4', so: '5', sol: '5', soh: '5', si: '#5', le: 'b6', la: '6', lah: '6', li: '#6', ta: 'b7', te: 'b7', ti: '7' };
  const LET = { d: '1', r: '2', m: '3', f: '4', s: '5', l: '6', t: '7' };

  /* Returns { kind, degs } or { error }. Degrees count from the major key. */
  function read(text) {
    const src = String(text || '').replace(/♭/g, 'b').replace(/♯/g, '#').trim();
    if (!src) return { error: 'Type the numbers, sol-fa or note names you saw.' };
    const parts = src.split(/[\s,\-–—\/|()._>:;]+/).filter(Boolean);
    if (/\d/.test(src)) {
      const degs = [];
      for (const p of parts) {
        if (!/^[1-8b#]+$/.test(p)) return { error: `I cannot read "${p}". Use 1 to 7, with # or b if needed.` };
        let rest = p; const pre = /^[b#]/.test(p);
        while (rest) { const m = (pre ? /^([b#]?)([1-8])/ : /^([1-8])([b#]?)/).exec(rest); if (!m) return { error: `I cannot read "${p}". Put # or b next to a number.` }; const n = pre ? m[2] : m[1], a = pre ? m[1] : m[2]; degs.push(a + (n === '8' ? '1' : n)); rest = rest.slice(m[0].length); }
      }
      return degs.length ? { kind: 'numbers', degs } : { error: 'I could not find any numbers from 1 to 7.' };
    }
    const low = parts.map((p) => p.toLowerCase());
    if (low.every((p) => SYL[p])) return { kind: 'sol-fa', degs: low.map((p) => SYL[p]) };
    if (parts.every((p) => /^[A-G][b#]?$/.test(p)) && parts.some((p) => /^[ABCEG]/.test(p))) return { kind: 'notes', names: parts };
    if (low.every((p) => /^[drmfslt]+$/.test(p))) return { kind: 'sol-fa letters', degs: low.join('').split('').map((c) => LET[c]) };
    // run-together syllables, like "dofadosodo"
    const joined = low.join(''), out = []; let r = joined;
    while (r) { const m = /^(sol|soh|lah|do|di|ra|re|ri|ma|me|mi|fa|fi|fe|so|si|le|la|li|ta|te|ti)/.exec(r); if (!m) break; out.push(SYL[m[0]]); r = r.slice(m[0].length); }
    if (!r && out.length) return { kind: 'sol-fa', degs: out };
    const bad = low.find((p) => !SYL[p] && !/^[drmfslt]+$/.test(p)) || low[0];
    return { error: `I cannot read "${bad}". Try numbers (7 1 7 6 5 4), sol-fa (ti do ti la so fa) or note names (E F# G).` };
  }

  /* Pick octaves so the line moves as little as possible. shift[i] moves note i by whole octaves. */
  function pitches(got, key, shift) {
    const rootPc = T.pcOf(key), pcs = got.names ? got.names.map(T.pcOf) : got.degs.map((d) => T.mod(rootPc + T.degSemis(d), 12));
    const LOW = 28, HIGH = 57, out = []; let prev = null;
    pcs.forEach((pc, i) => {
      let m;
      if (prev === null) m = LOW + T.mod(pc - 4, 12); else { m = prev + T.mod(pc - T.mod(prev, 12), 12); if (m - prev > 6) m -= 12; }
      m += 12 * ((shift && shift[i]) || 0);
      out.push(m); prev = m;
    });
    /* move the whole line into range first, so its shape survives; fold single notes only if there is no other way */
    let lo = Math.min(...out); const up = lo < LOW ? 12 * Math.ceil((LOW - lo) / 12) : 0; for (let i = 0; i < out.length; i++) out[i] += up;
    lo += up; let hi = Math.max(...out); while (hi > HIGH && lo - 12 >= LOW) { for (let i = 0; i < out.length; i++) out[i] -= 12; hi -= 12; lo -= 12; }
    for (let i = 0; i < out.length; i++) { while (out[i] > HIGH) out[i] -= 12; while (out[i] < LOW) out[i] += 12; }
    return out;
  }
  /* A plain phrase from pitches: even note lengths, last note held, padded to whole bars. */
  function toPhrase(midis, len, opt) {
    const maxFret = (opt && opt.maxFret) || 14, unit = P.durTicks(len), bar = 192;
    const ns = midis.map((m) => ({ midi: m })); P.place(ns, maxFret);
    const S = 'EADG'; let used = 0; const toks = [];
    const put = (tok) => { if (used && used % bar === 0) toks.push('|'); toks.push(tok); };
    ns.forEach((n) => { put(`${S[n.s]}${n.f}/${len}`); used += unit; });
    let left = (bar - (used % bar)) % bar;
    for (const [l, t] of [['2', 96], ['4', 48], ['8', 24], ['16', 12]]) while (left >= t) { put(`r/${l}`); used += t; left -= t; }
    return P.parse(toks.join(' '));
  }
  BC.translate = { read, pitches, toPhrase };
})(typeof window !== 'undefined' ? window : globalThis);
