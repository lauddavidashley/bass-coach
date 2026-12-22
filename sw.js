/* Offline support. Written by tools/build.mjs: run "npm run build" after changing any file. */
const VERSION = 'bass-coach-b1047e9cdd81';
const FILES = [
  "./",
  "index.html",
  "css/app.css",
  "js/core/theory.js",
  "js/core/phrase.js",
  "js/core/translate.js",
  "js/content/speed.js",
  "js/content/groove.js",
  "js/content/licks.js",
  "js/content/courses.js",
  "js/content/videos.js",
  "js/content/songs.js",
  "js/core/store.js",
  "js/core/coach.js",
  "js/core/audio.js",
  "js/ui/kit.js",
  "js/ui/neck.js",
  "js/ui/yt.js",
  "js/ui/runners.js",
  "js/ui/study.js",
  "js/ui/tools.js",
  "js/ui/library.js",
  "js/ui/pages.js",
  "js/app.js",
  "manifest.webmanifest",
  "fonts/onest-latin-ext.woff2",
  "fonts/onest-latin.woff2",
  "fonts/unbounded-latin-ext.woff2",
  "fonts/unbounded-latin.woff2",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/icon.svg"
 ];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('bass-coach-') && x !== VERSION).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // YouTube and everything else goes straight to the network
  e.respondWith(caches.open(VERSION).then((c) => c.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).catch(() => (e.request.mode === 'navigate' ? c.match('index.html') : Response.error())))));
});
