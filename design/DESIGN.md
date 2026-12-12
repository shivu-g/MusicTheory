# Fret & Key design direction: Sage and pastel

Shivu picked this on Dec 12 (variation 5 on the design page, a mix of Quiet editorial and Soft studio).
Do not redesign the whole site at once. Apply this style page by page, when he sends his review for that page.
The live reference is `design/variant-5.html`; its full CSS is inside that file.

## Fonts
- Headings and tool names: Spectral (400/500, italic for tool names, the wordmark and the big chord symbol)
- Reading text and controls: Onest (400/500/600/700)
- Google Fonts: `family=Spectral:ital,wght@0,400;0,500;1,400;1,500&family=Onest:wght@400;500;600;700`

## Colours
- Page (sage paper): #eef1ec
- Ink: #1c2622, muted text #56605a
- Surfaces (panels, buttons, chord cards): #ffffff
- Lines: #d5dbd3, chord diagram strings #a9b1aa
- Accent (plum, for what you tap and the chord root): #7a1f4b, text on it #ffffff
- Pastel tiles: blue #e4e9f6, green #dff0e7, peach #f8e6dc, lilac #ece3f3
- Icon colours on tiles: blue #2f4f9a, green #1f6a4a, peach #a3482a, lilac uses plum

## Shapes and layout
- Tools on the home page: 2x2 pastel tiles, no border, radius 22px, padding 18px
- Each tile: round white icon badge (56px), italic Spectral name (1.5rem), short Onest line under it
- Small controls: radius 12px; panels and chord cards are white with no border
- Sticky top bar: translucent sage with a blur, italic wordmark, metronome on the right
- Big chord symbol in the readout: italic Spectral, plum

## Sound
- Default metronome click: Woodblock (`design/clicks.js`)
