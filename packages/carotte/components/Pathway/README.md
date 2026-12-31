# Pathway

Steps from now to a goal along a line. “arrow” ends in an arrowhead; “track” ends in a highlighted destination.

## Use

- `arrow`: “What to do between now and your first job” in Careers. Three steps, each with a body.
- `track`: “Pathway into the major” in Get ready. Grade-by-grade steps with bullet lists, ending in a tinted destination with a label such as “College starts”.
- `track` turns vertical at 860px wide and under. `arrow` does at 1040px and under, because it sits in half a page on small laptops. `arrow` keeps its arrowhead, pointing down at the end of the line. In `track`, every dot sits on one line, in line with the dot inside the tinted destination, and every step's text starts at the same indent. The line runs from the first dot into the destination, drawn over its tint.

## Props

`steps` [{ when, title, body | items, dest, destLabel }] · `variant` arrow | track.

## Tokens

`path-line` (decorative; the steps carry the order), `path-dot`, `path-when`, `path-dest-bg`.

Source: Major canvas (Careers `.ax-tl`, Get ready `.gr-track`).
