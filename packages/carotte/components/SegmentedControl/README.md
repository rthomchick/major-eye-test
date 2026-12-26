# SegmentedControl

One choice from a short set, drawn as joined segments.

## Use

For two to five short options where every option should stay visible, like How many rounds (15, 25, 40, Until done). For more options use Select.

- `outline` (default): the 2px pill with a navy fill on the chosen segment. Five options stay on one row on phones.
- `quiet`: a gray track with a white chosen segment, for switching a view inside a section, such as High school / Community college in Get ready. On phones it spans the width in equal parts, and a long label wraps inside its part rather than pushing a segment onto a new row.

## Props

`label` · `labelHidden` (the label is only read aloud) · `options` [{value, label}] · `value` · `onChange(value)` · `variant` outline | quiet.

## Tokens

`segment-border` (2px outline and dividers), `segment-fg`, `segment-selected-bg`, `segment-selected-fg`.
