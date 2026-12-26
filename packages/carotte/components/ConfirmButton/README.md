# ConfirmButton

A text button that needs two presses for anything that can’t be undone.

## Use

Cancel test (“Press again to discard your 11 picks”) and Delete all my tests (“Press again to delete all 12 tests”). The first press arms it: the label changes, turns `confirm-armed-fg` (error red) and gains the × icon. The second press confirms. It disarms after four seconds or when focus leaves. Deleting all tests then lands on Home with a toast.

## Props

`label` · `armedLabel` · `onConfirm` · `armed`, `onArmedChange` to control it · `timeout` (ms, 0 to stay armed).

## Tokens

`button-text-fg`, `button-text-fg-hover`, `confirm-armed-fg`. The label change is announced.
