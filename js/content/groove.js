/* Groove, timing and muting. Timed pieces played with a click or a simple drum loop,
   then rated by how they felt. Lines are original, written in the style named. */
(function (root) {
  'use strict';
  const BC = root.BC = root.BC || {};
  const G = (o) => Object.assign({ kind: 'groove', minutes: 4, level: 2, load: { r: 1, l: 1 }, sub: 2 }, o);

  const GROOVES = [
    /* ---- timing ---- */
    G({
      id: 'ti-24', name: 'Click on two and four', skills: ['timing'], genre: null, level: 2, bpm: 80, range: [60, 120], accents: [0, 2, 0, 2], sub: 1,
      builds: 'You have to supply beats one and three yourself. This is the quickest way to stop leaning on the click.',
      tab: '[G] E3/8=1*8 | [C] A3/8=1*8 | [D] A5/8=1*8 | [G] E3/8=1*8',
      how: 'Treat the click as a snare drum. Count "one" yourself in the gap before it.', aim: 'After a minute, the click should feel like it is playing along with you.',
      watch: 'If it flips and the click starts sounding like one and three, stop and count in again.', videos: ['y5W9TBgfQdI']
    }),
    G({
      id: 'ti-gap', name: 'The disappearing click', skills: ['timing'], genre: null, level: 2, bpm: 80, range: [60, 120], gap: { on: 2, off: 2 }, sub: 1,
      builds: 'Shows you honestly whether you rush or drag.',
      tab: '[Am] E5/8=1*8 | [Am] E5/8=1*8 | [F] E1/8=1*8 | [G] E3/8=1*8',
      how: 'Two bars with the click, two bars of silence. Keep playing exactly the same way through the silence.', aim: 'When the click comes back it should land on top of you.',
      watch: 'Click arrives before you: you dragged. Click arrives after you: you rushed. Most people rush.', videos: ['y5W9TBgfQdI']
    }),
    G({
      id: 'ti-one', name: 'One click per bar', skills: ['timing'], genre: null, level: 4, bpm: 90, range: [70, 130], accents: [2, 0, 0, 0], sub: 1,
      builds: 'A long gap between clicks, filled only by your own time.',
      tab: '[Em] A7/4=3 A7/8=3 A7/8=3 D5/4=1 D7/4=3 | [Em] A7/4=3 A7/8=3 A7/8=3 D5/4=1 A7/4=3',
      how: 'Hear the sixteenths in your head the whole time, even while you play quarters.', aim: 'Eight bars in a row where the click sits exactly on your first note.',
      watch: 'If you miss, do not speed up to catch it. Stop, breathe, start again.', videos: ['y5W9TBgfQdI', 'fSqu83Y2DRE']
    }),
    G({
      id: 'ti-sub', name: 'Change gear', skills: ['timing', 'plucking'], genre: null, level: 3, bpm: 60, range: [50, 90], sub: 1, load: { r: 2, l: 0 },
      builds: 'Moves cleanly between quarters, eighths, triplets and sixteenths while the pulse stays still.',
      tab: 'A5/4=1*4 | A5/8=1*8 | A5/8t=1*12 | A5/16=1*16',
      how: 'Tap your foot on the beat and never let it change. Only the notes between the taps change.', aim: 'The first note of each bar lands on the click with no scramble.',
      watch: 'The jump from eighths to triplets is the hard one.', videos: ['yyow9osYbxQ']
    }),
    /* ---- muting and note length ---- */
    G({
      id: 'mu-short', name: 'Short, then long', skills: ['muting', 'groove'], genre: null, level: 1, bpm: 84, range: [60, 110], drums: 'pop',
      builds: 'Where a note stops matters as much as where it starts.',
      tab: '[G] E3-/8=1 r/8 E3/4=1 E3-/8=1 r/8 E3/4=1 | [C] A3-/8=1 r/8 A3/4=1 A3-/8=1 r/8 A3/4=1 | [D] A5-/8=1 r/8 A5/4=1 A5-/8=1 r/8 A5/4=1 | [G] E3-/8=1 r/8 E3/4=1 E3/2=1',
      how: 'For the short notes, lift the fretting finger but leave it touching the string. The long notes last until the very next beat.', aim: 'The short notes line up with the drums and stop dead.',
      watch: 'Any ring in the rests means the left hand let go completely.', videos: ['b2HBaiTgOxE', 'SrmzBCDxJDQ']
    }),
    G({
      id: 'mu-ghost', name: 'Dead notes between the beats', skills: ['muting', 'groove', 'plucking'], genre: 'funk', level: 3, bpm: 76, range: [60, 105], drums: 'funk', sub: 4, load: { r: 2, l: 1 },
      builds: 'The percussive notes that make a simple line feel busy without adding pitches.',
      tab: '[A7] E5/16=1 Ex/16 Ex/16 E5/16=1 Ex/16 E5/16=1 Ex/16 Ex/16 A7/16=3 Ax/16 D5/16=1 Dx/16 D7/8=3 r/8 | [A7] E5/16=1 Ex/16 Ex/16 E5/16=1 Ex/16 E5/16=1 Ex/16 Ex/16 D5/8=1 A7/8=3 E8/16=4 A4/16=1 r/8',
      how: 'Rest the left hand on the string without pressing, and pluck as normal. You want a thud, not a note.', aim: 'Every sixteenth is played, but only the real notes sing.',
      watch: 'Dead notes that ring as harmonics near frets 5 and 7: use two fingers to mute.', videos: ['AvIma2WIgws', 'qd1InHcINF8']
    }),
    G({
      id: 'mu-rest', name: 'Play the silence', skills: ['muting', 'timing'], genre: null, level: 2, bpm: 88, range: [70, 120], drums: 'pop',
      builds: 'Rests with a shape. Leaving a hole on purpose is what makes the next note hit.',
      tab: '[Em] A7/8=3 r/8 r/4 A7/8=3 A7/8=3 r/4 | [Em] r/8 A7/8=3 r/4 D5/8=1 r/8 A7/8=3 r/8 | [C] A3/8=1 r/8 r/4 A3/8=1 A3/8=1 r/4 | [D] r/8 A5/8=1 r/4 A5/8=1 r/8 A7/8=3 r/8',
      how: 'Count every rest. Stop each note with both hands: left finger lifts, right finger touches the string.', aim: 'Complete silence in every gap.',
      watch: 'Bar 2 starts with a rest. Do not fall into it early.', videos: ['b2HBaiTgOxE']
    }),
    /* ---- grooves by style ---- */
    G({
      id: 'gr-pocket', name: 'Root, fifth, octave', skills: ['groove'], genre: 'pop', level: 1, bpm: 84, range: [65, 120], drums: 'pop',
      builds: 'The most useful bass shape there is, locked to the kick drum.',
      tab: '[G] E3/4=1 E3/8=1 A5/8=3 D5/4=4 A5/4=3 | [C] A3/4=1 A3/8=1 D5/8=3 G5/4=4 D5/4=3 | [D] A5/4=1 A5/8=1 D7/8=3 G7/4=4 D7/4=3 | [G] E3/4=1 E3/8=1 A5/8=3 D5/4=4 r/4',
      how: 'The first note of each bar goes with the kick drum. Everything else is lighter.', aim: 'You stop hearing the kick because you are inside it.',
      watch: 'Do not let the octave get louder than the root.', videos: ['ytlBokczeyc', 'fSqu83Y2DRE']
    }),
    G({
      id: 'gr-pop', name: 'Steady eighths with one move', skills: ['groove', 'passing'], genre: 'pop', level: 1, bpm: 100, range: [80, 130], drums: 'pop',
      builds: 'Pop discipline: seven plain notes, then one that leads.',
      tab: '[Am] E5/8=4*7 E3/8=2 | [F] E1/8=1*7 A2/8=2 | [C] A3/8=3*7 A0/8 | [G] E3/8=1*7 E4/8=2',
      how: 'Look at the last note of each bar. Each one is a step away from the next root.', aim: 'A listener notices the chord changes, not you.',
      watch: 'The volume of the seven plain notes. Keep them level.', videos: ['0ibJMNParDA', 'K07R23hSJ0Y']
    }),
    G({
      id: 'gr-rock', name: 'Push into the change', skills: ['groove', 'timing'], genre: 'rock', level: 2, bpm: 116, range: [90, 150], drums: 'pop',
      builds: 'Anticipation: the new chord arrives an eighth note early and drives the band forward.',
      tab: '[E] E0/8*7 [G] E3/8=2 | ~/8 E3/8=2*6 [A] A0/8 | ~/8 A0/8*6 A0/8 | ~/8 A0/8*3 A2/8=1 A2/8=1 E3/8=2 E2/8=1',
      how: 'The last eighth of the bar already belongs to the next chord. Hold it over the bar line.', aim: 'Beat 1 is felt, not played.',
      watch: 'Do not play again on beat 1. Let the pushed note ring through it.', videos: ['F7HAtXAnhXE', 'Obny_E08-ko']
    }),
    G({
      id: 'gr-worship', name: 'Slow 12/8 worship feel', skills: ['groove', 'passing'], genre: 'worship', level: 2, bpm: 60, range: [48, 76], drums: 'twelve', ts: [12, 8], sub: 3,
      builds: 'Long notes, three to a beat, with one small lead-in to each chord.',
      tab: '[D] A5/2.=1 A5/4.=1 A5/4=1 E7/8=3 | [A] E5/2.=1 E5/4.=1 E5/4=1 E6/8=2 | [Bm] E7/2.=1 E7/4.=1 E7/4=1 E5/8=1 | [G] E3/2.=1 E3/4.=1 E3/4=1 A4/8=2',
      how: 'Count "one-two-three" inside every beat. The last eighth of each bar leads to the next root.', aim: 'Long notes really last. The lead-in is quieter than the root it leads to.',
      watch: 'Do not hurry the lead-in. It belongs right at the end of the bar.', videos: ['-2BjGZlq1eg', 'xAa0HylR02g']
    }),
    G({
      id: 'gr-praise', name: 'Praise drive on 1-4-5-4', skills: ['groove', 'crossing'], genre: 'praise', level: 3, bpm: 116, range: [90, 150], drums: 'praise', load: { r: 2, l: 2 },
      builds: 'A praise-style pattern with the octave answering the root.',
      tab: '[G] E3/8=1 r/8 D5/8=4 E3/8=1 r/8 E3/8=1 A5/8=3 D5/8=4 | [C] A3/8=1 r/8 G5/8=4 A3/8=1 r/8 A3/8=1 D5/8=3 G5/8=4 | [D] A5/8=1 r/8 G7/8=4 A5/8=1 r/8 A5/8=1 D7/8=3 G7/8=4 | [C] A3/8=1 r/8 G5/8=4 A3/8=1 r/8 A3/8=1 D5/8=3 G5/8=4',
      how: 'The rests are part of the pattern. Say it first: "dum, da-dum, da-da-dum".', aim: 'You can keep it going for the whole song without your hand getting tight.',
      watch: 'The rest after beat 1. If you fill it, the bounce goes.', videos: ['7RPkB4UmTj0', 'kwLkQSmvh-M', 'ZkT5V4cxu1o']
    }),
    G({
      id: 'gr-highlife', name: 'Highlife-style chord walk', skills: ['groove', 'theory'], genre: 'highlife', level: 2, bpm: 100, range: [80, 126], drums: 'clave',
      builds: 'Outlining the chord with root, 3rd and 5th while the clave pattern pulls against you.',
      tab: '[C] A3/4=2 D2/8=1 D5/8=4 r/8 D5/8=4 D2/8=1 A3/8=2 | [F] D3/4=2 G2/8=1 G5/8=4 r/8 G5/8=4 G2/8=1 D3/8=2 | [G] D5/4=2 G4/8=1 G7/8=4 r/8 G7/8=4 G4/8=1 D5/8=2 | [C] A3/4=2 D2/8=1 D5/8=4 r/8 D2/8=1 A3/4=2',
      how: 'One shape moves for all three chords. Lean gently on the note after the rest.', aim: 'It dances. If it feels like marching, play softer.',
      watch: 'Do not rush out of the rest on beat 3.', videos: ['ZuMMkzz-SvE', 'hvNAsbqDFeI', 'WK3VmZmao-0']
    }),
    G({
      id: 'gr-34', name: 'Three beats in a bar', skills: ['groove', 'timing'], genre: 'highlife', level: 2, bpm: 96, range: [76, 130], ts: [3, 4], drums: null, accents: [2, 1, 1],
      builds: 'Comfort in 3/4, which plenty of Ghanaian church songs use.',
      tab: '[G] E3/4=1 A5/4=3 D5/4=4 | [C] A3/4=1 D5/4=3 G5/4=4 | [D] A5/4=1 D7/4=3 G7/4=4 | [G] E3/2=1 A5/4=3',
      how: 'Lean on beat 1 and let two and three float.', aim: 'You stop counting and just feel the turn.', watch: 'Adding a fourth beat by habit at the end of the line.', videos: ['i_Dza0Slgqg']
    }),
    G({
      id: 'gr-reggae', name: 'Leave beat one alone', skills: ['groove', 'timing'], genre: 'reggae', level: 2, bpm: 72, range: [60, 90], drums: 'onedrop',
      builds: 'Space. In this style the empty first beat is the hook.',
      tab: '[Am] r/4 E5/8=1 E8/8=4 A7/4=3 A5/4=1 | [Dm] r/4 A5/8=1 A8/8=4 D7/4=3 E7/4=3 | [Am] r/4 E5/8=1 E8/8=4 A7/4=3 A5/4=1 | [G] r/4 E3/8=1 A5/8=3 D5/4=4 E3/4=1',
      how: 'Roll the tone down and pluck near the neck, or use your thumb. Notes are round and slightly short.', aim: 'The rest on beat 1 feels heavier than any note.',
      watch: 'Playing early because the silence feels uncomfortable. Wait for it.', videos: ['7-h-1A-Wk1w', 'VDI_soZWcOc', 'uzW_i27T9og']
    }),
    G({
      id: 'gr-afro', name: 'One riff, no changes', skills: ['groove', 'timing'], genre: 'afrobeat', level: 3, bpm: 100, range: [84, 120], drums: 'afro', minutes: 5,
      builds: 'Afrobeat discipline: the same two bars, over and over, getting deeper instead of busier.',
      tab: '[Em7] E0/4 r/8 D2/8=1 r/8 D0/8 A2/8=1 r/8 | [Em7] E0/8 r/8 E3/8=2 A0/8 r/8 A2/8=1 r/4',
      how: 'Do not add anything. When you get bored, listen to the drums instead of your hands.', aim: 'Minute five feels better than minute one.',
      watch: 'The urge to fill. That is the whole exercise.', videos: ['oYe6iJDV4Zk', '2XRLHSBwP1c']
    }),
    G({
      id: 'gr-funk', name: 'Sixteenth-note syncopation', skills: ['groove', 'timing'], genre: 'funk', level: 3, bpm: 84, range: [66, 108], drums: 'funk', sub: 4, load: { r: 2, l: 1 },
      builds: 'Landing between the beats while beat 1 stays nailed down.',
      tab: '[E7] E0/8. E0/16 r/8 D0/16 D2/16=1 r/8 A2/16=1 D0/16 E0/8 r/8 | [E7] E0/8. E0/16 r/8 D0/16 D2/16=1 r/16 D2/16=1 D0/16 A2/16=1 E3/16=3 E3/16=3 A1/16=1 A2/16=2',
      how: 'Keep the right hand moving in sixteenths even when it is not touching a string.', aim: 'Beat 1 is always right on the kick, whatever happened before it.',
      watch: 'The rests on beats 2 and 3. Mute them with both hands.', videos: ['tXbBQ9bSZK0', 'AvIma2WIgws', 'jLkGOAtSi48']
    }),
    G({
      id: 'gr-soul', name: 'Chord notes with a chromatic push', skills: ['groove', 'passing', 'theory'], genre: 'rnb', level: 3, bpm: 92, range: [74, 116], drums: 'pop',
      builds: 'Soul bass in one hand position: root, chord note, then a half step into the next chord.',
      tab: '[C] A3/4.=2 A3/8=2 A2/4=1 E4/4=3 | [Am] E5/4.=4 E5/8=4 A3/4=2 A4/4=3 | [Dm] A5/4.=4 A5/8=4 D3/4=2 D4/4=3 | [G7] D5/4.=4 D5/8=4 A5/4=4 A2/4=1',
      how: 'Say the last note of each bar out loud: it is always a half step from the next root.', aim: 'The line sounds like it could not have gone anywhere else.',
      watch: 'Bars 2 and 3 climb by single frets. Keep them smooth.', videos: ['D7Dg9E-I25I', 'YikmqOyK0Ho', 'CuMD54NEvhQ']
    }),
    G({
      id: 'gr-rnb', name: 'Late-night two-chord loop', skills: ['groove', 'fills'], genre: 'rnb', level: 3, bpm: 72, range: [60, 88], drums: 'rnb', sub: 4,
      builds: 'A slow R&B pocket with a small answer at the end of each bar.',
      tab: '[Am7] E5/8.=1 E5/16=1 r/4 r/8 D5/16=1 D7/16=3 A7/8=3 A4/8=1 | [D7] A5/8.=1 A5/16=1 r/4 r/8 G5/16=1 G7/16=3 D7/8=3 A7/8=3',
      how: 'Place the first note slightly behind the kick. Leave beat 2 completely empty.', aim: 'Relaxed, wide and slow, but never late on beat 1 by accident.',
      watch: 'Rushing the two sixteenths on beat 3.', videos: ['plhO9zk2i5Q', 'KArsLHz2Uns', 'Y_9LWqlfYPs']
    }),
    G({
      id: 'gr-jazz', name: 'Walking on a 2-5-1', skills: ['groove', 'passing', 'theory'], genre: 'jazz', level: 4, bpm: 88, range: [70, 140], drums: 'swing', sub: 1,
      builds: 'Four even quarter notes, each bar leading into the next.',
      tab: '[Dm7] A5/4=1 A8/4=4 D7/4=3 D6/4=2 | [G7] D5/4=2 G4/4=1 G7/4=4 G6/4=3 | [Cmaj7] G5/4=2 G4/4=1 D7/4=4 D5/4=2 | [Cmaj7] D2/4=1 D5/4=4 A3/4=2 A4/4=3',
      how: 'Connect every note. Quarter notes should touch each other.', aim: 'You can sing where the line is going before it gets there.',
      watch: 'Do not swing the quarters. The swing comes from the ride cymbal.', videos: ['wUNVZ8G8vek', 'wffuH9ICg-g']
    })
  ];

  /* Improvising over a backing. The player makes the notes, the app gives the harmony and a job to do. */
  const J = (o) => Object.assign({ kind: 'jam', minutes: 5, level: 2, load: { r: 1, l: 1 }, skills: ['improv', 'fills'], sub: 2 }, o);
  const JAMS = [
    J({ id: 'jam-ans', name: 'One bar groove, one bar answer', key: 'G', prog: '1 4 5 1', bpm: 84, drums: 'pop', genre: null,
      job: 'Play plain roots in bars 1 and 3. In bars 2 and 4, play a fill that ends on the next root.', prompts: ['Round 1: only the pentatonic.', 'Round 2: only chord notes.', 'Round 3: leave beat 1 of the fill empty.'], videos: ['MT4PRWhwREc', '7CLx6AWQ72o'] }),
    J({ id: 'jam-1564', name: 'Fills over 1-5-6-4', key: 'D', prog: '1 5 6 4', bpm: 74, drums: 'pop', genre: 'worship',
      job: 'Hold long roots, then add one small fill on beats 3 and 4 of every second bar.', prompts: ['Round 1: walk up into each chord.', 'Round 2: walk down into each chord.', 'Round 3: mix them, and leave one change completely plain.'], videos: ['9Xk2mkxJ-Y4', 'IEZBbZiOZ08'] }),
    J({ id: 'jam-6415', name: 'Start on the minor: 6-4-1-5', key: 'C', prog: '6 4 1 5', bpm: 78, drums: 'pop', genre: 'worship',
      job: 'Use the A minor pentatonic over the whole loop. Listen to which notes sound settled on each chord.', prompts: ['Round 1: two notes per bar.', 'Round 2: four notes per bar.', 'Round 3: free, but beat 1 is always a root.'], videos: ['Csr9jx1wOeI', 'yQZQ_daC1e4'] }),
    J({ id: 'jam-praise', name: 'Praise loop: 1-4-5-4', key: 'E', prog: '1 4 5 4', bpm: 112, drums: 'praise', genre: 'praise', level: 3, load: { r: 2, l: 2 },
      job: 'Keep a two-note pattern going. Change one thing every four bars.', prompts: ['Round 1: change the rhythm only.', 'Round 2: change the notes only.', 'Round 3: add an approach note before every change.'], videos: ['7RPkB4UmTj0', '1tOnI5uwCdE'] }),
    J({ id: 'jam-reggae', name: 'Two chords and a lot of space', key: 'A', mode: 'minor', prog: '1m 4m 1m b7', bpm: 72, drums: 'onedrop', genre: 'reggae',
      job: 'Never play on beat 1. Build a two-bar phrase and repeat it until it feels like a song.', prompts: ['Round 1: three notes only.', 'Round 2: add one more note.', 'Round 3: change the last note every second time.'], videos: ['7-h-1A-Wk1w', 'VDI_soZWcOc'] }),
    J({ id: 'jam-afro', name: 'Find your own Afrobeat riff', key: 'E', mode: 'minor', prog: '1m7 1m7', bpm: 100, drums: 'afro', genre: 'afrobeat', level: 3,
      job: 'Invent a two-bar riff with at least three rests in it. Then do not change it for three minutes.', prompts: ['First minute: search.', 'Second minute: choose and simplify.', 'After that: repeat it exactly.'], videos: ['oYe6iJDV4Zk'] }),
    J({ id: 'jam-funk', name: 'Everything comes back to the one', key: 'E', prog: '17 17', bpm: 88, drums: 'funk', genre: 'funk', level: 3, sub: 4,
      job: 'Play anything you like, but the first note of every bar is a strong, short E.', prompts: ['Round 1: root, flat 7 and octave only.', 'Round 2: add dead notes.', 'Round 3: leave more out than you put in.'], videos: ['jLkGOAtSi48', 'tXbBQ9bSZK0'] }),
    J({ id: 'jam-soul', name: 'Soul turnaround: 1-6-2-5', key: 'C', prog: '1 6 2 57', bpm: 90, drums: 'pop', genre: 'rnb', level: 3,
      job: 'Use a half step into every chord. Decide for each one whether you come from above or below.', prompts: ['Round 1: always from below.', 'Round 2: always from above.', 'Round 3: choose.'], videos: ['D7Dg9E-I25I', 'K07R23hSJ0Y'] }),
    J({ id: 'jam-251', name: 'Walk a 2-5-1', key: 'C', prog: '2m7 57 1maj7 1maj7', bpm: 84, drums: 'swing', genre: 'jazz', level: 4, sub: 1,
      job: 'Four quarter notes in every bar. Beat 1 is the root, beat 4 is a step from the next root.', prompts: ['Round 1: root, 3rd, 5th, approach.', 'Round 2: start one bar on the 3rd.', 'Round 3: change direction every bar.'], videos: ['wUNVZ8G8vek', 'oUUz0yxb4t8'] })
  ];

  /* For rest days, tired hands and journeys without a bass. */
  const LISTEN = [
    { id: 'li-root', kind: 'listen', name: 'Follow only the bass', minutes: 5, skills: ['ear', 'songs'], level: 1, load: { r: 0, l: 0 },
      builds: 'Trains you to pick the bass out of a full mix, which is what makes learning songs quick.',
      steps: ['Play a song you like through earphones.', 'Hum the bass note every time the chord changes. Ignore everything else.', 'Play it again and count how many different bass notes there are before it repeats.', 'Write down what you noticed.'] },
    { id: 'li-kick', kind: 'listen', name: 'Where does the kick land?', minutes: 5, skills: ['ear', 'groove'], level: 1, load: { r: 0, l: 0 },
      builds: 'Shows you how much of a good bassline is just agreeing with the drums.',
      steps: ['Choose a song from this week\'s style.', 'Tap your foot to the beat and your hand to the kick drum.', 'Notice where the bass plays with the kick, and where it deliberately does not.', 'Write down one rhythm worth stealing.'] },
    { id: 'li-fill', kind: 'listen', name: 'Catch one fill', minutes: 6, skills: ['ear', 'fills'], level: 2, load: { r: 0, l: 0 },
      builds: 'Builds your own collection of ideas from players you admire.',
      steps: ['Find one fill you wish you had played.', 'Sing it five times until you can sing it without the recording.', 'Ask: does it go up or down? Where does it land? Which chord comes next?', 'Save it as a note so you can work it out with your bass.'] }
  ];

  const GENRES = {
    worship: 'Worship', praise: 'Ghanaian praise', highlife: 'Highlife', reggae: 'Reggae', afrobeat: 'Afrobeat',
    funk: 'Funk', rnb: 'R&B and soul', pop: 'Pop', rock: 'Rock', jazz: 'Jazz'
  };
  /* Your original idea, kept: a new style each week. Church and non-church styles take turns. */
  const GENRE_WEEKS = ['worship', 'reggae', 'praise', 'funk', 'highlife', 'rnb', 'worship', 'afrobeat', 'praise', 'pop', 'highlife', 'jazz', 'worship', 'rock'];

  Object.assign(BC.content, { GROOVES, JAMS, LISTEN, GENRES, GENRE_WEEKS });
})(typeof window !== 'undefined' ? window : globalThis);
