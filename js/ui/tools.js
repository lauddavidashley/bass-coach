/* Practice tools that work from anywhere: metronome, timers and tuning notes. */
(function (root) {
  'use strict';
  const BC = root.BC = root.BC || {};
  const { h, swap, btn, icon, iconBtn, seg, select, field, sheet, clock, toast } = BC.kit;
  const A = BC.audio, T = BC.theory, St = BC.store, R = () => BC.runners;
  const METERS = [['4/4', 4], ['3/4', 3], ['2/4', 2], ['6/8', 2], ['12/8', 4], ['5/4', 5], ['7/4', 7]];
  const m = { bpm: 80, meter: '4/4', sub: 1, accents: [2, 1, 1, 1], gap: null, ramp: null, on: false };
  let live = null, turn = 0; // the open metronome panel, if any; and which start this is
  const buttons = new Set();
  const tsOf = () => m.meter.split('/').map(Number);

  function opts() {
    const id = ++turn;
    return { owner: 'metro', bpm: m.bpm, ts: tsOf(), sub: m.sub, accents: m.accents, gap: m.gap,
      onBeat: (b, bar, q) => { buttons.forEach((x) => { const d = x.querySelector('.dotlive'); if (d) d.classList.toggle('on', b === 0 || d.classList.contains('on') === false); }); if (live) live.beat(b, q); },
      onBar: (bar) => { if (m.ramp && bar > 0 && bar % m.ramp.bars === 0 && m.bpm < m.ramp.to) { m.bpm = Math.min(m.ramp.to, m.bpm + m.ramp.by); A.setBpm(m.bpm); paint(); if (live) live.draw(); } },
      onEnd: (why) => { if (id !== turn) return; m.on = false; paint(); if (live) live.draw(); if (why === 'blocked') toast('Your browser blocked the sound. Tap Start again.'); } };
  }
  async function start() { const o = opts(); m.on = true; paint(); if (live) live.draw(); await A.play(o); }
  function stop() { A.stop(); m.on = false; paint(); if (live) live.draw(); }
  const toggle = () => (m.on ? stop() : start());
  const restart = () => { if (m.on) start(); };
  function setBpm(v) { m.bpm = Math.max(30, Math.min(260, Math.round(v))); if (m.on) A.setBpm(m.bpm); if (live) live.draw(); paint(); }
  function paint() { buttons.forEach((b) => { if (!b.isConnected) { buttons.delete(b); return; } swap(b, m.on ? h('span', { class: 'dotlive on' }) : icon('metro'), m.on ? h('span', { text: m.bpm, style: 'font-weight:700' }) : null); b.setAttribute('aria-label', m.on ? `Metronome running at ${m.bpm}` : 'Metronome and tools'); }); }
  function button() { const b = h('button', { type: 'button', class: 'ib', style: 'width:auto;min-width:46px;display:flex;align-items:center;justify-content:center;gap:7px;padding:0 10px', onClick: () => open('metro') }); buttons.add(b); setTimeout(paint); return b; }

  /* tap a tempo: averages the last few taps, forgets after a two-second gap */
  function tapper(done) { let taps = []; return () => { const t = performance.now(); if (taps.length && t - taps[taps.length - 1] > 2000) taps = []; taps.push(t); taps = taps.slice(-6); if (taps.length >= 2) { const b = Math.round(60000 / ((taps[taps.length - 1] - taps[0]) / (taps.length - 1))); if (b >= 30 && b <= 260) done(b); } return taps.length; }; }
  function tap(done) { const t = tapper(done); const b = btn('Tap the tempo', () => { const n = t(); if (n === 1) toast('Keep tapping on the beat.'); }, '', 'hand'); return b; }

  /* which sound counts you in. Choosing one plays four counts of it */
  const clickPicker = (id, busy) => field('Click sound', select(Object.entries(A.CLICKS).map(([k, q]) => [k, q.name]), A.clickSound(), (v) => { A.setClick(v); St.setProfile({ click: v }); if (!busy || !busy()) A.preview(); }, { id }));
  function metronome() {
    const beats = h('div', { class: 'row tight', style: 'justify-content:center' }), go = h('button', { type: 'button', class: 'btn big pri', id: 'metro-go', onClick: toggle }), tp = R().tempo(() => m.bpm, setBpm, 1), extra = h('div', { class: 'stack' });
    const nBeats = () => METERS.find((x) => x[0] === m.meter)[1];
    const NAMES = { 0: 'silent', 1: 'normal', 2: 'accent' };
    function drawBeats() { swap(beats, m.accents.map((a, i) => h('button', { type: 'button', class: 'btn', style: `width:52px;height:58px;padding:0;align-items:flex-end;overflow:hidden;position:relative`, 'aria-label': `Beat ${i + 1}: ${NAMES[a]}. Tap to change`, onClick: () => { m.accents[i] = (m.accents[i] + 2) % 3; if (m.on) A.setLive({ accents: m.accents }); drawBeats(); } }, h('span', { style: `position:absolute;inset:auto 0 0;height:${[0, 45, 100][a]}%;background:var(--line2);opacity:.55` }), h('span', { style: 'position:relative', text: i + 1 })))); }
    function draw() { tp.draw(); tp.line('Beats per minute'); swap(go, icon(m.on ? 'stop' : 'play', 24), h('span', { text: m.on ? 'Stop' : 'Start' })); }
    const subs = () => (tsOf()[1] === 8 ? [[1, 'Beats only'], [3, 'Eighths']] : [[1, 'Quarters'], [2, 'Eighths'], [3, 'Triplets'], [4, 'Sixteenths']]);
    const subBox = h('div'), drawSub = () => swap(subBox, seg('Subdivision', subs(), m.sub, (v) => { m.sub = v; if (m.on) A.setLive({ sub: v }); }, 'fill'));
    function drawExtra() {
      swap(extra, h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'm-gap', checked: !!m.gap, onChange: (e) => { m.gap = e.target.checked ? { on: 2, off: 2 } : null; drawExtra(); restart(); } }), h('span', null, h('b', { text: 'Drop the click out' }), h('br'), 'Tests your own time')),
        m.gap ? h('div', { class: 'row' }, h('div', { class: 'grow' }, field('Bars with click', select([1, 2, 4, 8].map((x) => [String(x), String(x)]), String(m.gap.on), (v) => { m.gap.on = +v; restart(); }, { id: 'm-on' }))), h('div', { class: 'grow' }, field('Bars without', select([1, 2, 4, 8].map((x) => [String(x), String(x)]), String(m.gap.off), (v) => { m.gap.off = +v; restart(); }, { id: 'm-off' })))) : null,
        h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'm-ramp', checked: !!m.ramp, onChange: (e) => { m.ramp = e.target.checked ? { by: 2, bars: 8, to: m.bpm + 20 } : null; drawExtra(); restart(); } }), h('span', null, h('b', { text: 'Speed up by itself' }), h('br'), 'A few BPM every few bars')),
        m.ramp ? h('div', { class: 'row' }, h('div', { class: 'grow' }, field('Add', select([1, 2, 3, 4, 5].map((x) => [String(x), `${x} BPM`]), String(m.ramp.by), (v) => { m.ramp.by = +v; }, { id: 'm-by' }))), h('div', { class: 'grow' }, field('Every', select([2, 4, 8, 16].map((x) => [String(x), `${x} bars`]), String(m.ramp.bars), (v) => { m.ramp.bars = +v; }, { id: 'm-bars' }))), h('div', { class: 'grow' }, field('Up to', h('input', { type: 'number', id: 'm-to', min: 40, max: 260, value: m.ramp.to, onChange: (e) => { m.ramp.to = Math.max(m.bpm, Math.min(260, +e.target.value || m.bpm)); } })))) : null);
    }
    const vol = h('input', { type: 'range', id: 'm-vol', min: 0, max: 1, step: 0.05, value: St.state.profile.vol.click, onInput: (e) => { A.setVolume('click', +e.target.value); }, onChange: (e) => St.setProfile({ vol: Object.assign({}, St.state.profile.vol, { click: +e.target.value }) }) });
    drawBeats(); drawSub(); drawExtra(); draw();
    live = { draw, beat: (b, q) => { [...beats.children].forEach((x, i) => { x.style.background = i === b && !q.gapped ? 'var(--day)' : ''; x.style.color = i === b && !q.gapped ? 'var(--onday)' : ''; }); } };
    return h('div', { class: 'stack' }, tp.el, beats, go, h('div', { class: 'row', style: 'justify-content:center' }, tap(setBpm)), field('Time signature', select(METERS.map(([n]) => [n, n]), m.meter, (v) => { m.meter = v; m.accents = Array.from({ length: nBeats() }, (_, i) => (i ? 1 : 2)); m.sub = 1; drawBeats(); drawSub(); restart(); }, { id: 'm-ts' })), h('div', { class: 'stack sm' }, h('p', { class: 'lab', text: 'Subdivision' }), subBox), extra, clickPicker('m-sound', () => m.on), field('Click volume', vol), h('p', { class: 'mute small', text: 'It keeps running when you close this panel, until you start an exercise.' }));
  }

  /* practice timer and work/rest loop */
  const tm = { mode: 'count', mins: 10, work: 60, off: 20, rounds: 5, left: 0, on: false, round: 1, phase: 'work', t: null };
  function timer() {
    const num = h('p', { class: 'big-num', style: 'text-align:center;font-size:58px' }), say = h('p', { class: 'mute', style: 'text-align:center', 'aria-live': 'polite' }), go = h('button', { type: 'button', class: 'btn big pri', id: 'timer-go' }), cfg = h('div', { class: 'stack' });
    const reset = () => { clearInterval(tm.t); tm.on = false; tm.round = 1; tm.phase = 'work'; tm.left = tm.mode === 'count' ? tm.mins * 60 : tm.work; };
    const draw = () => { num.textContent = clock(tm.left); say.textContent = tm.mode === 'loop' ? `Round ${tm.round} of ${tm.rounds}: ${tm.phase === 'work' ? 'play' : 'rest'}` : tm.on ? 'Counting down' : ''; swap(go, icon(tm.on ? 'stop' : 'play', 24), h('span', { text: tm.on ? 'Pause' : 'Start' })); };
    const step = () => { tm.left--; if (tm.left > 0 && tm.left <= 3 && tm.mode === 'loop') A.beep(0); if (tm.left <= 0) { A.beep(2); if (tm.mode === 'count') { reset(); toast('Time is up.'); } else if (tm.phase === 'work' && tm.off) { if (tm.round >= tm.rounds) { reset(); toast('All rounds done.'); } else { tm.phase = 'rest'; tm.left = tm.off; } } else { if (tm.round >= tm.rounds) { reset(); toast('All rounds done.'); } else { tm.round++; tm.phase = 'work'; tm.left = tm.work; } } } if (num.isConnected) draw(); };
    go.onclick = async () => { await A.unlock(); tm.on = !tm.on; clearInterval(tm.t); if (tm.on) tm.t = setInterval(step, 1000); draw(); };
    const drawCfg = () => swap(cfg, tm.mode === 'count' ? seg('Minutes', [5, 10, 15, 20, 30].map((x) => [x, `${x} min`]), tm.mins, (v) => { tm.mins = v; reset(); draw(); }, 'fill') : h('div', { class: 'row' }, h('div', { class: 'grow' }, field('Play for', select([30, 45, 60, 90, 120, 180].map((x) => [String(x), clock(x)]), String(tm.work), (v) => { tm.work = +v; reset(); draw(); }, { id: 'tm-work' }))), h('div', { class: 'grow' }, field('Rest for', select([0, 10, 20, 30, 45, 60].map((x) => [String(x), clock(x)]), String(tm.off), (v) => { tm.off = +v; reset(); draw(); }, { id: 'tm-off' }))), h('div', { class: 'grow' }, field('Rounds', select([2, 3, 4, 5, 6, 8, 10].map((x) => [String(x), String(x)]), String(tm.rounds), (v) => { tm.rounds = +v; reset(); draw(); }, { id: 'tm-n' })))));
    if (!tm.on && !tm.left) reset(); drawCfg(); draw(); clearInterval(tm.t); if (tm.on) tm.t = setInterval(step, 1000);
    return h('div', { class: 'stack' }, seg('Timer type', [['count', 'Countdown'], ['loop', 'Play and rest loop']], tm.mode, (v) => { tm.mode = v; reset(); drawCfg(); draw(); }, 'fill'), num, say, go, cfg, btn('Reset', () => { reset(); draw(); }, 'quiet'));
  }
  function tune() { return h('div', { class: 'stack' }, h('p', { class: 'mute', text: 'Match each open string to its note. Turn the peg up to the note, never down to it, so it stays in tune.' }), h('div', { class: 'row' }, T.STRINGS.map((s) => h('button', { type: 'button', class: 'btn big', style: 'flex:1 1 70px;width:auto', onClick: () => A.note(s.m, 2.8), 'aria-label': `Play open ${s.n}` }, s.n))), h('h3', { text: 'Find the home note of a song' }), h('p', { class: 'mute', text: 'Hum the note that feels finished, then try these until one matches.' }), h('div', { class: 'row tight' }, ['E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B', 'C', 'C#', 'D', 'Eb'].map((n) => h('button', { type: 'button', class: 'btn', style: 'min-width:56px', onClick: () => A.note(28 + T.mod(T.pcOf(n) - 4, 12), 1.6) }, n)))); }

  function open(which) {
    const body = h('div'), show = (t) => { live = null; swap(body, t === 'metro' ? metronome() : t === 'timer' ? timer() : tune()); };
    const sh = sheet('Practice tools', h('div', { class: 'stack' }, seg('Tool', [['metro', 'Metronome'], ['timer', 'Timer'], ['tune', 'Tuning']], which, show, 'fill'), body), { onClose: () => { live = null; } }); show(which); return sh;
  }
  BC.tools = { open, button, clickPicker, tap, tapper, toggle, state: m, timerState: tm, setBpm, paint };
})(window);
