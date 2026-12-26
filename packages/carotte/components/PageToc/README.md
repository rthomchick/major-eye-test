# PageToc

The "On this page" menu of a long page, such as How it works.

## Use

On desktop it sits in a left column and stays put as you scroll (wrap it in a `position: sticky` column). The current section gets a bold label, a quiet fill and a bar on its left edge. Tapping a link jumps to its section; pass `onSelect` to scroll and mark it yourself. On phones (under 600px) the menu sits between the intro and the content, in two columns, and marks nothing.

## Props

`title` (defaults to "On this page") · `sections` [{id, label}] · `current` · `onSelect(id)`.

## Tokens

`toc-bg`, `toc-fg`, `toc-current-bg`, `toc-mark`.

Source: How it works canvas (No tests yet, Reading Your data).
