# ExploredMeter

How much of the catalog the student has seen, as a sentence and a bar.

## Use

On My results under the picks: “215 of 284 majors seen (76%)”.

## Props

`title` · `seen` · `total`.

## Tokens

`progress-track`, `progress-fill` (shared with the round progress bar).

Source: My results canvas (`.cov`).

## Motion

Draws in once, the first time it scrolls into view: the bar grows from the left (duration-draw, ease-enter). A new value slides over duration-base. Reduced motion: appears finished. See Motion.
