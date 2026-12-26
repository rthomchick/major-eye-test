# InterestCode

The three letters of an interest code, strongest first, each with its name and what it means.

## Use

- On Test result: the three letters and their glosses. A letter that is a toss-up shows in `icode-tossup` with “(toss-up)” after its name, so it never depends on color.
- On My results: add `detail` (“Top 3 in 11 of 12 tests”) and `stable` for a letter that was in the top three in at least three out of four tests, with at least three tests taken, and isn’t a toss-up now. After exactly three tests, that means all three.
- Give `info` to add an InfoTip that explains interest codes.
- Fewer than three letters is fine (an early read can have two).

The three columns share rows (letter, name, meaning, how often, badge), so they line up even when one column runs longer. A toss-up reads on the name line, “Artistic (toss-up)”; when it doesn't fit beside its name, as on most phones, it goes on the line below, and the three names stay level (Dec 24).

## Props

`letters` [{ letter, name, gloss, detail, stable, tossUp }] · `intro` · `info`. · `infoOpen`, `onInfoOpenChange(open)` (to control the note, for example to show it open)

## Motion

Results reveal (Motion step 3): the first time it comes into view, the letters rise 14px into focus from a blur one at a time, strongest first (duration-focus, 160ms apart, starting halfway through the summary's reveal), and each letter's name and meaning fade in after it. It plays once per visit. Reduced motion: the letters are simply there.

## Tokens

`icode-letter`, `icode-tossup`, plus Badge and InfoTip tokens.

Source: Test result canvas (`.ic-letters`), My results canvas (`.st`, `.stab`, `.toss`).
