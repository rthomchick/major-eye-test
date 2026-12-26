# FitBars

How a major lines up with the six interest types, with “you” on the student’s own types.

## Use

In Who it fits, strongest type first. Each row has a sentence about how the type shows up in the major. Without a test, leave out `you`. `step`, 1 to 5, is our estimate, and a screen reader hears “5 out of 5”. `value`, 0 to 100, draws an exact length instead.

## Props

`rows` [{ type, step (1–5) or value (0–100), you, text }].

## Tokens

`fitbar-track`, `fitbar-fill`, Badge tokens.

Source: Major canvas (Who it fits).

## Motion

Draws in once, the first time it scrolls into view: bars grow from the left, row by row (duration-draw, ease-enter, duration-stagger apart). New values slide over duration-slow, ease-standard. Reduced motion: appears finished. See Motion.
