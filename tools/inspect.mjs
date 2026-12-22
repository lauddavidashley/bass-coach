import { load, CORE, CONTENT } from './load.mjs';
const BC = load([...CORE, ...CONTENT]); const { theory: T, phrase: P, content: C } = BC;
const want = process.argv[2];
const all = [...C.WARM, ...C.LADDERS, ...C.GROOVES, ...C.LICKS];
let bad = 0;
for (const x of all) {
  if (want && !x.id.startsWith(want)) continue;
  try {
    const p = P.parse(x.tab, { ts: x.ts });
    const ex = P.explain(p, x.key, x.mode);
    const byBar = p.bars.map((b) => {
      const notes = p.events.slice(b.first, b.first + b.n).map((e) => {
        if (e.k === 'r') return '.'; if (e.k === '~') return '~'; if (e.k === 'x') return 'x';
        const o = ex.find((q) => q.i === e.i);
        return `${T.nameOf(e.midi)}${o.deg ? '(' + o.deg + ')' : ''}${e.fing}`;
      });
      return b.chords.map((c) => c.name).join('>') + ': ' + notes.join(' ');
    });
    console.log(x.id.padEnd(12), byBar.join('\n             '));
  } catch (e) { bad++; console.log('!!', x.id, e.message); }
}
console.log('errors', bad, 'of', all.length);
