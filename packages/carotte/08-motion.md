# Motion

Motion in Major Eye Test says one thing: something just changed, and here it is. It is quick, small and never the point. The eye-exam idea of things coming into focus is saved for a few marquee moments (see Marquee moments); everywhere else, motion only helps a reader follow what happened.

Carotte's motion is being built in three steps, decided Dec 18:

1. **The basics**: timing tokens, state changes, things appearing and leaving, page changes and reduced motion.
2. **Data visualization** (decided Dec 18): charts draw in once on first view, marks slide when data changes in place, values on hover or tap appear at once. See Charts below.
3. **Marquee moments** (decided Dec 18): the test's lenses, the results reveal, streak and retirement sparkles, and waiting. See Marquee moments below.

## Tokens

Use these tokens, never a raw number of milliseconds or a curve. They live in tokens.json (the duration and easing families) and as custom properties in carotte-foundations.css.

| Token | Value | Use it for |
| --- | --- | --- |
| `--duration-fast` | 150ms | State changes on a control (hover, press, selected, armed, current); chevrons turning; edge fades on scrolling rows; the lens hover lift |
| `--duration-base` | 250ms | Things appearing in place: menus, popovers, disclosure content, toasts, the sheet scrim, the page cross-fade; the toast and the sheet leaving; a progress bar moving |
| `--duration-slow` | 350ms | Surfaces that travel a long way: the feedback sheet rising from the footer. Chart marks sliding to new values when the data changes in place |
| `--duration-draw` | 500ms | One chart mark drawing in the first time its chart scrolls into view; majors gliding to new places when the map of majors is centered somewhere else |
| `--duration-stagger` | 40ms | The gap between one chart mark and the next as a chart draws in |
| `--duration-turn` | 450ms | Marquee: a new major's lens turning in during the test |
| `--duration-focus` | 600ms | Marquee: results coming into focus from a blur (the words in the gold rim, the interest-code letters) |
| `--duration-sparkle` | 700ms | Marquee: the gold sparkle on a streak of 3 or more, or a retirement (plays once) |
| `--duration-pulse` | 1400ms | One cycle of the pulse on a waiting status line (a loop) |
| `--duration-shimmer` | 1600ms | One sweep of the shimmer across placeholder blocks (a loop) |
| `--duration-rim` | 3500ms | One turn of the Rx rim (a loop) |
| `--ease-standard` | cubic-bezier(.2, 0, 0, 1) | Changes within the page: state colours, chevrons, bars, the page cross-fade, the phone header sliding back |
| `--ease-enter` | cubic-bezier(.2, .8, .2, 1) | Things arriving: menus, popovers, disclosure content, toasts, the sheet |
| `--ease-exit` | cubic-bezier(.4, 0, 1, 1) | Things leaving: a toast fading out, the sheet sinking back into the footer |
| `--ease-linear` | linear | Loops only: the rim, the pulse, the shimmer |

Nothing in the basics takes longer than 350ms, and nothing travels more than 12px except the sheet. Charts take up to about a second to draw in, once.

## Patterns

| Moment | What moves | Timing |
| --- | --- | --- |
| Hover, press, selected, armed, current page | Colour, background, border, underline colour and shadow fade to the new state | fast, standard |
| Keyboard focus | Nothing: the focus ring appears at once | — |
| Lens hover | The lens lifts to 1.012 scale | fast, standard |
| Disclosure (FAQ question, sources, phone field groups, test options) | The chevron turns; the content fades in from 4px above. Height snaps open and shut: it is never animated | chevron fast, standard; content base, enter |
| Menu or popover (phone menu, jump list, info tip) | Fades in and drops 8px from its button | base, enter |
| Map legend | Fades in and rises 8px from its button at the foot of the map | base, enter |
| Closing a menu, popover or disclosure | Nothing: it goes at once (the sheet is the exception: it is big enough that a sudden vanish feels like a glitch) | — |
| Toast | Fades in and rises 12px; fades out and sinks, keeping its words until it has gone | in: base, enter; out: base, exit |
| Feedback sheet | Opens: rises out of the footer while the scrim fades in behind it. Closes (X, Cancel, a click on the page, or Back to the page after sending): sinks back into the footer while the scrim fades out, then goes | open: sheet slow, enter; scrim base, standard. Close: base, exit |
| Progress bar, meters | The fill slides to its new width when the value changes | base, standard |
| Scrolling rows (recent tests, career paths, tabs) | Arrow buttons scroll smoothly; the edge fades come and go | scroll: the browser's; fades: fast, standard |
| Jump to a section (page menu, section menu, footnote) | The page scrolls smoothly to the target | the browser's |
| Header sliding back on scroll up (phones and desktop) | Slides in from above; while scrolling down it leaves in step with the scroll, with no animation of its own | base, standard |
| Page to page | The content cross-fades while the desktop header holds still (the browser's view transitions; a browser without them just loads the page) | base, standard |
| Rx rim on the result summary | Turns once every 3.5s, endlessly | rim, linear |

## Charts

Decided Dec 18. Charts are read, not watched: drawing in shows how a chart is built, once, and then gets out of the way.

**Drawing in.** A chart draws in once, the first time it scrolls into view (once it is mostly in view: 40% of it showing, or enough of it to fill half the screen for tall things like the map, held for 150ms so a quick scroll past doesn't use it up; Rick, Dec 18), not on every visit to that part of the page. Until then its marks wait at their start. Each mark takes duration-draw with ease-enter; marks follow one another duration-stagger apart, in the order a reader reads the chart. Components do this themselves with `useDrawIn()`, which marks the chart `data-draw="wait"` and then `"go"`.

| Chart | How it draws in |
| --- | --- |
| How your picks lean (LeanMeters) | Each bar grows out from the neutral middle line, row by row |
| Fields you showed interest in (FieldDots) | Dots pop in left to right, row by row; past 12, the short bar grows from the left |
| Your fields, test by test (Heatmap) | Cells fade and grow into place test by test, left to right |
| How much you’ve explored (ExploredMeter) | The bar grows from the left |
| Fit bars, Who hires | Bars grow from the left, row by row |
| Interest map | The major’s shape grows out from the middle of the lens and its points pop in; your dashed shape fades in after |
| Salary range | The range grows out from its middle; the median tick pops in halfway; the all-U.S.-jobs line fades in at the end |
| A day in the life (DayTimeline) | A build: the line travels from the first stop to the last at an even pace (160ms a stop); each ring pops in as the line reaches it and its time and words rise in just after. Down the left on phones, across on desktop (Rick, Dec 18) |
| Spectrum | Each marker appears at the middle and travels out to its value, rows 80ms apart (Rick, Dec 18) |
| Will AI take my job (AIExposureTable) | The filled squares pop in left to right, row by row |
| Map of majors | The middle major first; then each relative pops in as its link traces out from the middle, around the ring; then the outer ring; names fade in last |

Not drawn in: key figures, stat callouts and other numbers (they never count up: numbers are there to be read and appear finished with their chart), the interest code and the focus meter (both have their own moment in the results reveal), and the Rx rim (it already turns).

**Data changing in place.** When a chart's data changes while it is on screen (Show all fields on the heatmap, another career tab, the fit bars), marks that stay slide to their new values over duration-slow with ease-standard, and heatmap shades and AI squares fade to their new step. New rows draw in the way the chart did. Numbers change at once.

**Centering the map somewhere else.** Majors that are on both maps glide to their new places and sizes over duration-draw with ease-standard; the selected major glides into the middle. Then links, names and majors that are new to the map draw in as above. Majors that are no longer on the map go at once.

**Values on hover or tap.** The value appears at once and follows the pointer; nothing fades or slides in. The mark under it is outlined (heatmap cells, in `viz-ink`) or ringed (the map's majors), and that highlight fades in over duration-fast.

## Marquee moments

Decided Dec 18. These are the only places motion is allowed to be the point, and they share one feel: the eye exam. Lenses turn like a phoropter being dialed, and things go from blurred to sharp. Firm, with no overshoot or bounce.

| Moment | What moves | Timing |
| --- | --- | --- |
| A new major arrives in a lens (Lens) | Its words turn in from -70° at 0.9 scale and a 4px blur, to rest and sharp, like a lens dialed into place. On the first round both lenses turn in | turn, enter |
| The major it replaces | Dims and turns away (to 40°, blurred) on a copy that can't be clicked; the new one starts a beat later | base, exit |
| Pick feedback: the kept major | Clicks into focus: from 0.97 scale and a slight blur to sharp | base, enter |
| Streak of 3 or more | Four gold glints twinkle around the “Beat 3 majors in a row” badge, once each time the streak grows | sparkle, standard |
| Retirement (5 in a row): the “sparkle pop tart” | The retiring major's badge pops up out of the lens instead of turning away with the rest: it rises to the middle, turns gold, grows and reads “5 in a row / Time for a new major” while gold glints burst around it, then fades. Both new majors turn in after it, about 0.8s later. No toast: the pop is the message, and a screen reader hears “… beat 5 in a row. Time for a new major.” (The interface never says “retired”, Rick, Dec 18.) The lenses stay clickable throughout | pop: 1.6 × sparkle, standard; turn-in waits 1.1 × sparkle |
| Test complete | See my results gets a gold ring that swells out twice and gold glints burst around it, once. The toast just says “Test complete.” and goes on its own | sparkle, exit |
| Results reveal (RxSummary) | The first time it comes into view, the label, headline and sentence come into focus from an 8px blur, a beat apart. Then the gold rim swells out once in a soft glow and starts turning while fourteen gold glints, in three golds and four sizes, twinkle around it, about 50ms to 650ms apart: the Test glints turned up a notch (Rick, Dec 18). On My results the rim's part (swell, glints, turning) waits for the reader's first scroll, then starts at once (`ring="scroll"`, Rick, Dec 18) | focus, enter; then rim, linear; glow 1.4 × sparkle, exit; glints 1.6 × sparkle |
| Results reveal (InterestCode) | The letters rise 14px into focus one at a time, strongest first, 160ms apart; each letter's name and meaning fade in after it | focus, enter; words base, standard |
| Results reveal (FocusMeter) | The current eye comes into focus from a heavy blur to its own level, after the interest-code letters (a 1-test eye stays soft); then its outline appears (Rick, Dec 18) | eye: focus, enter, after 1.5 × focus; outline: base, standard |
| Combined results unlocked (UnlockNote, Test result after the third test) | Once the Rx glints have started, the glint beside “Combined results unlocked” turns into place and See combined results gets the Test complete ring and glints, once. Shown the first time that result opens only (Rick, Dec 18) | glint: sparkle, enter; button: as Test complete; both after 2 × sparkle |
| Waiting on an answer (AskPanel `busy`) | The status line “Looking through this guide…” pulses between full and 45% opacity until the answer arrives | pulse, linear, loops |
| Placeholders (Placeholder) | A soft sweep of the card color crosses each gray block | shimmer, linear, loops |

**The test is never held up.** Each lens stays a live button through all of its motion, and a new pick replaces whatever is still moving. Someone who picks fast sees the test keep up with them; nothing waits for an animation to finish. The lens works out what changed on its own (a new name turns in, a higher count clicks), so a pick made with the A or B key gets the same motion as a click.

**Once per visit.** The results reveal plays the first time the results come into view, like the charts, and not again when the reader scrolls back. On My results, where the box is in view on arrival, the rim's part (swell, glints, turning) waits for the reader's first scroll.

**Reduced motion.** None of these play: the new major is simply in the lens, the results are simply there, nothing sparkles, and the waiting line and placeholders hold still. The words say what the motion would have shown (the badge counts the streak; a screen-reader status line says when a major retires).

## Rules

- **One job per motion.** Motion shows where something came from, what changed or that the app heard you. If it does none of those, leave it out.
- **Enter gently, leave fast.** Things arrive with ease-enter; they leave at once, or with ease-exit over a shorter time than they took to arrive (the toast and the sheet both leave over base; the sheet took slow to arrive).
- **Move little.** Fades and short shifts (4px for revealed content, 8px for menus and popovers, 12px for toasts). Only the sheet travels a long way. Marquee moments may turn and blur, never more.
- **Never animate layout.** No height, width or position animation of content that pushes other content around; it snaps. Chart marks are the exception, because the mark is the content.
- **Never animate colour to draw attention.** Colour changes only when a state changes, and only over fast. The gold sparkle is the one exception, and it only marks something the reader did: a streak, a finished test, their results, unlocking combined results.
- **Nothing moves by itself** unless the reader did something, except the Rx rim, the loading pulse and shimmer, and a chart or the results reveal playing once on first view.
- **Pinning doesn't move.** When the section menu or breadcrumb pins, nothing slides or fades (decided Dec 8).
- **Static boards stay still.** State boards on the canvases, and the component cards, show the finished state: a page drawn whole in a frame that doesn't scroll gets `data-draw="still"`, so charts, timelines and the results reveal appear finished and nothing waits for a scroll (Rick, Dec 18). The Rx rim still turns there, and a one-off moment that plays when it appears (a streak, Test complete, Combined results unlocked) still plays once on load. Motion that waits to be seen plays in the prototypes, where the page scrolls like the app. The Motion card opts out with `data-carotte-motion="always"` so its Play buttons work. In print, charts appear finished.
- **Never hold up the test.** No motion delays a pick or disables a lens.
- **Use the tokens.** A component never sets its own milliseconds or curve.

## Reduced motion

When the reader asks for reduced motion, **everything is off** (decided Dec 18): no transitions, no animations, no smooth scrolling, no page cross-fade, and the Rx rim stops. Things appear in their final state at once.

Carotte does this in one rule at the end of bundle.css, so a component doesn't have to remember. Charts don't wait to draw in: `useDrawIn()` sets nothing, so they appear finished, and the map recenters at once. Script motion is the exception: a script that scrolls or animates checks `matchMedia('(prefers-reduced-motion: reduce)')` and jumps straight to the end when it matches (see RecentTests and the scrolling rows).

## Roadmap

All three steps are decided. New motion joins one of them: a new chart follows Charts, a new signature moment needs the same case as the marquee moments (one job, the eye-exam feel, never holding anything up, off with reduced motion).
