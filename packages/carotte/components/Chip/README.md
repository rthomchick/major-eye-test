# Chip

A pill that toggles on and off, or picks one answer from a set.

## Use

- `mode="toggle"` (default): independent on/off, like Fields to include on the start page. Shows an optional `count`.
- `mode="radio"`: one answer from a set, like the feedback questions. Put radio chips in a ChipGroup with `mode="radio"`.
- Selected chips fill with `chip-selected-bg`; the border also changes, so the state never rests on fill alone.

## Props

`selected` · `count` · `mode` toggle | radio · `onClick`.

## Tokens

`chip-bg`, `chip-fg`, `chip-border` (rule-control, 3:1 or more), `chip-border-hover`, `chip-selected-bg`, `chip-selected-fg`. Height `control-sm`, shape `radius-pill`.
