# Badge

A small pill that labels something: Stable, Latest, “you”, Commonly: Direct admission.

## Use

- `solid` (default): a fact about the item, such as **Stable** under an interest letter or **Latest** on a test card.
- `you`: marks the student’s own interest types on a major guide. Gold, like everything that means “you”.
- `outline`: a neutral label next to a heading, such as **Commonly: Direct admission**.
- `quiet`: words only, with no pill. For a label that repeats down a list, such as **Under construction** in Browse majors.
- Keep labels to one or two words. A badge is never a button.

## Props

`variant` solid | you | outline | quiet · children.

## Tokens

`badge-solid-bg`, `badge-solid-fg`, `badge-you-bg`, `badge-you-fg`, `badge-you-border`, `badge-outline-border`, `badge-outline-fg`. `quiet` uses `text-muted`.

Source: My results canvas (`.stab`, `.hof`), Major canvas (the “you” pill and `.hx-tag`).
