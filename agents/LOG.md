# Loop log (one line per agent per cycle)

- 2026-11-20 setup: agents defined, backlog seeded.
- 2026-11-20 Scout: 6 items, tracks: keyboard, guitar, core, drums
- 2026-11-20 cycle 1 Scout: 6 items (keyboard, guitar, core, drums).
- 2026-11-20 cycle 1 Placer: hubs core/guitar/keyboard/drums, landing instrument section, tools 12-15 (chord finder, scale finder, transposer + capo, inversions and string-set voicings). verify.js covers hubs, 19 pages pass; logic tests pass.
Scout: 4 items, tracks: keyboard
Cycle 1 complete: hubs, tools 12-15, agents defined, live at ab0f1ed. Hourly scheduled cycles 2-5 follow.
- 2026-11-20 cycle 2 Placer: keyboard lessons K1-K4 (keyboard-1..4.html, keys.js), hub/index/menu links, verify.js covers them (23 pages pass). Interval finder deferred (not small). F#/B fingering left out.
Publisher: d6bf024 live ok (verified via Firecrawl: keyboard-1, keyboard-4, keyboard hub)
Cycle 2 complete: keyboard lessons K1-K4 live at d6bf024.
Scout: 5 items, tracks: drums
- 2026-11-20 cycle 3 Placer: drums D1-D3 (drums-1..3.html), metro.js GTMetro.set (subdivision, accent groups, per-tick pitch/mute), hub/index/menu links, verify.js covers them (26 pages pass). 3 drums inbox entries placed; unsure and D4-D6 entries untouched.
Publisher: 5d27f0c live ok (verified via Firecrawl: drums-3, drums hub)
Cycle 3 complete: drums lessons D1-D3 live at 5d27f0c.
Scout: 5 items, tracks: keyboard
- 2026-11-20 Placer: keyboard K5-K6 (keyboard-5..6.html), hub/index/nav links, verify.js covers 6 lessons; 4 keyboard inbox entries placed, chart-workflow entry left unsure.
Cycle 4 complete: keyboard lessons K5-K6 live at fd564b8.
Scout: 4 items, tracks: drums
- 2026-11-20 Placer: drums D4-D6 (drums-4..6.html), GTMetro.hit drum synth, hub/index/menu links, verify.js covers 6 drum lessons; 7 drums inbox entries placed, polyrhythm entry left unsure.
Publisher: f31d540 live ok (verified via Firecrawl: drums-4, drums-6)
Cycle 5 complete: drums lessons D4-D6 live at f31d540.
Cycle 6 skipped: cycle 5 already completed all K1-K6/D1-D6 backlog items; loop stopped, scheduled task disabled.
Cycle 7 skipped: all K1-K6/D1-D6 done at cycle 5; task still enabled, disabled it via update_trigger (delete not possible from its own session). Loop stopped.
Correction: the disable attempt was denied by permissions; the scheduled task 'Guitar Theory Maps loop cycle' is still enabled and must be paused/deleted by the user.
- 2026-12-12 cycle A (metronome): unlock audio on every tap, iPhone playback mode via silent <audio>, louder triangle+noise click, wake lock, keeps running when tab hidden. Live 23cb57b; desktop Chromium counted clicks at the right rate. Not checked on a real iPhone.
- 2026-12-12 cycle B (redesign): pedalboard home, slim tempo strip with LED beats and ••• extras, Barlow Condensed + Atkinson Hyperlegible, per-tool colour, piano-key note pickers for chord root, scale notes and transposer key; common chord list with "More chords". Live f59dbc0, 0f1b094.
- 2026-12-12 cycle C (tools): transposer quick-add chips, key keyboard, single shape when key unchanged, hard capo rows faded; circle gets playable progressions that open in the transposer (?chords=). verify.js updated for new markup (can't run here: no Chrome).

## 2026-12-12 cycle D (Learning)
- All lesson pages re-skinned to the pedalboard palette and fonts (style.css tokens, sentence-case labels, style.css?v=3).
- Chapter 1: new lesson 0 "Before you start" (pitch, how diagrams are drawn, tap-to-hear fretboard), quizzes after lessons 0,1,2,3,6, note-name and interval-by-ear drills in the checkpoint. Widgets live in learn.js.
- Chapters 2-13: 253 check-yourself questions in quiz-data/chapter-N.js, appended to each lesson by learn.js auto().
- Fixed two lesson claims: ch10 Dorian vamp warning contradicted its own i7-IV7 vamp; ch12 tritone pentatonic includes the b7.

## 2026-12-12 cycle E (Learning drills)
- Learning start page rebuilt as one path in four stages; checked live at phone width.
- Chapter headers re-skinned to match the stages; chapter titles in sentence case; "All chapters" now opens the path.
- New practice drills: rhythm reading (ch2), spell the key and chords in a key (ch3), chord jobs (ch5), pentatonic gaps (ch6), spell the seventh chord (ch8), find the parent key (ch10). Generators tested in node: 300 rounds each, no duplicate or missing options.

## 2026-12-12 cycle F (consistency)
- Full course page (learn.html) restyled to the pedalboard look: same fonts, background, amber accent, solid cards, no glow. Hero pill now says "Every lesson on one page"; second button goes to the guided Learning path.
- Every "All chapters" link (chapter 1, core, guitar, keyboard, drums, tools page) now goes to Learning.
- Tools page: header "More tools / Reference toolkit", tool names in sentence case.

## 2026-12-12 cycle G
- Full course page: sentence-case names, selected chord chip visible again.
- Chapter top bar is two rows on phones (Prev and Next stay at the foot).
- New drill "Name the ii – V – I" in chapter 13 lesson 1 and on Practice (15 drills now).
- Capo helper: chord names in each capo row are now spelled in that row's key (capo 4 from C reads A♭ E♭ Fm D♭, not A♭ E♭ Fm C♯). F♯ major spells with sharps to match the key buttons.
- Scale finder: scale names in sentence case; when the picked notes are exactly a chord it says so ("These notes make C6 (major 6th) or Am7 (minor 7th).").
- Circle of fifths: the diminished chord of the key now reads B° on the wheel (was labelled Bm while coloured as diminished).

## 2026-12-12 cycle H
- Checked live at phone width: B° on the wheel, capo rows spelled per key, scale finder chord line, chapter 13 ii – V – I drill (right and wrong answers both explain).
- Chapter top bar: Prev/Next really hidden on phones now (the inline style needed !important).
- Transposer: an alternate shape at the same difficulty is called "Another way to play it", not "Easier shape".
- Chord finder: easiest shapes first inside each group, so the first highlighted shape is the easiest.
- Metronome: speed trainer in the ••• settings (off, +2 or +5 bpm every 4 bars), off again on each page load.

## Cycle I (Dec 12, ~01:40 UTC)
- Transposer: "As numbers in the key" line (I – V – vi – IV). Checked live.
- Chapter 3: link to try a song's numbers in the transposer.
- Chord finder: "Or type it" box (F#m7, Bb, D/F#). Checked live: F#m7, D/F# (1st inversion) and a bad name all behave.
- Chord finder: among shapes of the same difficulty, fuller voicings (fewer muted strings) come first.

## Cycle J (Dec 12, ~01:45 UTC)
- Chapter 2 routine: points to the speed trainer on the Practice page; no scale before chapter 3.
- Chapter pages' small metronome (metro.js, 21 pages) now uses the shared, unlocked audio from common.js (so it plays with the iPhone silent switch on), a louder click, and clicks booked ahead on the audio clock instead of setInterval. Checked: simulated clock gives the right tick count; live start/stop works. Not checked by ear.

## Cycle K (01:50 UTC)
- Circle of fifths: key name, key signature and a tap-to-hear home chord in the middle of the wheel. Checked live (C major, F minor).
- Left-handed view: switch in the chord finder (saved on the device) mirrors chord boxes and neck diagrams on every page, labels stay readable. Checked live on D/F♯; mirrored neck now scrolls to the nut on phones.

## Cycle L (01:53 UTC)
- Home Learning block now shows course progress from the lesson ticks (chapter in progress, chapters done, step bars filled). Checked live after ticking 2 checks in chapter 1.
- Chord finder links: the address bar now carries the chord (?chord=Bbmaj7), so sharing the page opens the same chord. Checked live.
- Transposer and scale finder links too: ?chords=G Em C D&up=2 and ?notes=2-4-6-7-9-11-1&home=2 reopen the same song or notes. Both checked live (G Em C D up 2 gives A F♯m D E with capo 2 starred; the D major notes give D major as an exact match).
- Circle of fifths links: ?key=Eb or ?key=F#m opens that key. Checked live (F♯m, 3 sharps).
- Copy link button at the top of each of the four tools, so the shareable link is easy to find.

## Cycle M (02:05 UTC)
- Found live: Am7 listed 5 0 5 5 5 0 as the first open shape and the classic x 0 2 0 1 0 was missing; C7 showed x 3 5 3 5 0 as easiest.
- Fix: open strings with fretted notes at fret 5 now cost as much as higher ones, and thin 3-string shapes sort after fuller ones. Checked with a node script over 49 common chords: Am7 x02010, C7 x32310, G7 320001, Dsus4 xx0233.

## Cycle N (02:15 UTC)
- Checked chapter 5 live at phone width: every lesson has its quiz, checkpoint ticks and a pager. No layout problems.
- Chapter 13 now ends with "You've finished the course": a short plan for using the theory on real songs (transposer, Practice page, guide tones, checkpoints), and the last pager goes to the Practice page instead of the old tools list.
- Practice page: "Tune up first" strip with the six open-string notes (E2 to E4); tap to hear one, Keep ringing repeats it every few seconds while you tune. Stops when the page is hidden.
- Scale finder (seen live): the home-note key was cream and looked unpicked next to the white keys. It is now the accent colour with a cream ring. "Chromatic" no longer shows as a match when a real scale fits.
- Cycle O (02:11 UTC): transposer checked live (Am F C G, capo 5 starred). Scale finder says plain "1 match." when only one scale fits. home.js v32.
- Cycle P (02:15 UTC): chapters 1 and 3-12 now link the matching tool with a preset (scale finder, chord finder, circle, transposer). style.css v9.
- Cycle Q (02:15 UTC): chapter 8 tool link checked live (opens chord finder on Cmaj7, x32000 first); tightened the gap above it. style.css v10.
- Cycle R (02:21 UTC): chord finder link or typed chord with a plain root (C, Cmaj7) now resets note spelling to Common instead of keeping an old ♭ setting. home.js v33.

## Cycle S (Dec 12, ~02:22 UTC)
- Chapter 2 now links the home page metronome, which has the time signature picker, so 3/4 and 6/8 can be heard while reading. Live check at 500px: pass.
- Live regression: chapter 1, chapter 2, index all render; trytool lines sit under the needs line.

## Dec 12, review fixes (after Shivu's first look)
- Renamed the site to Fret & Key (repo and URL unchanged).
- design/: 5 looks (Boutique, Studio rack, Poster, Vintage amp, Drum pads) and 4 metronome clicks to pick from. Not rolled out yet.
- Home: pedal grid uses minmax(0,1fr) so the circle pedal is the same size as the others on phones.
- Chord finder: small root picker, one-tap ♯/♭ and Lefty, near-duplicate shapes dropped (keeps the fuller one unless much harder), piano chord in the middle octave.
- Scale finder: Piano/Guitar toggle for picking notes (tap the neck), piano marks the middle octave.
- Transposer: "another way" only when it is a different position or open vs closed; capo shows only the ★ fret(s) plus a "Try another fret" drop-down.
- Circle of fifths: chords in key as one row at the top.
- Versions now: home.js 35, home.css 25, style.css 10.

## Dec 12, ten modern looks
- Shivu dropped the pedal idea and asked for 10 different modern designs to compare first.
- design/ now holds option-1..10.html (Soft studio, Swiss grid, Night bento, Aurora glass, Loud blocks, Quiet editorial, Colour blocks, Amber display, Sunset poster, Sketchbook), each showing the header metronome, the 4 tool tiles and a chord finder slice. design/index.html lists them with thumbnails and keeps the metronome click picker.
- Nothing rolled out site-wide; waiting for his pick.

## Dec 12, five Quiet editorial variations
- Shivu liked look 6 (Quiet editorial), also look 1 (Soft studio, "more basic"), and the Woodblock click.
- design/index.html now shows 5 Quiet editorial variations (variant-1..5.html): Sage and plum, Linen and ink blue, White and forest, Night edition, Sage and pastel. The first ten looks moved to design/looks.html.
- Woodblock stays the default click. Main site untouched; no rollout until he picks.

## Dec 12, tool cleanup (approved by Shivu)
- More tools is now 3 pages: ear-trainer.html, arpeggios.html, scale-harmonizer.html. tools.html is a small hub with a "where the other tools went" list, and it forwards old #lesson-N links to the new homes.
- Removed as duplicates of the main tools: old circle of fifths, scale finder, transposer.
- Chord finder gained "More with chords": What chord is this? (old chord finder, notes or fingering), Chord library, Inversions and string sets, Drop voicing builder, Shapes with open strings ringing. All collapsed by default; #what-chord etc. open them.
- Lesson-style tools moved into chapters as "Explore further" widgets: ch 10 #fourths-explorer, ch 11 #minor-modes, ch 12 #triad-sets and #notes-per-string.
- Tool code lives in extras.js (one guarded block per tool). Checked live at 500px on every page. Style kept as is; Sage and pastel waits for page-by-page review.

## Dec 14, whole site in Sage and pastel, guitar Learning check
- Shivu asked for the whole UI updated without page-by-page review, the guitar Learning checked for accuracy and made less daunting, and Keyboard and Drums skipped.
- Sage and pastel now on every page (tools, Arpeggio library, Scale harmonizer, Practice, Learning, chapters 1-13). core/guitar/keyboard/drums/learn.html redirect to learning.html; Learning says keyboard and drums lessons are coming later.
- lesson.js folds lessons marked Optional and adds a line under each chapter's contents with the count of core lessons.
- Accuracy pass over chapters 1-13 (text, widget data, every quiz answer). Fixed: ch 3 triad shapes picked unplayable frets on some string sets (now smallest span, 4 frets or less); ch 8 voice-leading V7 shell now keeps the 3rd and 7th still or a step down; wording in ch 4, 8, 12.
- Checked live at 500px: chapter 1 (folding), Learning, ear trainer, chord finder, practice, arpeggios, harmonizer.
- Not checked: sound by ear, a real MIDI keyboard (simulated notes only).
- ?v=: sage.css 9, lesson.js 2.
- Shivu said yes to publishing; pushed 4f439ae. Then: on chapter pages the MIDI light sits in the top metronome row instead of floating over the text at the bottom left. ?v=: midi.js 3, sage.css 10.
- Checkpoint lists now mark items that come from an optional lesson ("from an optional lesson"), and progress (chapter pill, Learning page, home Learning block) counts only the core items, so a chapter counts as done without the optional lessons. ?v=: common.js 14, home.js 38, sage.css 11.
- Phone width: the 3-column reference tables (ch 7, 8, 9, 11, 12) stack into one column instead of scrolling sideways. ch 12 line-building intro no longer leans on the optional lesson. sage.css 12.

## Dec 15, new tools round (Shivu: keep improving, guitar and tools only, no approval needed)
- Research: other guitar sites (Fretonomy, guitartoolhub, fachords) all offer a mic tuner, a progression player and a full-neck note trainer. Fret & Key had none of the three.
- Tuner (tuner.html, tuner.js): microphone pitch detection (YIN), needle in cents, 8 tunings (standard, drop D, half and whole step down, DADGAD, open G, open D, drop C), auto string pick or tap a string to lock and hear it, any-note mode, A4 432 to 444. Node test: 0 misses on sine, plucked and weak-fundamental tones from C2 to C6, worst error 0.6 cents. #tuner-test plays a test tone. Not tested with a real microphone.
- Progression player (jam.html, jam.js): 9 major and 7 minor progressions plus build-your-own from numerals, any key, strums in time with the page metronome (home.js now exposes onTick/offTick/start/stop/beatDur/boxFor), half bar, 1 or 2 bars per chord, one strum, every beat or picked, count-in bar, now and next chord shapes.
- Fretboard notes (fretboard.html, fretboard.js): Find it and Name it games, any strings, frets 0-5, 5-9 or 0-12, naturals only option, streak, best and average time.
- Home has tiles for all three; ch 1 links Fretboard notes, ch 5 links the Progression player, Practice links the Tuner.
- Phones: chord rows (.prog) and diatonic sets (.dia) wrap instead of scrolling sideways.
- Versions: sage.css 17, home.js 39, tuner.js 2, jam.js 1, fretboard.js 3.
- Strumming patterns (strum.html, strum.js): 8 patterns (quarters, eighths, everyday strum, slow ballad, rock with a chuck, offbeat skank, waltz in 3/4, sixteenth groove) plus build-your-own in 8 or 16 slots. Each slot lights in time with the metronome; faint arrows show the hand moving on rests; swing option; chord choice; muted chuck sound. Play switches the metronome to the pattern's meter. Home now has 12 tiles; ch 2 and the Progression player link it. Checked live at 500px (lit slot follows the beat, 8 to 16 slot conversion). Not checked by ear.
- Versions: sage.css 19, strum.js 2.
- Dec 15 ~00:23Z: Practice gains One-minute changes (changes.js v1): pick two open chords (12 to choose from, diagrams shown), 3-click count-in, 60-second timer with a draining bar, optional +1 tap or space bar (each tap strums the next chord), type the total at the end, best and last score per pair saved on the device with the last seven scores as small bars; eight suggested first pairs. Chapter 4 links it. sage.css 21. Checked live at 500px: full minute ran, count kept, score saved, pair list showed.
- Dec 15 ~00:27Z: Progression player suggests a scale to solo with under the chords (major pentatonic and its relative minor; minor pentatonic or natural minor in minor keys; minor or major pentatonic for the twelve-bar blues; Mixolydian for the ♭VII rock progression), each linked to the scale finder with the notes and home note set. jam.js 2, sage.css 22. Checked live: G minor link opens G minor pentatonic as an exact match.
- Dec 15 ~00:27Z: Circle of fifths progressions get a "Strum along" button that opens the Progression player in that key with that progression (jam.html?key=&q=&prog=, matching preset if one exists, otherwise built as your own). home.js 40, jam.js 3.
- Dec 15 ~00:35Z: Practice gains Today's routine (routine.js v1): 10, 20 or 30 minutes across tune up, warm-up, chord changes, strumming, fretboard, scale and a theory drill, with a running timer, a chime at each step (scheduled in the audio clock so it plays while another tab is open), Pause, Back and Next. Tool links open in a new tab. sage.css 24. Checked live at 500px: Start, Next, Pause and Stop work.
- Dec 15 ~00:34Z: Home Practice tile now says "A daily routine, a chord-change timer and quick theory drills." Chapter 6 links the Progression player in A minor for soloing practice.
- 00:35Z Dec 15: wide teaching tables (ch 1 interval ladder and interval table, ch 9 seventh-chord grid, ch 10 modes table) now fit at phone width instead of scrolling sideways. Checked live at 500px. sage.css v26.
- 00:36Z Dec 15: transposer gets a Strum along link that opens the song in the progression player in the new key (shown when every chord is a plain triad or 7th the player knows). home.js v42.
- 12-15 00:41Z Scale finder: Position picker (Whole neck or 1 to N) for 5- and 7-note scales, dims the rest of the neck, Play plays the position (home.js v43; v44 shades the position and scrolls it into view on phones).
- 12-15 00:45Z Scale finder takes &pos=N and keeps it in the link; ch 6 opens A minor pentatonic position 1 and explains the five boxes, ch 3 mentions the 7 positions (home.js v45).
- 12-15 00:47Z Scale finder positions also for the two blues scales: pentatonic boxes plus the blue note inside each box (home.js v46).
- 12-15 00:48Z Progression player solo-scale links open the scale finder at position 1 (jam.js v4).
- 12-15 00:50Z Ear trainer: new Chords and intervals workout (hear.js v1): chord levels (major/minor up to all 7ths), interval levels (2nds-3rds up to all 12), together or one after another, wrong answers play your pick, auto next; home tile text updated; sage.css v27.
- 12-15 00:52Z Ear trainer intro links down to Chords and intervals; right/wrong answers stay fully visible (sage.css v28).
- 12-15 00:53Z Ear trainer takes ?hear=c|i&lvl=N and scrolls to the workout (hear.js v2); ch 1 links intervals, ch 4 major/minor, ch 8 sevenths.
- 12-15 00:55Z Today's routine gains an Ear step (1/2/3 min, opens the chord workout); scale step opens position 1; totals still 10/20/30 (routine.js v2).
- Dec 15: Interval shapes (intervals.html, intervals.js). See mode: pick a root, a string and an interval to see every shape within reach, with a plain-words description and the B-string note; All shows every interval in one hand position. Quiz mode: name the interval between R and a marked note, four levels, first-try score. Home tile (13 tiles now); ch 1 links it.
- Interval shapes: roots sit at their lowest fret (open strings move to 12); caption wording.
- Interval shapes quiz: mostly cross-string shapes (same-string ones are just fret counting); open-string dots stay in view.
- Dec 15: Song sheet (songsheet.html, sheet.js). Paste lyrics with chords above the words or inline [G]; headings like [Chorus]; key up/down keeps chord columns aligned; capo picker with the easiest one starred (shows the shapes you finger and what they sound as); chord shapes strip; tap a chord to hear it; text size; auto-scroll at three speeds; copy the new sheet. Example is Amazing Grace (public domain). Home tile (14 tiles).
- Dec 15: Song sheet fixes: the ★ goes to the lowest capo with the most easy shapes (no capo for G songs), one-tap 'Use capo N' button, shorter example title. sheet.js v4.
- Dec 15: Progression player: new 'Solo on the chord tones' neck. Faint dots show the solo scale, bright dots the chord playing now (interval labels), follows the chords while playing; names notes outside the scale. Whole neck or frets 5-12. jam.js v5.
- Dec 15: Ear trainer: new Progressions mode (I IV V, add vi, add ii and iii). Plays four chords from I, you name 2 to 4 in order; names famous ones. Chapter 5 links it. hear.js v3.
- Dec 15: New tool Alternate tunings (tunings.html, tunings.js v1, tile on home): 11 tunings, string-by-string retune table with play buttons, chord shapes found for the tuning (4 fingers or fewer, open strings favoured), neck with chord tones or every note. Tuner (tuner.js v3) gains Double drop D, Open E, Open C and takes ?t= links; tuner tips link the new page.
- Dec 15: New tool Triads up the neck (triads.html, triads.js v1, tile on home, chapter 4 links it): major, minor and diminished triads on each 3-string set, all inversions up to fret 15 with a list and Walk up the neck; quiz names the chord then the inversion, 3 levels, ?quiz=1&lvl= and ?r=&q=&set= links. Tunings: fret label and standard-tuning caption fixes (tunings.js v3).
- Dec 15: Tab player (tab.html, tab.js v1). Paste 6-line guitar tab or pick one of 8 original examples; it plays in time with the metronome (each dash a 16th, 8th or a beat), loops, lights each column and shows the notes on the neck. Reads h, p, slides, bends, vibrato and muted hits, and the tuning from the string letters. "How to read tab" card with a symbol table. Home tile; chapter 1 links it.
- Dec 15: Progression player, Make your own: after each chord, the chords that usually follow it get a green dot and a line saying which (jam.js v9). Tab player fixes: neck follows the notes, monospace paste box, strings named by the tab's tuning (tab.js v3).
- Dec 15: Rhythm reader (rhythm.html, rhythm.js v1). One bar of drawn rhythm notation with the count under each note; Listen plays it after a one-bar count-in, Tap it checks each tap (green on time, amber close, pink off or extra), names the first note that was early, late or missed, and notes average lag. 4 levels: quarters and halves, eighths, sixteenths, syncopation and triplets; ?lvl=N. Counting table with small notation pictures. Home tile; chapter 2 links it.
- Dec 15: Chord quiz (chordquiz.html, chordquiz.js v1). Name it: a chord box with 4 names to pick from, the box strums when tapped. Build it: tap frets on a blank box (above the nut toggles open/muted), checked by notes so any correct voicing counts (5th optional in 7ths and add9, root must be the lowest note); Show me gives the answer. 4 levels: first 8 open chords, sevenths, sus/add9/maj7, barre chords (box moves up the neck). Grid of all shapes in the level. Home tile; chapter 4 links it. Practice routine gets a Rhythm step that opens the Rhythm reader (routine.js v3, totals still 10/20/30).
- Dec 15: Chord quiz checked live at phone width. Frets on the blank box now work by keyboard and screen reader; wrong answers say which note is missing or extra and on which string; chord notes spelled by letter (Gm = G B♭ D). chordquiz.js v4.
- Dec 15: Note reader (notereader.html, notereader.js v3): read notes on the treble staff as guitar music writes them; name them, or find them on the neck (any right place counts); 4 levels, 60-second run, ?lvl=0-3&mode=find|name. Home tile added (20 tiles); ch 1 links it. Checked live at phone width.
- Dec 15: Shivu suggested a sheet music section. Added side lesson Reading sheet music (sheetmusic.html, sheetmusic.js v3): staff and guitar clef, open strings and ledger lines, note lengths and rests, dots and ties, time signatures, accidentals, key signatures, Ode to Joy with tab underneath (hide tab, note names, 60/80/100 bpm), optional repeats/road signs and guitar markings, checkpoint (data-page sm). Listed in Learning after ch 2 as a side lesson that never becomes "Start here". Linked from ch 1, ch 2, Note reader and Rhythm reader.
- Dec 15: Practice routine's 30-minute plan gets a Reading step (Note reader, find mode); totals still 10/20/30.
- Dec 15: New tool Fingerpicking patterns (pick.html, pick.js): 8 patterns from thumb-and-pinch to Travis and a 3/4 waltz, 8 progressions, tab with p i m a fingers, lights each step in time with the metronome, ?p=&prog= links. Home tile; Strumming patterns links it.
- Dec 15: New tool Drone and modes (drone.html, drone.js): organ or tanpura-style drone on any note with root or root and 5th, 7 modes with formula chips, colour note, parent major, playable neck, scale over the drone, and a which-mode quiz with 4 levels; ?r=&m= or ?quiz=1&lvl=. Home tile; ch 10 links it.
- Dec 15: Scale sequences tool (seq.html + seq.js): minor/major pentatonic, major, natural minor in every key and position; 5 sequences (up and down, groups of 3 as triplets, groups of 4 as 16ths, 3rds, skip and return); tab by bar with counts, lit note on tab and neck, plays with metronome, up only or up and back; ?r=&s=&pos=&q=&dir= links. Home tile, Scale finder position row and ch 6 link it.
- Dec 15: Guitar licks (licks.html + licks.js): 10 original licks (blues, rock, country, endings) with bends, slides, hammer-ons, pull-offs and vibrato; any key; tab with counts, plays with the metronome over a backing chord, loops, lights the neck; ?l=&r=. Home tile, ch 6 and Tab player link it.
- Dec 15: 12-bar blues (blues.html + blues.js): shuffle backing in any key with the boogie riff (3 styles) in tab, bar grid lights the chord, quick change and turnaround options, chords on 2 and 4, solo notes and the 3rd to aim for on each chord; ?r=&s=&qc=1. Home tile, ch 6 and Guitar licks link it.
- Dec 15: Play it back (echo.html + echo.js): melody echo ear trainer. Hear 3 to 6 notes from one scale box (minor or major pentatonic, major; any key and position), first note shown, tap the rest on the neck in order; any spot with the right pitch counts. Up/down hint after a wrong note, Show me after two misses, Hear the box, 4 levels, streak saved; ?r=&s=&pos=&lvl=. Home tile (26), ch 6 and Ear trainer link it.
- Dec 15: Words to know (glossary.html + glossary.js): 69 guitar and theory terms in plain words, search box (also ?q=), letter jump, each term links to the tool or chapter that shows it, #term-slug anchors highlight. Linked from the home footer and Learning.
- Dec 15: Lesson words: chapters and the sheet music lesson underline the first use of up to 30 glossary terms; tapping one shows its plain meaning in a small card with a link to Words to know (lesson.js v3 loads glossary-data.js, shared with glossary.js v2).
- Dec 15: Lesson words fix (lesson.js v4): checkpoint checklist labels are left alone, checked live on chapter 3 at phone width.
- Dec 15: Finger warm-ups (warmup.html + warm.js v1): 1 2 3 4 up the strings, 6 finger orders, the spider, hammer-on/pull-off trills; start fret 1-9, up only or back down, move up a fret each round; tab with counts and h/p marks, finger numbers on the neck, plays with metronome; saves clean tempos per exercise. Home tile (27 tiles); routine Warm up step links it (routine.js v5).
- Dec 15: Your progress card on the practice page (progress.js v1) gathers best scores saved on this device: learning ticks, quiz streaks, one-minute changes, warm-up tempos.
- Dec 15: Power chords (power.html + power.js v2): E and A string shapes with optional octave, every place on the neck, 6 riffs in any key (muted eighths, open eighths, accent and chug, push, gallop, stops) with PM marked in tab, plays with the metronome through a drive sound. Home tile, ch 4 and glossary link it.
- Dec 15: Harmonics (harmonics.html + harm.js v2): natural harmonics drawn on the fret wires for every string (12, 7, 5, plus 4, 9 and ~3.2), tap to hear, note or interval labels; tuning pairs with a beating demo at 0/4/10/25 cents. Home tile, tuner footer link it.
- Dec 15: Barre chords (barre.html + barre.js): E and A shapes for 6 chord types with the barre drawn, finger numbers or intervals, note strip for the two root strings, progressions that keep the hand close, where-does-the-barre-go quiz (fk-barre, on the progress card). Home tile, chapter 4 tip, glossary link.
- Dec 15: Contrast pass on the interval colours: dark letters on gold (3rds/6ths) dots via INK() in common.js (neck, box, dot, tunings, keys, barre, extras, chapters 1/3/5/8/12); sage blue/purple/red a shade deeper so white letters pass 4.5:1; deeper gold for gold text.
- Dec 15: Key signatures tool (keysig.html + keysig.js): every signature on the staff with its scale, the two reading rules, order of sharps and flats, major/minor toggle; quiz names the key or counts the accidentals, 3 levels, streak on the progress card. Linked from home, chapter 3, sheet music lesson 7, glossary.
- Dec 15: Tuner reworked to Shivu's screenshot layout in Sage colours: cents scale −50 to +50 with reading and direction arrows, sliding round marker on a line (green when in tune), big note with sharp/flat neighbours, Cents/Hz toggle, Live tuner switch, A4 stepper 415-466 (tuner.js v4, sage.css v31 on all pages).
- Dec 16: Recorded sounds. sounds/ holds MusyngKite notes (steel, nylon, clean, drive, mute, piano; every 3 half steps, CC BY-SA 3.0, sounds/CREDITS.md). common.js v16: sampleNote/gtrNote/loadVoice/voiceFor, tone() plays samples with synth fallback while loading; Sound picker in the metronome ••• panel (fk-voice). Licks, Tab player, 12-bar blues use the electric guitar; Power chords use overdriven; strum X and Rhythm reader use palm-muted; routine chimes and change count-ins use piano; metronome, harmonics and drone stay synth.
- Dec 16: Progression player gets a Down and up strum (D, DU, UDU); up strums hit the top strings high to low and softer, in the strumming page too.
- Dec 16: New tool Slow down a song (slow.html + slow.js): open a recording, speed 30-125% with pitch kept, wave, loop by buttons or drag, pause before repeat, speed up each loop, example made from the site's guitar notes.
- Dec 16: New tool Record yourself (record.html + record.js): mic recording with metronome count-in, optional click, level meter, takes list with play, save, delete; #record-test hook.
- Dec 16: 30-minute routine ends with a Listen back step (Record yourself).
- Dec 16: Bend trainer (bend.html + bend.js): pick string, fret and bend size, hear the target and a demo bend, then the mic shows a live marker against the target, cents short or too far, and the time held in tune with a best hold (fk-bend). #bend-test demo. Linked from home and Guitar licks.
- Dec 16: Timing check (timing.html + timing.js): metronome plus mic onset detector (AudioWorklet on the shared clock) shows each note early or late as a dot, with notes heard, % within 20 ms, average and spread; every beat or 8th notes; measure the speaker-mic delay once per device or set it by hand; sensitivity; best saved (fk-timing); #timing-test demo. Linked from home, Rhythm reader and Strumming patterns.
- Dec 16: Timing check average reads "On time" when within 3 ms.
- Dec 16: soft room sound around recorded notes (Room picker Dry/Room/Hall in the ••• panel, fk-room, default Room); metronome and synth tones stay dry.
- Dec 16: Play it back: 'Play it on your guitar' switch, the microphone hears each note (any octave) and marks it; mutes while melodies play; #echo-test.
- Dec 16: Note reader Find it: 'Play it on your guitar' switch, mic checks the exact note incl. octave; #nr-test.
- Dec 16: Play it on your guitar moved to one shared listener (FKTuner.micSwitch in tuner.js); added to Fretboard notes Find it (#fb-test).
- Dec 16: home intro says where to change the guitar sound and room sound.
- Dec 16: first notes wait for the recorded sound: tone() waits up to 0.7 s per note (common.js soundsIn/whenNote), riff and backing players wait up to 2.5 s with 'Loading the sound…' on the button (waitSounds); chord strums in play() taper and vary a little like a real hand.
- Dec 16: Metronome ••• panel: Silent bars (2/2, 3/1, 4/4, 1/1 on/off) drops the click for some bars to test inner time; beat lights keep going.
