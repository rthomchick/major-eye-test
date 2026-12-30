# Cite

A numbered source marker, [5], that jumps to the source list.

## Use

After any figure or claim that comes from a source. Numbers match `SourceList`, whose items have ids `source-1`, `source-2` and so on.

## Props

`n` · `onClick(n)`.

## Tokens

`cite-fg`.

## Accessibility

Each marker is a button named “Source 5”. The marker stays small, but its tap area is 44 × 44px, centered on it, so it’s easy to hit on phones (decided Dec 17). Neighboring markers’ tap areas can overlap, so each number, and the space above and below it, belongs to its own marker. The focus ring is drawn around the number.

Source: Major canvas (`.av-src`, `.ax-s`).
