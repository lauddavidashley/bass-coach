/* Sound: metronome, plucked-bass synth, simple drum loops and chord pads, all on one clock.
   Everything is scheduled ahead of time on the audio clock, so timing does not depend
   on how busy the screen is. Tempo can change while it plays. */
(function (root) {
  'use strict';
  const BC = root.BC = root.BC || {};
  const Q = 48;
  let ctx = null, master, clickBus, bassBus, drumBus, padBus, noise;
  const cache = new Map();
  const vol = { click: 0.8, bass: 0.9, drums: 0.7, pad: 0.5 };

  function ensure() {
    if (ctx) return ctx;
    const AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC({ latencyHint: 'interactive' });
    try { if (root.navigator && root.navigator.audioSession) root.navigator.audioSession.type = 'playback'; } catch (e) { /* older iPhones: the ring switch still mutes it */ }
    build(ctx);
    return ctx;
  }
  function build(c) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -10; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.12;
    master = c.createGain(); master.gain.value = 0.9; master.connect(comp);
    // last in line: straight up to 0.7, then a gentle ceiling just under full scale, so loud mixes never crackle
    const half = c.createGain(), lim = c.createWaveShaper(), lc = new Float32Array(2049);
    for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 2, a = Math.abs(x); lc[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.27 * Math.tanh((a - 0.7) / 0.27)); }
    half.gain.value = 0.46; lim.curve = lc; comp.connect(half); half.connect(lim); lim.connect(c.destination);
    const bus = (k) => { const g = c.createGain(); g.gain.value = vol[k]; g.connect(master); return g; };
    clickBus = bus('click'); drumBus = bus('drums'); padBus = bus('pad');
    bassBus = c.createGain(); bassBus.gain.value = vol.bass;
    // a little drive and presence so low notes can be heard on a phone speaker
    const shape = c.createWaveShaper(), n = 1024, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; curve[i] = Math.tanh(1.8 * x) / Math.tanh(1.8); }
    shape.curve = curve;
    const pres = c.createBiquadFilter(); pres.type = 'peaking'; pres.frequency.value = 750; pres.gain.value = 4; pres.Q.value = 0.8;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200;
    bassBus.connect(shape); shape.connect(pres); pres.connect(lp); lp.connect(master);
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), d = nb.getChannelData(0);
    let r = 1; for (let i = 0; i < d.length; i++) { r = (r * 16807) % 2147483647; d[i] = (r / 2147483647) * 2 - 1; }
    noise = nb;
  }
  function setVolume(k, v) {
    vol[k] = v;
    const b = { click: clickBus, bass: bassBus, drums: drumBus, pad: padBus }[k];
    if (b && ctx) b.gain.setTargetAtTime(v, ctx.currentTime, 0.01);
  }
  /* Browsers only allow sound after a tap. Call this from a click handler. */
  async function unlock() {
    const c = ensure();
    if (c && c.state !== 'running') { try { await c.resume(); } catch (e) { /* stays silent */ } }
    return !!c && c.state === 'running';
  }

  /* ---- instruments ---- */
  function pluckBuffer(c, midi) {
    const key = c.sampleRate + ':' + midi;
    if (cache.has(key)) return cache.get(key);
    const sr = c.sampleRate, f = 440 * Math.pow(2, (midi - 69) / 12), len = Math.floor(sr * 3);
    const s = 0.42, total = sr / f, N = Math.floor(total - s - 0.1), frac = total - s - N, ap = (1 - frac) / (1 + frac);
    const out = new Float32Array(len), ex = new Float32Array(N);
    let seed = midi * 7919 + 17, lp = 0;
    for (let i = 0; i < N; i++) { seed = (seed * 16807) % 2147483647; lp += 0.5 * ((seed / 2147483647) * 2 - 1 - lp); ex[i] = lp; }
    const pos = Math.max(1, Math.floor(N * 0.14));
    const g = Math.pow(10, -3 / (f * (midi < 36 ? 4.6 : midi < 43 ? 3.8 : 3)));
    let apx = 0, apy = 0;
    for (let i = 0; i < len; i++) {
      if (i < N) { out[i] = ex[i] - 0.85 * ex[(i - pos + N) % N]; continue; }
      const a = out[i - N], b = i - N - 1 >= 0 ? out[i - N - 1] : 0;
      const x = g * ((1 - s) * a + s * b);
      const y = ap * x + apx - ap * apy; apx = x; apy = y;
      out[i] = y;
    }
    let peak = 0; for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(out[i]));
    for (let i = 0; i < len; i++) out[i] *= 0.9 / (peak || 1);
    const buf = c.createBuffer(1, len, sr); buf.copyToChannel(out, 0);
    cache.set(key, buf);
    return buf;
  }
  function bassNote(c, midi, at, secs, o) {
    const src = c.createBufferSource(), g = c.createGain();
    src.buffer = pluckBuffer(c, midi);
    const lvl = (o && o.accent ? 1 : 0.78) * (o && (o.tech === 'h' || o.tech === 'p') ? 0.72 : 1);
    const hold = Math.max(0.05, o && o.short ? Math.min(secs * 0.5, 0.14) : secs - 0.015);
    if (o && o.tech === 's' && o.from) {
      src.playbackRate.setValueAtTime(Math.pow(2, (o.from - midi) / 12), at);
      src.playbackRate.linearRampToValueAtTime(1, at + Math.min(0.09, secs * 0.5));
    }
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(lvl, at + 0.004);
    g.gain.setValueAtTime(lvl, at + hold);
    g.gain.exponentialRampToValueAtTime(0.0008, at + hold + 0.05);
    src.connect(g); g.connect(bassBus);
    src.start(at); src.stop(at + hold + 0.08);
    return src;
  }
  function deadNote(c, at) {
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = noise; f.type = 'bandpass'; f.frequency.value = 210; f.Q.value = 1.1;
    g.gain.setValueAtTime(0.9, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.05);
    src.connect(f); f.connect(g); g.connect(bassBus); src.start(at, 0.2); src.stop(at + 0.06);
  }
  /* The click. A burst of noise with a few very short, unrelated tones inside it, so it has no note of its own
     and never clashes with the key you are playing in. The first version used two musical notes (a high A and D)
     and sounded like a guitar counting you in. parts: [pitch in Hz, loudness, fade in seconds]. */
  const CLICKS = {
    sticks: { name: 'Drum sticks', parts: [[2470, 0.42, 0.0034], [3890, 0.38, 0.0028], [5830, 0.3, 0.002]], hiss: 1, fade: 0.0036, bright: 1, gain: 1.5 },
    wood: { name: 'Wood block', parts: [[1130, 0.8, 0.0055], [1870, 0.62, 0.0042], [3170, 0.4, 0.0026]], hiss: 0.8, fade: 0.0022, bright: 0.4, gain: 1.35 },
    hat: { name: 'Hi-hat', parts: [], hiss: 1, fade: 0.013, bright: 2, gain: 1 }
  };
  let sound = 'sticks';
  const setClick = (id) => { if (CLICKS[id]) sound = id; };
  function clickBuffer(c, id, level) {
    const key = ['click', c.sampleRate, id, level].join(':');
    if (cache.has(key)) return cache.get(key);
    const q = CLICKS[id], sr = c.sampleRate, n = Math.floor(sr * 0.08), b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
    // beat 1 is brighter and louder, the notes between beats are softer and duller
    const up = level === 2 ? 1.24 : level === 1 ? 1 : 0.86, loud = level === 2 ? 1 : level === 1 ? 0.68 : 0.3, fade = q.fade * (level === 2 ? 1.2 : 1);
    let r = 48271, x1 = 0, x2 = 0, peak = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr; r = (r * 16807) % 2147483647;
      const w = (r / 2147483647) * 2 - 1, h1 = w - x1, h2 = h1 - x2; x1 = w; x2 = h1;
      let v = q.hiss * Math.exp(-t / fade) * (q.bright >= 2 ? h2 * 0.4 : w * (1 - q.bright) + h1 * q.bright * 0.7);
      for (const [f, g, tau] of q.parts) v += g * Math.sin(2 * Math.PI * f * up * t) * Math.exp(-t / tau);
      d[i] = v; peak = Math.max(peak, Math.abs(v));
    }
    for (let i = 0; i < n; i++) d[i] *= (loud / peak) * Math.min(1, (n - i) / (sr * 0.01));
    cache.set(key, b); return b;
  }
  function click(c, at, level) {
    const src = c.createBufferSource(), g = c.createGain();
    src.buffer = clickBuffer(c, sound, level || 0); g.gain.value = CLICKS[sound].gain;
    src.connect(g); g.connect(clickBus); src.start(at);
  }
  function hit(c, at, kind, a) {
    if (kind === 'k') {
      const o = c.createOscillator(), g = c.createGain();
      o.frequency.setValueAtTime(130, at); o.frequency.exponentialRampToValueAtTime(48, at + 0.09);
      g.gain.setValueAtTime(a, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.22);
      o.connect(g); g.connect(drumBus); o.start(at); o.stop(at + 0.24); return;
    }
    if (kind === 'b') { // clave or bell: the wood block again, through the drum volume
      const w = c.createBufferSource(), g = c.createGain();
      w.buffer = clickBuffer(c, 'wood', 1); g.gain.value = a * 1.1; w.connect(g); g.connect(drumBus); w.start(at); return;
    }
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = noise;
    const len = { s: 0.15, h: 0.04, o: 0.18, r: 0.05 }[kind];
    f.type = kind === 's' ? 'bandpass' : kind === 'r' ? 'bandpass' : 'highpass';
    f.frequency.value = { s: 1700, h: 7500, o: 6500, r: 1100 }[kind]; if (kind === 's') f.Q.value = 0.6;
    g.gain.setValueAtTime(a * (kind === 's' ? 0.8 : kind === 'r' ? 1 : 0.35), at); g.gain.exponentialRampToValueAtTime(0.001, at + len);
    src.connect(f); f.connect(g); g.connect(drumBus); src.start(at, 0.1 + (at % 0.3)); src.stop(at + len + 0.02);
  }
  function pad(c, chordName, at, secs) {
    const ch = BC.theory.parseChord(chordName);
    ch.semis.forEach((s) => {
      let m = 48 + ch.pc + s; while (m > 64) m -= 12; while (m < 52) m += 12;
      const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
      o.type = 'triangle'; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12); f.type = 'lowpass'; f.frequency.value = 1100;
      g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(0.13, at + 0.06); g.gain.setValueAtTime(0.13, at + Math.max(0.08, secs - 0.12)); g.gain.linearRampToValueAtTime(0.0001, at + secs);
      o.connect(f); f.connect(g); g.connect(padBus); o.start(at); o.stop(at + secs + 0.02);
    });
  }

  /* Simple practice loops, one bar each. Steps are sixteenths, or eighths in 12/8. */
  const DRUMS = {
    pop: { name: 'Pop beat', step: 12, k: [0, 8, 10], s: [4, 12], h: [0, 2, 4, 6, 8, 10, 12, 14] },
    funk: { name: 'Funk beat', step: 12, k: [0, 3, 10], s: [4, 12], h: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] },
    rnb: { name: 'Slow R&B beat', step: 12, k: [0, 7, 10], s: [4, 12], h: [0, 2, 4, 6, 8, 10, 12, 14] },
    onedrop: { name: 'One drop', step: 12, k: [8], r: [8], h: [2, 6, 10, 14] },
    clave: { name: 'Clave (3-2)', step: 12, k: [0, 8], b: [0, 3, 6, 10, 12], h: [2, 6, 10, 14] },
    praise: { name: 'Praise beat', step: 12, k: [0, 4, 8, 12], s: [4, 12], h: [2, 6, 10, 14], b: [0, 3, 6, 10, 12] },
    afro: { name: 'Afro groove', step: 12, k: [0, 6, 10], r: [4, 7, 12, 15], h: [0, 2, 4, 6, 8, 10, 12, 14] },
    swing: { name: 'Swing ride', step: 16, k: [], h: [0, 3, 5, 6, 9, 11], r: [3, 9] },
    twelve: { name: '12/8 bell', step: 24, k: [0, 6], b: [0, 2, 4, 5, 7, 9, 11], r: [3, 9] }
  };
  function drumTick(c, id, inBar, at) {
    const p = DRUMS[id]; if (!p || inBar % p.step) return;
    const i = inBar / p.step;
    if (p.k && p.k.includes(i)) hit(c, at, 'k', 1);
    if (p.s && p.s.includes(i)) hit(c, at, 's', 0.8);
    if (p.h && p.h.includes(i)) hit(c, at, 'h', i % 4 === 0 ? 0.7 : 0.45);
    if (p.r && p.r.includes(i)) hit(c, at, 'r', 0.5);
    if (p.b && p.b.includes(i)) hit(c, at, 'b', 0.6);
  }

  /* ---- the transport ---- */
  let run = null, pending = null, timer = null, worker = null, rafId = 0;
  const AHEAD = 0.13;

  function startTimer(fn) {
    stopTimer();
    try {
      if (!worker) {
        const src = 'let t=null;onmessage=e=>{clearInterval(t);if(e.data)t=setInterval(()=>postMessage(0),e.data)}';
        worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
      }
      worker.onmessage = fn; worker.onerror = () => { worker = null; if (run) timer = setInterval(fn, 25); };
      worker.postMessage(25);
    } catch (e) { worker = null; timer = setInterval(fn, 25); }
  }
  function stopTimer() { if (worker) worker.postMessage(0); if (timer) { clearInterval(timer); timer = null; } }

  /* o: { bpm, ts, sub, accents, click, countIn (bars), phrase, notes, pad, chords, drums, gap, loops, startBar,
          onBeat, onNote, onBar, onLoop, onEnd } */
  async function play(o) {
    stop('replaced');
    pending = o;
    const ok = await unlock();
    if (pending !== o) return null; // stopped or replaced while the browser was still opening the sound
    pending = null;
    if (!ok) { if (o.onEnd) o.onEnd('blocked'); return false; }
    run = newRun(o, ctx, ctx.currentTime + 0.12);
    const me = run;
    startTimer(() => { if (run === me) { pump(me, ctx.currentTime + AHEAD); fire(me); } });
    const loop = () => { if (run !== me) return; fire(me); rafId = root.requestAnimationFrame(loop); };
    if (root.requestAnimationFrame) loop();
    pump(me, ctx.currentTime + AHEAD);
    wake(true);
    return true;
  }
  function newRun(o, c, startAt) {
    const ts = o.ts || (o.phrase && o.phrase.ts) || [4, 4];
    const beat = BC.phrase.beatTicks(ts), barTicks = (ts[0] * Q * 4) / ts[1];
    const evAt = new Map(), chAt = new Map(), loopTicks = o.phrase ? o.phrase.ticks : (o.chords ? o.chords.length * barTicks : barTicks);
    if (o.phrase) {
      const ev = o.phrase.events; let lastMidi = null;
      ev.forEach((e, i) => {
        let dur = e.dur; for (let k = i + 1; k < ev.length && ev[k].k === '~'; k++) dur += ev[k].dur;
        evAt.set(e.t, { e, dur, from: lastMidi }); if (e.k === 'n') lastMidi = e.midi;
      });
      if (o.pad) o.phrase.bars.forEach((b) => b.chords.forEach((ch, i) => { const next = b.chords[i + 1]; chAt.set(ch.t, { name: ch.name, dur: (next ? next.t : b.start + barTicks) - ch.t }); }));
    } else if (o.chords && o.pad !== false) o.chords.forEach((name, i) => chAt.set(i * barTicks, { name, dur: barTicks }));
    return {
      o, c, ts, beat, barTicks, beats: Math.round(barTicks / beat), evAt, chAt, loopTicks, bpm: o.bpm, sub: o.sub || 1,
      accents: o.accents || null, tick: -(o.countIn || 0) * barTicks + (o.startBar || 0) * barTicks, time: startAt, queue: [], nodes: [], done: false, clicks: []
    };
  }
  function pump(r, until) {
    const c = r.c, o = r.o;
    // if the phone was too busy to keep up, carry on from now instead of rushing through what was missed
    if (c.currentTime - r.time > 0.06) r.time = c.currentTime + 0.04;
    while (!r.done && r.time < until) {
      const tk = r.tick, spt = 60 / (r.bpm * r.beat), at = r.time;
      const inBar = ((tk % r.barTicks) + r.barTicks) % r.barTicks, bar = Math.floor(tk / r.barTicks);
      if (tk > 0 && tk % r.loopTicks === 0) {
        const n = tk / r.loopTicks;
        if (o.loops && n >= o.loops) { r.done = true; const endAt = at; r.queue.push({ at: endAt, f: () => { if (o.onLoop) o.onLoop(n); finish(r, 'end'); } }); break; }
        r.queue.push({ at, f: () => o.onLoop && o.onLoop(n) });
      }
      const counting = tk < 0;
      const gapped = !counting && o.gap && bar % (o.gap.on + o.gap.off) >= o.gap.on;
      if (inBar === 0) r.queue.push({ at, f: () => o.onBar && o.onBar(bar, { counting, gapped }) });
      if (inBar % r.beat === 0) {
        const b = inBar / r.beat, lvl = counting || !r.accents ? (b === 0 ? 2 : 1) : (r.accents[b] === undefined ? 1 : r.accents[b]);
        if (lvl && !gapped && (o.click !== false || counting)) { click(c, at, lvl); r.clicks.push(at); }
        r.queue.push({ at, f: () => o.onBeat && o.onBeat(b, bar, { counting, gapped, level: lvl }) });
      } else if (!counting && !gapped && o.click !== false && r.sub > 1 && inBar % (r.beat / r.sub) === 0) { click(c, at, 0); }
      if (!counting) {
        if (o.drums && !gapped) drumTick(c, o.drums, inBar, at);
        const lt = tk % r.loopTicks, hit1 = r.evAt.get(lt), ch = r.chAt.get(lt);
        if (hit1) {
          const e = hit1.e, secs = hit1.dur * spt;
          if (o.notes !== false && e.k === 'n') r.nodes.push(bassNote(c, e.midi, at, secs, { accent: e.accent, short: e.short, tech: e.tech, from: hit1.from }));
          else if (o.notes !== false && e.k === 'x') deadNote(c, at);
          r.queue.push({ at, f: () => o.onNote && o.onNote(e, Math.floor(tk / r.loopTicks)) });
        }
        if (ch && !gapped) pad(c, ch.name, at, ch.dur * spt);
      }
      r.tick++; r.time += spt;
    }
    if (r.nodes.length > 80) r.nodes.splice(0, 40);
  }
  function fire(r) {
    const lag = (r.c.outputLatency || r.c.baseLatency || 0), now = r.c.currentTime - lag;
    while (r.queue.length && r.queue[0].at <= now) { const q = r.queue.shift(); q.f(); if (run !== r) return; }
  }
  function finish(r, why) {
    if (run !== r) return;
    run = null; stopTimer(); if (rafId) root.cancelAnimationFrame(rafId); wake(false);
    if (why !== 'end') r.nodes.forEach((n) => { try { n.stop(); } catch (e) { /* already ended */ } });
    if (r.o.onEnd) r.o.onEnd(why);
  }
  function stop(why) {
    if (pending) { const p = pending; pending = null; if (p.onEnd) p.onEnd(why || 'stopped'); }
    if (run) finish(run, why || 'stopped');
  }

  const playing = () => !!run;
  function setBpm(b) { if (run) run.bpm = b; }
  function setLive(patch) { if (!run) return; Object.assign(run.o, patch); if (patch.sub) run.sub = patch.sub; if ('accents' in patch) run.accents = patch.accents; }

  /* one-off sounds */
  async function note(midi, secs) { if (await unlock()) bassNote(ctx, midi, ctx.currentTime + 0.02, secs || 1.2, null); }
  async function sequence(list) { // [{midi|chord, at, secs}]
    if (!(await unlock())) return;
    const t0 = ctx.currentTime + 0.05;
    list.forEach((n) => (n.chord ? pad(ctx, n.chord, t0 + n.at, n.secs) : bassNote(ctx, n.midi, t0 + n.at, n.secs, null)));
  }
  /* four counts, so a new click sound can be judged straight away */
  async function preview() { if (!(await unlock())) return; [2, 1, 1, 1].forEach((l, i) => click(ctx, ctx.currentTime + 0.03 + i * 0.5, l)); }
  async function beep(level) { if (await unlock()) click(ctx, ctx.currentTime + 0.01, level === undefined ? 1 : level); }

  /* keep the phone screen on while something is playing */
  let lock = null, wantLock = false;
  async function wake(on) {
    wantLock = on;
    try {
      if (on && !lock && root.navigator && root.navigator.wakeLock) { lock = await root.navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); if (!wantLock) wake(false); }
      if (!on && lock) { const l = lock; lock = null; await l.release(); }
    } catch (e) { lock = null; }
  }

  /* coming back to the page: phones pause sound and let the screen lock when you leave */
  if (root.document) root.document.addEventListener('visibilitychange', () => {
    if (root.document.hidden || !run) return;
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    wake(true);
  });

  /* Render to a buffer without playing it. Used by the tests to measure real timing. */
  async function renderOffline(o, secs) {
    const c = new root.OfflineAudioContext(1, Math.ceil(44100 * secs), 44100);
    const keep = [ctx, master, clickBus, bassBus, drumBus, padBus, noise];
    ctx = c; build(c);
    const r = newRun(o, c, 0.1);
    pump(r, secs - 0.05);
    const buf = await c.startRendering();
    [ctx, master, clickBus, bassBus, drumBus, padBus, noise] = keep;
    return { buffer: buf, clicks: r.clicks };
  }

  BC.audio = { play, stop, playing, setBpm, setLive, setVolume, volumes: vol, unlock, note, sequence, beep, preview, setClick, clickSound: () => sound, CLICKS, wake, DRUMS, renderOffline, pluckBuffer, _run: () => run, _ctx: () => ctx };
})(typeof window !== 'undefined' ? window : globalThis);
