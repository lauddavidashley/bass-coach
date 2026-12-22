# How Bass Coach works

## Layers

```
content  ->  coach  ->  screens
   |           ^           |
 theory,     store  <------+   (every result goes back in)
 phrase
```

- `js/core/theory.js` spells notes, scales and chords, and judges a bassline (`checkLine`).
- `js/core/phrase.js` turns one line of text into tab, fretboard marks, sound and explanations. They cannot disagree, because they come from the same notes. It also moves phrases to any key.
- `js/core/translate.js` reads numbers, sol-fa or note names, the way your teachers write them on screen.
- `js/core/audio.js` schedules everything on the audio clock, 130 ms ahead. Rendered output is within 0.1 ms of the written tempo. What you hear live also depends on the device and on Bluetooth delay.
- `js/core/store.js` saves. `js/core/coach.js` decides. Neither touches the screen, so both are tested in Node.
- `js/content/` is data only. `js/ui/` is the screens. `js/app.js` is routes, keys and start-up.

Files are ordinary scripts that add to one global, `BC`. That is what lets the same code run from a double-clicked file, a web server, a Claude page and the tests.

## The week

Default: speed, groove, licks, passing notes, crossing, songs, rest. Set up changes any day, or rebuilds the week for 3 to 6 days in your priority order. If a more important day was missed in the last six days, the coach offers it back.

## Building a workout

`buildWorkout(state, date)` is a pure function: the same history and date always give the same workout.

1. Take the slots for the day. Some are always in, the rest fill the time you have.
2. For each slot, score every exercise that fits: distance from your level, time since you last did it, this week's style, how weak you are in what it trains. A little randomness, fixed by the date, breaks ties.
3. Up to two exercises come back from the last fortnight so you can beat them. The rest rotate.
4. If a measured weak area has no exercise yet, add one.
5. After about 25 minutes of playing, add a five-minute break. No bursts on consecutive days.
6. Hands *tired*: fewer sets, slower start, no bursts. *Sore* or *burning, numb or lasting pain*: listening, ear training, theory and watching only.

## Tempo

One set is a few repetitions. You say how many were clean and how your hands felt.

| Result | Next |
|---|---|
| 3 clean in a row, loose or working | up 3 BPM |
| Clean but tight | same tempo |
| Slightly uneven | same tempo once, then down 8 percent |
| Less than half clean | down 8 percent |
| Pain | stop, and the day's plan changes |

The numbers are adjustable. *Fastest clean* is the highest tempo repeated cleanly the required number of times. *Comfortable* is the highest one that also felt loose, and the next session starts there. If you slow down during a set, only the slower tempo counts. Bursts need every repetition clean and are charted apart from sustained speed.

## Skills

Each result becomes a score from 0 to 1. The last six in each of 17 areas are averaged, recent ones counting more, and an exercise's main skill counting double. Fewer than two results shows as "not enough practice to judge yet". Slow but clean is not called weak.

You mark your own repetitions, so the numbers are as honest as you are. The app does not listen to you play.

## Judging a line you build

For each note: is it in the chord, in the key, or outside both; and where does it go next? A note outside the chord is accepted when it moves by one or two frets into a chord note, belongs to a run that does, or is one side of an enclosure. A note outside the key scores less if it moves by two frets instead of one, or sits on a strong beat. Each chord change is judged on how you arrive. Every note gets a sentence saying why. This is common practice, not law: a line it marks down can still sound right in a song.

## Saved data

```
profile                       settings, week, rules
results  workouts  checkins   dated records
licks  songs  videos  notes  lessons  drills  lines
```

Every record carries the time it last changed. Merging two copies keeps the newer of each, in any order, any number of times. Deleting leaves a marker so an old copy cannot bring it back.

## Adding account sync

`store.connect(adapter)` takes an object with `all()`, `set(id, data)` and, if available, `watch(fn)`. Documents are `profile`, `library` and one `log-YYYY-MM` per month, so a day's practice rewrites one small document. The Claude database adapter at the bottom of `store.js` is a working example of about ten lines. Merging, retries and offline changes are already handled above it. No key or password belongs in this code: the adapter should use a signed-in session.

## Limits worth knowing

- Video checks: title, channel, length, description, chapters and still frames were read on 22 December 2026, and all 125 were confirmed again the same day. Nobody watched them end to end. One can only be watched on YouTube.
- Tonnies Campus has no link, because the channel could not be confirmed. Paste it in the Library and it is used from then on.
- Song keys and tempos are left blank on purpose. Finding them is part of the method, and a wrong one would teach you wrong.
- Grooves are written in each style. They are not transcriptions of recordings.
- The bass sound is synthesised. It is there for pitch and rhythm, not tone.
