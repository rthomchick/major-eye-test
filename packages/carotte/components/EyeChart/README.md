# EyeChart

The Home page hero: five lines of display type that shrink like a Snellen chart. MAJOR, EYE TEST, WHICH COLLEGE MAJOR, LOOKS MORE INTERESTING TO YOU, A OR B.

## Use

Once, on Home, beside the start card. It's decoration with words in it, so it reads out as one label (`role="img"`), not five lines. `heading` makes it the page's main heading, as on Home. Don't reuse the chart for other headings.

Under 600px wide it shrinks to phone size (MAJOR at 3.6rem) and sits above the start card.

## Props

`lines` (five strings; the defaults are above) · `label` (what a screen reader hears) · `heading`.

## Tokens

`eyechart-bg`, `eyechart-ink`, `eyechart-faint`. Shadow: `shadow-raised`.

Source: Home canvas (every state).
