# RatingScale

A row of numbered pills for a rating, with words at both ends.

## Use

Feedback questions, all 1 to 5 (“Not at all” to “Definitely”). The end words are read with the first and last numbers. Pressing the chosen number again clears it: `onChange` gets `null`.

Inside a disabled `fieldset` the steps lock: gray, with the chosen number in a darker gray.

## Props

`legend` · `min` · `max` · `value` · `onChange(n)` · `lowLabel` · `highLabel`.

## Tokens

Uses the chip tokens, and Chip’s locked ones. Each step is 44px tall.

## Accessibility

One radio group named by `legend`. Tab reaches it once; arrow keys, Home and End choose.
