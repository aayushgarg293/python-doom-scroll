# Art brief: cover illustrations

Cover cards (type `cover`) open each stage with one illustration. They're the
only AI-made pictures in the app; everything else is drawn in code (the
doodles). Each picture must feel like the doodles grew up: the same ink, the
same few colours, the same hand.

## How a cover is used

- It sits on a cream sticker panel (`#FFF9EA`, ink border, tilted a little)
  on a coloured card, about 320 px wide on a phone. So it has to read at
  thumbnail size: one clear subject, a few big shapes.
- File: `content/packs/python/art/<name>.png`, square, 1024 × 1024. A
  background of flat `#FFF9EA` is fine (it matches the panel), or transparent.
- The pack's `index.ts` imports it into `images`, and the card names it in
  `image`. The checker fails if either is missing.

## Style (keep for every cover)

- Thick, even, slightly wobbly ink outlines in near-black `#1C1410`, rounded
  line ends, like a felt-tip marker sketch.
- Flat fills only: no gradients, shading, 3D, glow or texture.
- Palette: turmeric `#F2B630`, vermilion `#D63A2F`, teal `#0E7C7B`, pink
  `#FF6FB1`, mint `#34D399`. Two or three per picture, plenty of white space.
- No words, letters, numbers, logos or signatures (picture text comes out
  garbled, and the card already has a title).
- No Python logo: it's a trademark. A friendly cartoon snake is our own.

## Stage 2: "Thinking like a programmer" (`stage2-cover.png`)

Done: made with Codex from the prompt below, then saved at 1024 × 1024
with a 64-colour palette (about 110 KB).

Prompt for Codex:

> A square illustration for a mobile learning app, in a hand-drawn doodle
> style. A friendly cartoon snake (not the Python logo) coiled around a small
> stack of three cardboard boxes nested inside each other, peeking out of the
> top box with a curious smile. A simple lightbulb doodle above its head. A
> few loose bracket shapes [ ] { } ( ) floating around like confetti, and two
> small sparkle marks. Style: thick, even, slightly wobbly ink outlines in
> near-black #1C1410, rounded line ends, like a felt-tip marker sketch; flat
> colour fills only, no gradients, no shading, no 3D, no texture. Limited
> palette: turmeric yellow #F2B630, vermilion red #D63A2F, teal #0E7C7B,
> pink #FF6FB1, mint #34D399; leave plenty of white space. Plain flat
> background #FFF9EA. Centred, with a generous margin so nothing touches the
> edges. No words, no letters, no numbers, no logos, no signature.
> 1024 × 1024.

Why these things: the boxes inside boxes hint at objects and recursion, the
brackets at code, the lightbulb at "thinking".

Make 3 or 4 versions and pick the one that's still clear when shrunk to the
size of a thumbnail.

## Stage 3: "Good habits" (`stage3-cover.png`)

Not made yet. Prompt for Codex:

> A square illustration for a mobile learning app, in a hand-drawn doodle
> style. The same friendly cartoon snake (not the Python logo), now wearing
> small round glasses, holding a big magnifying glass and peering at a little
> cartoon beetle sitting on a sheet of paper with a few wavy lines on it (no
> real writing). A small green tick mark and a small checklist box beside the
> paper. Two small sparkle marks. Style: thick, even, slightly wobbly ink
> outlines in near-black #1C1410, rounded line ends, like a felt-tip marker
> sketch; flat colour fills only, no gradients, no shading, no 3D, no
> texture. Limited palette: turmeric yellow #F2B630, vermilion red #D63A2F,
> teal #0E7C7B, pink #FF6FB1, mint #34D399; leave plenty of white space.
> Plain flat background #FFF9EA. Centred, with a generous margin so nothing
> touches the edges. No words, no letters, no numbers, no logos, no
> signature. 1024 × 1024.

Why these things: the magnifying glass and the beetle are debugging, the
glasses are careful reading, the tick and checklist are tests.

## Stage 4: "How Python works inside" (`stage4-cover.png`)

Not made yet. Prompt for Codex:

> A square illustration for a mobile learning app, in a hand-drawn doodle
> style. The same friendly cartoon snake (not the Python logo), curled
> round, with a little round door open in its side like a cupboard. Inside
> the door: two small turning gears, a few small stacked boxes joined by
> curved arrows, and a tiny glowing lightbulb. The snake looks down at the
> open door with a curious, pleased face. Two small sparkle marks. Style:
> thick, even, slightly wobbly ink outlines in near-black #1C1410, rounded
> line ends, like a felt-tip marker sketch; flat colour fills only, no
> gradients, no shading, no 3D, no texture. Limited palette: turmeric yellow
> #F2B630, vermilion red #D63A2F, teal #0E7C7B, pink #FF6FB1, mint #34D399;
> leave plenty of white space. Plain flat background #FFF9EA. Centred, with
> a generous margin so nothing touches the edges. No words, no letters, no
> numbers, no logos, no signature. 1024 × 1024.

Why these things: the open door is "looking inside", the gears are the
interpreter, and the boxes joined by arrows are names pointing at objects,
as the memory pictures draw them.

## Stage 5: "Python's famous libraries" (`stage5-cover.png`)

Not made yet. Prompt for Codex:

> A square illustration for a mobile learning app, in a hand-drawn doodle
> style. The same friendly cartoon snake (not the Python logo), holding a
> fat crayon in its mouth and proudly finishing a simple bar chart of four
> chunky bars on a sheet of graph paper. Beside the paper, a small grid of
> blank squares pinned up like a table, and a little rising line with dots
> doodled in the corner. Two small sparkle marks. Style: thick, even,
> slightly wobbly ink outlines in near-black #1C1410, rounded line ends,
> like a felt-tip marker sketch; flat colour fills only, no gradients, no
> shading, no 3D, no texture. Limited palette: turmeric yellow #F2B630,
> vermilion red #D63A2F, teal #0E7C7B, pink #FF6FB1, mint #34D399; leave
> plenty of white space. Plain flat background #FFF9EA. Centred, with a
> generous margin so nothing touches the edges. No words, no letters, no
> numbers, no logos, no signature. 1024 × 1024.

Why these things: the bars and the line are Matplotlib, the grid of squares
is a pandas table (or a NumPy array), and the graph paper is data work.
