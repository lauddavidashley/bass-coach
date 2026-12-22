// Optional build. The app runs without it. This refreshes the offline file list and makes a single-file copy.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { ROOT } from './load.mjs';
const rd = (f) => fs.readFileSync(path.join(ROOT, f)), txt = (f) => rd(f).toString('utf8');
const html = txt('index.html'), scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
const files = ['index.html', 'css/app.css', ...scripts, 'manifest.webmanifest', ...['fonts', 'icons'].flatMap((d) => fs.readdirSync(path.join(ROOT, d)).filter((f) => /\.(woff2|svg|png)$/.test(f)).sort().map((f) => `${d}/${f}`))];
for (const f of files) if (!fs.existsSync(path.join(ROOT, f))) throw new Error('Missing file: ' + f);
const hash = crypto.createHash('sha256'); files.forEach((f) => hash.update(f).update(rd(f))); const version = hash.digest('hex').slice(0, 12);
fs.writeFileSync(path.join(ROOT, 'sw.js'), `/* Offline support. Written by tools/build.mjs: run "npm run build" after changing any file. */
const VERSION = 'bass-coach-${version}';
const FILES = ${JSON.stringify(['./', ...files], null, 1).replace(/\n/g, '\n ')};
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('bass-coach-') && x !== VERSION).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // YouTube and everything else goes straight to the network
  e.respondWith(caches.open(VERSION).then((c) => c.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).catch(() => (e.request.mode === 'navigate' ? c.match('index.html') : Response.error())))));
});
`);
/* one file with everything inside, for opening straight from a folder or sending to someone */
const b64 = (f) => rd(f).toString('base64');
const css = txt('css/app.css').replace(/url\(\.\.\/(fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${b64(f)})`);
const safe = (js) => js.replace(/<\/script/gi, '<\\/script');
let one = html.replace(/<link rel="manifest"[^>]*>\n/, '').replace(/<link rel="apple-touch-icon"[^>]*>\n/, '').replace(/<link rel="icon"[^>]*>/, () => `<link rel="icon" href="data:image/svg+xml;base64,${b64('icons/icon.svg')}">`).replace(/<link rel="stylesheet"[^>]*>/, () => `<style>\n${css}\n</style>`);
for (const f of scripts) one = one.replace(`<script src="${f}"></script>`, () => `<script>\n${safe(txt(f))}\n</script>`);
if (/(src|href)="(js|css|fonts|icons)\//.test(one)) throw new Error('Something was not included in the single file');
fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'dist', 'bass-coach.html'), one);
console.log(`Built ${version}: ${files.length} files for offline use, single file ${(one.length / 1024).toFixed(0)} KB`);
