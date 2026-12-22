# Bass Coach

A bass training app that plans each day's practice, tracks clean tempos, teaches licks and passing notes, and checks the basslines you build. No account, no AI key, no build step, nothing to install.

## Open it

**https://lauddavidashley.github.io/bass-coach/** on a phone or a computer.

- To install it, use the install icon in the address bar on a computer, or *Add to Home screen* in the browser menu on a phone.
- After the first visit it works without internet: workouts, tab, sound, metronome, backings and progress. Only the YouTube lessons need a connection.

## Run it from the files instead

**Quickest.** Double-click `dist/bass-coach.html`. Everything is inside that one file, and it works offline. YouTube refuses to play inside pages opened this way, so lessons open on YouTube.

**From a local server**, with lessons playing inside the app:

1. Open a terminal in this folder.
2. Run `npm start` (needs Node 18 or newer, nothing to download) or `python -m http.server 8000`.
3. Open http://localhost:8000.

## Where your practice is saved

In the browser you use, on that device. Each address keeps its own data, so the website, `localhost` and the double-clicked file do not share it. Use Set up, then *Download a backup* and *Restore a backup*, to move between them. Restoring merges: nothing already there is lost.

If the browser refuses to store anything, a red bar says so. If the app is ever opened as a Claude artifact with its database switched on, it saves there too, and your phone and laptop then share one history.

## Using it with a bass in your hands

- The bar at the bottom always shows the count, the repetition and the next button.
- After a rest the next set starts by itself. Turn that off in Set up.
- A keyboard or Bluetooth page-turn pedal works: Right, Page Down or Space for start, stop, next and "all clean". Left or Page Up for "not clean". Up and Down change the tempo.

## Changing things

| To change | Edit |
|---|---|
| Speed drills and warm-ups | `js/content/speed.js` |
| Grooves, backings, weekly styles | `js/content/groove.js` |
| Licks | `js/content/licks.js` |
| Passing-note and theory lessons | `js/content/courses.js` |
| Teachers and videos | `js/content/videos.js` |
| Songs | `js/content/songs.js` |
| How the coach decides | `js/core/coach.js` |

Tab is written as text, one token per note: `A3/8` is the A string, third fret, an eighth note. The full notation is at the top of `js/core/phrase.js`. A bar that does not add up, or a note off the neck, stops with a message saying which bar.

After any change:

```
npm run build          refreshes the offline copy and dist/bass-coach.html
npm test               35 checks on the music theory, tabs, coach and saving
npm run test:browser   31 checks in a real browser (needs Playwright, see the top of the file)
```

`npm run build` matters before every upload: without it, phones and computers that installed the app keep showing the old version.

## What is in the folder

```
index.html  css/  fonts/  icons/  manifest.webmanifest  sw.js
js/core/      music theory, tab, sound, saving, the coach (no screen code)
js/content/   everything you practise, as plain data
js/ui/        the screens
tests/  tools/  docs/
legacy/       your first version, unchanged
dist/         the single-file copy
```

`docs/AUDIT.md` says what was wrong with the first version. `docs/ARCHITECTURE.md` explains how it works and how to add account sync.

Fonts: Unbounded and Onest, both under the SIL Open Font License (texts in `fonts/`).
