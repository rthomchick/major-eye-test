# Spectrum

Where a major sits between two ends, such as Indoors and Outdoors.

## Use

Five rows under The vibe. `step`, 1 to 5, sets the marker: 1 is all the way left, 3 the middle. Each row can have a one-line note. The positions are our estimates, so keep the note that says so. `value`, 0 to 100, draws an exact position instead.

## Props

`rows` [{ left, right, step or value, note }] · `note`.

## Tokens

`spectrum-line`, `spectrum-tick`, `spectrum-marker`.

## Accessibility

Each track is an image with one of five readings: “Far toward Indoors”, “Somewhat toward Indoors”, “In the middle, between Indoors and Outdoors”, and the same two for the other end. Never a percentage, because the estimates have only five steps (Dec 24).

Source: Major canvas (What it’s like).

## Motion

Draws in once, the first time it scrolls into view: each marker appears at the middle, neutral, and travels out to its value, row by row (1.3 × duration-draw, ease-enter; Rick, Dec 18). The same goes for any gauge with a marker between two ends. Reduced motion: appears finished. See Motion.
