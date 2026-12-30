# CardRow

A row of cards that scrolls sideways, with round arrows at both ends and faded edges while there is more to see.

## Use

Test history (My results) and Recent picks (Browse majors) are both a CardRow. Give it a heading of its own above it. Cards are 232px wide; a PickTestCard at the start is 200px. The arrows scroll one row's width and show only while there is something to scroll to; on phones (600px and under) the row is swiped and has no arrows.

## Props

`label` (names the list for screen readers) · `prevLabel` · `nextLabel` · `startPage` (start scrolled by that many rows) · `children` (the cards).

## Tokens

Uses the page surface for the faded edges and the `iconbtn-…` tokens for the arrows.

Source: My results and Browse majors canvases.
