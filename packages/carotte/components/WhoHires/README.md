# WhoHires

Who hires people in a job: industries with their share, as short bars.

## Use

The top three industries. Bars are scaled to the largest, which fills about half the column, so small shares still read.

## Props

`rows` [{ name, pct }] · `cite` · `onCite`.

## Tokens

`hires-bar` → `viz-cat-1`, the same navy as the salary range. The bars are the data, so they don't use the gray for context. The percentages are printed beside them, so the bars carry nothing that isn't in text.

Source: Major canvas (Careers, `.x-hires`).

## Motion

Draws in once, the first time it scrolls into view: bars grow from the left, row by row. Another career tab: industries on both lists slide to their new length over duration-slow; new ones draw in. Reduced motion: appears finished. See Motion.
