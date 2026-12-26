# InfoTip

An ⓘ button beside a heading that opens a short note, such as what an interest code is.

## Use

Put it inside a heading (`InterestCode` does this when you give it `info`). The note holds two or three sentences and one link at most. Esc or a press outside closes it, and Esc returns focus to the button. The ⓘ fills while the note is open.

## Props

`label` (the button’s accessible name) · `open` and `onOpenChange` (optional, to control it) · children (the note).

## Tokens

`popover-bg`, `popover-border`, `shadow-popover`.

## Accessibility

The button has `aria-expanded` and `aria-controls`; the note has `role="note"`. 44px hit area. A link in the note has one too.

Source: My results canvas and Test result canvas (`.ic-btn`, `.ic-pop`).
