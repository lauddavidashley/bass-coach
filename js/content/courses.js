/* Two short courses: passing notes, and fretboard and theory.
   Lessons are built from blocks: p (text), list, tab, neck, table, tip.
   Every passing-note lesson ends with a line the player builds and the app checks.
   Every theory lesson ends with a short check that is marked. */
(function (root) {
  'use strict';
  const BC = root.BC = root.BC || {};

  const PASSING = [
    {
      id: 'pn-1', name: 'What a passing note is', level: 1, minutes: 7, videos: ['mb1P63b0zAo'],
      blocks: [
        { p: 'Every chord has home notes: its 1, 3 and 5. A passing note is any other note you touch while you travel from one home note to the next.' },
        { tab: '[C] A3/4=2 A5/4=4 D2/4=1 A5/4=4 | [C] A3/2=2 r/2', key: 'C', bpm: 80, cap: 'C and E are home. D passes between them, both ways.' },
        { p: 'Three things turn a "wrong" note into a passing note:' },
        { list: ['It moves by one or two frets, not by a jump.', 'It sits on a weaker beat, usually beat 2, beat 4, or an "and".', 'It lands on a chord note.'] },
        { tip: 'If you ever hit a wrong note in church, slide one fret and land on a chord note. Nobody will know.' }
      ],
      task: { key: 'C', prog: '1 1', text: 'Go from C to E and back to C, with a passing note each way.', need: ['passing:2'] }
    },
    {
      id: 'pn-2', name: 'Why they work', level: 1, minutes: 7, videos: ['K07R23hSJ0Y'],
      blocks: [
        { p: 'A passing note creates a small question, and the next note answers it. The question only sounds good if you answer it.' },
        { tab: '[E] E0/4 E0/4 E2/4=1 E4/4=3 | [A] E5/2=4 r/2', key: 'E', bpm: 80, cap: 'F# and G# ask, A answers.' },
        { tab: '[E] E0/4 E0/4 E2/4=1 E4/4=3 | [A] E4/2=3 r/2', key: 'E', bpm: 80, cap: 'Same notes, no answer. Play both and listen to bar 2.' },
        { p: 'The closer the last note is to its target, the stronger the pull. One fret pulls hardest. Two frets is smooth. Five frets is a jump, and it does not lead anywhere.' },
        { tip: 'Think backwards. Choose where you want to land first, then choose the note that leads there.' }
      ],
      task: { key: 'E', prog: '1 4', text: 'Move from E to A. Make beat 4 of the first bar lead into A.', need: ['lead:1'] }
    },
    {
      id: 'pn-3', name: 'Scale notes into the next root', level: 1, minutes: 9, videos: ['K07R23hSJ0Y', 'xtf6fCnmmSU'],
      blocks: [
        { p: 'Passing notes from the scale are called diatonic. They always fit the key, so they are the safest place to start.' },
        { table: { head: ['Move', 'Going up', 'Going down'], rows: [['1 to 4', '1, 2, 3, then 4', '1, 7, 6, 5, then 4'], ['1 to 5', '1, 2, 3, 4, then 5', '1, 7, 6, then 5'], ['4 to 5', 'Neighbours, nothing between', 'Too far to walk'], ['5 to 1', '5, 6, 7, then 1', '5, 4, 3, 2, then 1']] } },
        { tab: '[E] E0/4 E0/4 E2/4=1 E4/4=3 | [A] E5/4=2 E5/4=2 E5/4=2 E5/4=2 | [B] A2/4=1 A0/4 E4/4=3 E2/4=1 | [E] E0/2 r/2', key: 'E', bpm: 84, cap: '1-4-5-1 in E. Up to the 4, down to the 1.' },
        { p: 'Notice bar 2: there is only a whole step between the 4 and the 5, so there is nothing in the scale to put between them. Staying still is fine. The next lesson gives you another answer.' }
      ],
      task: { key: 'E', prog: '1 4 5 1', text: 'Build a line over 1-4-5-1 in E using scale notes to lead into at least two of the changes.', need: ['lead:2', 'diatonic:1'] }
    },
    {
      id: 'pn-4', name: 'Chromatic notes: one fret away', level: 2, minutes: 9, videos: ['oMqAQrN8QPo', 'K07R23hSJ0Y'],
      blocks: [
        { p: 'A chromatic passing note does not belong to the key. It works because it is exactly one fret from where you are going, and you do not stay on it.' },
        { list: ['One fret below the target pulls up.', 'One fret above the target pulls down.', 'Keep it on beat 4 or the last "and", and never hold it.'] },
        { tab: '[A] E5/4=2 A4/4=1 E5/4=2 A4/4=1 | [D] A5/4=2 D4/4=1 A5/4=2 A6/4=3 | [E] A7/4=4 A7/4=4 E7/4=4 E6/4=3 | [A] E5/2=2 r/2', key: 'A', bpm: 80, cap: 'C# into D, D# into E, then A# down into A.' },
        { p: 'Play each one slowly and listen for the moment it relaxes. That relaxing is called resolving.' },
        { tip: 'If a chromatic note sounds wrong, you are probably holding it too long, not playing the wrong one.' }
      ],
      task: { key: 'A', prog: '1 4 5 1', text: 'Over 1-4-5-1 in A, use a half step into at least two of the chords.', need: ['half:2'] }
    },
    {
      id: 'pn-5', name: 'Aim for the 3rd or the 5th', level: 2, minutes: 9, videos: ['xtf6fCnmmSU', 'jfnWBotAcSE'],
      blocks: [
        { p: 'You do not always have to land on the root. Landing on the 3rd or 5th of the new chord makes the bass sound like a melody. On a chord chart this is written with a slash: A/C# means an A chord with C# in the bass.' },
        { tab: '[D] A5/2=2 A5/4=2 A5/4=2 | [A/C#] A4/2=1 A4/4=1 A3/4=1 | [Bm] A2/2=1 A2/4=1 A0/4 | [G] E3/1=2', key: 'D', bpm: 76, cap: '1-5-6-4 in D, but the 5 chord starts on its 3rd. The bass walks down: D, C#, B, G.' },
        { p: 'Use it when the line is on its way somewhere. If you land on the 3rd and stay there, the chord can feel unfinished.' },
        { tip: 'Ask your keyboard player to play the plain chord while you play the 3rd. You will hear the colour change straight away.' }
      ],
      task: { key: 'D', prog: '1 5 6 4', text: 'Over 1-5-6-4 in D, start at least one chord on its 3rd or 5th, and step into it.', need: ['inversion:1', 'lead:2'] }
    },
    {
      id: 'pn-6', name: 'Runs of two and three', level: 2, minutes: 9, videos: ['K07R23hSJ0Y', 'YXenAYSPhvE'],
      blocks: [
        { p: 'One passing note leads. Two or three in the same direction make a run. The rule does not change: keep moving by step, keep the direction, and land.' },
        { tab: '[G] E3/4=1 E5/4=1 E6/4=2 E7/4=3 | [C] E8/4=4 E7/4=3 E6/4=2 E5/4=1 | [G] E3/4=1 E3/4=1 A3/4=1 A4/4=2 | [D] A5/2=3 r/2', key: 'G', bpm: 84, cap: '1-4-1-5 in G: a run up to C, the same run back down, then two notes into D.' },
        { p: 'Count backwards to fit a run. If you want three passing notes before beat 1 and you are playing quarter notes, start on beat 2. In eighths, start on the "and" of 3.' },
        { tip: 'Runs get louder by accident. Play them slightly softer than the note they land on.' }
      ],
      task: { key: 'G', prog: '1 4 1 5', text: 'Over 1-4-1-5 in G, include one run of at least two passing notes in the same direction.', need: ['run:1', 'lead:2'] }
    },
    {
      id: 'pn-7', name: 'Surround the target', level: 3, minutes: 9, videos: ['mb1P63b0zAo', 'IEZBbZiOZ08'],
      blocks: [
        { p: 'Instead of coming from one side, play both neighbours first, then the target. This is an enclosure. It delays the landing by one note, and that delay is what makes it sound polished.' },
        { tab: '[C] A3/4=2 D2/4=1 D4/4=3 D2/4=1 | [F] D3/2=2 r/2', key: 'C', bpm: 76, cap: 'Above F, below F, then F.' },
        { list: ['Above then below, or below then above. Both work.', 'The note above can be one or two frets away. The note below is usually one.', 'Beats 3 and 4 are the natural place for it.'] }
      ],
      task: { key: 'C', prog: '1 4 5 1', text: 'Over 1-4-5-1 in C, surround at least one root: one note above it, one below it, then land.', need: ['enclosure:1'] }
    },
    {
      id: 'pn-8', name: 'Everything over 1-4-5', level: 2, minutes: 10, videos: ['xtf6fCnmmSU', '7RPkB4UmTj0'],
      blocks: [
        { p: 'Here is one line that uses a scale walk, a chromatic note and a chord note to lead into each change. Learn it, then change one move at a time.' },
        { tab: '[E] E0/4 E0/4 E2/4=1 E4/4=3 | [A] E5/4=2 A4/4=1 E5/4=2 E6/4=3 | [B] E7/4=2 A6/4=1 E7/4=2 A6/4=1 | [E] A7/2=2 r/2', key: 'E', bpm: 84, cap: 'Scale walk into A, chromatic into B, the 3rd of B into E.' },
        { p: 'The same shapes work from any root. In A, start on the 5th fret of the E string. In G, start on the 3rd.' },
        { tip: 'Say the numbers as you play: 1, 1, 2, 3, 4. When you can say them, you can move them to any key.' }
      ],
      task: { key: 'G', prog: '1 4 5 1', text: 'Now do it in G. Lead into all three changes, using at least one scale note and one chromatic note.', need: ['lead:3', 'diatonic:1', 'chromatic:1'] }
    },
    {
      id: 'pn-9', name: 'Everything over 1-5-6-4', level: 3, minutes: 10, videos: ['9Xk2mkxJ-Y4', 'YXenAYSPhvE'],
      blocks: [
        { p: 'The progression behind hundreds of worship and pop songs. Because the roots sit close together, the bass can walk almost all the way round.' },
        { tab: '[D] A5/4=4 A5/4=4 A4/4=3 A2/4=1 | [A] A0/4 A0/4 A0/4 A1/4=1 | [Bm] A2/4=1 A2/4=1 A0/4 E4/4=3 | [G] E3/4=2 E5/4=4 A2/4=1 A4/4=3', key: 'D', bpm: 78, cap: 'Down, up by one fret, down through a chromatic note, then up the scale back to D.' },
        { p: 'The last bar climbs 4, 5, 6, 7 and brings you back to 1. Loop it until the join disappears.' }
      ],
      task: { key: 'D', prog: '1 5 6 4', text: 'Build your own version in D. Lead into every change, including the one back to the start.', need: ['lead:4', 'passing:3'] }
    },
    {
      id: 'pn-10', name: 'Make your own', level: 3, minutes: 10, videos: ['ytlBokczeyc', '7RPkB4UmTj0', 'XxyZg2rBYjI'],
      blocks: [
        { p: 'Before every chord change, ask four questions. After a few weeks you will answer them without thinking.' },
        { list: ['Where am I going? Name the next chord.', 'Which note will I land on? Root, 3rd or 5th.', 'From above or below?', 'How much time do I have? One note, two, or three.'] },
        { p: 'Then edit. A good line usually has one plain bar in it. If every change has a run, take one out.' },
        { tip: 'When a line works, save it, then play it in two more keys the same day. That is how it becomes yours.' }
      ],
      task: { key: 'A', prog: '1 6 4 5', text: 'Build a line over 1-6-4-5 in A. Come into at least one chord from above and one from below.', need: ['above:1', 'below:1', 'passing:3'] }
    }
  ];
  const THEORY = [
    {
      id: 'th-1', name: 'Notes on the E and A strings', level: 1, minutes: 6, videos: ['pQoWKra9LdQ'],
      blocks: [
        { p: 'Seven letters, then they repeat: A B C D E F G. Most neighbours are two frets apart. Two pairs are only one fret apart: B to C, and E to F. Learn those two and the rest falls into place.' },
        { neck: { notes: ['E', 'F', 'G', 'A', 'B', 'C', 'D'], strings: [0, 1], from: 0, to: 12, label: 'name' }, cap: 'Natural notes on the two thickest strings. Most roots live here.' },
        { p: 'The frets with dots help: on the E string they are G (3), A (5), B (7) and C# (9). On the A string they are C (3), D (5), E (7) and F# (9).' },
        { tip: 'The 5th fret of any string is the same note as the next open string.' }
      ],
      check: { type: 'name', n: 8, maxFret: 7, strings: [0, 1], naturals: true }
    },
    {
      id: 'th-2', name: 'Octaves: one note, many places', level: 1, minutes: 6, videos: ['xYbmfmCfRwk'],
      blocks: [
        { p: 'From any note on the E or A string, go up two strings and two frets. That is the same note, an octave higher. Go up twelve frets on the same string and you get it again.' },
        { neck: { notes: ['A'], from: 0, to: 14, label: 'name' }, cap: 'Every A up to the 14th fret.' },
        { p: 'Once you know the two thick strings, octaves give you the two thin ones for free.' }
      ],
      check: { type: 'find', n: 4, maxFret: 12, naturals: true }
    },
    {
      id: 'th-3', name: 'The major scale and its numbers', level: 1, minutes: 7, videos: ['ZmMjpDSdMQA', '364tXIHUcOE'],
      blocks: [
        { p: 'A major scale is a pattern of steps: two frets, two, one, two, two, two, one. Number the notes 1 to 7. Musicians talk in these numbers because they stay the same in every key.' },
        { neck: { scale: 'major', root: 'G', from: 2, to: 5, label: 'deg' }, cap: 'G major in one hand position. Start with your middle finger.' },
        { p: 'Move the whole shape and you change key. The numbers do not move.' }
      ],
      check: { type: 'interval', n: 6, degs: ['2', '3', '4', '5', '6', '7'] }
    },
    {
      id: 'th-4', name: 'Major and minor chords', level: 1, minutes: 7, videos: ['kDZVAEZw6JM', 'JvkKJ1IuHt8', '6TdE2uXUeKw'],
      blocks: [
        { p: 'A chord is the 1, 3 and 5 of a scale played together. Lower the 3 by one fret and major becomes minor. That one fret is the whole difference.' },
        { neck: { chord: 'G', from: 2, to: 5, label: 'deg' }, cap: 'G major: G, B, D.' },
        { neck: { chord: 'Gm', from: 3, to: 6, label: 'deg' }, cap: 'G minor: G, Bb, D.' },
        { p: 'If you know the 1, 3 and 5 of the chord you are on, you always have three notes that cannot be wrong.' }
      ],
      check: { type: 'interval', n: 6, degs: ['b3', '3', '5'] }
    },
    {
      id: 'th-5', name: 'The number system', level: 1, minutes: 8, videos: ['5IuAtKwREeM', 'QKGfcdKgdsw', 'LQ9sLSPItnE'],
      blocks: [
        { p: 'Build a chord on each note of the major scale. In every key, 1, 4 and 5 are major, and 2, 3 and 6 are minor. So "1-5-6-4" tells you both the roots and the type of chord.' },
        { table: { head: ['Key', '1', '4', '5', '6', '2'], rows: [['C', 'C', 'F', 'G', 'Am', 'Dm'], ['G', 'G', 'C', 'D', 'Em', 'Am'], ['D', 'D', 'G', 'A', 'Bm', 'Em'], ['A', 'A', 'D', 'E', 'F#m', 'Bm'], ['E', 'E', 'A', 'B', 'C#m', 'F#m']] } },
        { p: 'On the neck, from any root on the E string: the 4 is on the next string at the same fret, and the 5 is on the next string two frets up. From a root on the A string, the 5 is on the E string at the same fret.' },
        { tip: 'When the singer changes key, nothing changes except where you start.' }
      ],
      check: { type: 'number', n: 8, nums: ['1', '2', '4', '5', '6'] }
    },
    {
      id: 'th-6', name: 'Minor scale and relative minor', level: 2, minutes: 6, videos: ['ZmMjpDSdMQA'],
      blocks: [
        { p: 'Start a major scale on its 6th note and you get the natural minor scale. Same notes, different home. A minor uses exactly the notes of C major.' },
        { neck: { scale: 'minor', root: 'A', from: 5, to: 8, label: 'deg' }, cap: 'A natural minor at the 5th fret.' },
        { p: 'That is why a song in C can lean on A minor for a verse without anything sounding out of place.' }
      ],
      check: { type: 'interval', n: 6, degs: ['b3', 'b6', 'b7', '4', '5'] }
    },
    {
      id: 'th-7', name: 'Pentatonics: five safe notes', level: 2, minutes: 7, videos: ['h9lfhNAR5Nc', 'xYbmfmCfRwk'],
      blocks: [
        { p: 'Take the 4 and 7 out of a major scale and you have the major pentatonic. Take the 2 and flat 6 out of a minor scale and you have the minor pentatonic. The notes that are left rarely clash with anything.' },
        { neck: { scale: 'minPent', root: 'A', from: 5, to: 8, label: 'deg' }, cap: 'A minor pentatonic at the 5th fret.' },
        { neck: { scale: 'majPent', root: 'C', from: 2, to: 5, label: 'deg' }, cap: 'C major pentatonic. The same five notes as A minor pentatonic.' },
        { tip: 'Over a major chord use its major pentatonic. Over its relative minor, you already know the shape.' }
      ],
      check: { type: 'scale', n: 3, scales: ['minPent', 'majPent'], span: 4 }
    },
    {
      id: 'th-8', name: 'The blues scale', level: 2, minutes: 5, videos: ['0-VH6ZxINJk'],
      blocks: [
        { p: 'Add one note to the minor pentatonic: the flat 5. Use it to pass between the 4 and the 5. It is a spice, so do not stop on it.' },
        { neck: { scale: 'blues', root: 'A', from: 5, to: 8, label: 'deg' }, cap: 'A blues scale.' },
        { tab: '[A7] E5/4=1 E8/8=4 A5/8=1 A6/8=2 A7/8=3 D5/4=1 | [A7] A7/8=3 A6/8=2 A5/8=1 E8/8=4 E5/2=1', key: 'A', bpm: 84, cap: 'Up through the flat 5, and back down through it.' }
      ],
      check: { type: 'interval', n: 6, degs: ['b3', '4', 'b5', '5', 'b7'] }
    },
    {
      id: 'th-9', name: 'Seventh chords', level: 2, minutes: 7, videos: ['wUNVZ8G8vek', 'wT_PdJD31LM'],
      blocks: [
        { p: 'Add one more note to a chord and you get a seventh chord. There are three you will meet every week.' },
        { table: { head: ['Chord', 'Notes', 'Where it lives', 'Sound'], rows: [['Major 7', '1 3 5 7', 'the 1 and the 4', 'Sweet, settled'], ['Minor 7', '1 b3 5 b7', 'the 2, 3 and 6', 'Warm'], ['Dominant 7', '1 3 5 b7', 'the 5', 'Wants to move']] } },
        { neck: { chord: 'A7', from: 4, to: 7, label: 'deg' }, cap: 'A7: A, C#, E, G.' },
        { p: 'The flat 7 is the bass player\'s best friend in funk, blues, reggae and gospel.' }
      ],
      check: { type: 'interval', n: 6, degs: ['3', 'b3', '7', 'b7'] }
    },
    {
      id: 'th-10', name: 'Inversions and slash chords', level: 2, minutes: 6, videos: ['XxyZg2rBYjI'],
      blocks: [
        { p: 'The bass decides how a chord feels. Play the root and it is settled. Play the 3rd and it leans forward. Play the 5th and it hangs. Written on a chart: G/B is a G chord with B in the bass.' },
        { tab: '[C] A3/1=3 | [G/B] A2/1=2 | [Am] A0/1 | [G] E3/1=3', key: 'C', bpm: 80, cap: 'C, G/B, Am, G. The bass walks straight down.' },
        { p: 'Look for places where the 3rd of one chord sits between two roots. That is where inversions sound most natural.' }
      ],
      check: { type: 'slash', n: 6 }
    },
    {
      id: 'th-11', name: 'Progressions you will meet every week', level: 2, minutes: 7, videos: ['5IuAtKwREeM', 'j6bEg9I1ogs'],
      blocks: [
        { table: { head: ['Numbers', 'In G', 'You will hear it in'], rows: [['1 4 5 1', 'G C D G', 'Praise, highlife, reggae'], ['1 4 5 4', 'G C D C', 'Praise, seben grooves, rock'], ['1 5 6 4', 'G D Em C', 'Worship, pop'], ['6 4 1 5', 'Em C G D', 'Worship, pop'], ['1 6 2 5', 'G Em Am D', 'Soul, turnarounds'], ['2 5 1', 'Am D G', 'Jazz, gospel endings']] } },
        { p: 'Learn each one as a shape on the neck, then as a sound. When you can hear "6-4-1-5" you can play a song you have never practised.' },
        { tip: 'When a song beats you, find only the roots first. Then work out the numbers.' }
      ],
      check: { type: 'prog', n: 6 }
    },
    {
      id: 'th-12', name: 'Which scale over which chord?', level: 3, minutes: 7, videos: ['h9lfhNAR5Nc'],
      blocks: [
        { p: 'Start from the chord, not the scale. Chord notes first, then add the notes in between.' },
        { table: { head: ['Chord', 'Safe', 'More colour'], rows: [['Major', 'Major pentatonic', 'Major scale'], ['Minor', 'Minor pentatonic', 'Dorian or natural minor'], ['Dominant 7', 'Chord notes', 'Mixolydian or blues'], ['Major 7', 'Major pentatonic', 'Major or Lydian']] } },
        { p: 'If the whole song stays in one key, the major scale of that key fits every chord in it. What changes is which notes feel like home.' }
      ],
      check: { type: 'scale', n: 3, scales: ['major', 'minPent', 'mixolydian'], span: 4 }
    },
    {
      id: 'th-13', name: 'Modes, simply', level: 3, minutes: 8, videos: ['3Xh79-Fahs4'],
      blocks: [
        { p: 'A mode is a major scale that starts and rests on a different note. Two of them matter most on bass.' },
        { list: ['Dorian is a minor scale with a bright 6th. It suits funk, soul and Afrobeat grooves on one minor chord.', 'Mixolydian is a major scale with a flat 7. It suits the 5 chord, and most praise, blues and funk on a dominant chord.'] },
        { neck: { scale: 'dorian', root: 'A', from: 4, to: 7, label: 'deg' }, cap: 'A Dorian: the 6 is F#.' },
        { neck: { scale: 'mixolydian', root: 'A', from: 4, to: 7, label: 'deg' }, cap: 'A Mixolydian: the 7 is flat.' },
        { p: 'The others are there when you need them: Lydian is major with a sharp 4, Phrygian is minor with a flat 2, and Locrian is the unstable one.' }
      ],
      check: { type: 'interval', n: 6, degs: ['3', 'b3', '6', 'b6', 'b7', '4'] }
    }
  ];

  const PROGS = [
    { nums: '1 4 5 1', name: '1-4-5-1' }, { nums: '1 4 1 5', name: '1-4-1-5' }, { nums: '1 4 5 4', name: '1-4-5-4' },
    { nums: '1 5 6 4', name: '1-5-6-4' }, { nums: '6 4 1 5', name: '6-4-1-5' }, { nums: '1 6 4 5', name: '1-6-4-5' },
    { nums: '1 6 2 5', name: '1-6-2-5' }, { nums: '4 5 3 6', name: '4-5-3-6' }, { nums: '2 5 1 1', name: '2-5-1' },
    { nums: '1m b7 b6 b7', name: '1-b7-b6-b7 (minor)', mode: 'minor' }, { nums: '1m 4m 5m 1m', name: '1-4-5-1 (minor)', mode: 'minor' }
  ];

  Object.assign(BC.content, { PASSING, THEORY, PROGS });
})(typeof window !== 'undefined' ? window : globalThis);
