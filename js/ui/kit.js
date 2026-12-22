/* Small building blocks: elements, icons, sheets, messages and charts.
   Text always goes in as text, never as HTML, so nothing you type or import can run as code. */
(function (root) {
  'use strict';
  const BC = root.BC = root.BC || {};
  const NS = 'http://www.w3.org/2000/svg';

  function fillIn(el, props, kids) {
    for (const [k, v] of Object.entries(props || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'text') { if (typeof v === 'string' && /\d-\d/.test(v) && el.namespaceURI !== NS) v.split(/(\d+(?:-\d+)+)/).forEach((t, i) => { if (!t) return; if (i % 2) { const b = document.createElement('span'); b.className = 'nb'; b.textContent = t; el.append(b); } else el.append(t); }); else el.textContent = v; } // 6-4-1-5 stays on one line
      else if (k === 'class') el.setAttribute('class', v);
      else if (k === 'value' && 'value' in el) el.value = v;
      else if (k === 'checked') el.checked = !!v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    add(el, kids);
    return el;
  }
  function add(el, kids) { kids.flat(4).forEach((k) => { if (k === null || k === undefined || k === false) return; el.append(k.nodeType ? k : document.createTextNode(String(k))); }); return el; }
  const h = (tag, props, ...kids) => { const el = document.createElement(tag); if (tag === 'form') el.noValidate = true; return fillIn(el, props, kids); }; // forms explain mistakes in the app's own words
  const s = (tag, props, ...kids) => fillIn(document.createElementNS(NS, tag), props, kids);
  const clear = (el) => { while (el.firstChild) el.firstChild.remove(); return el; };
  const swap = (el, ...kids) => add(clear(el), kids);

  const PATHS = {
    today: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', train: 'M3 12h18M6 8v8M18 8v8M9 6v12M15 6v12', songs: 'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
    library: 'M4 5h16v12H4zM10 8.5v5l4.5-2.5zM8 20h8', progress: 'M4 20V4M4 20h16M8 16l4-5 3 3 5-7', metro: 'M8 3h8l3 18H5zM12 16 17.5 6M7 16h10', back: 'M15 5l-7 7 7 7', close: 'M6 6l12 12M18 6L6 18',
    play: 'M7 4.5v15l12-7.5z', stop: 'M6 6h12v12H6z', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', check: 'M5 12.5l4.5 4.5L19 7.5', swap: 'M4 8h13l-3-3M20 16H7l3 3', ear: 'M7 10a5 5 0 0 1 10 0c0 4-3 4.5-3 7.5a2.5 2.5 0 0 1-5 0M10 10a2 2 0 0 1 4 0c0 1.5-1.5 2-1.5 3.5',
    save: 'M6 4h12v16l-6-4.5L6 20z', more: 'M9 5l7 7-7 7', down: 'M5 9l7 7 7-7', gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1',
    timer: 'M12 7a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 10v4l2.5 1.5M9.5 3h5M12 3v4', link: 'M10 14l8-8M12 5h7v7M18 14v5H5V6h5', edit: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', trash: 'M5 7h14M10 11v6M14 11v6M7 7l1 13h8l1-13M9 7V4h6v3', eye: 'M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z', search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L21 21', hand: 'M8 12V6a1.5 1.5 0 0 1 3 0v5M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10.5V6a1.5 1.5 0 0 1 3 0v8c0 4-2.5 7-6 7-3 0-4.5-1.5-6-4.500L3.500 13a1.500 1.500 0 0 1 2.600-1.500L8 14.500'
  };
  const icon = (name, size) => s('svg', { viewBox: '0 0 24 24', width: size || 24, height: size || 24, fill: name === 'play' || name === 'stop' ? 'currentColor' : 'none', stroke: name === 'play' || name === 'stop' ? 'none' : 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', class: 'ic' }, s('path', { d: PATHS[name] }));
  const btn = (label, onClick, cls, ic, extra) => h('button', Object.assign({ type: 'button', class: 'btn ' + (cls || ''), onClick }, extra), ic ? icon(ic, 20) : null, label ? h('span', { text: label }) : null);
  const iconBtn = (label, ic, onClick, cls) => h('button', { type: 'button', class: 'ib ' + (cls || ''), 'aria-label': label, title: label, onClick }, icon(ic));

  /* choose one from a short list */
  function seg(label, options, value, onPick, cls) {
    const box = h('div', { class: 'seg ' + (cls || ''), role: 'group', 'aria-label': label });
    const draw = (v) => { const had = box.contains(document.activeElement); value = v; swap(box, options.map(([id, text]) => h('button', { type: 'button', 'aria-pressed': String(id === v), onClick: () => { if (id !== value || cls === 'again') { draw(id); onPick(id); } } }, text))); if (had) { const b = box.querySelector('[aria-pressed=true]'); if (b) b.focus({ preventScroll: true }); } };
    draw(value); box.set = draw;
    return box;
  }
  /* change what is in the bottom bar without losing the keyboard's place */
  function dockIn(dock, ...kids) { const had = dock.contains(document.activeElement); swap(dock, kids); if (had) { const q = dock.querySelector('.q'), b = q || dock.querySelector('#go') || dock.querySelector('button'); if (b) { if (b === q) q.tabIndex = -1; b.focus({ preventScroll: true }); } } }
  const field = (label, input, hint) => { if (!input.id) input.id = 'f' + Math.random().toString(36).slice(2, 8); return h('div', { class: 'field' }, h('label', { for: input.id, text: label }), input, hint ? h('p', { class: 'hint', text: hint }) : null); };
  const select = (options, value, onChange, extra) => { const el = h('select', Object.assign({ onChange: () => onChange(el.value) }, extra), options.map(([v, t]) => h('option', { value: v, selected: v === value ? 'selected' : null }, t))); return el; };

  /* a panel that slides over the page. Focus stays inside; Escape or the shade closes it */
  let openSheet = null;
  function sheet(title, body, opt) {
    if (openSheet) openSheet.close();
    const before = document.activeElement;
    const panel = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, tabindex: '-1' },
      h('div', { class: 'sheet-head' }, h('h2', { text: title }), iconBtn('Close', 'close', () => close())), h('div', { class: 'sheet-body' }, body));
    const shade = h('div', { class: 'shade', onClick: (e) => { if (e.target === shade) close(); } }, panel);
    const keys = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
      if (e.key === 'Tab') { const f = [...panel.querySelectorAll('button,input,select,textarea,a[href]')].filter((x) => !x.disabled && x.offsetParent); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && (document.activeElement === a || document.activeElement === panel)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    };
    function close() { if (!shade.isConnected) return; shade.remove(); document.removeEventListener('keydown', keys, true); document.body.classList.remove('locked'); openSheet = null; if (opt && opt.onClose) opt.onClose(); if (before && before.isConnected) before.focus({ preventScroll: true }); }
    document.addEventListener('keydown', keys, true); document.body.append(shade); document.body.classList.add('locked'); panel.focus({ preventScroll: true });
    openSheet = { close, panel };
    return openSheet;
  }
  function ask(title, text, yes, onYes, danger) { const s1 = sheet(title, h('div', { class: 'stack' }, h('p', { text }), h('div', { class: 'row' }, btn(yes, () => { s1.close(); onYes(); }, danger ? 'danger' : 'pri'), btn('Cancel', () => s1.close())))); }

  let toastEl = null, toastT = null;
  function toast(msg, label, act) {
    if (toastEl) toastEl.remove(); clearTimeout(toastT);
    toastEl = h('div', { class: 'toast', role: 'status' }, h('span', { text: msg }), label ? h('button', { type: 'button', text: label, onClick: () => { toastEl.remove(); act(); } }) : null);
    document.body.append(toastEl); toastT = setTimeout(() => toastEl && toastEl.remove(), label ? 7000 : 3500);
  }

  /* ---- words and numbers ---- */
  const mins = (secs) => { const m = Math.round(secs / 60); return m < 1 ? (secs > 0 ? 'under a minute' : '0 minutes') : m === 1 ? '1 minute' : m < 60 ? `${m} minutes` : `${Math.floor(m / 60)} h ${m % 60 ? (m % 60) + ' min' : ''}`.trim(); };
  const clock = (secs) => `${Math.floor(Math.max(0, secs) / 60)}:${String(Math.floor(Math.max(0, secs) % 60)).padStart(2, '0')}`;
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const niceDay = (d, short) => { const x = BC.store.fromDay(d); return short ? `${x.getDate()} ${MONTHS[x.getMonth()].slice(0, 3)}` : `${BC.coach.DAY_NAMES[BC.coach.weekday(d)]} ${x.getDate()} ${MONTHS[x.getMonth()]}`; };
  const plural = (n, one, many) => `${n} ${n === 1 ? one : (many || one + 's')}`;

  /* ---- charts, drawn only from saved results ---- */
  function onSize(el, draw) { let w = 0; const go = () => { const n = Math.floor(el.clientWidth); if (n && n !== w) { w = n; draw(n); } }; if (root.ResizeObserver) new ResizeObserver(go).observe(el); requestAnimationFrame(go); }
  const niceStep = (r) => { const p = Math.pow(10, Math.floor(Math.log10(r))), u = r / p; return (u <= 1 ? 1 : u <= 2 ? 2 : u <= 5 ? 5 : 10) * p; };

  /* series: [{ name, cls, points: [{ d, y }] }]; one shared x axis of dates, one y axis */
  function lineChart(series, o) {
    o = o || {};
    const dates = [...new Set(series.flatMap((q) => q.points.map((p) => p.d)))].sort();
    const box = h('div', { class: 'chart' }), plot = h('div', { class: 'plot', tabindex: '0', role: 'img', 'aria-label': o.label || 'Chart' }), tip = h('div', { class: 'tip', hidden: true });
    const table = h('table', { class: 'data' }, h('thead', null, h('tr', null, h('th', { text: 'Date' }), series.map((q) => h('th', { text: q.name })))), h('tbody', null, dates.map((d) => h('tr', null, h('td', { text: niceDay(d, true) }), series.map((q) => { const p = q.points.find((z) => z.d === d); return h('td', { text: p ? p.y : '' }); })))));
    const legend = series.length > 1 ? h('div', { class: 'legend' }, series.map((q) => h('span', null, h('i', { class: q.cls }), q.name))) : null;
    plot.append(tip);
    const H = o.height || 200;
    onSize(plot, (W) => {
      const old = plot.querySelector('svg'); if (old) old.remove();
      const ys = series.flatMap((q) => q.points.map((p) => p.y)).concat(o.goal ? [o.goal] : []);
      const step = niceStep(Math.max(5, (Math.max(...ys) - Math.min(...ys)) / 3)); let lo = Math.floor((Math.min(...ys) - step * 0.4) / step) * step, hi = Math.ceil((Math.max(...ys) + step * 0.4) / step) * step; lo = Math.max(0, lo); if (hi === lo) hi = lo + step;
      const L = 34, Rr = 16, Tt = 12, B = 26, days = dates.map((d) => BC.store.daysBetween(dates[0], d)), X = (i) => (dates.length === 1 ? (L + W - Rr) / 2 : L + ((W - L - Rr) * days[i]) / days[days.length - 1]), Y = (v) => Tt + (H - Tt - B) * (1 - (v - lo) / (hi - lo));
      const g = s('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` });
      for (let v = lo; v <= hi + 0.01; v += step) g.append(s('line', { x1: L, x2: W - Rr, y1: Y(v), y2: Y(v), class: 'grid' }), s('text', { x: L - 7, y: Y(v) + 4, 'text-anchor': 'end', class: 'ax', text: Math.round(v) }));
      if (o.goal && o.goal >= lo && o.goal <= hi) g.append(s('line', { x1: L, x2: W - Rr, y1: Y(o.goal), y2: Y(o.goal), class: 'ref' }), s('text', { x: L + 4, y: Y(o.goal) - 5, class: 'ax', text: `${o.goalName || 'Goal'} ${o.goal}` }));
      const ticks = dates.length <= 1 ? [0] : W < 420 ? [0, dates.length - 1] : [0, Math.floor((dates.length - 1) / 2), dates.length - 1];
      [...new Set(ticks)].forEach((i) => g.append(s('text', { x: X(i), y: H - 7, 'text-anchor': i === 0 && dates.length > 1 ? 'start' : i === dates.length - 1 && dates.length > 1 ? 'end' : 'middle', class: 'ax', text: niceDay(dates[i], true) })));
      series.forEach((q) => {
        const pts = q.points.map((p) => [X(dates.indexOf(p.d)), Y(p.y), p]);
        if (pts.length > 1) g.append(s('path', { d: 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L'), class: 'ln ' + q.cls }));
        pts.forEach((p, i) => { if (pts.length <= 14 || i === pts.length - 1) g.append(s('circle', { cx: p[0], cy: p[1], r: 4.5, class: 'dot ' + q.cls })); });
      });
      const cross = s('line', { y1: Tt, y2: H - B, class: 'cross', visibility: 'hidden' }); g.append(cross); plot.prepend(g);
      let at = dates.length - 1;
      const show = (i) => { at = Math.max(0, Math.min(dates.length - 1, i)); cross.setAttribute('x1', X(at)); cross.setAttribute('x2', X(at)); cross.setAttribute('visibility', 'visible'); swap(tip, h('b', { text: niceDay(dates[at], true) }), series.map((q) => { const p = q.points.find((z) => z.d === dates[at]); return p ? h('div', null, h('i', { class: q.cls }), h('strong', { text: p.y + (o.unit || '') }), ' ' + q.name) : null; })); tip.hidden = false; const w = tip.offsetWidth; tip.style.left = Math.max(0, Math.min(W - w, X(at) - w / 2)) + 'px'; };
      const hide = () => { tip.hidden = true; cross.setAttribute('visibility', 'hidden'); };
      const near = (e) => { const x = e.clientX - plot.getBoundingClientRect().left; let b = 0; dates.forEach((_, i) => { if (Math.abs(X(i) - x) < Math.abs(X(b) - x)) b = i; }); show(b); };
      plot.onpointermove = near; plot.onpointerdown = near; plot.onpointerleave = hide; plot.onfocus = () => show(at); plot.onblur = hide;
      plot.onkeydown = (e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); show(at - 1); } if (e.key === 'ArrowRight') { e.preventDefault(); show(at + 1); } };
    });
    const det = h('details', { class: 'asTable' }, h('summary', { text: 'Show as a table' }), h('div', { class: 'scroll' }, table));
    return add(box, [legend, plot, det]);
  }

  /* bars: [{ label, value, tip, on }] */
  function barChart(bars, o) {
    o = o || {}; const H = o.height || 150, box = h('div', { class: 'chart' }), plot = h('div', { class: 'plot' }), tip = h('div', { class: 'tip', hidden: true }); plot.append(tip);
    const max = Math.max(1, ...bars.map((b) => b.value));
    onSize(plot, (W) => {
      const old = plot.querySelector('svg'); if (old) old.remove();
      const top = 20, B = 24, slot = W / bars.length, bw = Math.min(24, slot - 3), g = s('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': (o.label || 'Chart') + ': ' + bars.filter((b) => b.value).map((b) => b.tip).join(', ') });
      g.append(s('line', { x1: 0, x2: W, y1: H - B, y2: H - B, class: 'grid' }));
      const best = bars.reduce((a, b, i) => (b.value > bars[a].value ? i : a), 0);
      bars.forEach((b, i) => {
        const x = slot * i + (slot - bw) / 2, hh = b.value ? Math.max(4, ((H - top - B) * b.value) / max) : 0, y = H - B - hh, r = Math.min(4, hh);
        if (hh) g.append(s('path', { d: `M${x} ${H - B}V${y + r}q0 ${-r} ${r} ${-r}H${x + bw - r}q${r} 0 ${r} ${r}V${H - B}z`, class: 'bar' + (b.on ? ' on' : '') }));
        if (b.value && (bars.length <= 7 || i === best)) g.append(s('text', { x: x + bw / 2, y: y - 5, 'text-anchor': 'middle', class: 'ax val', text: Math.round(b.value) }));
        if (b.label) g.append(s('text', { x: x + bw / 2, y: H - 7, 'text-anchor': 'middle', class: 'ax', text: b.label }));
        const zone = s('rect', { x: slot * i, y: 0, width: slot, height: H, fill: 'transparent', tabindex: b.value ? '0' : null, 'aria-label': b.tip });
        const show = () => { swap(tip, h('div', { text: b.tip })); tip.hidden = false; tip.style.left = Math.max(0, Math.min(W - tip.offsetWidth, x + bw / 2 - tip.offsetWidth / 2)) + 'px'; }; const hide = () => { tip.hidden = true; };
        zone.addEventListener('pointerenter', show); zone.addEventListener('pointerleave', hide); zone.addEventListener('focus', show); zone.addEventListener('blur', hide); g.append(zone);
      });
      plot.prepend(g);
    });
    return add(box, [plot]);
  }
  const meter = (value, max, cls) => h('div', { class: 'meter ' + (cls || ''), role: 'img', 'aria-label': `${Math.round((value / max) * 100)} percent` }, h('i', { style: `width:${Math.max(0, Math.min(100, (value / max) * 100))}%` }));
  const empty = (title, text, action) => h('div', { class: 'empty' }, h('strong', { class: 't', text: title }), h('p', { text }), action || null);

  BC.kit = { h, s, add, clear, swap, dockIn, icon, btn, iconBtn, seg, field, select, sheet, ask, toast, mins, clock, niceDay, plural, lineChart, barChart, meter, empty, onSize, closeSheet: () => openSheet && openSheet.close(), sheetOpen: () => !!openSheet };
})(window);
