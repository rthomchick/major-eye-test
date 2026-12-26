# InlineMessage

A message in the page: error, success, info or warning, always with an icon and words.

## Use

- `error`: something failed and the student can act (Your feedback didn’t send). Give an `action` to retry.
- `success`: inline confirmation that stays (Thanks. Your feedback was sent).
- `info`: neutral notes (Take 1 more test to unlock combined results).
- `warning`: rare cautions (Private window). An orange triangle and a 4px orange rule; text stays ink.

## Props

`kind` error | success | info | warning · `title` (bold lead-in) · children · `action` {label, onClick}.

## Tokens

`feedback-error`, `-error-tint`, `-success`, `-success-tint`, `-info`, `-info-tint`, `-warning-fill`, `-warning-mark`. See Feedback color.
