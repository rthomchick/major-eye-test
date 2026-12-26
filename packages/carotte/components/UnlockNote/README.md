# UnlockNote

“Combined results unlocked”: the note on Test result after the third test, the one that unlocks combined results on My results (Rick, Dec 18).

## Use

Inside the RxCard, right under its header and above the RxSummary, on the third test's result only, the first time it opens. Not on later visits to that result, and not on later tests. The heading says what happened, one line says why it matters, and the button goes to My results.

UnlockPanel is the band on My results before this, counting down to it.

## Motion

The note is there when the page opens. Once the Rx summary's glints have started (2 × duration-sparkle), the glint beside the heading turns into place, and the button gets the Test complete ring, which swells out twice, and gold glints, once (`celebrate`, on by default). The marquee moments in Motion explain why. Nothing moves under reduced motion or in print, and the note isn't printed.

## Props

`title` (“Combined results unlocked”) · children (“3 tests in. See what holds steady.”) · `action` (“See combined results”) · `href` or `onAction` · `celebrate` (true).

## Tokens

`unlocknote-bg`, `unlocknote-fg`, `unlocknote-border`, `unlocknote-mark` (the gold of the “you” chip: `highlight-tint`, `on-highlight-tint`, `highlight-fill`, `highlight-line`), Button tokens.

## Accessibility

A labelled section with a real heading. The glint is decorative (`aria-hidden`). The button is a link when it has an `href`.

Source: new in Carotte (Dec 18). Test result canvas, Carotte States: Third test, combined results unlocked.
