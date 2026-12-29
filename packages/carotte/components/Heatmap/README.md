# Heatmap

Your fields, test by test: five navy steps from picked least to picked most, and a dashed box when the field didn’t come up.

## Use

On My results. Rows are fields, most picked first; columns are tests, newest first; the last column is the total. Show five fields and a “Show all 10 fields” button. The table scrolls sideways on phones, with the field names pinned. Past 12 tests it grows and scrolls at any width, so every box stays at least 44px wide.

Each cell’s share (picked ÷ shown) is binned into five steps (decided Dec 17: seven sat too close together to tell apart, and the two lightest were faint on white). A key above the grid reads “Picked less ▢▢▢▢▢ Picked more · ▢ Didn’t come up”, so there’s no note by default. Hovering a cell, tapping it or moving to it by keyboard shows its value above it: “Test 3: picked 2 of 4”. On paper the chart fits the page and shows its first 12 tests, the newest. In dark mode the steps run from dark to light, so “more” is always the color that stands out more. In high contrast each cell gets a hairline edge.

## Props

`title` (Your fields, test by test) · `note` · `tests` · `rows` [{ field, total, cells: [{ picked, shown } | null] }] · `onShowAll` · `showAllLabel` · `expanded` (the rows are all showing; set the label to “Show fewer fields”).

## Tokens

`heat-1` to `heat-5` (`viz-seq-3` to `viz-seq-7`), `heat-empty`, `heat-tip-bg`, `heat-tip-fg`.

## Accessibility

A real table with row and column headers. Each cell is a button, at least 44 × 44px (Richard, Dec 25), with its color drawn as a shorter bar inside, and a hidden “Picked 8 of 9” label. Tab reaches the chart once; arrow keys, Home and End move between cells; the tooltip repeats it for sighted readers and is hidden from screen readers.

Source: My results canvas (`.heat`).

## Motion

Draws in once, the first time it scrolls into view: cells fade and grow into place test by test (duration-draw, ease-enter, duration-stagger apart). Show all fields: new rows draw in the same way and shades fade to a new step over duration-slow. Hover or tap: the value appears at once and the cell's `viz-ink` outline fades in over duration-fast. Reduced motion: all at once. See Motion.
