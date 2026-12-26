# AskPanel

Ask about a major: a question box on the dark panel, with suggested questions.

## Use

After the map in Keep exploring. Three suggested questions, written the way a student would ask. Answers render below the panel.

While an answer is on its way, set `busy`: a status line, “Looking through this guide…”, appears under the question box and the panel is marked `aria-busy`. Give the answer a Placeholder below the panel if it has a known shape.

## Props

`major` · `suggestions` · `onAsk(question)` · `busy` · `busyText` (default “Looking through this guide…”).

## Motion

The busy line pulses between full and 45% opacity, one cycle every duration-pulse (1.4s), ease-linear, until the answer arrives. Under reduced motion it holds still. See Motion.

## Tokens

`ask-bg`, `ask-fg`, `ask-sub`, `ask-input-bg`, `ask-button-bg`, `ask-button-fg`, `ask-suggest-border`.

Source: Major canvas (Keep exploring, `.ask`).
