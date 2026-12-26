# Phoropter

The test’s signature object: the gunmetal housing with lens A on the left and lens B on the right.

## Use

The duochrome red and green appear only here and on decorative elements such as the favicon. Phones stack the lenses, A on top. A phone turned to landscape (a page 520px tall or less) lays the phoropter on its side, A on the left, and each lens keeps at least 170px: the page scrolls if it is too short, and the phoropter never shrinks to fit (Rick, Dec 19). Picking works by click, tap, A or left arrow, B or right arrow (the page wires the keys).

## Props

`a`, `b` (Lens props) · `showDescriptions` · `retireAt` (default 5) · `round` and `newMajorText` (the Test page's own text, with {number}, {side} and {major}) · `layout` desktop | phone (leave it out in the app: the screen decides) · `onPick(side)`.

## Motion

See Lens: a new major turns in, the one it replaces turns away, a kept major clicks into focus, and streaks and retirements sparkle. Phoropter spots a retirement two ways, so clicks and the A/B keys both count: the lens just clicked gets a new major, or both lenses change at once and one was a pick away from `retireAt` (default 5). It then plays the badge pop on that lens and says “… beat 5 in a row. Time for a new major.” in a screen-reader status line. The same line reads each new major when `newMajorText` is set. Pages show no toast for it. Picks are never held up.

## Tokens

`lens-body`, `shadow-phoropter`, and the Lens tokens.
