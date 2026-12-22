/* The licks and fills laboratory. Original phrases written for this app.
   Each one teaches one musical idea, in one key, and is then moved to others. */
(function (root) {
  'use strict';
  const BC = root.BC = root.BC || {};
  const K = (o) => Object.assign({ kind: 'lick', mode: 'major', reps: 3, sets: 4, rest: 35, sub: 2, load: { r: 1, l: 1 }, skills: ['fills'] }, o);

  const LICKS = [
    /* ---- beginner ---- */
    K({
      id: 'lk-walk4', name: 'Walk up to the 4', tier: 'beginner', level: 1, key: 'E', concept: 'diatonic', genres: ['worship', 'praise', 'highlife', 'pop'], skills: ['fills', 'passing'],
      context: 'Any time the 1 chord moves to the 4 chord.', nums: '1 to 4',
      tab: '[E] E0/4 E0/8 E0/8 E2/4=1 E4/4=3 | [A] E5/2=4 r/2', slow: 60, full: 110,
      why: 'The major scale joins the two roots: 1, 2, 3, then the 4 itself. Your ear hears where it is going before it gets there.',
      play: 'Stay on E for two beats, then two quarter notes up. The little finger lands on A at the 5th fret.',
      moveTo: ['A', 'G'], vary: ['Play the two walking notes as eighths on beat 4 only.', 'Repeat each walking note twice.', 'Land on the 4 an eighth note early.'], videos: ['K07R23hSJ0Y', 'mb1P63b0zAo']
    }),
    K({
      id: 'lk-down5', name: 'Walk down to the 5', tier: 'beginner', level: 1, key: 'E', concept: 'diatonic', genres: ['worship', 'praise', 'pop'], skills: ['fills', 'passing'],
      context: 'When the 1 chord moves to the 5 chord below it.', nums: '1 to 5',
      tab: '[E] A7/4=4 A7/8=4 A7/8=4 A6/4=3 A4/4=1 | [B] A2/2=1 r/2', slow: 60, full: 110,
      why: 'The same scale going down: 1, 7, 6, then 5. The 7 is a half step from the root, so the line starts moving straight away.',
      play: 'Start on E at the 7th fret of the A string. Shift down two frets at the end, index to index.',
      moveTo: ['A', 'G'], vary: ['Leave out the 7 and hold the 6 longer.', 'Start the walk on beat 2 with eighth notes.', 'End with two short B notes.'], videos: ['K07R23hSJ0Y']
    }),
    K({
      id: 'lk-home', name: 'Five notes home', tier: 'beginner', level: 1, key: 'E', concept: 'diatonic', genres: ['worship', 'praise', 'highlife', 'reggae'], skills: ['fills', 'passing'],
      context: 'From the 5 chord back to the 1, at the end of a line or a verse.', nums: '5 to 1',
      tab: '[B] A2/4.=1 A2/8=1 A0/8 E4/8=3 E2/4=1 | [E] E0/2 r/2', slow: 60, full: 110,
      why: 'B down to E, one scale step at a time: 5, 4, 3, 2, 1. The last step is a whole step into the root.',
      play: 'Use the open A so the hand can stay still. Finish on the open E and let it ring for exactly two beats.',
      moveTo: ['A', 'G'], vary: ['Play all five notes as eighths.', 'Swap the last note for F, one fret above E, and hear the difference.', 'Stop on the 3 and leave the root for the next bar.'], videos: ['K07R23hSJ0Y', 'HpIBvpiZFgA']
    }),
    K({
      id: 'lk-31', name: 'Join the 3rd to the root', tier: 'beginner', level: 1, key: 'C', concept: 'diatonic', genres: ['worship', 'pop', 'highlife'], skills: ['fills', 'theory'],
      context: 'Inside one chord, when nothing is changing and you want a little movement.', nums: 'Stay on 1',
      tab: '[C] A3/4=2 D2/4=1 A5/4=4 A3/4=2 | [C] A3/4=2 D2/8=1 A5/8=4 A3/2=2', slow: 70, full: 120,
      why: 'C and E belong to the chord. D does not, but it sits exactly between them, so it passes through without a clash.',
      play: 'One hand position. Middle finger on C, index on E, little finger on D.',
      moveTo: ['G', 'F'], vary: ['Do it over a minor chord: the 3rd moves down a fret.', 'Join the 3rd to the 5th instead.', 'Put the passing note on the "and".'], videos: ['mb1P63b0zAo']
    }),
    K({
      id: 'lk-half', name: 'Half step below', tier: 'beginner', level: 1, key: 'C', concept: 'chromatic', genres: ['worship', 'rnb', 'highlife', 'pop'], skills: ['fills', 'passing'],
      context: '1 to 4 again, but this time using chord notes and one very strong last note.', nums: '1 to 4',
      tab: '[C] A3/4.=2 A3/8=2 D5/4=4 D2/4=1 | [F] D3/2=2 r/2', slow: 60, full: 110,
      why: 'E is the 3rd of C and it is also one fret below F. It belongs to the chord you are leaving and pulls into the one that is coming.',
      play: 'Root, 5th, 3rd, then up one fret to F. Your hand does not move.',
      moveTo: ['G', 'D'], vary: ['Swap the 5th and the root.', 'Repeat the last note as two eighths.', 'Approach F from one fret above instead.'], videos: ['K07R23hSJ0Y', 'oMqAQrN8QPo']
    }),
    K({
      id: 'lk-majpent', name: 'Major pentatonic smile', tier: 'beginner', level: 2, key: 'G', concept: 'pentatonic', genres: ['worship', 'praise', 'highlife', 'pop'],
      context: 'Over a major chord at the end of a phrase. Very common in gospel and highlife.', nums: 'Stay on 1',
      tab: '[G] E3/4.=2 E3/8=2 A2/8=1 A5/8=4 D2/8=1 D5/8=4 | [G] D5/4=4 D2/8=1 A5/8=4 E3/2=2', slow: 60, full: 110,
      why: 'The major pentatonic leaves out the 4 and the 7, the two notes that can clash. That is why everything in it sounds sweet.',
      play: 'Middle finger on the root, then index and little finger all the way up. The hand never moves.',
      moveTo: ['A', 'C'], vary: ['Only play the way down.', 'Start on the 6 instead of the 3.', 'Skip a note on the way up.'], videos: ['9Xk2mkxJ-Y4', 'jfnWBotAcSE', 'h9lfhNAR5Nc']
    }),
    K({
      id: 'lk-minpent', name: 'Minor pentatonic answer', tier: 'beginner', level: 2, key: 'A', mode: 'minor', concept: 'pentatonic', genres: ['worship', 'funk', 'rnb', 'reggae', 'rock'],
      context: 'Over the minor 6 chord, or any minor groove.', nums: 'Stay on the minor chord',
      tab: '[Am] E5/4.=1 E5/8=1 r/8 D5/8=1 D7/8=3 D5/8=1 | [Am] A7/4=3 A5/8=1 E8/8=4 E5/2=1', slow: 60, full: 106,
      why: 'The groove speaks low, the fill answers high, then it walks back down to the root: 5, 4, flat 3, 1.',
      play: 'Index finger stays on the 5th fret. Mute the low strings while you play the high ones.',
      moveTo: ['E', 'B'], vary: ['Start the answer on beat 4.', 'Add a hammer-on from the flat 7 to the root.', 'Finish on the 5th instead of the root.'], videos: ['eyMyZyXEZsQ', '7CLx6AWQ72o', 'h9lfhNAR5Nc']
    }),
    K({
      id: 'lk-oct', name: 'Octave drop', tier: 'beginner', level: 2, key: 'C', concept: 'octave', genres: ['praise', 'funk', 'pop', 'highlife'],
      context: '1 to 4 with some bounce.', nums: '1 to 4', load: { r: 1, l: 2 },
      tab: '[C] A3/4=1 A3/8=1 G5/8=4 r/8 G5/8=4 D5/4=3 | [F] D3/2=1 r/2', slow: 66, full: 120,
      why: 'Root and octave give the bounce. The 5th of C is G, a whole step above F, so it doubles as the way down into the next chord.',
      play: 'Index on the root, little finger on the octave. Keep the octaves short.',
      moveTo: ['G', 'A'], vary: ['Swap the octave and the 5th.', 'Play the last note as two eighths.', 'Add a dead note in the rest.'], videos: ['Z4yaWcK6qvk', '7RPkB4UmTj0']
    }),

    /* ---- intermediate ---- */
    K({
      id: 'lk-chrom4', name: 'Chromatic climb to the 4', tier: 'intermediate', level: 2, key: 'G', concept: 'chromatic', genres: ['worship', 'praise', 'funk', 'rnb'], skills: ['fills', 'passing'],
      context: '1 to 4 with more pull than the scale version.', nums: '1 to 4',
      tab: '[G] E3/4.=1 E3/8=1 E5/8=1 E6/8=2 E7/4=3 | [C] E8/2=4 r/2', slow: 60, full: 110,
      why: 'Three frets in a row, all pointing at C. The A# is outside the key, but it is on a weak beat and it keeps moving, so nobody minds.',
      play: 'Shift the index from fret 3 to 5, then one finger per fret into the little finger.',
      moveTo: ['A', 'D'], vary: ['Start one fret later and leave out the A.', 'Play it as sixteenths on beat 4.', 'Go down to the 4 from above.'], videos: ['K07R23hSJ0Y', 'kwLkQSmvh-M']
    }),
    K({
      id: 'lk-fall6', name: 'Fall to the 6', tier: 'intermediate', level: 2, key: 'C', concept: 'chromatic', genres: ['worship', 'rnb', 'pop'], skills: ['fills', 'passing'],
      context: '1 to the minor 6, the most common sad turn in worship and soul.', nums: '1 to 6',
      tab: '[C] A3/4.=3 A3/8=3 A2/4=2 A1/4=1 | [Am] A0/2 r/2', slow: 60, full: 104,
      why: 'C, B, Bb, A. Every fret between the two roots. The Bb is chromatic, and it falls a half step into A.',
      play: 'Three fingers in a row, then the open A. Let the open string start exactly as you lift.',
      moveTo: ['D', 'G'], vary: ['Use only the B.', 'Put the two passing notes on beat 4 as eighths.', 'Play B and then G#, one on each side of A.'], videos: ['K07R23hSJ0Y', 'YXenAYSPhvE']
    }),
    K({
      id: 'lk-push', name: 'Arrive early', tier: 'intermediate', level: 2, key: 'C', concept: 'rhythm', genres: ['pop', 'rnb', 'highlife', 'praise', 'rock'], skills: ['fills', 'timing'],
      context: 'Any chord change you want to push forward.', nums: '1 to 4',
      tab: '[C] A3/4.=1 A3/8=1 D5/4=3 r/8 [F] D3/8=1 | ~/4 r/8 D3/8=1 G5/4=3 D3/4=1', slow: 66, full: 116,
      why: 'Same notes as a plain line, different time. The F arrives an eighth note before its chord, so the band seems to lean forward.',
      play: 'Hold the early F over the bar line. Do not play again on beat 1.',
      moveTo: ['G', 'A'], vary: ['Push by a sixteenth instead.', 'Push only every second bar.', 'Leave a rest where beat 1 would be.'], videos: ['5pJoD-jWwjI', 'fSqu83Y2DRE', '5_4O0A6hnBE']
    }),
    K({
      id: 'lk-slide3', name: 'Slide into the 3rd', tier: 'intermediate', level: 3, key: 'G', concept: 'blues', genres: ['funk', 'rnb', 'praise', 'rock'],
      context: 'Over a dominant 7th or a gospel 1 chord, going to the 4.', nums: '1 to 4',
      tab: '[G7] E3/4=2 r/8 A1/16=1 A2s/16=1 A5/8=4 D3/8=2 D5/4=4 | [C7] A3/2=2 r/2', slow: 60, full: 100, sub: 4,
      why: 'The minor 3rd slides up into the major 3rd. That one-fret smear is most of what people mean by a bluesy sound.',
      play: 'Play the slide with one pluck. Then 5, flat 7, octave without moving your hand.',
      moveTo: ['A', 'E'], vary: ['Hammer on instead of sliding.', 'Leave out the 5.', 'Put the slide on beat 1.'], videos: ['0-VH6ZxINJk', 'AvIma2WIgws']
    }),
    K({
      id: 'lk-1516', name: 'Scale down, climb up', tier: 'intermediate', level: 2, key: 'D', concept: 'chromatic', genres: ['worship', 'pop'], skills: ['fills', 'passing'],
      context: '1 to 5 to 6, the start of the 1-5-6-4 progression.', nums: '1 to 5 to 6',
      tab: '[D] A5/4.=4 A5/8=4 A4/4=3 A2/4=1 | [A] A0/4. A0/8 A0/4 A1/4=1 | [Bm] A2/2=2 r/2', slow: 60, full: 100,
      why: 'Down by scale steps (1, 7, 6, 5), then up by a half step into the 6. One phrase uses both kinds of passing note.',
      play: 'Keep your hand near the 2nd fret all the way.',
      moveTo: ['E', 'G'], vary: ['Come into the 6 from above.', 'Play the second bar in eighths.', 'Leave the first passing note out.'], videos: ['9Xk2mkxJ-Y4', 'YXenAYSPhvE']
    }),
    K({
      id: 'lk-run16', name: 'Quick pentatonic run', tier: 'intermediate', level: 3, key: 'A', mode: 'minor', concept: 'pentatonic', genres: ['worship', 'funk', 'rnb', 'rock', 'praise'], load: { r: 2, l: 2 },
      context: 'The last two beats before a section change, over a minor chord.', nums: 'Stay on the minor chord', sub: 4,
      tab: '[Am] E5/4=1 r/4 A5/16=1 A7/16=3 D5/16=1 D7/16=3 D5/8=1 A7/8=3 | [Am] E5/2=1 r/2', slow: 54, full: 92,
      why: 'Four quick notes up, two slower notes back. The change of speed is what makes it sound like a fill and not a scale.',
      play: 'Start the run with the index finger. Mute the A string as you leave it.',
      moveTo: ['E', 'B'], vary: ['Reverse the direction.', 'Start it on beat 4.', 'Leave out the third note.'], videos: ['7CLx6AWQ72o', 'zAjc8smwn2k']
    }),
    K({
      id: 'lk-arp', name: 'Arpeggio into the 5', tier: 'intermediate', level: 3, key: 'C', concept: 'arpeggio', genres: ['worship', 'highlife', 'jazz', 'rnb'], skills: ['fills', 'theory'],
      context: '2 to 5 to 1, the strongest way home.', nums: '2 to 5 to 1', load: { r: 1, l: 2 },
      tab: '[Dm7] A5/8=1 A8/8=4 D7/8=3 G5/8=1 r/8 G5/8=1 D7/4=3 | [G7] D5/4.=2 D5/8=2 G4/4=1 D5/4=2 | [C] G5/2=2 r/2', slow: 60, full: 100,
      why: 'Climb the Dm7 chord: root, minor 3rd, 5th, minor 7th. In the next bar the 3rd of G, a B, is one fret below C.',
      play: 'Index on D, little finger on F. Shift back one fret for the G chord.',
      moveTo: ['D', 'G'], vary: ['Play the arpeggio downwards.', 'Start on the 3rd.', 'Fill the rest with a dead note.'], videos: ['6TdE2uXUeKw', 'wUNVZ8G8vek']
    }),
    K({
      id: 'lk-reggae', name: 'Reggae pick-up', tier: 'intermediate', level: 2, key: 'A', mode: 'minor', concept: 'rhythm', genres: ['reggae'], skills: ['fills', 'groove'],
      context: 'Two minor chords, with beat 1 left empty.', nums: '1 to 4 in minor',
      tab: '[Am] r/4 A7/8=3 A5/8=1 E8/4=4 r/8 E5/8=1 | [Dm] r/8 A5/8=1 A8/8=4 A5/8=1 A5/2=1', slow: 60, full: 84,
      why: 'The phrase walks down the pentatonic, then answers from the new chord after the silence. The hole on beat 1 is part of the tune.',
      play: 'Pluck near the neck, tone rolled down. Stop every note cleanly before a rest.',
      moveTo: ['E', 'G'], vary: ['Leave out the last note of bar 1.', 'Play bar 2 an octave higher.', 'Repeat bar 1 twice before you answer.'], videos: ['7-h-1A-Wk1w', 'uzW_i27T9og']
    }),
    K({
      id: 'lk-highlife', name: 'Highlife turn', tier: 'intermediate', level: 3, key: 'G', concept: 'arpeggio', genres: ['highlife', 'praise'], skills: ['fills', 'groove'],
      context: '4 to 5 to 1 at the end of a highlife or praise cycle.', nums: '4 to 5 to 1', load: { r: 2, l: 2 },
      tab: '[C] A3/8=2 D2/8=1 D5/8=4 r/8 D5/8=4 D2/8=1 A3/8=2 A4/8=3 | [D] A5/8=2 D4/8=1 D7/8=4 r/8 D7/8=4 D4/8=1 A5/8=2 D4/8=1 | [G] D5/2=2 r/2', slow: 66, full: 116,
      why: 'Each bar spells its chord, and the last note of each bar is one fret below the next root: C# into D, F# into G.',
      play: 'The same shape twice, two frets apart. The rest in the middle gives it the lilt.',
      moveTo: ['A', 'C'], vary: ['Fill the rest with a dead note.', 'Play the chord notes in a different order.', 'Leave the last approach note out once, then bring it back.'], videos: ['hvNAsbqDFeI', 'rzt4wj0xiPI', 'ZuMMkzz-SvE']
    }),

    /* ---- advanced ---- */
    K({
      id: 'lk-encl', name: 'Surround the root', tier: 'advanced', level: 3, key: 'C', concept: 'enclosure', genres: ['worship', 'jazz', 'rnb', 'praise'], skills: ['fills', 'passing'],
      context: '1 to 4, with the target hidden until the last moment.', nums: '1 to 4',
      tab: '[C] A3/4=2 D2/8=1 D5/8=4 r/4 D4/8=3 D2/8=1 | [F] D3/2=2 r/2', slow: 60, full: 104,
      why: 'One fret above F, one fret below F, then F. Playing both neighbours first is called an enclosure.',
      play: 'Ring finger, index, middle: three neighbouring frets with your hand completely still.',
      moveTo: ['G', 'A'], vary: ['Below first, then above.', 'Use the scale note above instead of the chromatic one.', 'Play it as sixteenths.'], videos: ['IEZBbZiOZ08', 'mb1P63b0zAo']
    }),
    K({
      id: 'lk-encl3', name: 'Surround the 3rd', tier: 'advanced', level: 4, key: 'G', concept: 'enclosure', genres: ['worship', 'jazz', 'rnb'], skills: ['fills', 'passing', 'theory'],
      context: '1 to 4 without landing on the root. The bass becomes a melody.', nums: '1 to 4 over its 3rd',
      tab: '[G] E3/4.=3 E3/8=3 A5/4=4 D3/8=3 D1/8=1 | [C] D2/4.=2 A3/8=3 D2/4=2 A3/4=3', slow: 56, full: 96,
      why: 'F and D# sit on both sides of E, the 3rd of C. Landing on the 3rd is softer than the root, so follow it with the root soon after.',
      play: 'Reach D3 with the ring finger, D1 with the index, and land with the middle.',
      moveTo: ['A', 'D'], vary: ['Land on the 5th instead.', 'Stay on the 3rd for the whole bar.', 'Only use it the second time round.'], videos: ['IEZBbZiOZ08', 'YXenAYSPhvE']
    }),
    K({
      id: 'lk-long', name: 'One long run through 1-4-5-1', tier: 'advanced', level: 4, key: 'G', concept: 'diatonic', genres: ['worship', 'praise', 'highlife', 'jazz'], skills: ['fills', 'runs', 'passing'], load: { r: 2, l: 2 },
      context: 'Four bars that never stop moving but always say the chord on beat 1.', nums: '1, 4, 5, 1',
      tab: '[G] E3/8=2 A2/8=1 A5/8=4 A2/8=1 E3/8=2 E5/8=4 A2/8=1 A2/8=1 | [C] A3/8=2 D2/8=1 D5/8=4 D2/8=1 A3/8=2 A5/8=4 A3/8=2 A4/8=3 | [D] A5/8=2 D4/8=1 D7/8=4 D4/8=1 A5/8=2 A7/8=4 D4/8=1 D4/8=1 | [G] D5/2=2 r/2', slow: 60, full: 110,
      why: 'Beats 1 and 2 spell the chord. Beats 3 and 4 travel. The last note of every bar is a half step under the next root.',
      play: 'Think in half bars: chord, travel, chord, travel. Keep it soft so it does not turn into a solo.',
      moveTo: ['A', 'C'], vary: ['Replace one bar with a single long note.', 'Change direction in bar 2.', 'Swing the eighths.'], videos: ['v_OUT_xi5ro', '1tOnI5uwCdE']
    }),
    K({
      id: 'lk-walk251', name: 'Walk a 2-5-1', tier: 'advanced', level: 4, key: 'C', concept: 'walking', genres: ['jazz', 'worship', 'rnb'], skills: ['fills', 'passing', 'theory'],
      context: 'Jazz, gospel endings and turnarounds.', nums: '2 to 5 to 1',
      tab: '[Dm7] A5/4=1 A8/4=4 D7/4=3 D6/4=2 | [G7] D5/4=2 G4/4=1 G7/4=4 G6/4=3 | [Cmaj7] G5/4=2 G4/4=1 D7/4=4 D5/4=2 | [Cmaj7] A3/1=2', slow: 66, full: 132, sub: 1,
      why: 'Three chord notes, then a half step from above into the next root: Ab into G, Db into C.',
      play: 'Even quarter notes, connected. Accent two and four very slightly.',
      moveTo: ['G', 'D'], vary: ['Approach every root from below.', 'Start the 5 chord on its 3rd.', 'Repeat one note instead of walking.'], videos: ['wUNVZ8G8vek', 'wffuH9ICg-g', 'wT_PdJD31LM']
    }),
    K({
      id: 'lk-boogie', name: 'Dominant walk', tier: 'advanced', level: 3, key: 'A', concept: 'walking', genres: ['jazz', 'rock', 'worship', 'funk'], skills: ['fills', 'theory', 'groove'], load: { r: 2, l: 2 },
      context: 'Blues, rock and roll, and shout-style praise: 1 to 4.', nums: '1 to 4',
      tab: '[A7] E5/8=2 A4/8=1 A7/8=4 D4/8=1 D5/8=2 D4/8=1 A7/8=4 A4/8=1 | [D7] A5/8=2 D4/8=1 D7/8=4 G4/8=1 G5/8=2 G4/8=1 D7/8=4 D4/8=1 | [A7] E5/2=2 r/2', slow: 66, full: 140,
      why: 'Root, 3, 5, 6, flat 7 and back again. The 6 is a passing note between the 5 and the flat 7.',
      play: 'One hand shape for both chords, moved across one string.',
      moveTo: ['E', 'G'], vary: ['Only go up, and jump back to the root.', 'Play each note twice at half the tempo.', 'Swing it.'], videos: ['wT_PdJD31LM', '7CLx6AWQ72o']
    }),
    K({
      id: 'lk-three', name: 'Threes over sixteenths', tier: 'advanced', level: 5, key: 'E', mode: 'minor', concept: 'displacement', genres: ['funk', 'afrobeat', 'rnb', 'rock'], skills: ['fills', 'timing'], sub: 4, load: { r: 3, l: 2 },
      context: 'A fill that seems to slip across the beat, then lands perfectly.', nums: 'Stay on the minor chord',
      tab: '[Em] A7/16=1 A10/16=4 D7/16=1 A7/16=1 A10/16=4 D7/16=1 A7/16=1 A10/16=4 D7/16=1 A7/16=1 A10/16=4 D7/16=1 A7/16=1 A10/16=4 D7/16=1 A7/16=1 | [Em] A7/2=1 r/2', slow: 46, full: 84,
      why: 'Three notes repeating against groups of four. The pattern lands in a new place on every beat, which is called displacement.',
      play: 'Count the beat out loud, not the pattern. The very last note repeats the first so you are ready for beat 1.',
      moveTo: ['A', 'D'], vary: ['Start the pattern on its second note.', 'Accent the first note of each group.', 'Use only two beats of it.'], videos: ['0-VH6ZxINJk']
    }),
    K({
      id: 'lk-under6', name: 'The chord behind the 6', tier: 'advanced', level: 3, key: 'C', concept: 'substitution', genres: ['worship', 'rnb', 'jazz', 'praise'], skills: ['fills', 'passing', 'theory'],
      context: 'Between the 1 and the minor 6. Gospel players use this constantly.', nums: '1, 5 of 6, 6',
      tab: '[C] A3/2=2 A3/4=2 A2/4=1 | [E7/G#] E4/2.=1 E4/4=1 | [Am] E5/2=1 r/2', slow: 60, full: 96,
      why: 'E7 is the 5 chord of A minor. Playing its 3rd, G#, in the bass gives you a half step into A. Tell the keyboard player first.',
      play: 'Long notes. The movement is small on purpose.',
      moveTo: ['D', 'G'], vary: ['Play it only in the last chorus.', 'Add the B just before the A.', 'Do the same thing to get to the 2 chord.'], videos: ['XxyZg2rBYjI', 'oUHGRspVhMA', 'o1es63jmUf4']
    })
  ];

  const TIERS = {
    beginner: { name: 'Beginner', note: 'Joining roots, simple fills, first pentatonic phrases' },
    intermediate: { name: 'Intermediate', note: 'Chromatic notes, arpeggios, pushes and quicker runs' },
    advanced: { name: 'Advanced', note: 'Enclosures, walking lines, displacement and substitutions' }
  };
  const CONCEPTS = {
    diatonic: 'Scale notes', chromatic: 'Chromatic notes', pentatonic: 'Pentatonic', octave: 'Octaves', arpeggio: 'Arpeggios',
    rhythm: 'Rhythm', blues: 'Blues sound', enclosure: 'Enclosures', walking: 'Walking', displacement: 'Displacement', substitution: 'Substitution'
  };
  Object.assign(BC.content, { LICKS, TIERS, CONCEPTS });
})(typeof window !== 'undefined' ? window : globalThis);
