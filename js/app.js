/* Starts the app: routes, navigation, keyboard and pedal control, saving online, installing. */
(function (root) {
  'use strict';
  const BC = root.BC;
  const { h, swap, icon, iconBtn, toast, closeSheet, sheetOpen } = BC.kit;
  const P = BC.pages, L = BC.library, St = BC.store, K = BC.coach, A = BC.audio, C = BC.content;
  const NAV = [['#today', 'Today', 'today'], ['#train', 'Train', 'train'], ['#songs', 'Songs', 'songs'], ['#library', 'Library', 'library'], ['#progress', 'Progress', 'progress']];
  const UNDER = { today: '#today', do: '#today', baseline: '#today', setup: '#today', train: '#train', speed: '#train', licks: '#train', passing: '#train', groove: '#train', theory: '#train', neck: '#train', builder: '#train', translate: '#train', drill: '#train', ex: '#train', learn: '#train', songs: '#songs', song: '#songs', library: '#library', video: '#library', mine: '#library', line: '#library', notes: '#library', progress: '#progress' };
  const view = h('main', { id: 'view', tabindex: '-1' }), nav = h('nav', { class: 'nav', 'aria-label': 'Main' }), top = h('div'); let cur = null, installEvt = null, scrolls = {}, lastHash = null;

  const hrefOf = (id) => (C.PASSING.concat(C.THEORY).some((l) => l.id === id) ? '#learn-' + id : id.startsWith('sg-') ? '#song-' + id : '#ex-' + id);
  function resolve(hash) {
    const [, name, arg] = /^#?([a-z]*)-?(.*)$/i.exec(hash) || [];
    switch (name || 'today') {
      case 'today': return P.todayPage(); case 'do': return P.doPage(+arg); case 'baseline': return P.baselinePage(arg === '' ? undefined : +arg);
      case 'train': return P.trainPage(); case 'speed': return P.speedPage(); case 'licks': return P.licksPage(); case 'passing': return P.passingPage(); case 'theory': return P.theoryPage(); case 'groove': return P.groovePage(); case 'neck': return P.neckPage();
      case 'ex': case 'learn': return P.freePage(arg);
      case 'drill': { if (!K.DRILLS[arg]) return P.missing(); const r = BC.study.drill(arg, { source: 'free', min: 5, nextLabel: 'Done', done: () => { go('#theory'); } }); return { title: K.DRILLS[arg].name, back: '#theory', el: r.el, destroy: r.destroy, keys: r.keys, play: true, noNav: true, focus: 'passing' }; }
      case 'builder': { const r = BC.study.build({ key: 'D', prog: '1 5 6 4' }, { source: 'free', min: 8, nextLabel: 'Done', done: () => { go('#passing'); } }); return { title: 'Line builder', back: '#passing', el: r.el, destroy: r.destroy, keys: r.keys, play: true, noNav: true, focus: 'passing' }; }
      case 'translate': { const r = BC.study.translator(); return { title: 'Numbers to tab', back: '#licks', el: h('div', { class: 'wrap narrow', style: 'max-width:900px' }, r.el), destroy: r.destroy, focus: 'licks' }; }
      case 'songs': return P.songsPage(); case 'song': return P.songPage(arg);
      case 'library': return L.videosPage(); case 'video': return L.videoPage(arg); case 'mine': return L.minePage(); case 'line': return L.linePage(arg); case 'notes': return L.notesPage();
      case 'progress': return P.progressPage(); case 'setup': return L.setupPage(); default: return P.missing();
    }
  }
  function show(keep) {
    const hash = held || location.hash || '#today', name = (/^#([a-z]*)/i.exec(hash) || [])[1] || 'today'; if (lastHash && !keep) scrolls[lastHash] = root.scrollY;
    if (cur && cur.destroy) cur.destroy(); const run = A._run(); if (run && run.o.owner !== 'metro') A.stop(); if (!keep) closeSheet();
    let pg; try { pg = resolve(hash); } catch (e) { console.error(e); pg = { title: 'Something went wrong', back: '#today', el: h('div', { class: 'wrap stack' }, h('p', { class: 'lead', text: 'This screen could not open. Your saved progress is safe.' }), h('p', { class: 'mute', text: String(e && e.message) }), h('a', { class: 'btn pri', href: '#today', style: 'justify-self:start' }, 'Go to today')) }; }
    if (pg.redirect) { swapTo(pg.redirect); return; }
    cur = pg; document.body.className = 'f-' + (pg.focus || (St.get('workouts', St.day()) || {}).focus || 'speed'); document.title = (pg.title && name !== 'today' ? pg.title + ' - ' : '') + 'Bass Coach';
    swap(top, pg.bare ? null : h('header', { class: 'top' }, pg.back ? iconBtn('Back', 'back', () => { go(pg.back); }) : null, h('h1', { class: pg.title.length > 34 ? 'long' : null }, h('span', { text: pg.title }), pg.sub ? h('span', { class: 'mute', style: 'display:block;font:500 14px var(--text);letter-spacing:0;margin-top:3px', text: pg.sub }) : null), BC.tools.button()));
    const look = getComputedStyle(document.body), bar = document.querySelector('meta[name=theme-color]'); if (bar) bar.content = look.getPropertyValue(pg.bare ? '--day' : '--ground').trim(); // the phone's status bar matches the page
    drawWarning(); swap(view, warning, top, pg.el); nav.hidden = !!pg.noNav && root.innerWidth < 900; const under = UNDER[name] || '#today'; [...nav.querySelectorAll('a')].forEach((a) => { if (a.getAttribute('href') === under) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (!keep) { const y = lastHash !== hash && !pg.play && scrolls[hash] && backwards ? scrolls[hash] : 0; root.scrollTo(0, y); if (lastHash !== null && lastHash !== hash) view.focus({ preventScroll: true }); }
    backwards = false; lastHash = hash;
  }
  /* Where to go. Normally the address keeps track. Some embedded previews refuse to change it, so the app then remembers for itself */
  let held = null;
  function go(hash) { if (!held) { location.hash = hash; if (location.hash === hash) return; } held = hash; show(); }
  /* the same, without leaving a step to come back to */
  function swapTo(hash) { if (held) return go(hash); try { root.history.replaceState(null, '', hash); } catch (e) { return go(hash); } if (location.hash !== hash) return go(hash); show(); }
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); const to = a.getAttribute('href'); if (to === lastHash) show(); else go(to); });
  let backwards = false; root.addEventListener('popstate', () => { backwards = true; });
  const redraw = (keep) => { const y = root.scrollY; show(true); root.scrollTo(0, keep === false ? 0 : y); };
  const warning = h('div'), drawWarning = () => swap(warning, banner());
  function banner() { return St.mode === 'memory' && St.online !== 'on' ? h('div', { class: 'banner', role: 'status' }, 'This browser is not saving your progress.', h('button', { type: 'button', text: 'What to do', onClick: () => { go('#setup'); } })) : St.error === 'write' ? h('div', { class: 'banner', role: 'alert' }, 'Your last change could not be saved. Storage may be full.', h('button', { type: 'button', text: 'Back it up', onClick: () => { go('#setup'); } })) : null; }

  /* keyboard and page-turn pedals */
  const KEYS = { ' ': 'go', Enter: 'go', ArrowRight: 'next', PageDown: 'next', ArrowLeft: 'prev', PageUp: 'prev', ArrowUp: 'up', ArrowDown: 'down' };
  document.addEventListener('keydown', (e) => {
    if (sheetOpen() || e.ctrlKey || e.metaKey || e.altKey) return; const t = e.target, tag = t.tagName; if (/INPUT|TEXTAREA|SELECT|SUMMARY/.test(tag) || t.closest('[data-keys]')) return; if ((e.key === 'Enter' || e.key === ' ') && /BUTTON|A/.test(tag)) return;
    if (t.classList && t.classList.contains('plot')) return;
    if (cur && cur.keys) { const k = KEYS[e.key] || (/^\d$/.test(e.key) ? e.key : null); if (k && cur.keys(k)) e.preventDefault(); }
  });

  root.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; });
  const installable = () => !!installEvt; async function install() { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; installEvt = null; redraw(); }

  function start() {
    St.init(); const v = St.state.profile.vol; Object.keys(v).forEach((k) => A.setVolume(k, v[k])); A.setClick(St.state.profile.click); L.register(); K.setSongLookup((id) => P.songList().find((s) => s.id === id));
    swap(nav, h('div', { class: 'brand', text: 'Bass Coach' }), NAV.map(([href, t, ic]) => h('a', { href }, icon(ic), h('span', { text: t }))));
    swap(document.getElementById('app'), nav, view); root.addEventListener('hashchange', () => show()); root.addEventListener('resize', () => { if (cur) nav.hidden = !!cur.noNav && root.innerWidth < 900; });
    St.subscribe((what) => { if (what === 'status') drawWarning(); if (what === 'sync') { L.register(); A.setClick(St.state.profile.click); if (cur && !cur.play && !sheetOpen()) redraw(); } });
    let today = St.day(); setInterval(() => { if (St.day() !== today) { today = St.day(); if (cur && !cur.play) redraw(false); } }, 30000);
    show(); St.connectClaude().catch(() => {});
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !(root.claude && root.claude.use)) navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  BC.app = { show, redraw, go, swapTo, hrefOf, installable, install, start, resolve, current: () => cur, shown: () => lastHash };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window);
