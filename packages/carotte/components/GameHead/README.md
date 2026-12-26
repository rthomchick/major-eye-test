# GameHead

The top of the test: wordmark, round count and progress bar.

## Use

Replaces the global header during a test. “Round 12 of 25”, or “Round 12” when the student chose Until done (phones show “of ∞”). On phones the wordmark drops and the round count and hint share one row. The bar fills with `progress-fill` and counts picks made, as the app does: empty in round 1, one pick short of full in the last round. It is the test’s one-series chart.

## Props

`round` · `total` (0 for until done) · `hint` · `layout` desktop | phone (leave it out in the app: the screen decides).

## Tokens

`progress-track`, `progress-fill`.
