# DayTimeline

A day in the life: times down the left and a line of rings.

## Use

Under “A day in the life”. It shows a student’s day only. Five stops is typical. It lies across from 861px and runs down the left on phones and small tablets.

## Motion

Builds in once, the first time it scrolls into view (Rick, Dec 18): the line travels from the first stop to the last at an even pace, one step (4 × duration-stagger, 160ms) per stop, down the left or across. Each ring pops in as the line reaches it (duration-base, ease-enter), and its time, title and text rise 6px into place just after (duration-slow, ease-enter). About a second for five stops. Reduced motion and print: appears finished.

## Props

`title` · `note` · `items` [{ time, title, text }] · `layout` vertical | horizontal (leave it out in the app: the screen decides).

## Tokens

`day-line`, `day-dot`, `day-dot-fill`.

Source: Major canvas (What it’s like).
