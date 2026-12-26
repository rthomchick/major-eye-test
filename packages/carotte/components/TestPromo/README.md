# TestPromo

The band on Browse majors that points a first-time visitor to the test.

## Use

- Shown on Browse majors only before the first saved test, in the spot Recent picks takes once a test is saved: under the intro, above search. Decided Dec 17 for desktop and phones.
- Full width by default (`bleed`): it runs edge to edge with a rule above and below, and its content lines up with the page column. With `bleed={false}` it is a card with a 1px outline and `radius-lg`.
- Everything is left-aligned on the page column: the heading, one line of text, then the Primary button with a short note beside it (decided Dec 18; the button used to sit in a column on the right). Phones: the button runs full width under the text, with the note centered under it.
- One heading (an `h2`, which names the section for screen readers), at most one sentence under it, one action. The button is a link to the test when `href` is set.

Copy, settled in the UX copy pass (Dec 18): “Not sure where to start? Try Major Eye Test.”, “Bring your interests into focus and get personalized major recommendations.”, Take the test, “No sign-up. Takes about 3 minutes.”

## Props

`title` · `text` · `actionLabel` (Take the test) · `href`, `onAction` · `note` · `bleed` (true).

## Tokens

`promo-bg`, `promo-border`, `promo-note`, Button tokens.

Source: Browse majors canvas, First visit (`.starter`, the Panel option of the starter tweak).
