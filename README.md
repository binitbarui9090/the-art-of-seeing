# The Art of Seeing — Binit Barui

A portfolio site built as one continuous red page, set up as a Vite project.

Live: https://the-art-of-seeing-phi.vercel.app (every push to `main` deploys automatically on Vercel)

```bash
npm install      # once
npm run dev      # local preview at http://localhost:5173
npm run build    # production files in dist/
npm run preview  # serve the built dist/ folder
```

## Adding your content

1. **Works, collection, process:** edit `src/content.js`. Each selected work becomes
   its own large print, alternating sides; empty lists show paper frames until you fill them.
2. **Your words:** search `index.html` for `[` to find every placeholder (intro line, influence
   answers, About story).
3. **Your images:** put artwork files in `public/works/` and reference them as `works/name.jpg` in `src/content.js`.

The poetic corner notes, script lines and chapter copy are drafts written from the project brief. Rewrite them freely.

## How it looks and moves

One continuous red page, like prints laid out on a table: black capitals (Inter Tight), yellow script
(Cormorant Garamond italic), the name set like a film credit in wide Italiana capitals, and titles painted with The Starry Night. There are no bands or slides; the parts flow
into each other.

- Smooth scrolling: Locomotive Scroll 5 (npm), running on GSAP's ticker. Nothing is pinned.
- Page transition (`cover` in `src/main.js`, painted by `src/sky.js`): when you jump to a part of the
  page, the same swirling Van Gogh paint spreads out from where you clicked until it covers the screen,
  and the name of the part appears in the middle like a title card. The view moves behind it, then a
  hole opens from the same point in swirls to show where you arrived. The first visit opens the same
  way, on a card with your name.
- The night: as you scroll, deep blue paint rises from the bottom of the screen over the red, through slow
  whirlpools like the sky in The Starry Night, until the end of the page is all night (a WebGL layer in `src/sky.js`;
  without WebGL the colour simply fades from red to blue).
- The thread: one yellow brushstroke (an SVG built in `src/main.js`) wanders the whole length of the page
  on a new random route every visit, curling into loops and swirls,
  from the name on the cover to the email at the end, and paints itself as you scroll, with a glowing tip.
- Prints settle onto the table as you reach them: they rise, turn and land at their own angle, tied to
  your scroll. Selected works tilt up off the table in 3D.
- Any painting or finished work opens full screen when clicked; the brushwork painting has a magnifier.
- Painted titles (`class="paint"`): each letter shows the part of the painting behind it; the strokes
  flow through the letters as you scroll, and an SVG noise filter bends them like water (computers only).
- Live paintings: every `.live` picture sits whole (never cropped) in an ornate gold frame
  (`src/assets/img/frame.svg`, a CSS border-image); the framed print drifts and breathes as you scroll.
  The Starry Night print is two layers: the cypress moves a little faster than the sky (computers only).
- Outlined lines drift sideways between parts; the philosophy sentence lights up word by word; the
  process line draws itself; the yellow script writes itself in.
- Visitors who ask their device to reduce motion get the still version, with the whole thread drawn.

## Images

Van Gogh paintings in `src/assets/img/` are public domain, from Wikimedia Commons. The red/teal look is an
SVG filter (`#duo` in `index.html`), so the original files are unchanged.

## Licence

Code: MIT (see `LICENSE`). The portrait, study photos and written text are not licensed for reuse.
