# Prose

Running text for guide pages: section headings with a rule above them, paragraphs, lists, key tables and keys.

## Use

Wrap a page's text in it; it holds lines to 68 characters. Put each part in a `section` with an `id` so PageToc can jump to it. Inside, use plain HTML: `h2`, `h3`, `p`, `ul`, `table` with `th` and `td`, and `kbd` for a key. A section can show a Screenshot of a page: put it right after the `h2`. Three classes add the rest: `ct-prose__card` for a highlighted card, `ct-prose__note` for a small note, and `ct-prose__types` for a two-column list of letters and their names (the six interest types).

## Props

`as` (the element, defaults to `div`) · `children`.

## Tokens

`prose-rule`, `prose-table-rule`, `prose-card-bg`, `prose-note`, `kbd-bg`, `kbd-border`.

Source: How it works canvas.
