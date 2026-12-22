/* The fretboard and the tab, drawn from the same note data. */
(function (root) {
  'use strict';
  const BC = root.BC = root.BC || {};
  const { h, s, clear, onSize } = BC.kit;
  const T = BC.theory, P = BC.phrase;
  const THICK = [4.6, 3.5, 2.5, 1.7]; // E to G
  const DOTS = [3, 5, 7, 9, 15, 17, 19, 21];
  const SOLFA = { '1': 'do', '2': 're', '3': 'mi', '4': 'fa', '5': 'so', '6': 'la', '7': 'ti' };
  const LABELS = [['chord', 'Chord numbers'], ['key', 'Key numbers'], ['solfa', 'Sol-fa'], ['notes', 'Note names']];

  /* What to print for a pitch: its number in the chord, its number in the key, sol-fa, or its name.
     Sol-fa and key numbers follow the major key, the way your teachers write them. */
  function labelFor(mode, midi, o) {
    if (mode === 'notes') return o.name || T.nameInKey(midi, o.key, o.mode, o.dir || 0);
    const home = o.key ? T.pcOf(o.key) + (o.mode === 'minor' ? 3 : 0) : null;
    if (mode === 'key' || mode === 'solfa') { if (home === null) return o.name || T.nameOf(midi); const d = T.degreeIn(midi, T.mod(home, 12)); return mode === 'solfa' ? SOLFA[d] || d : d; }
    if (o.chord) return T.degreeIn(midi, T.parseChord(o.chord).pc);
    return o.name || T.nameOf(midi);
  }

  /* o: { from, to, marks, onTap(s, f), small, open } */
  function neck(o) {
    const from = o.from === undefined ? 0 : o.from, to = o.to === undefined ? 12 : o.to, frets = [];
    for (let f = from; f <= to; f++) frets.push(f);
    const wrap = h('div', { class: 'neck' + (o.onTap ? ' tap' : ''), role: o.onTap ? 'group' : 'img', 'aria-label': o.label || `Bass neck, frets ${from} to ${to}` });
    let at = null; const say = h('span', { class: 'sr', 'aria-live': 'polite' });
    if (o.onTap) { // the neck also works from a keyboard: arrows move, Enter plays or places the note
      wrap.tabIndex = 0; wrap.setAttribute('data-keys', ''); wrap.setAttribute('aria-label', (o.label || 'Bass neck') + '. Use the arrow keys to move and Enter to choose.');
      wrap.addEventListener('keydown', (e) => {
        const mv = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [1, 0], ArrowDown: [-1, 0] }[e.key];
        if (mv) { e.preventDefault(); at = at ? { s: Math.max(0, Math.min(3, at.s + mv[0])), f: Math.max(from, Math.min(to, at.f + mv[1])) } : { s: 1, f: Math.max(from, Math.min(to, 3)) }; draw(); say.textContent = `${T.STRINGS[at.s].n} string, ${at.f ? 'fret ' + at.f : 'open'}`; const x = geo.x(at.f); if (x < wrap.scrollLeft + 40 || x > wrap.scrollLeft + wrap.clientWidth - 40) wrap.scrollLeft = x - wrap.clientWidth / 2; }
        else if ((e.key === 'Enter' || e.key === ' ') && at) { e.preventDefault(); o.onTap(at.s, at.f); }
      });
      wrap.addEventListener('blur', () => { at = null; draw(); });
    }
    const gap = o.small ? 26 : 38, padY = o.small ? 15 : 20, H = padY * 2 + gap * 3 + 20;
    let marks = o.marks || [], svg = null, geo = null, layer = null, activeKey = null;
    const Yy = (st) => padY + (3 - st) * gap;
    onSize(wrap, (W) => {
      const min = o.small ? 38 : o.onTap ? 50 : 44, openW = from === 0 ? (o.small ? 30 : 40) : 0, n = frets.length - (from === 0 ? 1 : 0), w = Math.max(W, openW + n * min + 8);
      const cell = (w - openW - 6) / n; geo = { w, cell, openW, x: (f) => (f === 0 ? openW / 2 : openW + (f - Math.max(1, from) + 0.5) * cell) };
      if (svg) svg.remove(); if (!o.onTap) { if (w > W) wrap.tabIndex = 0; else wrap.removeAttribute('tabindex'); }
      svg = s('svg', { width: w, height: H, viewBox: `0 0 ${w} ${H}` });
      svg.append(s('rect', { x: from === 0 ? openW : 0, y: 2, width: w - (from === 0 ? openW : 0), height: H - 20, class: 'board' }));
      if (from === 0) svg.append(s('rect', { x: openW - 5, y: 2, width: 6, height: H - 20, class: 'nut' }));
      frets.filter((f) => f > 0).forEach((f) => {
        const x = openW + (f - Math.max(1, from) + 1) * cell; svg.append(s('rect', { x: x - 1.5, y: 2, width: 3, height: H - 20, class: 'wire' }));
        if (DOTS.includes(f)) svg.append(s('circle', { cx: geo.x(f), cy: Yy(1.5), r: o.small ? 4 : 6, class: 'inlay' })); if (f === 12) svg.append(s('circle', { cx: geo.x(f), cy: Yy(0.5), r: o.small ? 4 : 6, class: 'inlay' }), s('circle', { cx: geo.x(f), cy: Yy(2.5), r: o.small ? 4 : 6, class: 'inlay' }));
        svg.append(s('text', { x: geo.x(f), y: H - 4, 'text-anchor': 'middle', class: 'fn' + (DOTS.includes(f) || f === 12 ? ' key' : ''), text: f }));
      });
      for (let st = 0; st < 4; st++) svg.append(s('rect', { x: 0, y: Yy(st) - THICK[st] / 2, width: w, height: THICK[st], class: 'str' }));
      layer = s('g', null); svg.append(layer);
      if (o.onTap) svg.addEventListener('click', (e) => {
        const b = svg.getBoundingClientRect(), x = (e.clientX - b.left) * (w / b.width), y = (e.clientY - b.top) * (H / b.height);
        const st = Math.max(0, Math.min(3, Math.round(3 - (y - padY) / gap))); const f = from === 0 && x < openW ? 0 : Math.max(1, from) + Math.floor((x - openW) / cell); if (f >= from && f <= to) o.onTap(st, f);
      });
      wrap.append(svg, say); draw();
      const m = marks.filter((q) => q.f > 0), low = marks.some((q) => q.f <= 1 && q.role !== 'chord'); if (m.length && w > W && !low) wrap.scrollLeft = Math.max(0, geo.x(Math.min(...m.map((q) => q.f))) - cell);
    });
    function draw() {
      if (!layer) return; clear(layer); const r = o.small ? 11.5 : 15.5;
      marks.filter((m) => m.f >= from && m.f <= to).forEach((m) => { const g = s('g', { class: `mk ${m.role || 'scale'}${activeKey === m.s + ':' + m.f ? ' now' : ''}` }, s('circle', { cx: geo.x(m.f), cy: Yy(m.s), r }), m.label ? s('text', { x: geo.x(m.f), y: Yy(m.s) + (o.small ? 4 : 5), 'text-anchor': 'middle', class: String(m.label).length > 2 ? 'tight' : '', text: m.label }) : null); layer.append(g); });
      if (at) layer.append(s('circle', { cx: geo.x(at.f), cy: Yy(at.s), r: r + 3, class: 'ring' }));
    }
    return { el: wrap, set: (m) => { marks = m; draw(); }, active: (st, f) => { activeKey = st === null ? null : st + ':' + f; draw(); const x = st === null || !geo ? 0 : geo.x(f); if (st !== null && geo && geo.w > wrap.clientWidth && (x < wrap.scrollLeft + 30 || x > wrap.scrollLeft + wrap.clientWidth - 30)) wrap.scrollLeft = x - wrap.clientWidth / 2; } };
  }

  /* Marks for a scale, a chord, or a list of notes. */
  function marksFor(spec) {
    const from = spec.from || 0, to = spec.to === undefined ? 12 : spec.to, out = [];
    const put = (name, deg, role) => T.positionsOf(T.pcOf(name), to, from).filter((p) => !spec.strings || spec.strings.includes(p.s)).forEach((p) => out.push({ s: p.s, f: p.f, role, label: spec.label === 'name' ? name : spec.label === 'solfa' ? SOLFA[deg] || deg : deg }));
    if (spec.notes) spec.notes.forEach((n) => put(n, n, spec.notes.length === 1 ? 'root' : 'chord'));
    else if (spec.chord) { const c = T.parseChord(spec.chord); c.notes.forEach((n, i) => put(n, c.degs[i], i ? 'chord' : 'root')); }
    else { const sc = T.SCALES[spec.scale], ch = sc.list.includes('b3') ? ['1', 'b3', '5'] : ['1', '3', '5']; sc.list.forEach((d) => put(T.noteFromDegree(spec.root, d), d, d === '1' ? 'root' : ch.includes(d) ? 'chord' : 'scale')); }
    return out;
  }

  /* ---- tab ---- */
  const FL = { 1: 0, 2: 0, 4: 0, 8: 1, 16: 2, 32: 3 };
  const base = (len) => +/^\d+/.exec(len.split('+')[0])[0];
  function restMark(x, y, len) {
    const b = base(len), g = s('g', { class: 'rest' });
    if (b === 1) g.append(s('rect', { x: x - 6, y: y - 8, width: 12, height: 5 })); else if (b === 2) g.append(s('rect', { x: x - 6, y: y - 4, width: 12, height: 5 }));
    else if (b === 4) g.append(s('path', { d: `M${x - 3} ${y - 11}l6 7c-4 3-4 5 0 9c-5-2-8 1-4 6c-7-4-7-10-1-10l-5-6c4-2 4-4 4-6z` }));
    else for (let i = 0; i < FL[b]; i++) g.append(s('circle', { cx: x - 3 + i * -1.5, cy: y - 6 + i * 6, r: 2.2 }), s('path', { d: `M${x - 3 - i * 1.5} ${y - 5 + i * 6}q5 2 7-3`, class: 'st' }), i === 0 ? s('path', { d: `M${x + 4} ${y - 8}L${x - 1} ${y + 8}`, class: 'st' }) : s('g'));
    return g;
  }
  /* o: { labels, key, mode, fingers, plucks, cover } */
  function tab(p, o) {
    o = Object.assign({ labels: 'none', fingers: true, plucks: false }, o);
    const wrap = h('div', { class: 'tab', role: 'img', 'aria-label': 'Bass tab. ' + describe(p) }), inner = h('div', { class: 'tab-in' }); wrap.append(inner);
    let places = [], cur = null, W0 = 0; const legend = h('p', { class: 'tabkey' });
    /* what the small rows under the tab mean */
    const showFing = () => o.fingers && p.events.some((e) => e.f > 0); // nothing to say when every string is open
    const words = () => { const r = [], L = { chord: 'number in the chord', key: 'number in the key', solfa: 'sol-fa', notes: 'note name' }[o.labels]; if (L) r.push(L); if (showFing()) r.push('left-hand finger'); if (o.plucks) r.push('i (index) or m (middle) to pluck'); legend.textContent = r.length ? `Under each note: ${r.join(', then ')}.${L && P.explain(p, o.key, o.mode).some((n) => n.role === 'chromatic') ? ' Blue is outside the key.' : ''}` : ''; };
    words();
    const draw = (W) => {
      if (!W) return; W0 = W; clear(inner); places = []; cur = null;
      const wide = p.events.some((e) => e.f > 9), named = p.bars.some((b) => b.chords.length);
      const k = W > 620 ? 1.2 : 1, gap = 17 * k, minW = (wide ? 20.5 : W < 330 && o.labels === 'none' ? 15.4 : 17) * k, padL = 24, padX = 9, beat = P.beatTicks(p.ts), notesInfo = P.explain(p, o.key, o.mode), info = new Map(notesInfo.map((n) => [n.i, n])), pl = o.plucks ? P.plucks(p) : null;
      const need = p.bars.map((b) => { const ev = p.events.slice(b.first, b.first + b.n), short = Math.min(...ev.map((e) => e.dur)); return Math.max(ev.length * minW, (p.barTicks / short) * minW * 0.62, 88) + padX * 2; });
      const rows = []; let row = [], used = padL;
      p.bars.forEach((b, i) => { if (row.length && (used + need[i] > W - 4 || row.length === 4)) { rows.push(row); row = []; used = padL; } row.push(i); used += need[i]; }); if (row.length) rows.push(row);
      const hasLab = o.labels !== 'none', showF = showFing(), y0 = named ? 27 : 15, yB = y0 + gap * 3, stemY = yB + 9, stemH = 14, labY = stemY + stemH + 17 + (p.events.some((e) => /t/.test(e.len)) ? 13 : 0), finY = labY + (hasLab ? 17 : 0), rowsBelow = (hasLab ? 1 : 0) + (showF ? 1 : 0) + (o.plucks ? 1 : 0), pluY = finY + (showF ? 16 : 0), RH = rowsBelow ? labY + (rowsBelow - 1) * 17 + 12 : stemY + stemH + 12;
      rows.forEach((r) => {
        const tot = r.reduce((a, i) => a + need[i], 0), full = Math.max(tot, Math.min(W - padL - 4, tot * 1.6)), sc = full / tot, svg = s('svg', { width: W, height: RH, viewBox: `0 0 ${W} ${RH}` });
        const Y = (st) => y0 + (3 - st) * gap; const band = s('rect', { y: y0 - 12, height: gap * 3 + 24, width: 22, rx: 6, class: 'cur', visibility: 'hidden' }); svg.append(band);
        const xEnd = padL + full; for (let st = 0; st < 4; st++) svg.append(s('line', { x1: padL, x2: xEnd, y1: Y(st), y2: Y(st), class: 'tl', 'stroke-width': [1.9, 1.6, 1.3, 1][st] }), s('text', { x: 8, y: Y(st) + 4.5, class: 'sn', text: T.STRINGS[st].n }));
        svg.append(s('line', { x1: padL, x2: padL, y1: Y(3), y2: Y(0), class: 'bl' }));
        let x = padL;
        r.forEach((bi) => {
          const b = p.bars[bi], w = need[bi] * sc, ev = p.events.slice(b.first, b.first + b.n), inW = w - padX * 2, slot = minW * sc * 0.98, spare = Math.max(0, inW - ev.length * slot);
          let px = x + padX; const pos = ev.map((e) => { const cw = slot + (spare * e.dur) / p.barTicks, at = px + Math.min(cw / 2, 14 * k); px += cw; return at; });
          b.chords.forEach((c) => { const idx = ev.findIndex((e) => e.t >= c.t); if (!c.carried || r[0] === bi) svg.append(s('text', { x: (idx <= 0 ? x + 6 : pos[idx] - 6), y: 13, class: 'ch', text: c.name })); });
          ev.forEach((e, i) => {
            const X = pos[i], pv = i > 0 ? pos[i - 1] : null; places[e.i] = { svg, X, band, row: rows.indexOf(r) };
            if (e.k === 'r') { svg.append(restMark(X, y0 + gap * 1.5, e.len)); return; }
            if (e.k === '~') { const pr = p.events[e.i - 1]; if (pr && pr.s !== undefined) { svg.append(s('text', { x: X, y: Y(pr.s) + 5.5 * k, 'text-anchor': 'middle', class: 'fr tie', text: `(${pr.f === undefined ? '' : pr.f})` })); e._s = pr.s; } }
            else {
              const txt = e.k === 'x' ? 'x' : String(e.f), ww = txt.length > 1 ? 18 * k : 12 * k; svg.append(s('rect', { x: X - ww / 2, y: Y(e.s) - 9 * k, width: ww, height: 18 * k, class: 'bg' }), s('text', { x: X, y: Y(e.s) + 5.5 * k, 'text-anchor': 'middle', class: 'fr', text: txt, 'data-i': e.i }));
              if (e.tech && pv !== null) { const y = Y(e.s); if (e.tech === 's') svg.append(s('line', { x1: pv + 7, x2: X - 7, y1: y + 4, y2: y - 4, class: 'tk' })); else svg.append(s('path', { d: `M${pv + 3} ${y - 10}Q${(pv + X) / 2} ${y - 18} ${X - 3} ${y - 10}`, class: 'tk' }), s('text', { x: (pv + X) / 2, y: y - 16, 'text-anchor': 'middle', class: 'mini', text: e.tech })); }
              if (e.short) svg.append(s('circle', { cx: X, cy: Y(e.s) - 12.5 * k, r: 1.7, class: 'dotm' })); if (e.accent) svg.append(s('path', { d: `M${X - 4} ${y0 - 14}l8 3l-8 3`, class: 'tk' }));
              const inf = info.get(e.i); if (hasLab && inf) svg.append(s('text', { x: X, y: labY, 'text-anchor': 'middle', class: 'lb ' + (inf.role || ''), text: labelFor(o.labels, e.midi, { key: o.key, mode: o.mode, chord: e.chord, name: inf.name }) }));
              if (showF && e.k === 'n') svg.append(s('text', { x: X, y: finY, 'text-anchor': 'middle', class: 'fg', text: e.fing })); if (pl && pl[e.i]) svg.append(s('text', { x: X, y: pluY, 'text-anchor': 'middle', class: 'pk', text: pl[e.i] }));
            }
            if (base(e.len) !== 1) svg.append(s('line', { x1: X, x2: X, y1: base(e.len) === 2 ? stemY + stemH / 2 : stemY, y2: stemY + stemH, class: 'sm' })); if (/\./.test(e.len)) svg.append(s('circle', { cx: X + 5, cy: stemY + stemH - 3, r: 1.6, class: 'dotm' }));
          });
          for (let i = 0; i < ev.length; i++) { // beams inside each beat
            const e = ev[i]; if (e.k === 'r') continue; const f = FL[base(e.len)], g = Math.floor((e.t - b.start) / beat), same = (j) => ev[j] && ev[j].k !== 'r' && Math.floor((ev[j].t - b.start) / beat) === g, by = stemY + stemH;
            for (let lv = 1; lv <= f; lv++) { const y = by - (lv - 1) * 4.5, nx = same(i + 1) && FL[base(ev[i + 1].len)] >= lv, bk = same(i - 1) && FL[base(ev[i - 1].len)] >= lv; if (nx) svg.append(s('line', { x1: pos[i], x2: pos[i + 1], y1: y, y2: y, class: 'bm' })); else if (!bk) svg.append(s('line', { x1: pos[i], x2: pos[i] + (same(i - 1) && !same(i + 1) ? -6 : 6), y1: y, y2: y, class: 'bm' })); }
            if (/t/.test(e.len) && same(i + 1) && !same(i - 1)) { let j = i; while (same(j + 1)) j++; svg.append(s('text', { x: (pos[i] + pos[j]) / 2, y: by + 12, 'text-anchor': 'middle', class: 'mini trip', text: '3' })); }
          }
          x += w; svg.append(s('line', { x1: x, x2: x, y1: Y(3), y2: Y(0), class: 'bl' }));
        });
        inner.append(svg);
      });
    };
    onSize(wrap, draw);
    return {
      el: wrap, legend,
      set: (patch) => { Object.assign(o, patch); words(); draw(W0); },
      cursor: (i) => { const q = places[i]; if (!q) return; if (cur && cur.band !== q.band) cur.band.setAttribute('visibility', 'hidden'); q.band.setAttribute('x', q.X - 11); q.band.setAttribute('visibility', 'visible'); const rowTop = q.svg.offsetTop === undefined ? q.svg.getBoundingClientRect().top - inner.getBoundingClientRect().top : q.svg.offsetTop; if (!cur || cur.row !== q.row) { const rt = q.svg.getBoundingClientRect(), wt = wrap.getBoundingClientRect(); if (rt.top < wt.top || rt.bottom > wt.bottom) wrap.scrollTop += rt.top - wt.top - 4; } cur = q; return rowTop; },
      clear: () => { if (cur) cur.band.setAttribute('visibility', 'hidden'); cur = null; }
    };
  }
  function describe(p) { return p.bars.map((b, i) => `Bar ${i + 1}${b.chords[0] ? ', ' + b.chords.map((c) => c.name).join(' then ') : ''}: ` + p.events.slice(b.first, b.first + b.n).map((e) => (e.k === 'r' ? 'rest' : e.k === '~' ? 'hold' : e.k === 'x' ? 'dead note' : `${T.STRINGS[e.s].n} string ${e.f ? 'fret ' + e.f : 'open'}`)).join(', ')).join('. '); }

  BC.neck = { neck, tab, marksFor, labelFor, LABELS, SOLFA, THICK };
})(window);
