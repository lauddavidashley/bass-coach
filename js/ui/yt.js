/* YouTube lessons inside the app: speed, chapters and an A to B loop.
   The video only loads when you press play, to save data. Where YouTube cannot be shown
   (offline, opened straight from a file, or inside a Claude page) you get a link that opens at the right moment. */
(function (root) {
  'use strict';
  const BC = root.BC = root.BC || {};
  const { h, btn, seg, clock, swap, toast } = BC.kit;
  let api = null, blocked = false;
  document.addEventListener('securitypolicyviolation', (e) => { if (/youtube/.test(e.blockedURI || '')) blocked = true; });

  const link = (id, at) => `https://www.youtube.com/watch?v=${id}${at ? `&t=${Math.floor(at)}s` : ''}`;
  function why() {
    if (root.claude && root.claude.use) return 'Videos open on YouTube from this page.';
    if (!/^https?:$/.test(location.protocol)) return 'YouTube only plays inside the app when it runs from a web address. See the README.';
    if (blocked) return 'YouTube is blocked on this page.';
    if (root.navigator && root.navigator.onLine === false) return 'You are offline.';
    return null;
  }
  function loadApi() {
    if (api) return api;
    api = new Promise((ok, no) => {
      if (root.YT && root.YT.Player) return ok(root.YT);
      const t = setTimeout(() => no(new Error('slow')), 9000), prev = root.onYouTubeIframeAPIReady;
      root.onYouTubeIframeAPIReady = () => { clearTimeout(t); if (prev) prev(); ok(root.YT); };
      const el = h('script', { src: 'https://www.youtube.com/iframe_api', async: true }); el.onerror = () => { clearTimeout(t); no(new Error('blocked')); }; document.head.append(el);
    }).catch((e) => { api = null; throw e; });
    return api;
  }

  /* v: { id, t, ch, emb } */
  function player(v, opt) {
    opt = opt || {};
    const frame = h('div', { class: 'video' }), ctl = h('div', { class: 'stack sm' }), el = h('div', { class: 'stack sm' }, frame, ctl);
    let p = null, tick = null, a = null, b = null, dead = false, at = opt.at || 0;
    const go = (t) => { at = t; if (p && p.seekTo) { p.seekTo(t, true); p.playVideo(); } else { const stop = why(); if (stop || v.emb === false) root.open(link(v.id, t), '_blank', 'noopener'); else start(); } };
    function facade(msg) {
      const stop = msg || (v.emb === false ? 'This teacher only allows it on YouTube.' : why());
      swap(frame, h('div', { class: 'off' }, stop ? h('p', { text: stop }) : null, stop ? null : btn('Play here', start, '', 'play'), h('a', { class: stop ? 'btn' : '', href: link(v.id, at), target: '_blank', rel: 'noopener noreferrer' }, stop ? 'Open on YouTube' : 'or open it on YouTube')));
      chapters(false);
    }
    function chapters(live) {
      const loop = h('div', { class: 'row tight' });
      const drawLoop = () => swap(loop, btn(a === null ? 'Set loop start' : `Start ${clock(a)}`, () => { a = p.getCurrentTime(); if (b !== null && b <= a) b = null; drawLoop(); }), btn(b === null ? 'Set loop end' : `End ${clock(b)}`, () => { const t = p.getCurrentTime(); if (a === null) a = Math.max(0, t - 4); if (t <= a) { toast('The end has to come after the start.'); return; } b = t; p.seekTo(a, true); drawLoop(); }), a !== null || b !== null ? btn('Clear', () => { a = b = null; drawLoop(); }, 'quiet') : null);
      if (live) drawLoop();
      swap(ctl, live ? h('div', { class: 'stack sm' }, seg('Video speed', [[0.5, 'Half speed'], [0.75, '0.75'], [1, 'Full speed']], 1, (r) => p.setPlaybackRate(r), 'fill'), loop) : null,
        v.ch && v.ch.length ? h('div', { class: 'row tight' }, v.ch.map(([t, name]) => h('button', { type: 'button', class: 'btn small', onClick: () => go(t) }, `${clock(t)} ${name}`))) : null);
    }
    async function start() {
      const holder = h('div'); swap(frame, h('div', { class: 'off' }, h('p', { text: 'Loading the video' })));
      try {
        const YT = await loadApi(); if (dead) return; swap(frame, holder);
        p = new YT.Player(holder, { videoId: v.id, host: 'https://www.youtube-nocookie.com', playerVars: { playsinline: 1, rel: 0, start: Math.floor(at), autoplay: 1 },
          events: { onReady: () => { chapters(true); if (at) p.seekTo(at, true); p.playVideo(); }, onError: () => { stopTick(); p = null; facade('This video will not play here.'); } } });
        tick = setInterval(() => { if (p && p.getCurrentTime && b !== null && a !== null) { const t = p.getCurrentTime(); if (t >= b || t < a - 1.5) p.seekTo(a, true); } }, 120);
      } catch (e) { facade('The video could not load. Check your connection.'); }
    }
    const stopTick = () => { clearInterval(tick); tick = null; };
    facade();
    return { el, go, destroy: () => { dead = true; stopTick(); try { if (p && p.destroy) p.destroy(); } catch (e) { /* already gone */ } p = null; }, _player: () => p };
  }
  BC.yt = { player, link, why, loadApi };
})(window);
