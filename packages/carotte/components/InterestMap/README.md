# InterestMap

The interest map: the major’s shape across the six types in navy, the student’s shape as a dashed gold line, inside a lens.

## Use

Beside FitBars in Who it fits. Values run 0–1 in the order R, I, A, S, E, C (clockwise from the top). The student’s three letters sit on dark discs. Without a test, leave out `you` and `yourTypes`; the key then shows only the major.

The housing is dark in every theme. The glass follows the theme, so the shapes keep their contrast in dark mode.

## Props

`major` · `you` · `majorName` · `majorInText` (the name inside a sentence, lowercase) · `yourTypes` · `size` · `label`.

## Tokens

`imap-housing`, `imap-rim`, `imap-glass`, `imap-glass-edge`, `imap-grid`, `imap-major`, `imap-you`, `imap-letter`, `imap-disc-fg`, `shadow-housing`.

## Accessibility

One image with a text label. The same information is in FitBars and the sentence above it, so the chart never stands alone.

Source: Major canvas (Who it fits).

## Motion

Draws in once, the first time it scrolls into view: the major's shape grows out from the middle of the lens and its points pop in; your dashed shape fades in after (duration-draw, ease-enter). Reduced motion: appears finished. See Motion.
