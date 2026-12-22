// Loads the browser scripts into Node so tests and tools use exactly the same code as the app.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export function load(files, extra) {
  const ctx = vm.createContext(Object.assign({ console, Math, Date, JSON, setTimeout, clearTimeout }, extra || {}));
  ctx.globalThis = ctx;
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
  return ctx.BC;
}
export const CORE = ['js/core/theory.js', 'js/core/phrase.js', 'js/core/translate.js'];
export const CONTENT = ['js/content/speed.js', 'js/content/groove.js', 'js/content/licks.js', 'js/content/courses.js', 'js/content/videos.js', 'js/content/songs.js'];
export const ALL = [...CORE, ...CONTENT, 'js/core/store.js', 'js/core/coach.js'];
