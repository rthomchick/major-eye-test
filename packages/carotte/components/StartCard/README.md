# StartCard

The test a student is about to start, in one line, with Adjust to open the options.

## Use

On Home, between the lede and Start the test. The label reads **Your test** on a first visit or with a counselor's preset link, and **Same as last time** once a test is saved, so a returning student can tap Start once. Adjust turns into Done while TestOptions is open below it; pass the options' `id` as `controls`.

The summary follows one pattern: rounds (or "Until you're done"), then "all 290 majors", "1 field (28 majors)" or "5 fields (136 majors)".

Under 600px wide its padding, type and Adjust button shrink to phone size.

## Props

`label` · `summary` · `open` · `onToggle(open)` · `controls` (id of the options panel).

## Tokens

`startcard-bg`, `startcard-label`. The button is a secondary Button.

Source: Home canvas (First visit, Returning, Adjust open).
