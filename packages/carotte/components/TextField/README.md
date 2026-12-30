# TextField

A labeled text input, search box or text area, with an optional hint or error.

## Use

- Default: 1.5px `field-border`, for form answers (tester code, comments). `multiline` makes a text area.
- `strong`: 2px `field-border-strong`, 54px tall, for the Browse majors search.
- `error` shows a FieldError under the field and turns its border `field-border-error`. Write the error as the fix (“Tester codes can only use letters, numbers, hyphens and underscores.”).
- `status` is a line under the box that's read aloud when it appears, such as a full comment. Pass `''` until then.
- Locked (`disabled`): gray, with the words still readable. In high contrast, the edge is dashed too.

## Props

`label` · `hint` · `error` · `status` · `multiline` · `strong` · `width` (max width) · any input attribute.

## Tokens

`field-bg`, `field-fg`, `field-placeholder`, `field-hint`, `field-border`, `field-border-strong`, `field-border-focus`, `field-border-error`. Locked: `surface-page`, `rule-default`, `text-muted`.
