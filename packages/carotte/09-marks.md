# Marks

## Wordmark

Major Eye Test has no logo file. The wordmark is type:

- "MAJOR EYE TEST" in the `wordmark` style: Zilla Slab 700, capitals, 0.06em tracking, `text-primary`.
- "EYE TEST" is smaller: 0.66em, never under 14px, with 0.18em tracking.
- It sits at the left of the header and links to the start page. Screen readers hear “Major Eye Test, home”, and its tap area is 44px tall.

Do not draw a symbol for it or set it in another face.

## The phoropter

The test's signature object, built from tokens:

- Housing: a `lens-housing` capsule (fully round ends), `space-24` padding, `shadow-phoropter`.
- Two lenses: `lens-face` discs with a 14px ring, `lens-a` on the left and `lens-b` on the right, `space-64` apart. On phones they stack, A on top.
- Each lens holds its letter tag, the major's name in `card-title`, its field in `text-muted` and a description of three lines at most.

Every major needs a lens promo: title, field and a short description that fits the lens.

## Favicon

The favicon is the phoropter: a `lens-housing` capsule with a `lens-a` ring on the left and a `lens-b` ring on the right. It is decorative, so it may use the lens colors outside the test. Approved by Richard, Dec 24.

- In a browser tab the lenses are blank, because letters can’t be read that small. `favicon.svg` lightens the housing to `gunmetal-500` in dark mode.
- The app icon puts A and B in the lenses in Zilla Slab 700, on clinic gray (`gray-100`).

The files are in `build/dist/favicon/`. Use them as they are; don’t redraw or recolor them.

| File | Use |
| --- | --- |
| `favicon.svg` | Browser tabs |
| `favicon.ico` | Browser tabs that can’t show the SVG: 16, 32 and 48px |
| `apple-touch-icon.png` | iPhone and iPad home screens, 180px |
| `icon-192.png`, `icon-512.png` | Android home screens. The phoropter stays clear of the edges, so a circle crop is safe |
| `app-icon.svg` | The app icon’s source |

It stands for the site in browser tabs and on home screens. It is not a logo and never sits beside the wordmark: a phoropter logo in the header was tried and turned down (Richard, Dec 24).

## The eye chart

Rows of Zilla Slab letters on `surface-card`, as on the home page and in a result's interest code (`chart-letter`). Letters are always `text-primary`; a toss-up letter is `viz-context`.

## Icons

Icons are inline SVG line drawings in the current text color, with strokes near 2px on 16, 20 or 24px viewBoxes. There is no icon font or set. Draw only what a control needs: chevron, info, print, menu.

Glyph marks inside components: ✓ (good sign), ! (watch out), → (list bullet), + and – (open and close), ↺ (reset).
