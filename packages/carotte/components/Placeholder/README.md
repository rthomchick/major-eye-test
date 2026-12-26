# Placeholder

Gray blocks in the shape of content that is still loading.

## Use

Use it where a page or a panel is waiting on content it knows the shape of: lines of text, a card, a chart. Match the shape roughly (three lines for a paragraph, one block for a chart) so nothing jumps when the content arrives. Keep it only as long as the wait; never as decoration. For a wait on an answer (Ask about a major), use the panel's pulsing status line instead.

The blocks are `surface-track` with a rounded end. In forced colors they get a 1px outline.

## Props

`lines` (default 3; the last line is shorter) · `height` (one block of that height instead of lines) · `label` (what assistive tech hears, default “Loading”).

## Motion

A soft shimmer sweeps across each block, one sweep every duration-shimmer (1.6s), ease-linear, looping until the content arrives. Under reduced motion the blocks hold still. See Motion.

## Accessibility

`role="status"` with the label, so a screen reader hears “Loading” once instead of empty shapes.
