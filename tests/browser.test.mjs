/* Uses the app the way a player would, in a real browser: phone and desktop sizes.
   Needs Playwright (not needed to run the app):  npm i --no-save playwright && npx playwright install chromium
   Then:  npm run test:browser                                                                                 */
import test, { before, after } from 'node:test'; import assert from 'node:assert/strict'; import { spawn } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import fs from 'node:fs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), PORT = +(process.env.PORT || 8147), URL0 = `http://localhost:${PORT}/`;
const pw = await import(process.env.PLAYWRIGHT ? pathToFileURL(process.env.PLAYWRIGHT).href : 'playwright'); const chromium = pw.chromium || pw.default.chromium;
let browser, server;
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }, DESK = { viewport: { width: 1280, height: 850 } };

before(async () => {
  server = spawn(process.execPath, [path.join(ROOT, 'tools', 'serve.mjs'), String(PORT)], { stdio: 'pipe' });
  await new Promise((ok, no) => { server.stdout.once('data', ok); server.once('exit', no); setTimeout(no, 8000); });
  browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
});
after(async () => { await browser.close(); server.kill(); });

/* a new visitor. Any script error fails the test */
async function visit(size, opt = {}) {
  const ctx = await browser.newContext(Object.assign({ serviceWorkers: 'block' }, size || PHONE, opt.ctx)); if (opt.clock) await ctx.clock.install({ time: new Date(opt.clock) }); if (opt.init) await ctx.addInitScript(opt.init, opt.arg);
  const page = await ctx.newPage(); page.errors = []; page.on('pageerror', (e) => page.errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) page.errors.push(m.text()); });
  /* most tests skip the four-beat count-in; the full-set test keeps it */
  const quick = () => page.evaluate(() => { const real = BC.audio.play; BC.audio.play = (o) => real(Object.assign({}, o, { countIn: 0 })); }).catch(() => {}); if (!opt.countIn) page.on('load', quick);
  await page.goto((opt.url || URL0) + (opt.hash || '')); await page.waitForSelector('#view h1');
  page.done = async () => { assert.deepEqual(page.errors, []); await ctx.close(); };
  page.settle = () => page.waitForFunction(() => BC.app.shown() === (location.hash || '#today')); page.to = async (hash) => { await page.evaluate((x) => { location.hash = x; }, hash); await page.settle(); await page.waitForTimeout(40); };
  page.store = (fn, a) => page.evaluate(`(${fn})(BC.store, ${JSON.stringify(a === undefined ? null : a)})`);
  page.tap = (name, o) => page.getByRole('button', Object.assign({ name }, o)).first().click();
  return page;
}
const text = (p, sel) => p.locator(sel).first().innerText();

/* start a set, let the first repetition begin, stop */
async function playABit(p) { await p.click('#go'); await p.waitForFunction(() => /Repetition|Hold it/.test((document.querySelector('.now .big-msg') || {}).textContent || '')); await p.click('#go'); }
/* finish whatever exercise is open, quickly but only through its buttons */
async function getThrough(p) {
  for (let i = 0; i < 60; i++) {
    await p.settle(); const hash = await p.evaluate(() => location.hash);
    const seen = await p.evaluate(() => { const d = document.querySelector('.dock'); return { q: !!(d && !d.hidden && d.querySelector('.q')), go: d && !d.hidden && document.getElementById('go') ? document.getElementById('go').innerText : null, quiz: !!document.querySelector('.ans'), seq: (document.querySelector('.play .big-msg') || {}).innerText, build: !!document.querySelector('.slots') }; });
    if (/^#(do|ex|learn|drill|baseline)/.test(hash) === false) return hash;
    if (seen.q) { const nums = p.locator('.dock .seg.num button'); if (await nums.count()) { await nums.last().click(); await p.tap('Loose'); } else await p.tap('Solid'); continue; }
    if (seen.quiz) { const nx = p.getByRole('button', { name: 'Next', exact: true }); if (await nx.count()) await nx.click(); else { const b = p.locator('.ans button:enabled').first(); if (await b.count()) await b.click(); } await p.waitForTimeout(60); continue; }
    if (seen.build && /Check/.test(seen.go || '')) { await p.click('#go'); const nx = p.locator('.dock .btn').nth(1); if (await nx.count() && !/Reread/.test(await nx.innerText())) { await nx.click(); return p.evaluate(() => location.hash); } return 'build'; }
    if (!seen.go) { // neck drills: tap every fret until it moves on
      await p.evaluate(() => { const c = document.querySelector('.play .neck svg'); const r = c.getBoundingClientRect(); for (let f = 0; f < 13; f++) for (let s = 0; s < 4; s++) c.dispatchEvent(new PointerEvent('click', { bubbles: true, clientX: r.left + 20 + f * 48, clientY: r.top + 20 + s * 36 })); }); const nx = p.getByRole('button', { name: 'Next', exact: true }); if (await nx.count()) await nx.click(); await p.waitForTimeout(400); continue; }
    const fin = p.locator('.dock .btn', { hasText: /^Finish$/ }); if (await fin.count()) { await fin.first().click(); continue; }
    await p.click('#go'); await p.waitForTimeout(90); if (/Start set/.test(seen.go)) await p.waitForFunction(() => /Repetition|Hold it/.test((document.querySelector('.now .big-msg') || {}).textContent || ''));
    if (await p.evaluate((h) => location.hash !== h, hash)) return p.evaluate(() => location.hash);
  }
  throw new Error('Could not get through ' + (await p.evaluate(() => location.hash)));
}

test('sound: clicks are on time, notes are in tune, nothing clips', async () => {
  const p = await visit(DESK); await p.addScriptTag({ content: fs.readFileSync(path.join(ROOT, 'tests', 'audio.page.js'), 'utf8') }); const r = await p.evaluate(() => window.audioChecks());
  for (const [bpm, c] of Object.entries(r.click)) { assert.ok(c.worstMs < 0.5, `${bpm} BPM is off by ${c.worstMs} ms`); assert.ok(Math.abs(c.n - (8.95 * bpm) / 60) <= 1.01, `${bpm} BPM gave ${c.n} clicks`); }
  for (const c of Object.values(r.sub).concat(r.compound)) assert.ok(c.worstMs < 0.5); assert.deepEqual(r.gap, [0, 1, 2, 3, 8, 9, 10, 11]); assert.ok(Math.abs(r.phraseFirst - 2.4) < 0.002);
  assert.equal(r.shortNotes.length, 8); assert.ok(Math.max(...r.shortNotes.map((x, i) => Math.abs(x - i * 0.3))) < 0.004, JSON.stringify(r.shortNotes));
  for (const c of Object.values(r.cents)) assert.ok(Math.abs(c) < 3); assert.ok(r.noteLike.sticks < 0.35 && r.noteLike.hat < 0.35 && r.noteLike.wood < 0.65, 'the click sounds like a note: ' + JSON.stringify(r.noteLike)); for (const v of Object.values(r.drums).concat(r.full)) assert.ok(v > 0.1 && v < 1, 'peak ' + v); await p.done();
});

test('every screen opens on a phone and a desktop without errors or sideways scroll', async () => {
  const routes = ['today', 'baseline', 'baseline-0', 'train', 'speed', 'licks', 'passing', 'theory', 'groove', 'neck', 'builder', 'translate', 'songs', 'library', 'mine', 'notes', 'progress', 'setup', 'nothing-here'];
  for (const size of [{ viewport: { width: 320, height: 568 } }, PHONE, { viewport: { width: 844, height: 390 } }, { viewport: { width: 768, height: 1024 } }, DESK]) {
    const p = await visit(size); const ids = await p.evaluate(() => Object.keys(BC.coach.byId).map((id) => BC.app.hrefOf(id).slice(1)).concat(BC.content.SONGS.map((s) => 'song-' + s.id), Object.keys(BC.coach.DRILLS).map((d) => 'drill-' + d), BC.content.VIDEOS.slice(0, 6).map((v) => 'video-' + v.id)));
    const list = routes.concat(size === PHONE || size === DESK ? ids : ids.filter((_, i) => i % 6 === 0)); assert.ok(ids.length > 130);
    for (const r of list) { await p.evaluate((x) => { location.hash = x; }, r); await p.waitForTimeout(25); const o = await p.evaluate(() => ({ cut: innerWidth < 360 ? [] : [...document.querySelectorAll('select')].filter((s) => { if (!s.offsetWidth) return false; const q = getComputedStyle(s), cv = document.createElement('canvas').getContext('2d'); cv.font = `${q.fontWeight} ${q.fontSize} ${q.fontFamily}`; return cv.measureText(s.selectedOptions[0].textContent).width > s.clientWidth - parseFloat(q.paddingLeft) - parseFloat(q.paddingRight); }).map((s) => s.id + ' ' + s.selectedOptions[0].textContent), over: document.documentElement.scrollWidth - innerWidth, h1: document.querySelector('h1') && document.querySelector('h1').textContent })); assert.ok(o.h1, r + ' has no heading'); assert.notEqual(o.h1, 'Something went wrong', r); assert.ok(o.over <= 0, `${r} is ${o.over}px too wide at ${size.viewport.width}`); assert.deepEqual(o.cut, [], `${r}: a drop-down cuts its text off at ${size.viewport.width}`); }
    await p.done();
  }
});

test('metronome: start, tempo, tap, subdivision, accents, time signature, click gaps, keeps running', async () => {
  const p = await visit(PHONE); await p.locator('.hero .ib').first().click(); await p.waitForSelector('#metro-go'); await p.click('#metro-go'); await p.waitForFunction(() => BC.audio.playing()); assert.equal(await p.evaluate(() => BC.audio._run().bpm), 80);
  await p.getByRole('button', { name: 'Faster' }).click(); await p.getByRole('button', { name: 'Faster' }).click(); await p.getByRole('button', { name: 'Slower' }).click(); assert.equal(await p.evaluate(() => BC.audio._run().bpm), 81); assert.match(await text(p, '.sheet .num'), /81/);
  await p.tap('Sixteenths'); assert.equal(await p.evaluate(() => BC.audio._run().sub), 4); await p.getByRole('button', { name: /^Beat 2/ }).click(); assert.equal(await p.evaluate(() => BC.audio._run().accents[1]), 0);
  await p.selectOption('#m-ts', '3/4'); await p.waitForFunction(() => BC.audio.playing() && BC.audio._run().beats === 3); await p.check('#m-gap'); await p.waitForFunction(() => BC.audio.playing() && BC.audio._run().o.gap && BC.audio._run().o.gap.on === 2);
  const tapB = p.getByRole('button', { name: 'Tap the tempo' }); for (let i = 0; i < 5; i++) { await tapB.click(); await p.waitForTimeout(470); } const got = await p.evaluate(() => BC.tools.state.bpm); assert.ok(got > 95 && got < 128, 'tapped ' + got);
  await p.getByRole('button', { name: 'Close' }).click(); assert.ok(await p.evaluate(() => BC.audio.playing())); await p.to('#train'); assert.ok(await p.evaluate(() => BC.audio.playing()), 'stops when you change page'); assert.match(await p.locator('.top .ib').last().innerText(), /\d+/);
  await p.to('#ex-rh-alt-8'); await p.click('#go'); await p.waitForFunction(() => BC.audio.playing() && BC.audio._run().o.owner !== 'metro'); await p.click('#go'); assert.equal(await p.evaluate(() => BC.tools.state.on), false); await p.done();
});

test('click sound: choosing one keeps it, in the metronome and after a reload', async () => {
  const p = await visit(PHONE, { hash: '#setup' }); assert.equal(await p.inputValue('#st-sound'), 'sticks'); await p.selectOption('#st-sound', 'hat'); assert.equal(await p.evaluate(() => BC.audio.clickSound()), 'hat'); await p.reload(); await p.waitForSelector('h1'); assert.equal(await p.evaluate(() => BC.audio.clickSound()), 'hat'); await p.to('#train'); await p.locator('.top .ib').last().click(); assert.equal(await p.inputValue('#m-sound'), 'hat'); await p.click('#metro-go'); await p.waitForFunction(() => BC.audio.playing()); await p.selectOption('#m-sound', 'wood'); assert.ok(await p.evaluate(() => BC.audio.playing()), 'changing the sound must not stop it'); await p.done();
});

test('timer: countdown and play-and-rest loop', async () => {
  const p = await visit(PHONE, { clock: '2026-12-22T09:00:00' }); await p.to('#train'); await p.tap('Timer'); await p.click('#timer-go'); await p.clock.runFor(5000); assert.equal((await text(p, '.sheet .big-num')).trim(), '9:55'); await p.click('#timer-go'); await p.clock.runFor(5000); assert.equal((await text(p, '.sheet .big-num')).trim(), '9:55');
  await p.tap('Play and rest loop'); await p.selectOption('#tm-work', '30'); await p.selectOption('#tm-off', '10'); await p.selectOption('#tm-n', '2'); await p.click('#timer-go'); await p.clock.runFor(31000); assert.match(await text(p, '.sheet .mute[aria-live]'), /Round 1 of 2: rest/); await p.clock.runFor(10000); assert.match(await text(p, '.sheet .mute[aria-live]'), /Round 2 of 2: play/); await p.done();
});

test('speed ladder: a full set plays to the end, results change the tempo, history survives a reload', async () => {
  const p = await visit(PHONE, { hash: '#ex-rh-alt-8', countIn: true }); const start = await p.evaluate(() => +document.querySelector('.bpm .num').textContent); assert.equal(start, await p.evaluate(() => BC.coach.byId['rh-alt-8'].start));
  await p.locator('.bpm .num').click(); await p.fill('#bpm-type', '240'); await p.tap('Use this tempo'); await p.click('#go'); await p.waitForFunction(() => /Repetition 1/.test(document.querySelector('.now .big-msg').textContent), null, { timeout: 5000 }); await p.waitForSelector('#q-clean', { timeout: 25000 });
  await p.locator('.dock .seg.num button').last().click(); await p.tap('Loose'); await p.waitForSelector('#rest-n'); assert.equal(+(await text(p, '.bpm .num')), 243); const rest1 = await text(p, '#rest-n'); await p.waitForTimeout(2100); assert.notEqual(await text(p, '#rest-n'), rest1);
  await playABit(p); await p.locator('.dock .seg.num button').nth(1).click(); await p.tap('Tight'); await p.waitForSelector('#rest-n'); const after2 = +(await text(p, '.bpm .num')); assert.ok(after2 < 243, 'tempo should fall, was ' + after2);
  await p.getByRole('button', { name: 'Finish' }).click(); assert.match(await text(p, '.now .big-msg'), /Clean at 240 BPM/); let r = await p.store((S) => S.list('results')); assert.equal(r.length, 1); assert.equal(r[0].top, 240); assert.equal(r[0].sets.length, 2); assert.ok(r[0].secs > 0 && r[0].secs < 90);
  await p.reload(); await p.waitForSelector('#view h1'); r = await p.store((S) => S.list('results')); assert.equal(r.length, 1); await p.to('#progress'); assert.match(await text(p, '#view'), /Fastest clean: 240 BPM/); assert.ok(await p.locator('.plot svg').count() >= 1); await p.done();
});

test('slowing down halfway through a set only earns the slower tempo', async () => {
  const p = await visit(PHONE, { hash: '#ex-lh-1234' }); await p.click('#go'); await p.waitForFunction(() => /Repetition 1/.test(document.querySelector('.now .big-msg').textContent)); for (let i = 0; i < 5; i++) await p.getByRole('button', { name: 'Slower' }).click(); await p.getByRole('button', { name: 'Faster' }).click(); await p.click('#go'); await p.locator('.dock .seg.num button').last().click(); await p.tap('Loose'); const r = await p.store((S) => S.list('results')[0]); assert.equal(r.top, 55); await p.done();
});

test('pain stops playing and changes the plan; feeling fine brings it back', async () => {
  const p = await visit(PHONE, { hash: '#ex-lh-1234' }); await playABit(p); await p.locator('.dock .seg.num button').first().click(); await p.tap('Pain'); assert.match(await text(p, '.dock'), /doctor or physiotherapist/); assert.equal(await p.locator('.dock').getByText('Start set').count(), 0); await p.tap('See the new plan');
  await p.waitForFunction(() => /Hands off/.test(document.querySelector('h1').textContent)); const kinds = await p.evaluate(() => BC.pages.workout().items.map((i) => i.kind)); assert.ok(kinds.length && kinds.every((k) => !['ladder', 'lick', 'groove', 'jam', 'warm'].includes(k)), kinds.join()); assert.match(await text(p, '#view'), /numb|pain|doctor/i);
  await p.tap('Fine', { exact: true }); await p.waitForFunction(() => !/Hands off/.test(document.querySelector('h1').textContent)); assert.ok((await p.evaluate(() => BC.pages.workout().items.map((i) => i.kind))).some((k) => ['ladder', 'lick', 'groove', 'jam'].includes(k))); await p.done();
});

test('a whole workout, start to finish, then the next day is different', async () => {
  const p = await visit(PHONE, { clock: '2026-12-21T18:00:00' }); assert.match(await text(p, 'h1'), /Speed day/); const n = await p.evaluate(() => BC.pages.workout().items.length); const day1 = await p.evaluate(() => BC.pages.workout().items.map((i) => i.ref)); await p.click('#start');
  for (let i = 0; i < n + 2; i++) { const h = await getThrough(p); if (h === '#today' || h === '') break; } await p.waitForFunction(() => location.hash === '#today'); await p.settle(); assert.match(await text(p, '.hero'), /Done for today/); assert.match(await text(p, '.hero'), new RegExp(`${n} of ${n} done`));
  await p.to('#progress'); assert.match(await text(p, '#view'), /1\s*workout completed/); const nRes = await p.store((S) => S.list('results').length); assert.ok(nRes >= n - 1, 'results ' + nRes); await p.clock.setSystemTime(new Date('2026-12-22T18:00:00')); await p.reload(); await p.waitForSelector('#view h1'); await p.to('#today'); assert.match(await text(p, 'h1'), /Groove day/);
  const day2 = await p.evaluate(() => BC.pages.workout().items.map((i) => i.ref)); assert.notDeepEqual(day1, day2); assert.equal(await p.store((S) => S.list('results').length), nRes); assert.match(await p.locator('.week button').first().getAttribute('aria-label'), /done/); await p.done();
});

test('tempo test: measured tempos become the starting point', async () => {
  const p = await visit(PHONE, { hash: '#baseline' }); await p.tap('Start the test'); for (let i = 0; i < 4; i++) { await p.waitForFunction((k) => location.hash === '#baseline-' + k, i); await p.settle(); await playABit(p); await p.locator('.dock .seg.num button').last().click(); await p.tap('Loose'); await p.waitForSelector('#rest-n'); await playABit(p); await p.locator('.dock .seg.num button').first().click(); await p.tap('Working'); assert.match(await text(p, '.now .big-msg'), /Clean at/); await p.click('#go'); }
  await p.waitForFunction(() => location.hash === '#baseline'); await p.settle(); assert.match(await text(p, '#view'), /You have your starting tempos/); await p.to('#today'); assert.doesNotMatch(await text(p, '#view'), /Start by measuring/); await p.done();
});

test('licks: hear it, move it to another key, learn it', async () => {
  const p = await visit(PHONE, { hash: '#ex-lk-walk4' }); assert.match(await text(p, '#view'), /Why it works/); await p.click('#hear'); await p.waitForFunction(() => BC.audio.playing()); await p.click('#go'); await p.waitForFunction(() => !BC.audio.playing());
  await p.tap('A', { exact: true }); assert.match(await text(p, '.note'), /Work it out in A first/); assert.equal(await p.locator('.tabbox').count(), 0); await p.tap('Show me the tab'); assert.match(await p.locator('.tab').getAttribute('aria-label'), /Bar 1, A.*Bar 2, D/); await p.tap('Another key'); await p.locator('.sheet').getByRole('button', { name: 'Bb', exact: true }).click(); await p.tap('Show me the tab'); assert.match(await p.locator('.tab').getAttribute('aria-label'), /Bar 1, Bb.*Bar 2, Eb/);
  await p.tap('Mark as learnt'); await p.reload(); await p.to('#licks'); assert.equal(await p.locator('.item', { hasText: 'Walk up to the 4' }).locator('.pip.done').count(), 1); await p.done();
});

test('numbers to tab: a typed lick is saved and can be practised', async () => {
  const p = await visit(PHONE, { hash: '#translate' }); await p.fill('#tr-in', 'so la re do ti la'); assert.match(await text(p, '#view'), /6 notes, in G/); await p.fill('#tr-in', '7 1 7 6 5 4'); assert.match(await p.locator('.tab').getAttribute('aria-label'), /fret/); await p.selectOption('#tr-key', 'C'); assert.match(await text(p, '#view'), /in C/);
  await p.tap('Save to my licks'); await p.fill('#lick-name', 'Into the 4'); await p.fill('#lick-url', 'https://youtu.be/oMqAQrN8QPo'); await p.locator('.sheet button[type=submit]').click(); await p.to('#mine'); await p.locator('.item', { hasText: 'Into the 4' }).click(); await p.waitForFunction(() => /Into the 4/.test(document.querySelector('h1').textContent) && /^#ex-my-/.test(location.hash)); await playABit(p); await p.locator('.dock .seg.num button').last().click(); await p.tap('Loose'); await p.reload(); await p.waitForSelector('h1'); assert.match(await text(p, 'h1'), /Into the 4/); await p.done();
});

test('passing notes: a wrong line is explained, a good line passes the lesson', async () => {
  const p = await visit(PHONE, { hash: '#learn-pn-1' }); await p.click('#go'); await p.click('#go'); assert.match(await text(p, '#view'), /Not yet/);
  const row = await p.evaluate(() => { const T = BC.theory, K = BC.coach, t = BC.content.PASSING[0].task, ch = T.progression(t.key, t.prog), n = ch.length * 4, roots = [...document.querySelectorAll('.cells button')].map((b) => (b.classList.contains('has') ? 1 : 0)); const pool = []; for (let m = 28; m <= 52; m++) pool.push(m); const first = ch.map((c) => { const pc = T.parseChord(c).pc; return [36, 28, 33, 38, 43, 40, 45].concat(pool).find((m) => T.mod(m, 12) === pc); }); const sc = T.scalePcs(t.key, 'major'), sp = pool.filter((m) => sc.includes(T.mod(m, 12))); let best = null; const rnd = (l) => l[Math.floor(Math.random() * l.length)]; for (let k = 0; k < 60000 && !best; k++) { const bars = first.map((r) => [r, rnd(sp), rnd(sp), rnd(sp)]); const res = T.checkLine({ key: t.key, mode: 'major', bars: bars.map((b, i) => ({ chord: ch[i], notes: b })) }); if (res.pass && K.meets(t.need, res).ok) best = bars; } return best; }); assert.ok(row, 'no solution found');
  await p.tap('Start again'); for (let b = 0; b < row.length; b++) for (let i = 0; i < 4; i++) { await p.locator('.cells button').nth(b * 4 + i).click(); const q = await p.evaluate((m) => { const T = BC.theory; return T.positionsOf(T.mod(m, 12), 12).find((x) => T.midiAt(x.s, x.f) === m); }, row[b][i]); await tapFret(p, q.s, q.f); }
  await p.click('#go'); await p.waitForFunction(() => BC.coach.passed(BC.store.state, 'pn-1'), null, { timeout: 3000 }); await p.reload(); await p.to('#passing'); assert.equal(await p.locator('.pip.done').count(), 1); await p.done();
});
/* tap a fret on the first tappable neck, scrolling it into view as a player would */
async function tapFret(p, s, f) {
  const at = await p.evaluate(([s, f]) => { const w = document.querySelector('.neck.tap'), g = w.querySelector('svg'); g.scrollIntoView({ block: 'center' }); const mid = (el) => { const b = el.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }; const label = () => [...g.querySelectorAll('.fn')].find((t) => t.textContent === String(f)); if (!f) w.scrollLeft = 0; else { const x = mid(label())[0], b = w.getBoundingClientRect(); w.scrollLeft += x - (b.left + b.width / 2); } return [f ? mid(label())[0] : g.getBoundingClientRect().left + 18, mid(g.querySelectorAll('.str')[s])[1]]; }, [s, f]);
  await p.mouse.click(at[0], at[1]);
}

test('songs: add one, work through steps, everything is there after a reload', async () => {
  const p = await visit(PHONE, { hash: '#songs' }); await p.tap('Add a song'); await p.locator('.sheet button[type=submit]').click(); assert.match(await text(p, '.sheet'), /Give the song a title/); await p.fill('#as-title', 'Aseda'); await p.fill('#as-url', 'not a link'); await p.locator('.sheet button[type=submit]').click(); assert.match(await text(p, '.sheet'), /does not look like a YouTube link/); await p.fill('#as-url', 'https://www.youtube.com/watch?v=oMqAQrN8QPo&t=10s'); await p.selectOption('#as-genre', 'highlife'); await p.locator('.sheet button[type=submit]').click();
  await p.waitForFunction(() => document.querySelector('h1').textContent === 'Aseda'); await p.tap('Mark this step done'); await p.waitForFunction(() => /1 of 10/.test(document.querySelector('#view').innerText)); await p.selectOption('#sg-key', 'G'); await p.fill('#sg-bpm', '104'); await p.locator('#sg-bpm').blur(); await p.tap('Mark this step done'); await p.waitForFunction(() => /2 of 10/.test(document.querySelector('#view').innerText)); await p.fill('#sg-chords', '1 4 5 1'); assert.match(await text(p, '#step-chords'), /In G: G\s+C\s+D\s+G/); await p.fill('#sg-chords', '1 9'); assert.match(await text(p, '#step-chords'), /Use numbers from 1 to 7/); await p.fill('#sg-chords', '1 4 5 1');
  await p.locator('#step-sections summary').click(); await p.fill('#part-new', 'Chorus'); await p.locator('#step-sections').getByRole('button', { name: 'Add' }).click(); await p.locator('#part-0').check(); await p.fill('#sg-notes', 'Watch the drummer <b>here</b>'); await p.tap('Make it my current song'); await p.reload(); await p.waitForSelector('h1'); const v = await text(p, '#view'); assert.match(v, /2 of 10 steps done, key of G, 104 BPM/); assert.equal(await p.inputValue('#sg-notes'), 'Watch the drummer <b>here</b>'); await p.locator('#step-sections summary').click(); assert.ok(await p.isChecked('#part-0'));
  await p.to('#songs'); await p.tap('Highlife'); assert.ok(await p.locator('.item', { hasText: 'Aseda' }).count()); assert.equal(await p.locator('.item', { hasText: 'Billie Jean' }).count(), 0); await p.locator('.item', { hasText: 'Aseda' }).click(); await p.tap('Delete this song'); await p.locator('.sheet').getByRole('button', { name: 'Delete' }).click(); await p.waitForFunction(() => location.hash === '#songs'); await p.settle(); assert.equal(await p.locator('.item', { hasText: 'Aseda' }).count(), 0); await p.done();
});

test('library: search, filter, save, add a link, attach to an exercise', async () => {
  const p = await visit(PHONE, { hash: '#library' }); const total = parseInt(await text(p, '#view [aria-live]')); assert.ok(total > 100); await p.fill('#v-q', 'passing notes'); const some = parseInt(await text(p, '#view [aria-live]')); assert.ok(some > 2 && some < total); await p.selectOption('#v-by', 'lady'); assert.ok(parseInt(await text(p, '#view [aria-live]')) <= some); await p.fill('#v-q', 'zzzz'); assert.match(await text(p, '#view'), /No lessons match/); await p.tap('Clear the filters'); assert.equal(parseInt(await text(p, '#view [aria-live]')), total);
  await p.locator('#view .item').first().click(); await p.waitForFunction(() => /^#video-/.test(location.hash) && document.querySelector('.video')); await p.tap('Save', { exact: true }); await p.to('#library'); await p.selectOption('#v-only', 'saved'); assert.equal(parseInt(await text(p, '#view [aria-live]')), 1); await p.selectOption('#v-only', 'all');
  await p.tap('Add a video'); await p.fill('#av-url', 'https://example.com/x'); await p.locator('.sheet button[type=submit]').click(); assert.match(await text(p, '.sheet'), /does not look like a YouTube video link/); await p.fill('#av-url', 'https://youtu.be/AAAAAAAAAAA?t=4'); await p.fill('#av-title', 'My own find'); await p.locator('.sheet button[type=submit]').click(); assert.equal(parseInt(await text(p, '#view [aria-live]')), total + 1);
  await p.to('#ex-lh-1234'); await p.locator('summary', { hasText: 'Lessons on this' }).click(); await p.tap('Attach a video'); await p.locator('.sheet .check', { hasText: 'My own find' }).locator('input').check(); await p.getByRole('button', { name: 'Close' }).click(); await p.reload(); await p.waitForSelector('h1'); await p.locator('summary', { hasText: 'Lessons on this' }).click(); assert.ok(await p.locator('a.item', { hasText: 'My own find' }).isVisible());
  await p.to('#library'); await p.locator('section', { hasText: 'Your teachers' }).getByRole('button', { name: 'Add the link' }).click(); await p.fill('#ton-url', 'https://evil.example/@x'); await p.locator('.sheet button[type=submit]').click(); assert.match(await text(p, '.sheet'), /address of the channel page/); await p.fill('#ton-url', 'https://www.youtube.com/@example'); await p.locator('.sheet button[type=submit]').click(); assert.equal(await p.locator('a[href="https://www.youtube.com/@example"]').count(), 1); assert.equal(await p.getByRole('button', { name: 'Add the link' }).count(), 0); await p.done();
});

test('notes: write, edit, delete', async () => {
  const p = await visit(PHONE, { hash: '#notes' }); await p.tap('New note'); await p.fill('#nn-t', 'Idea'); await p.fill('#nn-b', 'b7 to 6 over the 4'); await p.tap('Save note'); await p.locator('.item', { hasText: 'Idea' }).click(); await p.fill('#nn-b', 'changed'); await p.tap('Save note'); await p.reload(); await p.waitForSelector('.item'); assert.match(await text(p, '.item'), /changed/); await p.locator('.item').click(); await p.tap('Delete'); assert.match(await text(p, '#view'), /No notes yet/); await p.done();
});

test('set up: week, minutes and rules change the plan', async () => {
  const p = await visit(PHONE, { hash: '#setup', clock: '2026-12-22T09:00:00' }); await p.selectOption('#wk-tue', 'licks'); await p.selectOption('#wm-tue', '20'); await p.selectOption('#rl-step', '2'); await p.to('#today'); assert.match(await text(p, 'h1'), /Licks day/); const w = await p.evaluate(() => BC.pages.workout()); assert.ok(w.total <= 24, 'total ' + w.total); await p.to('#setup'); await p.tap('3 days'); const wk = await p.evaluate(() => BC.store.state.profile.week); assert.equal(Object.values(wk).filter((d) => d[0] !== 'rest').length, 3); await p.reload(); await p.waitForSelector('h1'); assert.equal(await p.inputValue('#rl-step'), '2'); await p.done();
});

test('backup: download, erase, restore; a wrong file changes nothing', async () => {
  const p = await visit(DESK, { hash: '#setup' }); await p.store((S) => { S.put('results', { id: 'r1', d: S.day(), t: Date.now(), ex: 'lh-1234', kind: 'ladder', sets: [{ bpm: 70, reps: 3, clean: 3, feel: 'loose', action: 'up' }], top: 70, loose: 70, acc: 100, reps: 3, cleanReps: 3, secs: 60 }); S.put('notes', { id: 'n1', title: 'Keep', text: 'me', d: S.day() }); });
  const [dl] = await Promise.all([p.waitForEvent('download'), p.tap('Download a backup')]); const f = await dl.path(); assert.match(dl.suggestedFilename(), /^bass-coach-backup-\d{4}-\d\d-\d\d\.json$/); await p.tap('Erase everything'); await p.locator('.sheet').getByRole('button', { name: 'Erase everything' }).click(); assert.equal(await p.store((S) => S.list('results').length + S.list('notes').length), 0); await p.waitForTimeout(5);
  await p.to('#setup'); await p.setInputFiles('#bk-file', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') }); await p.waitForFunction(() => /Nothing was changed/.test(document.body.innerText)); await p.setInputFiles('#bk-file', f); await p.waitForFunction(() => /Backup added/.test(document.body.innerText)); await p.done();
});

test('page-turn pedal and keyboard run a set without touching the screen', async () => {
  const p = await visit(DESK, { hash: '#ex-lh-1234' }); await p.keyboard.press('ArrowUp'); await p.keyboard.press('ArrowUp'); const b = +(await text(p, '.bpm .num')); assert.equal(b, 62); await p.keyboard.press('PageDown'); await p.waitForFunction(() => /Repetition 1/.test(document.querySelector('.now .big-msg').textContent)); await p.keyboard.press('PageDown'); await p.waitForSelector('#q-clean'); await p.keyboard.press('PageDown'); await p.keyboard.press('PageDown'); await p.waitForSelector('#rest-n'); const r = await p.store((S) => S.list('results')[0].sets[0]); assert.deepEqual([r.bpm, r.clean, r.feel], [62, 3, 'loose']);
  await p.keyboard.press(' '); await p.waitForFunction(() => /Repetition 1/.test(document.querySelector('.now .big-msg').textContent)); await p.keyboard.press(' '); await p.waitForSelector('#q-clean'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); await p.waitForSelector('#rest-n'); const q = await p.store((S) => S.list('results')[0].sets[1]); assert.deepEqual([q.clean, q.feel], [0, 'tight']); await p.done();
});

test('the neck and the tempo work from a keyboard alone', async () => {
  const p = await visit(DESK, { hash: '#builder' }); await p.locator('.neck.tap').focus(); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowUp'); await p.keyboard.press('Enter'); const c = p.locator('.cells button').nth(1); assert.match(await c.getAttribute('aria-label'), /beat 2: F#/); assert.match(await p.locator('.neck.tap .sr').innerText(), /D string, fret 4/); await p.done();
});

test('storage switched off: it says so and still works', async () => {
  const p = await visit(PHONE, { init: () => { Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('no', 'SecurityError'); } }); } }); assert.match(await text(p, '.banner'), /not saving your progress/); await p.click('#start'); await p.waitForFunction(() => /^#do-/.test(location.hash)); await getThrough(p); await p.to('#progress'); assert.match(await text(p, '#view'), /practised in total/); await p.done();
});

test('storage fills up later: it warns instead of losing things silently', async () => {
  const p = await visit(PHONE, { hash: '#notes' }); await p.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; }); await p.tap('New note'); await p.fill('#nn-b', 'x'); await p.tap('Save note'); await p.waitForSelector('.banner'); assert.match(await text(p, '.banner'), /not saving|could not be saved/); await p.done();
});

test('damaged saved data is set aside, not overwritten', async () => {
  const p = await visit(PHONE, { init: () => { if (!sessionStorage.once) { sessionStorage.once = 1; localStorage.setItem('bassCoach.v2', '{"v":2,"results":{"a"'); } } }); assert.equal(await p.evaluate(() => localStorage.getItem('bassCoach.v2.damaged')), '{"v":2,"results":{"a"'); assert.match(await text(p, 'h1'), /day|today/i); await p.done();
});

test('notes and pinned videos from the first version are carried over once', async () => {
  const old = { done: { 'w1-0': true }, notes: { 'w2-1': 'slide into the 5' }, pins: { 'w5-2': 'https://youtu.be/BBBBBBBBBBB' }, week: 1 }; const p = await visit(PHONE, { init: (o) => localStorage.setItem('bassStudy', JSON.stringify(o)), arg: old, hash: '#notes' }); assert.match(await text(p, '#view'), /slide into the 5/); assert.match(await text(p, '#view'), /Finished in your old plan: Pocket first/); assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('bassStudy'))), old); await p.to('#library'); assert.ok(await p.locator('.item', { hasText: 'Fire by Ohio Players' }).count()); await p.reload(); assert.equal(await p.store((S) => S.list('notes').length), 1); await p.done();
});

test('works without a connection after the first visit', async () => {
  const ctx = await browser.newContext(PHONE), p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); await p.goto(URL0); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(async () => (await caches.keys()).length === 1 && (await (await caches.open((await caches.keys())[0])).keys()).length > 25); await p.reload(); await p.waitForFunction(() => navigator.serviceWorker.controller); await ctx.setOffline(true); server.kill('SIGSTOP');
  try { await p.reload(); await p.waitForSelector('#start', { timeout: 8000 }); await p.evaluate(() => { location.hash = '#ex-lh-1234'; }); await p.click('#go'); await p.waitForFunction(() => BC.audio.playing()); assert.ok(await p.evaluate(() => document.fonts.ready.then(() => document.fonts.check('16px Onest')))); await p.evaluate(() => { location.hash = '#video-oMqAQrN8QPo'; }); await p.waitForSelector('.video'); assert.match(await p.locator('.video').innerText(), /connection|offline|YouTube/i); } finally { server.kill('SIGCONT'); } assert.deepEqual(errs, []); await ctx.close();
});

test('installable: manifest, icons and service worker are in order', async () => {
  const p = await visit(PHONE); const m = await p.evaluate(() => fetch('manifest.webmanifest').then((r) => r.json())); assert.equal(m.display, 'standalone'); for (const i of m.icons) { const r = await p.evaluate((u) => fetch(u).then(async (x) => [x.ok, (await x.blob()).size]), i.src); assert.ok(r[0] && r[1] > 300, i.src); } assert.ok(m.icons.some((i) => i.sizes === '512x512') && m.icons.some((i) => i.sizes === '192x192') && m.icons.some((i) => i.purpose === 'maskable')); await p.done();
});

test('the single file opens straight from a folder', async () => {
  const f = path.join(ROOT, 'dist', 'bass-coach.html'); assert.ok(fs.existsSync(f), 'run npm run build first'); const p = await visit(PHONE, { url: pathToFileURL(f).href }); await p.click('#start'); await p.waitForFunction(() => /^#do-/.test(location.hash)); await getThrough(p); const n = await p.store((S) => S.list('results').length); assert.ok(n >= 1); await p.reload(); await p.waitForSelector('h1'); assert.equal(await p.store((S) => S.list('results').length), n); assert.ok(await p.evaluate(() => document.fonts.ready.then(() => document.fonts.check('16px Unbounded')))); await p.to('#video-oMqAQrN8QPo'); assert.ok(await p.locator('a[href*="youtube.com/watch?v=oMqAQrN8QPo"]').count()); await p.done();
});

test('inside a Claude artifact: saves to its database, merges two devices, videos open as links', async () => {
  /* a stand-in for the artifact database: documents, live listeners, and a page that may not load frames or outside scripts */
  const stub = (seed) => { const docs = new Map(Object.entries(seed || {})), ls = new Set(); const snap = (pre, pend) => ({ docs: [...docs].filter(([k]) => k.startsWith(pre + '/')).map(([k, v]) => ({ id: k.split('/')[1], data: () => JSON.parse(JSON.stringify(v)) })), metadata: { hasPendingWrites: !!pend } }); const fire = (p) => ls.forEach((l) => setTimeout(() => l.fn(snap(l.pre, p)))); window.__docs = docs; window.__remote = (k, v) => { docs.set(k, v); fire(false); };
    window.claude = { use: async (n) => (n === 'db' ? { collection: (c) => ({ get: async () => snap(c), onSnapshot: (fn) => { const l = { pre: c, fn }; ls.add(l); setTimeout(() => fn(snap(c))); return () => ls.delete(l); } }), doc: (k) => ({ get: async () => ({ exists: docs.has(k), data: () => docs.get(k) }), set: async (v) => { docs.set(k, JSON.parse(JSON.stringify(v))); fire(false); } }) } : null) }; };
  const seed = { 'state/main': { done: {}, notes: { 'w1-1': 'from the old page' }, pins: {}, week: 0 }, 'coach/log-2026-12': { kind: 'log', month: '2026-12', results: { far: { id: 'far', d: '2026-12-20', t: 1, u: 5, ex: 'lh-1234', kind: 'ladder', sets: [{ bpm: 90, reps: 3, clean: 3, feel: 'ok', action: 'up' }], top: 90, loose: 0, acc: 100, reps: 3, cleanReps: 3, secs: 300 } }, workouts: {}, checkins: {} } };
  const p = await visit(PHONE, { init: stub, arg: seed, clock: '2026-12-22T10:00:00' }); await p.waitForFunction(() => BC.store.online === 'on'); assert.equal(await p.evaluate(() => BC.coach.records(BC.store.state, 'lh-1234').clean), 90); await p.to('#notes'); assert.match(await text(p, '#view'), /from the old page/);
  await p.store((S) => S.put('notes', { id: 'mine', title: 'New', text: 'from this phone', d: S.day() })); await p.clock.runFor(1500); await p.waitForFunction(() => window.__docs.get('coach/library') && window.__docs.get('coach/library').notes.mine); assert.deepEqual(await p.evaluate(() => window.__docs.get('state/main')), seed['state/main'], 'the old data must stay as it was');
  await p.evaluate(() => window.__remote('coach/library', { kind: 'library', notes: { other: { id: 'other', title: 'Laptop', text: 'from the laptop', d: '2026-12-22', u: Date.now() } } })); await p.clock.runFor(200); await p.waitForFunction(() => /from the laptop/.test(document.querySelector('#view').innerText) && /from this phone/.test(document.querySelector('#view').innerText)); await p.done();
});

test('all text fits and controls are large enough on a phone', async () => {
  const p = await visit(PHONE); for (const r of ['today', 'ex-lh-1234', 'ex-lk-walk4', 'ex-gr-highlife', 'ex-jam-1564', 'builder', 'library', 'songs', 'song-sg-oteme', 'setup', 'progress', 'drill-name', 'neck', 'train']) { await p.to('#' + r); await p.waitForTimeout(120); const bad = await p.evaluate(() => { const o = []; document.querySelectorAll('button,a[href],select,input:not([type=checkbox]):not([type=file]),summary').forEach((e) => { const b = e.getBoundingClientRect(); if (!b.width || e.closest('[hidden]')) return; if (b.height < 40 && !e.closest('p,td') && !e.closest('.asTable')) o.push(`${e.tagName} "${e.innerText || e.id}" ${Math.round(b.height)}px high`); }); document.querySelectorAll('#view *, .nav *').forEach((e) => { if (!e.children.length && e.textContent.trim() && e.getBoundingClientRect().width) { const s = parseFloat(getComputedStyle(e).fontSize); if (s < 11 || (s < 13 && !e.closest('svg'))) o.push(`"${e.textContent.slice(0, 20)}" is ${s}px`); } }); return o.slice(0, 5); }); assert.deepEqual(bad, [], r); } await p.done();
});

test('stopping during the count-in asks nothing; a double tap never gets stuck', async () => {
  const p = await visit(PHONE, { hash: '#ex-lh-1234', countIn: true }); await p.click('#go'); await p.waitForFunction(() => BC.audio.playing()); await p.click('#go'); assert.equal(await p.locator('#q-clean').count(), 0); assert.match(await text(p, '#go'), /Start set 1/); await p.evaluate(() => { document.getElementById('go').click(); document.getElementById('go').click(); }); await p.waitForTimeout(400); assert.equal(await p.evaluate(() => BC.audio.playing()), false); assert.match(await text(p, '#go'), /Start set 1/); assert.equal(await p.store((S) => S.list('results').length), 0);
  await p.to('#ex-gr-worship'); await p.evaluate(() => { document.getElementById('go').click(); document.getElementById('go').click(); }); await p.waitForTimeout(400); assert.equal(await p.evaluate(() => BC.audio.playing()), false); assert.match(await text(p, '#go'), /Carry on|Start/); await p.done();
});

test('inside a locked-down preview frame it still navigates, plays, and says it cannot save', async () => {
  const html = fs.readFileSync(path.join(ROOT, 'dist', 'bass-coach.html'), 'utf8');
  for (const kind of ['srcdoc', 'blob']) { const p = await visit({ viewport: { width: 420, height: 860 } }); await p.evaluate(([h, k]) => { const f = document.createElement('iframe'); f.id = 'preview'; f.setAttribute('sandbox', 'allow-scripts'); f.style.cssText = 'position:fixed;inset:0;width:400px;height:844px;border:0;z-index:99'; if (k === 'srcdoc') f.srcdoc = h; else f.src = URL.createObjectURL(new Blob([h], { type: 'text/html' })); document.body.append(f); }, [html, kind]); const f = p.frameLocator('#preview'); await f.locator('#start').waitFor();
    assert.match(await f.locator('.banner').innerText(), /not saving/); await f.locator('.nav a').nth(1).click(); await f.locator('h1', { hasText: 'Train' }).waitFor(); await f.locator('.item', { hasText: 'Licks and fills' }).click(); await f.locator('h1', { hasText: 'Licks and fills lab' }).waitFor(); await f.locator('.ib').first().click(); await f.locator('h1', { hasText: 'Train' }).waitFor(); await f.locator('.nav a').first().click(); await f.locator('#start').click(); await f.locator('#go').click(); await f.locator('.dock', { hasText: 'Stop' }).waitFor(); await p.close(); }
});
