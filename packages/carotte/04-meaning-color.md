# Test and chart color

Meaning tokens say what a color stands for in Major Eye Test. There are two kinds: the test’s own colors, and chart colors.

## The test

| Meaning | Value | Use |
| --- | --- | --- |
| `lens-a`, `lens-a-soft` | `duochrome-red`, `duochrome-red-soft` | Choice A: the left lens ring and its A tag. |
| `lens-b`, `lens-b-soft` | `duochrome-green`, `duochrome-green-soft` | Choice B: the right lens ring and its B tag. |
| `lens-face` | `white` | The face of each lens, white in every theme, so the lens colors never change. |
| `lens-housing` | `gunmetal-700` | The phoropter body. |
| `rx-rim-1`, `rx-rim-2`, `rx-rim-3` | `gold-300`, `gold-500`, `gold-600` | The Rx rim: a 2px conic gradient around the combined result that turns slowly, like light moving around a metal frame. It stands still under reduced motion. |

The lens red and green appear only on the test and on decorative elements such as the favicon. Green appears nowhere else at all; red’s one other job is `feedback-error` (Feedback color). The lenses carry A and B letters and keep their positions, so color is never the only cue.

Field colors are gone. Users rarely read meaning into category colors, so majors and fields no longer carry a color of their own. Charts color their series by order instead. Where the page canvases used a field color, Carotte uses one app-wide color: `rule-accent` gold for the edge under a major’s photo and the rule beside a pull quote, navy for pathway dots and checklist ticks, and navy for every major on the major map, which names the field in its side panel instead.

## Charts

Charts are where Major Eye Test shows most of its color: gauges, meters, line charts, the interest map, the major map and heatmaps. Each job has its own tokens.

### One series: gauges, meters, progress

`viz-ink` (`navy-800`; `navy-400` in dark) is the only color, on a `viz-track` (gray-200) track. No legend. Your own value or top strength takes `viz-highlight` (gold-400), always with a label.

### You against a comparison

You wear the highlight: `viz-highlight` fill with a `viz-highlight-line` outline. The comparison (the typical student, the major’s own shape) is `viz-ink`, or `viz-context` dashed when it is only context.

### Several series: categorical

| Token | Family | Light step | On white | Dark step | On gray-950 | High contrast |
| --- | --- | --- | --- | --- | --- | --- |
| `viz-cat-1` | navy | `navy-600` #4B77B3 | 4.6 | `navy-600` #4B77B3 | 3.5 | `navy-600` |
| `viz-cat-2` | gold | `gold-600` #947006 | 4.6 | `gold-500` #B18B28 | 5.0 | `gold-600` |
| `viz-cat-3` | garnet | `garnet-700` #933861 | 7.0 | `garnet-600` #AF517A | 3.3 | `garnet-700` |
| `viz-cat-4` | slate | `slate-500` #4E99CA | 3.1 | `slate-500` #4E99CA | 5.1 | `navy-600` (repeat, with a second cue) |
| `viz-cat-5` | topaz | `topaz-700` #884D03 | 6.8 | `topaz-500` #C67D35 | 4.9 | `gold-600` (repeat, with a second cue) |
| `viz-cat-6` | amethyst | `amethyst-500` #A37BD0 | 3.3 | `amethyst-500` #A37BD0 | 4.8 | `garnet-700` (repeat, with a second cue) |
| `viz-cat-7` | peridot | `peridot-500` #8A9B37 | 3.1 | `peridot-600` #707F13 | 3.6 | `navy-600` (repeat, with a second cue) |
| `viz-cat-8` | aqua | `aqua-500` #21A4AA | 3.0 | `aqua-500` #21A4AA | 5.3 | `gold-600` (repeat, with a second cue) |

Checked with the colorblind simulator (Machado 2009, protan and deutan):

- Neighbors: ΔE 14.5 for colorblind readers (target 8), 15.2 in full color (floor 15).
- Slots 1–3, every pair: ΔE 12.8 (full color 19.4), so maps and scatter plots may use three series.
- Dark: neighbors ΔE 12.2, slots 1–3 ΔE 9.6; every dark step is 3:1 or more on gray-950.
- Every series is at least ΔE 15 from both lens colors in light mode.

Rules:

- Assign in order, slot 1 first. Never cycle: a ninth series folds into “Other.”
- Color follows the entity, never its rank, and a filter never repaints the series that remain.
- Maps and scatter plots stop at three series (slots 1–3); line and bar charts may use all eight.
- Two series or more get a legend; up to four are also labeled directly.
- Text in a chart is `text-primary`, `text-muted` or `text-soft`, never a series color.
- Charts sit on `surface-card` (`viz-surface`). On clinic gray, four to six of the eight colors fall under 3:1.

### High contrast

Eight colors cannot all reach 4.5:1 on white and still stay apart for colorblind readers. So high contrast uses the first three chart colors only (navy-600, gold-600, garnet-700: 4.6, 4.6 and 7.0:1, and they pass the every-pair check). A fourth series and beyond reuse those three with a second cue: slots 4–6 repeat 1–3 with dashed lines or hatched fills, slots 7–8 repeat 1–2 dotted. Every series is labeled directly, and lines are 3px. Better still, split the chart into small multiples.

### How much: sequential

`viz-seq-1` … `viz-seq-7`: navy 200 to 800 in light, navy 900 to 300 in dark, low to high. Heatmaps and density. Print the value in each cell, in `text-primary` or white, whichever passes.

### Which side of typical: diverging

`viz-div-neg-3` … `viz-div-neg-1` (gold 700, 500, 300), `viz-div-mid` (gray-200), `viz-div-pos-1` … `viz-div-pos-3` (navy 300, 500, 700). In dark the arms run from the midpoint outward toward the lighter steps. In high contrast each arm is one step darker (gold 800, 600, 400; navy 400, 600, 800). Equal steps on each side, a gray midpoint, never a hue at the middle.

### Chart chrome

`viz-grid` and `viz-track` (gray-200), `viz-axis` (gray-400), `viz-context` (gray-500). `viz-focus` (navy-200; navy-900 in dark) is the disc behind the subject of a map, such as the major in the middle of the major map, so it reads as what the map is about. It is not a “you” mark: that stays gold. Gridlines recede; marks are 2px lines, 8px dots and 4px rounded bar ends, with 2px `surface-card` gaps between touching fills.
