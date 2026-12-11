# Guitar Theory Maps

An interactive visual study guide to music theory for guitar, with a piano reference beside every fretboard and clickable sound throughout.

The home page (`index.html`) is a simple page of blocks, one per tool. Each block opens the tool on its own page: `chord-finder.html` (guitar shapes and piano, open, barre and closed shapes, inversions), `scale-finder.html`, `transposer.html` (chord transposer with a capo helper), `circle-of-fifths.html`, and `learning.html` (all the lessons by instrument). A metronome stays at the top of the home page and every tool page, with the time signature picked as two numbers (beats in a bar over the note that gets the beat), and each tool page links back with "← All tools"; its tempo and settings are remembered between pages. All tool code is in `home.js` and `home.css`; when you change either, bump the `?v=` number in the pages that load them. The course overview that used to be the landing page is now `learn.html`.

Thirteen chapters (102 lessons) in four Modules, plus an interactive Toolkit of fifteen tools (chord library, scale-degree ear trainer, circle of fifths and eight calculators). One page per chapter.

**Module I. Foundations & Rhythm**
1. Notes, Tuning and Intervals
2. Rhythm, Time and Feel
3. The Major Scale, Keys and Triads
4. Chords Across the Neck: Open, CAGED and Barres

**Module II. Functional Harmony & The Blues**
5. Chord Function, Progressions and Minor Keys
6. Pentatonics, Scale Positions and The Blues
7. Ear Training and Real Songs

**Module III. Jazz, Voicings & Modal Harmony**
8. Seventh Chords, Shells and Voice Leading
9. Substitution and Borrowed Chords
10. Modal Harmony and Chord Scales
11. Altered Harmony, Melodic Minor and Symmetrical Scales

**Module IV. Improvisation & Line Workshop**
12. Making Music: Target Tones, Phrasing and Practice
13. The Jazz Line Workshop

**Module V. Interactive Reference Toolkit** (`tools.html`): chord library, scale-degree ear trainer, circle of fifths, scale harmonizer, drop voicings, open-string chord finder, quartal voicings, arpeggios, notes-per-string explorer, melodic and harmonic minor modes, twelve-tone triads

Each chapter ends with a checkpoint; ticks are saved in your browser (`localStorage`, key `gtm_progress_v2`). Chord progressions can be looped as a backing track.

Open `index.html` (tools) or `learn.html` (course) in any browser, or host the folder with GitHub Pages. Keep all the files together in one folder. No build step.

## Checking the site
`node scripts/verify.js` serves the folder locally and tests every page (home, tool pages, course, hubs, lessons, chapters, toolkit) in headless Chrome (needs `puppeteer-core` and Chrome; set `CHROME` to the browser path if not at a standard location).

## Tracks and the agent loop

The course is one shared core chapter followed by guitar, keyboard and drums tracks (`core.html`, `guitar.html`, `keyboard.html`, `drums.html`). Content is grown by three agents (Scout, Placer, Publisher) described in `agents/LOOP.md`.
