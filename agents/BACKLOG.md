# Backlog (Placer works top to bottom; Scout adds `[fix]` and idea items at the bottom)

## Structure
- [x] Track hubs: `core.html` (chapter 1 and shared theory), `guitar.html`, `keyboard.html`, `drums.html`. Landing page gets a "Choose your instrument" section after Core. Nav gets a Tracks dropdown. Existing chapters 2-13 sit under Guitar; mark any chapter that is instrument-neutral as Core.

## Tools (each with guitar + keyboard view where it makes sense)
- [x] Chord Finder: pick notes on a fretboard or piano and get chord names (with inversions and slash chords); also type notes.
- [x] Scale Finder: pick notes and list every scale and mode that contains them, ranked by fit; click to see on neck and keys.
- [x] Chord Transposer: paste a progression, transpose by semitones or to a key, capo helper, Roman numeral view, correct sharp/flat spelling.
- [x] Inversions and Voicings (guitar done; piano finger numbers and left/right hand voicings still open): triads and sevenths on every adjacent string set (guitar), drop 2 and drop 3, per-string-set shape maps; piano inversions and left/right hand voicings.
- [ ] Interval finder and trainer (shared, uses both views).
- [ ] Capo and tuning calculator (alternate tunings, note names per string).

## Keyboard track
- [x] K1 Keys and layout, K2 Major scale fingering, K3 Triads and inversions, K4 Seventh chords and voicings (keyboard-1..4.html, shared `keys.js`)
- [x] K5 Comping patterns, K6 Reading chord charts (keyboard-5..6.html; Nashville toggle in the Chord Transposer still open)

## Drums track
- [x] D1 Pulse and subdivisions, D2 Time signatures, D3 Rudiments (drums-1..3.html; `metro.js` now has `GTMetro.set` for ticks, subdivisions, accents)
- [x] D4 Basic grooves (groove builder grid), D5 Fills, D6 Syncopation and polyrhythm (drums-4..6.html; `metro.js` now has `GTMetro.hit` drum synth). Open: swing slider for the shuffle, 4:3 spoken count

## Quality
- [ ] Phone-width visual check of all tool pages.
- [ ] axe colour-contrast pass on the gold/purple theme.

## Design direction (Dec 12)
- Shivu picked Sage and pastel (design/variant-5.html). Tokens in design/DESIGN.md.
- Don't redesign everything at once: restyle each tool and Learning page when he sends his review for it, with his changes.
