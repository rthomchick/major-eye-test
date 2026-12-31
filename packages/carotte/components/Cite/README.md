# Cite

A numbered source marker, [5], that jumps to the source list.

## Use

After any figure or claim that comes from a source. Numbers match `SourceList`, whose items have ids `source-1`, `source-2` and so on.

## Props

`n` · `onClick(n)`.

## Tokens

`cite-fg`.

## Accessibility

Each marker is a link named “Source 5”, to `#source-5`, so it still works with JavaScript off. With `onClick`, the page does the moving instead. The marker stays small, but its tap area is 44 × 44px, centered on it, so it’s easy to hit on phones (decided Dec 17). Neighboring markers’ tap areas can overlap, so each number, and the space above and below it, belongs to its own marker, and each can be as narrow as 30px. Markers on neighboring lines share the space between the lines, so each can be as small as 24 × 24px, and a press on a number always goes to its own source. The focus ring is drawn around the number.

Source: Major canvas (`.av-src`, `.ax-s`).
