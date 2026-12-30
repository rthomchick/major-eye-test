# JumpMenu

Jump to a field: a select-style button that opens a list of the fields with their number of majors (or matches, while searching).

## Use

Beside the search box on Browse majors, desktop only; phones open a field by tapping its heading. Choosing a field scrolls the page to it and opens it in full. While a search is on, list only the fields that have matches, with their match counts, so nobody jumps to an empty field. Arrow keys move through the list, Enter chooses, Esc closes; a click outside, or Tab, closes it too. The option the keys are on always scrolls into view.

## Props

`label` · `placeholder` · `options` [{value, label, count}] · `open` · `onOpenChange(open)` · `highlighted` (the value marked when it opens) · `onSelect(value)`.

## Tokens

`jump-bg`, `jump-border`, `jump-hi-bg`, `jump-count`.

Source: Browse majors canvas (Jump to a field, list open).
