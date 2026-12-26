# FocusMeter

How sharp the read is: a blurred eye for one test, a softer one for 2–3 tests, a sharp one for 4 or more.

## Use

Sits under the interest code. `level` 1, 2 or 3 outlines the current step. The message starts with a bold word (Early read, Getting clearer, Sharp read) and says what to do next.

## Motion

Part of the results reveal (Dec 18): the first time the meter comes into view, the current eye comes into focus from a heavy blur to its own level, after the interest-code letters. A 1-test eye stays soft, because that is the point. Then its outline appears. Off under reduced motion and in print.

## Props

`level` 1 | 2 | 3 · children (the message).

## Tokens

`focus-bg`, `focus-on`.

## Accessibility

The eyes are decorative (`aria-hidden`); the message carries the meaning. The blur is a filter on the icon only, so text stays sharp.

Source: Test result canvas and My results canvas (`.focus-meter`).
