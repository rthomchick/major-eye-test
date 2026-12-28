# Phoropter

The test’s signature object: the gunmetal housing with lens A on the left and lens B on the right.

## Use

The duochrome red and green appear only here and on decorative elements such as the favicon. Phones stack the lenses, A on top. A phone turned to landscape (a page 520px tall or less) lays the phoropter on its side, A on the left, and each lens keeps at least 170px: the page scrolls if it is too short, and the phoropter never shrinks to fit (Rick, Dec 19). Picking works by click, tap, A or left arrow, B or right arrow (the page wires the keys).

## Props

`a`, `b` (Lens props) · `showDescriptions` · `retired` (the name of the major that just won five in a row) · `retireAt` (default 5, the number in the message) · `noteLines` 0 | 1 | 2 (lines in the note under the question) · `round` and `newMajorText` (the Test page's own text, with {number}, {side} and {major}) · `layout` desktop | phone (leave it out in the app: the screen decides) · `onPick(side)`.

## Motion

See Lens: a new major turns in, the one it replaces turns away, a kept major clicks into focus, and streaks and retirements sparkle. The page says when a major has won five in a row: pass its name in `retired` on the same render that brings the new majors, and leave `retired` out on every other render, including after Undo (Dec 27). It works the same for clicks and keys. Phoropter then plays the badge pop on that lens and says “… beat 5 in a row. Time for a new major.” in a screen-reader status line. The same line reads each new major when `newMajorText` is set. Pages show no toast for it. Picks are never held up.

## Phone notes

On phones, a note under the question takes half its height off each lens: 15px for `noteLines={1}`, 27px for `noteLines={2}`, never below 170px. It does nothing on desktop or on a phone turned sideways.

## Tokens

`lens-body`, `shadow-phoropter`, and the Lens tokens.
