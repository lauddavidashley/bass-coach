/* Skills, warm-ups and tempo-ladder exercises.
   Every exercise here was written for this app. "goals" are the five BPM steps
   from first comfortable to very fast; "start" is where a first session begins. */
(function (root) {
  'use strict';
  const BC = root.BC = root.BC || {};

  const SKILLS = {
    plucking: { name: 'Right-hand plucking', group: 'speed' },
    fretting: { name: 'Left-hand coordination', group: 'speed' },
    sync: { name: 'Both hands together', group: 'speed' },
    crossing: { name: 'String crossing', group: 'speed' },
    shifting: { name: 'Position shifts', group: 'speed' },
    runs: { name: 'Scale and arpeggio runs', group: 'speed' },
    fills: { name: 'Licks and fills', group: 'licks' },
    passing: { name: 'Passing notes', group: 'passing' },
    lines: { name: 'Building basslines', group: 'passing' },
    timing: { name: 'Timing', group: 'groove' },
    groove: { name: 'Groove', group: 'groove' },
    muting: { name: 'Muting and note length', group: 'groove' },
    fretboard: { name: 'Fretboard notes', group: 'theory' },
    theory: { name: 'Chords and scales', group: 'theory' },
    ear: { name: 'Ear', group: 'theory' },
    songs: { name: 'Songs', group: 'songs' },
    improv: { name: 'Improvising', group: 'songs' }
  };
  /* The order you gave for your training priorities. */
  const GROUPS = {
    speed: 'Speed, coordination and technique',
    licks: 'Licks, fills and runs',
    passing: 'Passing notes and building lines',
    groove: 'Timing, groove and rhythm',
    theory: 'Fretboard, scales and chords',
    songs: 'Complete songs and improvising'
  };

  const WARM = [
    {
      id: 'wu-hands', kind: 'warm', name: 'Loosen up, then slow roots', skills: [], level: 1, minutes: 3, load: { r: 0, l: 0 }, bpm: 60, drums: null,
      builds: 'Gets blood into your hands before anything fast.',
      steps: ['Roll your shoulders and let your arms hang for a few breaths.', 'Open and close both hands gently ten times. No hard stretching before you play.', 'Then play these long notes with the click. Listen for each one ringing its full length.'],
      tab: '[G] E3/2 E3/2 | [C] A3/2 A3/2 | [D] A5/2 A5/2 | [G] E3/1'
    },
    {
      id: 'wu-touch', kind: 'warm', name: 'The lightest touch that still rings', skills: ['muting'], level: 1, minutes: 3, load: { r: 0, l: 1 }, bpm: 60, drums: null,
      builds: 'Finds out how little pressure your bass really needs. This matters more on a high action.',
      steps: ['Fret the note, then let go slowly until it buzzes.', 'Add back just enough pressure to make it clean. That is your real working pressure.', 'Take your thumb off the back of the neck for a bar. If the note dies, you were squeezing.'],
      tab: '[E] A7/2=3 A7/2=3 | [A] D7/2=3 D7/2=3 | [E] A7/2=3 A5/2=1 | [A] D7/1=3'
    },
    {
      id: 'wu-pent', kind: 'warm', name: 'Slow pentatonic, every note connected', skills: ['muting'], level: 1, minutes: 3, load: { r: 1, l: 1 }, bpm: 60, drums: null,
      builds: 'Warms both hands inside a shape you will use for fills.',
      steps: ['Hold each note until the exact moment the next one starts.', 'Keep unused fingers close to the strings, not up in the air.'],
      tab: '[Am] E5/4 E8/4 A5/4 A7/4 | D5/4 D7/4 G5/4 G7/4 | G7/4 G5/4 D7/4 D5/4 | A7/4 A5/4 E8/4 E5/4'
    },
    {
      id: 'wu-chrom', kind: 'warm', name: 'One finger per fret, slowly', skills: ['fretting'], level: 1, minutes: 3, load: { r: 1, l: 1 }, bpm: 50, drums: null,
      builds: 'Wakes up each left-hand finger without any strain.',
      steps: ['Play at a tempo that feels too easy.', 'Leave each finger down while the next one lands, then lift all four together when you change string.'],
      tab: 'E5/4 E6/4 E7/4 E8/4 | A5/4 A6/4 A7/4 A8/4 | D5/4 D6/4 D7/4 D8/4 | G5/4 G6/4 G7/4 G8/4'
    }
  ];

  const L = (o) => Object.assign({ kind: 'ladder', mode: 'sustained', reps: 3, sets: 4, rest: 40, sub: 2, load: { r: 2, l: 2 } }, o);
  const B = (o) => Object.assign({ kind: 'ladder', mode: 'burst', reps: 4, sets: 3, rest: 60, sub: 4, load: { r: 3, l: 2 } }, o);

  /* Finger-order drills are built from one pattern, so each one is guaranteed correct. */
  function permTab(order, base) {
    const S = ['E', 'A', 'D', 'G'];
    const bar = (strings, ord) => strings.map((s) => ord.map((fg) => `${s}${base + fg - 1}/8=${fg}`).join(' ')).join(' ');
    const back = order.slice().reverse();
    return [bar([S[0], S[1]], order), bar([S[2], S[3]], order), bar([S[3], S[2]], back), bar([S[1], S[0]], back)].join(' | ');
  }
  const perm = (order, extra) => {
    const id = order.join('');
    return L(Object.assign({
      id: 'lh-' + id, name: `Finger order ${order.join('-')}`, area: 'fretting', skills: ['fretting', 'sync'], level: 2,
      start: 50, goals: [60, 75, 90, 110, 130], tab: permTab(order, 5),
      left: `One finger per fret from the 5th fret. The order is ${order.join('-')} going up and ${order.slice().reverse().join('-')} coming back. Keep every finger within a centimetre of the strings.`,
      right: 'Index, middle, strictly in turn, including when you change string.',
      target: 'Three clean repetitions with no buzzes and no finger flying away from the neck.',
      up: 'Move the whole pattern down to the 3rd fret, where the frets are wider.', down: 'Start at the 9th fret, where the frets are closer together, or play one string only.',
      watch: 'If the ring or little finger collapses, slow down by 10 BPM. Speed will not fix that finger, slow repetitions will.',
      setup: 'On a high action this is hard work. Two good sets beat four tired ones.',
      videos: ['y_q6dmpbPHU', 'qd1InHcINF8']
    }, extra));
  };

  const LADDERS = [
    /* ---- right hand ---- */
    L({
      id: 'rh-alt-8', name: 'Strict alternation', area: 'plucking', skills: ['plucking'], level: 1, load: { r: 1, l: 0 },
      builds: 'The engine of fast playing: two fingers taking exact turns, on every string.',
      tab: 'E0/8*8 | A0/8*8 | D0/8*8 | G0/8*8', start: 70, goals: [80, 100, 120, 140, 160],
      left: 'No fretting. Rest your fingers lightly across the strings you are not playing so they stay silent.',
      right: 'Index, middle, index, middle. Never the same finger twice, even at a string change. After each pluck the finger comes to rest on the next thicker string.',
      target: 'Both fingers sound the same. Record it: you should not be able to tell which finger played.',
      up: 'Go to sixteenths on one string.', down: 'Stay on the A string only, and say "one, two" as each finger plays.',
      watch: 'Most players cheat at the string change by using the same finger twice.',
      next: 'rh-alt-16', videos: ['S4K-P1AlIvA', 'PWatGRe1iHI']
    }),
    L({
      id: 'rh-alt-16', name: 'Sixteenths on one string', area: 'plucking', skills: ['plucking'], level: 2, load: { r: 3, l: 0 }, sub: 4,
      builds: 'Raw plucking speed and evenness.',
      tab: 'A7/16=3*16 | A7/16=3*16 | D7/16=3*16 | D7/16=3*16', start: 50, goals: [60, 75, 90, 105, 120],
      left: 'Hold one note with your ring finger, index and middle resting behind it to help. Light pressure.',
      right: 'Small movements from the big knuckle, not the wrist. Brush the string, do not dig in.',
      target: 'Four even notes in every click, with the first of each group exactly on it.',
      up: 'Accent the first of every four, then the third.', down: 'Play eighths, or do two bars and rest two.',
      watch: 'If your forearm feels hard, you are pushing. Pluck more softly and turn the amp up.',
      prev: 'rh-alt-8', next: 'rh-hold', videos: ['PXjR6LmetZo', '1FDRJmFpW8g']
    }),
    L({
      id: 'rh-triplet', name: 'Triplets that swap the lead finger', area: 'plucking', skills: ['plucking', 'timing'], level: 2, load: { r: 2, l: 0 }, sub: 3,
      builds: 'Makes the middle finger lead as often as the index. Triplets sit under a lot of worship and highlife playing.',
      tab: 'A5/8t=1*12 | A5/8t=1*12 | D5/8t=1*12 | D5/8t=1*12', start: 60, goals: [70, 85, 100, 115, 130],
      left: 'One held note. Keep it light.',
      right: 'Strict alternation means beat 1 starts with index, beat 2 with middle. Let the accent swap fingers.',
      target: 'Every beat has the same weight, whichever finger lands on it.',
      up: 'Change string on every beat.', down: 'Say "tri-po-let" out loud and only pluck the first note of each beat, then fill in the rest.',
      watch: 'If it turns into a gallop, one finger is rushing. Drop 10 BPM.',
      prev: 'rh-alt-8', videos: ['yyow9osYbxQ']
    }),
    L({
      id: 'rh-accent', name: 'Moving accents', area: 'plucking', skills: ['plucking', 'timing'], level: 3, load: { r: 2, l: 0 }, sub: 4,
      builds: 'Control inside speed: loud and soft notes on purpose.',
      tab: 'A7^/16=3 A7/16=3*3 A7^/16=3 A7/16=3*3 A7^/16=3 A7/16=3*3 A7^/16=3 A7/16=3*3 | A7^/16=3 A7/16=3*2 A7^/16=3 A7/16=3*2 A7^/16=3 A7/16=3*2 A7^/16=3 A7/16=3*2 A7^/16=3 A7/16=3*3', start: 50, goals: [60, 70, 85, 100, 115],
      left: 'One held note.', right: 'Bar 1 accents every four. Bar 2 accents every three, so the accent lands on a different finger each time.',
      target: 'The quiet notes stay quiet. The accents jump out without getting faster.',
      up: 'Play it across two strings.', down: 'Only do bar 1.', watch: 'Accents often rush. Check the first note of bar 2 against the click.',
      prev: 'rh-alt-16', videos: ['yyow9osYbxQ', '9O_oUpf1Xdk']
    }),
    L({
      id: 'rh-hold', name: 'One-minute hold', area: 'plucking', skills: ['plucking'], level: 3, load: { r: 3, l: 1 }, sub: 4, reps: 1, sets: 3, rest: 75, bars: 12,
      builds: 'Speed you can keep up for a whole chorus, not just one bar.',
      tab: '[G] E3/16=1*16 | [C] A3/16=1*16 | [D] A5/16=1*16 | [G] E3/16=1*16', start: 50, goals: [60, 70, 80, 90, 100], loops: 3,
      left: 'One finger per root. Relax the hand each time you change chord.',
      right: 'Pluck lightly enough that you could keep going for another minute.',
      target: 'The last bar sounds like the first bar.', up: 'Add an octave on the last beat of each bar.', down: 'Play eighths for the same length of time.',
      watch: 'Stop the moment your forearm burns or cramps. This one is about staying loose.', setup: 'If your action is high, treat 70 as a strong result here.',
      prev: 'rh-alt-16', videos: ['PXjR6LmetZo']
    }),

    /* ---- string crossing ---- */
    L({
      id: 'cr-two', name: 'Two and two, neighbouring strings', area: 'crossing', skills: ['crossing', 'plucking'], level: 1, load: { r: 2, l: 0 },
      builds: 'The most common string change in real basslines.',
      tab: 'E0/8*2 A0/8*2 E0/8*2 A0/8*2 | A0/8*2 D0/8*2 A0/8*2 D0/8*2 | D0/8*2 G0/8*2 D0/8*2 G0/8*2 | G0/8*2 D0/8*2 A0/8*2 E0/8*2', start: 60, goals: [70, 90, 110, 130, 150],
      left: 'Mute the strings you are not using with the flat of your fingers.', right: 'Alternate strictly. Move the whole hand across as one unit and keep the thumb following behind on the thicker strings.',
      target: 'No gap and no extra ring at any change.', up: 'One note per string.', down: 'Stay on E and A only.',
      watch: 'Listen for the lower string still ringing after you leave it.', next: 'cr-one', videos: ['S4K-P1AlIvA', 'b2HBaiTgOxE']
    }),
    L({
      id: 'cr-one', name: 'One note per string', area: 'crossing', skills: ['crossing', 'plucking'], level: 2, load: { r: 2, l: 0 },
      builds: 'Accuracy when every single note is on a new string.',
      tab: 'E0/8 A0/8 D0/8 G0/8 E0/8 A0/8 D0/8 G0/8 | G0/8 D0/8 A0/8 E0/8 G0/8 D0/8 A0/8 E0/8 | E0/8 A0/8 D0/8 G0/8 G0/8 D0/8 A0/8 E0/8 | E0/8 A0/8 D0/8 G0/8 G0/8 D0/8 A0/8 E0/8', start: 50, goals: [60, 75, 90, 105, 120],
      left: 'Mute lightly behind the note.', right: 'Keep alternating even on the way down. Dragging one finger across is a different skill and hides timing problems.',
      target: 'All four strings at the same volume. The G string is usually too quiet.', up: 'Skip a string.', down: 'Go up only, then stop and reset.',
      watch: 'Coming back down is where it falls apart. Practise bar 2 alone.', prev: 'cr-two', next: 'cr-skip', videos: ['9O_oUpf1Xdk', 'Obny_E08-ko']
    }),
    L({
      id: 'cr-skip', name: 'Skip a string', area: 'crossing', skills: ['crossing', 'plucking'], level: 3, load: { r: 2, l: 0 },
      builds: 'The jump you need for octaves, tenths and wide fills.',
      tab: 'E0/8 D0/8 E0/8 D0/8 E0/8 D0/8 E0/8 D0/8 | A0/8 G0/8 A0/8 G0/8 A0/8 G0/8 A0/8 G0/8 | E0/8 G0/8 E0/8 G0/8 E0/8 G0/8 E0/8 G0/8 | E0/8 D0/8 A0/8 G0/8 E0/8 D0/8 A0/8 G0/8', start: 45, goals: [55, 70, 85, 100, 115],
      left: 'Rest across the middle strings so they cannot speak.', right: 'Index takes the low string, middle takes the high one. Keep the hand still and let the fingers reach.',
      target: 'You never touch the string in between.', up: 'Fret octaves with the same right-hand pattern.', down: 'Do bar 1 only until it is boring.',
      watch: 'Looking at your hand helps at first. Then try it with your eyes shut.', prev: 'cr-one', next: 'cr-oct', videos: ['Obny_E08-ko', 'KExUI41dxiY']
    }),
    L({
      id: 'cr-pent', name: 'Crossing inside a pentatonic', area: 'crossing', skills: ['crossing', 'runs'], level: 2,
      builds: 'String crossing inside the shape most fills come from.',
      tab: '[Am] E5/8 E8/8 A5/8 A7/8 D5/8 D7/8 G5/8 G7/8 | G7/8 G5/8 D7/8 D5/8 A7/8 A5/8 E8/8 E5/8 | E5/8 E8/8 A5/8 A7/8 D5/8 D7/8 G5/8 G7/8 | G7/8 G5/8 D7/8 D5/8 A7/8 A5/8 E8/8 E5/8', start: 60, goals: [70, 90, 110, 130, 150], keyName: 'A minor pentatonic',
      left: 'Index on the 5th fret, ring on the 7th, little finger on the 8th.', right: 'Alternate strictly. Every string change happens after two notes.',
      target: 'You can hear a tune, not an exercise.', up: 'Play it in groups of four sixteenths.', down: 'Two strings only: E and A, then D and G.',
      watch: 'The low string is a bigger stretch. Let the thumb slide down behind the neck.', next: 'sc-pent4', videos: ['h9lfhNAR5Nc', 'xYbmfmCfRwk']
    }),
    L({
      id: 'cr-oct', name: 'Octave jumps', area: 'crossing', skills: ['crossing', 'sync'], level: 3,
      builds: 'The octave shape at speed: disco, funk, praise and highlife all use it.',
      tab: '[G] E3/8=1 D5/8=4 E3/8=1 D5/8=4 E3/8=1 D5/8=4 E3/8=1 D5/8=4 | [C] A3/8=1 G5/8=4 A3/8=1 G5/8=4 A3/8=1 G5/8=4 A3/8=1 G5/8=4 | [D] A5/8=1 G7/8=4 A5/8=1 G7/8=4 A5/8=1 G7/8=4 A5/8=1 G7/8=4 | [G] E3/8=1 D5/8=4 E3/8=1 D5/8=4 E3/8=1 D5/8=4 E3/8=1 D5/8=4', start: 70, goals: [85, 105, 120, 135, 150],
      left: 'Index on the root, little finger two frets up and two strings over. Lift slightly after each note to stop it ringing.', right: 'Index plays the low note, middle plays the high note.',
      target: 'Low and high notes are equally loud and never ring over each other.', up: 'Play each note short.', down: 'Stay on one chord.',
      watch: 'The string between the two is the noisy one. Let the tip of your index finger touch it.', prev: 'cr-skip', videos: ['Z4yaWcK6qvk', '7qGVnHZC4L8']
    }),

    /* ---- left hand and both hands ---- */
    L({
      id: 'lh-1234', name: 'Chromatic 1-2-3-4', area: 'fretting', skills: ['fretting', 'sync'], level: 1,
      builds: 'One finger per fret, in order, landing exactly with the right hand.',
      tab: permTab([1, 2, 3, 4], 5), start: 60, goals: [70, 90, 110, 130, 150],
      left: 'Index on fret 5, middle 6, ring 7, little finger 8. Fingers curved, thumb behind the middle finger.', right: 'Index, middle, strictly in turn.',
      target: 'Three clean repetitions with every note the same length.', up: 'Change the finger order, or move down to the 3rd fret.', down: 'Start at the 9th fret, or play only bars 1 and 2.',
      watch: 'The little finger is the weak link. If it is late, slow down until it is not.', setup: 'With a high action, press right behind the fret wire. It takes far less force there.',
      next: 'lh-1324', videos: ['y_q6dmpbPHU', 'CchdOvt5KB8', 'qd1InHcINF8']
    }),
    perm([1, 3, 2, 4], { builds: 'Splits the middle and ring fingers, which like to move together.', prev: 'lh-1234', next: 'lh-1243' }),
    perm([1, 2, 4, 3], { builds: 'Strengthens the hand-over between the little and ring fingers.', prev: 'lh-1324', next: 'lh-1423' }),
    perm([1, 4, 2, 3], { builds: 'Opens the hand quickly from index to little finger, then back inside.', level: 3, prev: 'lh-1243', next: 'lh-2143' }),
    perm([2, 1, 4, 3], { builds: 'Two small reversals in a row. Great for fills that turn back on themselves.', level: 3, prev: 'lh-1423', next: 'lh-3142' }),
    perm([3, 1, 4, 2], { builds: 'The hardest order here. No two neighbouring fingers follow each other.', level: 4, prev: 'lh-2143', next: 'lh-spider' }),
    L({
      id: 'lh-spider', name: 'Spider across two strings', area: 'fretting', skills: ['fretting', 'crossing', 'sync'], level: 3,
      builds: 'Fingers and strings change at the same time.',
      tab: 'E5/8=1 A6/8=2 E7/8=3 A8/8=4 A5/8=1 D6/8=2 A7/8=3 D8/8=4 | D5/8=1 G6/8=2 D7/8=3 G8/8=4 G8/8=4 D7/8=3 G6/8=2 D5/8=1 | D8/8=4 A7/8=3 D6/8=2 A5/8=1 A8/8=4 E7/8=3 A6/8=2 E5/8=1 | E5/8=1 A6/8=2 E7/8=3 A8/8=4 A8/8=4 E7/8=3 A6/8=2 E5/8=1', start: 40, goals: [50, 65, 80, 95, 110],
      left: 'Place each finger on its tip so it does not lean on the next string.', right: 'Index on the lower string, middle on the higher one, all the way through.',
      target: 'No string rings under another.', up: 'Start each group with the higher string.', down: 'Stay on E and A.', watch: 'Do not lift all the fingers at once. Only move the one that is needed next.',
      setup: 'Skip this one on days when your left hand is tired. It is demanding on a high action.', prev: 'lh-3142', videos: ['y_q6dmpbPHU', 'KExUI41dxiY']
    }),
    L({
      id: 'sy-double', name: 'Two plucks per fret', area: 'sync', skills: ['sync', 'plucking'], level: 2, sub: 4,
      builds: 'Locks the moment you fret to the moment you pluck.',
      tab: 'E5/16=1*2 E6/16=2*2 E7/16=3*2 E8/16=4*2 A5/16=1*2 A6/16=2*2 A7/16=3*2 A8/16=4*2 | D5/16=1*2 D6/16=2*2 D7/16=3*2 D8/16=4*2 G5/16=1*2 G6/16=2*2 G7/16=3*2 G8/16=4*2 | G8/16=4*2 G7/16=3*2 G6/16=2*2 G5/16=1*2 D8/16=4*2 D7/16=3*2 D6/16=2*2 D5/16=1*2 | A8/16=4*2 A7/16=3*2 A6/16=2*2 A5/16=1*2 E8/16=4*2 E7/16=3*2 E6/16=2*2 E5/16=1*2', start: 45, goals: [55, 70, 85, 100, 115],
      left: 'Each finger lands a hair before the pluck, never after it.', right: 'Index always starts a new fret. If it does not, you have missed one.',
      target: 'The first pluck of each pair is as clean as the second.', up: 'Three plucks per fret.', down: 'Play it in eighths.',
      watch: 'Fuzzy first notes mean the left hand is late.', prev: 'lh-1234', next: 'sy-triple', videos: ['PXjR6LmetZo', 'KExUI41dxiY']
    }),
    L({
      id: 'sy-triple', name: 'Three plucks per fret', area: 'sync', skills: ['sync', 'plucking'], level: 3, sub: 3,
      builds: 'Every new fret starts with the other finger, so neither hand can go on autopilot.',
      tab: 'E5/8t=1*3 E6/8t=2*3 E7/8t=3*3 E8/8t=4*3 | A5/8t=1*3 A6/8t=2*3 A7/8t=3*3 A8/8t=4*3 | D5/8t=1*3 D6/8t=2*3 D7/8t=3*3 D8/8t=4*3 | G5/8t=1*3 G6/8t=2*3 G7/8t=3*3 G8/8t=4*3', start: 55, goals: [65, 80, 95, 110, 125],
      left: 'One finger per fret.', right: 'Index starts fret 5, middle starts fret 6, and so on.', target: 'You can say which finger is on the beat at any moment.',
      up: 'Come back down as well.', down: 'Use one string.', watch: 'It will want to turn into pairs. Count "one-two-three" on each fret.', prev: 'sy-double', videos: ['yyow9osYbxQ']
    }),

    /* ---- shifting ---- */
    L({
      id: 'sh-one', name: 'A major scale on one string', area: 'shifting', skills: ['shifting', 'fretboard'], level: 2,
      builds: 'Moving up and down the neck without squeezing or losing your place.',
      tab: '[A] A0/8 A2/8=1 A4/8=3 A5/8=4 A7/8=1 A9/8=1 A11/8=3 A12/8=4 | A12/8=4 A11/8=3 A9/8=1 A7/8=1 A5/8=4 A4/8=3 A2/8=1 A0/8 | [D] D0/8 D2/8=1 D4/8=3 D5/8=4 D7/8=1 D9/8=1 D11/8=3 D12/8=4 | D12/8=4 D11/8=3 D9/8=1 D7/8=1 D5/8=4 D4/8=3 D2/8=1 D0/8', start: 50, goals: [60, 75, 90, 105, 120], keyName: 'A major, then D major',
      left: 'Release the pressure before you move, glide with the thumb loose, then land. The shifts are 5 to 7 and 7 to 9.', right: 'Steady alternation. Do not let the shift change the rhythm.',
      target: 'Someone listening cannot hear where you shifted.', up: 'Say each note name as you play it.', down: 'Stop on the 7th fret and come back.',
      watch: 'Look at the fret you are going to, not the one you are leaving.', setup: 'If notes choke above the 12th fret, that is likely the setup of the bass, not your hands.',
      next: 'sh-climb', videos: ['lf3szjKSe4A', '364tXIHUcOE']
    }),
    L({
      id: 'sh-climb', name: 'Climb one fret at a time', area: 'shifting', skills: ['shifting', 'fretting'], level: 3, sub: 3,
      builds: 'Tiny shifts that keep the hand moving as one piece.',
      tab: 'D2/8t=1 D3/8t=2 D5/8t=4 D3/8t=1 D4/8t=2 D6/8t=4 D4/8t=1 D5/8t=2 D7/8t=4 D5/8t=1 D6/8t=2 D8/8t=4 | D6/8t=1 D7/8t=2 D9/8t=4 D5/8t=1 D6/8t=2 D8/8t=4 D4/8t=1 D5/8t=2 D7/8t=4 D3/8t=1 D4/8t=2 D6/8t=4', start: 45, goals: [55, 70, 85, 100, 115],
      left: 'Index, middle, little finger. The whole hand moves up one fret after each group.', right: 'Strict alternation, so the lead finger swaps on every group.',
      target: 'Groups of three with no pause at the shift.', up: 'Do it on the E string.', down: 'Pause for one beat at every shift.',
      watch: 'Do not drag the thumb behind you. It travels with the hand.', prev: 'sh-one', videos: ['pw6XyXXZd9Q', 'lf3szjKSe4A']
    }),
    L({
      id: 'sh-root', name: 'Root jumps around the neck', area: 'shifting', skills: ['shifting', 'fretboard'], level: 2,
      builds: 'Finding the next root in another position without looking lost.',
      tab: '[G] E3/8=1*4 D5/8=1*4 | [C] A3/8=1*4 E8/8=1*4 | [D] A5/8=1*4 E10/8=1*4 | [G] D5/8=1*4 E3/8=1*4', start: 60, goals: [70, 90, 110, 130, 145], keyName: 'G major',
      left: 'Index finger on every root. Arrive early: use the fourth eighth note to look at the next one.', right: 'Alternate. Keep the volume level when you jump.',
      target: 'Every jump lands on the first try, three times in a row.', up: 'Say the chord number as you land: 1, 4, 5, 1.', down: 'Play quarter notes.',
      watch: 'Jumping back down is harder. Do not stare at your hand.', next: 'sh-one', videos: ['xYbmfmCfRwk', 'pQoWKra9LdQ']
    }),

    /* ---- scales and arpeggios ---- */
    L({
      id: 'sc-major', name: 'Major scale, up and down', area: 'runs', skills: ['runs', 'theory'], level: 1,
      builds: 'The shape behind most melodies, fills and passing notes.',
      tab: '[G] E3/8=2 E5/8=4 A2/8=1 A3/8=2 A5/8=4 D2/8=1 D4/8=3 D5/8=4 | D5/8=4 D4/8=3 D2/8=1 A5/8=4 A3/8=2 A2/8=1 E5/8=4 E3/8=2 | E3/8=2 E5/8=4 A2/8=1 A3/8=2 A5/8=4 D2/8=1 D4/8=3 D5/8=4 | D5/8=4 D4/8=3 D2/8=1 A5/8=4 A3/8=2 A2/8=1 E5/8=4 E3/8=2', start: 60, goals: [80, 100, 120, 145, 170], keyName: 'G major',
      left: 'Start with the middle finger. The hand never moves.', right: 'Alternate. The string change comes after two notes, then after three.',
      target: 'You can stop on any note and name its number.', up: 'Play it in groups of three.', down: 'Go up only.', watch: 'Do not rush the way down.',
      next: 'sc-seq3', videos: ['ZmMjpDSdMQA', '364tXIHUcOE']
    }),
    L({
      id: 'sc-minor', name: 'Natural minor scale, up and down', area: 'runs', skills: ['runs', 'theory'], level: 1,
      builds: 'The minor sound for the 6, 2 and 3 chords.',
      tab: '[Am] E5/8=1 E7/8=3 E8/8=4 A5/8=1 A7/8=3 A8/8=4 D5/8=1 D7/8=3 | D7/8=3 D5/8=1 A8/8=4 A7/8=3 A5/8=1 E8/8=4 E7/8=3 E5/8=1 | E5/8=1 E7/8=3 E8/8=4 A5/8=1 A7/8=3 A8/8=4 D5/8=1 D7/8=3 | D7/8=3 D5/8=1 A8/8=4 A7/8=3 A5/8=1 E8/8=4 E7/8=3 E5/8=1', start: 60, goals: [80, 100, 120, 145, 170], keyName: 'A minor',
      left: 'Index on fret 5, ring on 7, little finger on 8.', right: 'Alternate strictly.', target: 'Even all the way, no bump at the string changes.',
      up: 'Start on the 3rd fret, then the 1st.', down: 'Play it as quarter notes.', watch: 'Ring to little finger is the weak pair. Listen there.', next: 'sc-pent4', videos: ['ZmMjpDSdMQA']
    }),
    L({
      id: 'sc-seq3', name: 'Major scale in threes', area: 'runs', skills: ['runs', 'sync'], level: 3, sub: 3,
      builds: 'Turns a scale into a run you can actually use.',
      tab: '[A] E5/8t=2 E7/8t=4 A4/8t=1 E7/8t=4 A4/8t=1 A5/8t=2 A4/8t=1 A5/8t=2 A7/8t=4 A5/8t=2 A7/8t=4 D4/8t=1 | A7/8t=4 D4/8t=1 D6/8t=3 D4/8t=1 D6/8t=3 D7/8t=4 D7/8t=4 D6/8t=3 D4/8t=1 D6/8t=3 D4/8t=1 A7/8t=4 | D4/8t=1 A7/8t=4 A5/8t=2 A7/8t=4 A5/8t=2 A4/8t=1 A5/8t=2 A4/8t=1 E7/8t=4 A4/8t=1 E7/8t=4 E5/8t=2 | E5/1=2', start: 50, goals: [60, 75, 90, 105, 120], keyName: 'A major',
      left: 'The hand stays in one position. Think in groups: 1-2-3, 2-3-4, 3-4-5.', right: 'Strict alternation, so the lead finger swaps every group.',
      target: 'You hear groups of three, each starting one note higher.', up: 'Use groups of four sixteenths.', down: 'Only play bar 1 and stop on the next note.',
      watch: 'Bar 4 is a rest for your hand. Take it.', prev: 'sc-major', next: 'sc-seq4', videos: ['364tXIHUcOE', '9O_oUpf1Xdk']
    }),
    L({
      id: 'sc-seq4', name: 'Major scale in fours', area: 'runs', skills: ['runs', 'sync'], level: 4, sub: 4,
      builds: 'Sixteenth-note runs with a clear direction.',
      tab: '[A] E5/16=2 E7/16=4 A4/16=1 A5/16=2 E7/16=4 A4/16=1 A5/16=2 A7/16=4 A4/16=1 A5/16=2 A7/16=4 D4/16=1 A5/16=2 A7/16=4 D4/16=1 D6/16=3 | A7/16=4 D4/16=1 D6/16=3 D7/16=4 D7/16=4 D6/16=3 D4/16=1 A7/16=4 D6/16=3 D4/16=1 A7/16=4 A5/16=2 D4/16=1 A7/16=4 A5/16=2 A4/16=1 | A7/16=4 A5/16=2 A4/16=1 E7/16=4 A5/16=2 A4/16=1 E7/16=4 E5/16=2 E5/2=2 | r/1', start: 45, goals: [55, 70, 85, 100, 115], keyName: 'A major',
      left: 'One position. Keep the little finger low so it is ready.', right: 'Index starts every beat.', target: 'The first note of each beat is exactly on the click.',
      up: 'Move it to E major at the 12th fret, then G at the 3rd.', down: 'Play the same notes as eighths.', watch: 'The turn at the top is where it trips. Loop bar 2 alone.',
      prev: 'sc-seq3', videos: ['9O_oUpf1Xdk', 'qd1InHcINF8']
    }),
    L({
      id: 'sc-pent4', name: 'Pentatonic in fours', area: 'runs', skills: ['runs', 'crossing'], level: 3, sub: 4,
      builds: 'The fastest useful fill shape there is.',
      tab: '[Am] E5/16=1 E8/16=4 A5/16=1 A7/16=3 E8/16=4 A5/16=1 A7/16=3 D5/16=1 A5/16=1 A7/16=3 D5/16=1 D7/16=3 A7/16=3 D5/16=1 D7/16=3 G5/16=1 | D5/16=1 D7/16=3 G5/16=1 G7/16=3 G7/16=3 G5/16=1 D7/16=3 D5/16=1 G5/16=1 D7/16=3 D5/16=1 A7/16=3 D7/16=3 D5/16=1 A7/16=3 A5/16=1 | D5/16=1 A7/16=3 A5/16=1 E8/16=4 A7/16=3 A5/16=1 E8/16=4 E5/16=1 E5/2=1 | r/1', start: 45, goals: [55, 70, 85, 100, 115], keyName: 'A minor pentatonic',
      left: 'Index covers fret 5 on every string. Roll it, do not lift it.', right: 'Strict alternation. Index on every beat.', target: 'Clean at the roll from one string to the next.',
      up: 'Start from the top and come down first.', down: 'Play it as eighths.', watch: 'When the index rolls, the old note must stop.', prev: 'cr-pent', videos: ['h9lfhNAR5Nc']
    }),
    L({
      id: 'sc-blues', name: 'Blues scale run', area: 'runs', skills: ['runs', 'fretting'], level: 2,
      builds: 'Three frets in a row in the middle of the shape: a good finger test, and a great sound.',
      tab: '[Am] E5/8=1 E8/8=4 A5/8=1 A6/8=2 A7/8=3 D5/8=1 D7/8=3 G5/8=1 | G5/8=1 D7/8=3 D5/8=1 A7/8=3 A6/8=2 A5/8=1 E8/8=4 E5/8=1 | E5/8=1 E8/8=4 A5/8=1 A6/8=2 A7/8=3 D5/8=1 D7/8=3 G5/8=1 | G5/8=1 D7/8=3 D5/8=1 A7/8=3 A6/8=2 A5/8=1 E8/8=4 E5/8=1', start: 60, goals: [75, 95, 115, 135, 155], keyName: 'A blues',
      left: 'Index, middle, ring on the A string for 4, flat 5, 5.', right: 'Alternate strictly.', target: 'The flat 5th passes through. It never sounds like a landing note.',
      up: 'Swing the eighths.', down: 'Loop the A string only.', watch: 'Do not lean on the flat 5th.', videos: ['0-VH6ZxINJk']
    }),
    L({
      id: 'ar-major', name: 'Major triads over 1-4-5', area: 'runs', skills: ['runs', 'theory'], level: 2,
      builds: 'Chord notes under your fingers for every major chord in a song.',
      tab: '[G] E3/8=2 A2/8=1 A5/8=4 D5/8=4 D5/8=4 A5/8=4 A2/8=1 E3/8=2 | [C] A3/8=2 D2/8=1 D5/8=4 G5/8=4 G5/8=4 D5/8=4 D2/8=1 A3/8=2 | [D] A5/8=2 D4/8=1 D7/8=4 G7/8=4 G7/8=4 D7/8=4 D4/8=1 A5/8=2 | [G] E3/8=2 A2/8=1 A5/8=4 D5/8=4 D5/8=4 A5/8=4 A2/8=1 E3/8=2', start: 55, goals: [70, 85, 100, 120, 140], keyName: 'G major: 1, 4, 5, 1',
      left: 'Middle finger on the root, index on the 3rd, little finger rolls across for the 5th and octave.', right: 'Alternate strictly.',
      target: 'You can name the 3rd of each chord as it goes by: B, E, F#.', up: 'Leave out the root on the way down.', down: 'Stay on one chord.',
      watch: 'The little-finger roll. Flatten the tip slightly, do not jump.', next: 'ar-dom', videos: ['6TdE2uXUeKw', 'JvkKJ1IuHt8']
    }),
    L({
      id: 'ar-minor', name: 'Minor triads over 1-4-5', area: 'runs', skills: ['runs', 'theory'], level: 2,
      builds: 'The same idea for the minor chords.',
      tab: '[Am] E5/8=1 E8/8=4 A7/8=3 D7/8=3 D7/8=3 A7/8=3 E8/8=4 E5/8=1 | [Dm] A5/8=1 A8/8=4 D7/8=3 G7/8=3 G7/8=3 D7/8=3 A8/8=4 A5/8=1 | [Em] A7/8=1 A10/8=4 D9/8=3 G9/8=3 G9/8=3 D9/8=3 A10/8=4 A7/8=1 | [Am] E5/8=1 E8/8=4 A7/8=3 D7/8=3 D7/8=3 A7/8=3 E8/8=4 E5/8=1', start: 55, goals: [70, 85, 100, 120, 140], keyName: 'A minor: 1, 4, 5, 1',
      left: 'Index on the root, little finger on the minor 3rd, ring rolls for the 5th and octave.', right: 'Alternate strictly.', target: 'No ringing between the 5th and the octave.',
      up: 'Mix it with the major triads: G, Em, C, D.', down: 'Stay on one chord.', watch: 'The first stretch, index to little finger on the E string.', prev: 'ar-major', videos: ['6TdE2uXUeKw', 'JvkKJ1IuHt8']
    }),
    L({
      id: 'ar-dom', name: 'Dominant 7th arpeggios', area: 'runs', skills: ['runs', 'theory'], level: 3,
      builds: 'The chord that wants to move. You need it for funk, blues, gospel and walking lines.',
      tab: '[A7] E5/8=2 A4/8=1 A7/8=4 D5/8=2 D7/8=4 D5/8=2 A7/8=4 A4/8=1 | [D7] A5/8=2 D4/8=1 D7/8=4 G5/8=2 G7/8=4 G5/8=2 D7/8=4 D4/8=1 | [E7] A7/8=2 D6/8=1 D9/8=4 G7/8=2 G9/8=4 G7/8=2 D9/8=4 D6/8=1 | [A7] E5/8=2 A4/8=1 A7/8=4 D5/8=2 D7/8=4 D5/8=2 A7/8=4 A4/8=1', start: 50, goals: [65, 80, 95, 110, 130], keyName: 'A blues: 1, 4, 5, 1',
      left: 'Middle on the root, index on the 3rd, little on the 5th, middle again on the flat 7th.', right: 'Alternate strictly.', target: 'You can hear the flat 7th pulling.',
      up: 'Play it with a swing feel.', down: 'Stay on A7.', watch: 'Two shifts of two frets. Release before you move.', prev: 'ar-major', videos: ['wUNVZ8G8vek', 'wT_PdJD31LM']
    }),

    /* ---- bursts: short, fast, and always followed by a rest ---- */
    B({
      id: 'bu-3', name: 'Three-note bursts', area: 'bursts', skills: ['plucking'], level: 2, sub: 3, load: { r: 2, l: 0 },
      builds: 'Teaches your fingers what fast feels like, in pieces too short to tense up.',
      tab: 'A7/8t=3*3 A7/4=3 r/2 | D7/8t=3*3 D7/4=3 r/2', start: 90, goals: [100, 125, 150, 175, 200],
      left: 'Hold one note.', right: 'Three quick notes, land on the beat, then let the hand go completely loose for two beats.', target: 'The landing is exactly on beat 2 and the hand is soft straight after.',
      up: 'Four-note bursts.', down: 'Lower the tempo by 10. A burst should feel easy, only quick.', watch: 'If the rest feels like a relief, you are too tense or too fast.', next: 'bu-4', videos: ['PXjR6LmetZo']
    }),
    B({
      id: 'bu-4', name: 'Four-note bursts', area: 'bursts', skills: ['plucking'], level: 2, load: { r: 3, l: 0 },
      builds: 'Top-end plucking speed without the strain of a long run.',
      tab: 'A7/16=3*4 A7/4=3 r/2 | D7/16=3*4 D7/4=3 r/2', start: 80, goals: [90, 110, 130, 150, 170],
      left: 'Hold one note.', right: 'Four sixteenths and a landing. Think of it as one gesture, like rolling your fingers on a table.', target: 'All four notes speak. No smear.',
      up: 'Eight notes, or change string for the landing.', down: 'Go back to three-note bursts.', watch: 'Do not dig in to go faster. Lighter is faster.', prev: 'bu-3', next: 'bu-both', videos: ['PXjR6LmetZo', '1FDRJmFpW8g']
    }),
    B({
      id: 'bu-both', name: 'Bursts with both hands', area: 'bursts', skills: ['sync', 'fretting'], level: 3, reps: 2,
      builds: 'Puts left-hand speed and right-hand speed together for one beat at a time.',
      tab: 'E5/16=1 E6/16=2 E7/16=3 E8/16=4 A5/4=1 r/2 | A5/16=1 A6/16=2 A7/16=3 A8/16=4 D5/4=1 r/2 | D5/16=1 D6/16=2 D7/16=3 D8/16=4 G5/4=1 r/2 | G8/16=4 G7/16=3 G6/16=2 G5/16=1 D8/4=4 r/2', start: 60, goals: [75, 95, 115, 135, 155],
      left: 'Have all four fingers hovering before you start.', right: 'Index starts, index lands.', target: 'Five clean notes, then silence and a loose hand.',
      up: 'Change the finger order to 1-3-2-4.', down: 'Use one string only.', watch: 'If notes disappear, the hands are not together. Slow down by 15.', prev: 'bu-4', next: 'bu-8', videos: ['PXjR6LmetZo', 'KExUI41dxiY']
    }),
    B({
      id: 'bu-8', name: 'Eight-note bursts', area: 'bursts', skills: ['plucking', 'sync'], level: 4,
      builds: 'Bridges the gap between a burst and a run you can sustain.',
      tab: '[Am] E5/16=1 E8/16=4 A5/16=1 A7/16=3 D5/16=1 D7/16=3 G5/16=1 G7/16=3 G7/4=3 r/4 | G7/16=3 G5/16=1 D7/16=3 D5/16=1 A7/16=3 A5/16=1 E8/16=4 E5/16=1 E5/4=1 r/4', start: 60, goals: [70, 85, 100, 115, 130], keyName: 'A minor pentatonic',
      left: 'Pentatonic shape at the 5th fret.', right: 'Strict alternation.', target: 'It sounds like a fill, not a scramble.', up: 'Take out the rest and it becomes a run.', down: 'Go back to four notes.',
      watch: 'Coming down is harder. Do it on its own if you need to.', prev: 'bu-both', videos: ['7CLx6AWQ72o']
    })
  ];

  const AREAS = {
    plucking: { name: 'Right hand', note: 'Alternate plucking, evenness and stamina' },
    fretting: { name: 'Left hand', note: 'Finger independence and economy of movement' },
    sync: { name: 'Both hands together', note: 'Fretting and plucking at the same instant' },
    crossing: { name: 'String crossing', note: 'Clean changes between strings' },
    shifting: { name: 'Position shifts', note: 'Moving along the neck without tension' },
    runs: { name: 'Scales and arpeggios', note: 'Speed you can use in music' },
    bursts: { name: 'Bursts', note: 'Very short, very fast, then rest. Tracked separately from sustained speed' }
  };

  BC.content = BC.content || {};
  Object.assign(BC.content, { SKILLS, GROUPS, AREAS, WARM, LADDERS });
})(typeof window !== 'undefined' ? window : globalThis);
