# GetReadyHero

The top of Get ready: how you get into the major in one sentence, what to do on the selected route, and what colleges look for.

## Use

First block of Get ready. The answer is one or two short sentences on how students get into the major (open major, apply after the first year, audition, portfolio). The summary says what to do on the route the student selected, High school or Community college. End with “Varies by college” and where to check. The card is headed “What colleges look for” and lists only what colleges say they look for or require when they admit students, each with a source: a short title, one line and a numbered source marker (`cite`).

This is the canvas’s default layout, “Answer first”. The canvas also has two alternatives behind a tweak (“Summary + how you get in” and “Original card”); they are not components.

## Props

`major` (lowercase, as it reads in a sentence) · `answer`, `answerCite` · `summary`, `summaryCite` · `check`, `checkCite` · `traits` [{ title, text, cite }] · `onCite(n)`.

## Tokens

`ready-card-bg`, `ready-rule`, `ready-bullet`.

Source: Major canvas (Get ready, `.hx-b`).
