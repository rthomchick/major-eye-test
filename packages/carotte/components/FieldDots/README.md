# FieldDots

Fields the student showed interest in: one dot each time a field showed up, filled when they picked it.

## Use

One row per field, most picked first, with “8 of 11” on the right. When a name and its count don’t fit side by side, the count goes under the name. List the fields that showed up but were never picked in `unpicked`.

Above `max` (12) dots a row turns into a short bar filled to the share picked, with the same “14 of 20” beside it, because counting more than about a dozen dots is hard (decided Dec 17). Only that row changes; the others keep their dots.

## Props

`title` · `note` · `rows` [{ field, picked, shown, label }] (`label` replaces “3 of 5”, as in “Seen once, too soon to tell”) · `unpicked` · `max` (12).

## Tokens

`dots-on`, `dots-off`, `fdots-track`.

## Accessibility

The dots are decorative; “8 of 11” carries the count.

Source: Test result canvas (`.dots`, `.dotrow`).

## Motion

Draws in once, the first time it scrolls into view: dots pop in left to right, row by row; the short bar past 12 grows from the left (duration-draw, ease-enter). The counts never count up. Reduced motion: appears finished. See Motion.
