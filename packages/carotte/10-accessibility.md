# Accessibility

The audience is every high school and community college student, on any device, Chromebooks included. Hold these floors.

## Floors

- Text: at least 4.5:1 on its surface. Large text (24px and up, or bold 19px and up) and marks that carry meaning: at least 3:1. The high-contrast theme raises these to 7:1 and 4.5:1.
- Tap targets: at least `tap-min` (44px) in both directions, except links inside a sentence or a source list. A small link or mark can keep its look and get a larger area to press.
- Focus: the `focus-ring` on every interactive element, never removed.
- Color is never the only cue.
- Body text is never under 14px. One exception (Rick, Dec 19): the lens description is 13px on phone lenses under 194px across.
- Reduced motion turns all motion off: no transitions, animations, smooth scrolling or page cross-fade, the Rx rim stops, and charts appear finished instead of drawing in (Motion).

## Keyboard and screen readers

- A group with one answer (the 1 to 5 scales, radio chips) is one Tab stop. Arrow keys choose, and pressing the chosen answer again clears it.
- The fields chart is one Tab stop too. Arrow keys move between boxes, and each shows its count.
- The college map repeats the college list, so it's one labeled picture. Moving through the list lights up each dot.
- Estimates are read as steps (“5 out of 5”, “Somewhat toward Outdoors”), never as percentages.
- When the feedback form gives way to a closing message, focus moves to the message.

## Contrast

Every color pairing Carotte approves, in light and dark, is listed with its ratio in Color rules, under Approved pairings. The build checks them all.

## Known gaps

- `lens-a` and `lens-b` are a red and a green of similar lightness. They rely on the A and B letters and on position.
- `lens-a` shares its hue with `feedback-error`. Error red is a step darker and always carries an × icon; on the test, only a destructive confirm uses it.
- Four chart colors sit at 3.0–3.3:1 on white (slate, amethyst, peridot, aqua). Keep their marks at full size.
- In high contrast, charts use three colors at most; further series repeat them with dashes, dots or hatching and are labeled directly.
- There is no dark high-contrast theme yet. High contrast is built on light.
- In dark mode the lean meters’ gray bars (`lean-rest`) sit at 2.9:1 on their track. Each bar has its percentage beside it.
- Pathway lines (`path-line`) are decorative and sit under 3:1; the dots and the order of the steps carry the meaning.
- Heatmap steps run light to dark in light mode and dark to light in dark mode, so “more” is always the color that stands out. Copy says “Stronger color”, not “Darker”. In high contrast each cell gets a hairline edge.
- The interest map is an image with a text label; the same facts are in FitBars. In the majors map each major is a button, and its side panel gives the facts as text. Neither chart stands alone.
