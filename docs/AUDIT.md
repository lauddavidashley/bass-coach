# Audit of the first version (22 December 2026)

One HTML file of 243 lines, plain JavaScript, published as a Claude page with its database switched on. It was run at phone and desktop size before anything was changed.

## What worked and was kept

- Weekly styles that alternate between church music and everything else. They now rotate through ten styles and steer grooves, licks, songs and lessons.
- *Done* moved you to the next lesson. The workout does the same.
- Notes and pinned videos per lesson. Both are carried over automatically if this browser has them.
- Saving in the browser and in the page's database. The new version uses the same two places and reads the old records without changing them.
- No login, no build step, one codebase in plain JavaScript.

## What was missing or weak

| Finding | Detail | Now |
|---|---|---|
| It was a list of links | 30 of 31 lessons opened a YouTube search page, one opened a video | 125 lessons, each opened and checked, with chapters where the teacher made them |
| Nothing to practise in the app | No notes, tab, fingering, tempo, sets or targets | 35 speed drills, 24 licks, 20 grooves, 9 backings, 4 warm-ups, all with tab and sound |
| No measuring | *Done* was the only record. No tempo, accuracy, time or history | Every set is recorded. Charts draw only from those records |
| No adapting | The same list for everyone, whatever you did yesterday | Workouts are built each day from results, time, hands and priorities |
| No tools | No metronome, timer, fretboard or tap tempo | All present, and tested for timing |
| Speed was absent | Your first priority had no content at all | Its own section, with bursts tracked separately from speed you can hold |
| Theory and passing notes were video titles | Nothing checked whether you understood | 23 short lessons with a check at the end. Lines you build are marked note by note |
| No songs section | | 34 songs in ten steps, plus your own |
| Nothing about hands or recovery | | Check-in, forced breaks, and a plan with no playing when something hurts |
| Not installable, no offline use | | Both, when run from a web address |
| Small targets | 9 controls on each screen under 44 px high | Main controls are 44 px or more |

One worry could not be explained: on the very first phone-size run a note and the chosen week did not survive a reload. Three more runs on each size kept them. The new version writes to the browser before anything else, reads the value back to check it, and warns you if that fails.

## Decision

The stack stayed the same: HTML, CSS and JavaScript with no framework. Nothing in the brief needed one, and it keeps the app usable from a single file. The page itself was split into about 20 small files, because one file could no longer be tested or changed safely. The first version is in `legacy/`, untouched.
