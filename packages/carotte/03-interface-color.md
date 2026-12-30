# Interface color

Atelier: a quiet exam room in clinic gray, with midnight navy for anything you can act on and antique gold, used sparingly, for the hardware and for whatever is yours. Text stays eye-chart black.

## Palette

The palette holds raw values with no meaning. Every family is a 50–950 scale with even steps in OKLCH lightness, so the same step gives about the same contrast in every family: step 600 is about 4.5:1 on white, step 700 about 6:1 on clinic gray.

| Family | Job | Steps |
| --- | --- | --- |
| `gray` | Clinic gray, the anchor. Step 100 is the exam-room page. | `gray-50` … `gray-950` |
| `navy` | Midnight navy, the primary: actions, links, data. | `navy-50` … `navy-950` |
| `gold` | Antique gold, the secondary: hardware and anything that marks you. | `gold-50` … `gold-950` |
| `red` | Error red, on the hue of duochrome red. Errors and destructive confirms only. | `red-50` … `red-950` |
| `amber` | Signal orange. Step 500 fills warning signs; never text. | `amber-50` … `amber-950` |
| `garnet`, `slate`, `topaz`, `amethyst`, `peridot`, `aqua` | Chart families only, reached through `viz-cat-…` | `-50` … `-950` |
| `white`, `black` | Chart white and eye-chart black | single |
| `duochrome-red`, `duochrome-green` (and `-soft`) | The test’s two lenses, reached only through `lens-…` | single |
| `gunmetal-500` … `gunmetal-900` | The phoropter | four steps |

`gray-975` is an extra step below 950, used only for the dark-theme page.

Pages and components never use a palette token directly. They use roles, below, and meanings (Test and chart color).

## Themes

Carotte has three themes. Light is the default. Dark and high contrast are their own mappings, not light inverted or darkened: each role points to a step chosen for that theme. Set one with `data-theme="dark"` or `data-theme="high-contrast"` on `<html>`.

| Theme | Built for | Floors |
| --- | --- | --- |
| Light | Everyone, by default | Text 4.5:1, borders, focus and marks 3:1 |
| Dark | Night use and people who prefer it | Text 4.5:1, borders, focus and marks 3:1 |
| High contrast | Low vision, glare, cheap screens, and anyone whose device asks for more contrast | Text 7:1, borders, focus and marks 4.5:1 |

High contrast starts from light and changes what makes things hard to see: the page turns white (cards are set apart by `rule-default` borders, now 6.5:1, instead of by the gray room), secondary text goes near-black, every border and control outline darkens, buttons and links take the darkest navy, and focus rings turn black. Gold and the lenses keep their colors, since their shapes and labels already carry them. Follow the device with `matchMedia('(prefers-contrast: more)')`.

In high contrast, also: keep 2px `rule-default` borders on cards and panels, give the warning triangle a 2px black outline, and draw focus rings at 4px.

## Surfaces

| Role | Light | Dark | High contrast | Use |
| --- | --- | --- | --- | --- |
| `surface-page` | `gray-100` | `gray-975` | `white` | Page background on every page: the exam room. |
| `surface-card` | `white` | `gray-950` | `white` | Cards, lens faces, the header, footer and sheets. Charts sit here. |
| `surface-quiet` | `gray-50` | `gray-900` | `gray-50` | Quiet panels inside a card; hover fill of secondary buttons. |
| `surface-track` | `gray-200` | `gray-800` | `gray-200` | Empty part of meters, gauges and progress bars. |
| `surface-selected` | `navy-50` | `navy-950` | `navy-50` | Fill of a selected chip, row or option. Pair with rule-strong. |
| `surface-inverse` | `gunmetal-700` | `gunmetal-700` | `gunmetal-700` | Phoropter housing and dark tooltips. |

## Text

| Role | Light | Dark | High contrast | Use |
| --- | --- | --- | --- | --- |
| `text-primary` | `black` | `gray-50` | `black` | Headings and body copy on page, card and quiet surfaces. |
| `text-muted` | `gray-800` | `gray-300` | `gray-900` | Secondary text: counts, values, helper lines. |
| `text-soft` | `gray-700` | `gray-400` | `gray-800` | Tertiary text: breadcrumb separators, captions, axis labels. |
| `text-disabled` | `gray-500` | `gray-600` | `gray-700` | Disabled labels. Exempt from contrast minimums; never the only cue. |
| `text-on-inverse` | `white` | `white` | `white` | Text and icons on surface-inverse. |
| `text-link` | `navy-800` | `navy-300` | `navy-900` | Inline links, underlined. Nav links stay text-primary. |
| `text-link-hover` | `navy-950` | `navy-200` | `navy-950` | Link on hover. |

Links are `text-link`, underlined with a 3px offset. Navigation links are `text-primary`; the current page gets a 3px `rule-strong` underline.

## Rules and borders

| Role | Light | Dark | High contrast | Use |
| --- | --- | --- | --- | --- |
| `rule-default` | `gray-300` | `gray-700` | `gray-700` | Card edges and list dividers. Decorative: under 3:1. |
| `rule-quiet` | `gray-200` | `gray-800` | `gray-600` | Dividers inside a card. |
| `rule-control` | `gray-600` | `gray-500` | `gray-900` | Borders of inputs, checkboxes and unselected chips: 3:1 or more. |
| `rule-strong` | `navy-900` | `navy-300` | `navy-950` | Secondary button borders, selected marks, the current-page underline. |
| `rule-accent` | `gold-400` | `gold-500` | `gold-700` | The gold hairline under the global header. Hardware only. |

Anything a person must find to use (an input, a checkbox, an unselected chip) is outlined in `rule-control` or `rule-strong`, never `rule-default`, which is under 3:1.

## Actions

| Role | Light | Dark | High contrast | Use |
| --- | --- | --- | --- | --- |
| `action-primary` | `navy-900` | `navy-300` | `navy-950` | Primary button fill, badges, the Latest pill. |
| `action-primary-hover` | `navy-800` | `navy-200` | `navy-900` | Primary button on hover. |
| `action-primary-pressed` | `navy-950` | `navy-400` | `black` | Primary button while pressed. |
| `action-primary-disabled` | `gray-300` | `gray-800` | `gray-200` | Primary button when disabled. |
| `action-secondary` | `white` | `gray-950` | `white` | Secondary button fill, with a rule-strong border. |
| `action-secondary-hover` | `gray-50` | `gray-900` | `gray-50` | Secondary button on hover. |
| `on-action-primary` | `white` | `navy-950` | `white` | Label and icon on action-primary, hover and pressed. |
| `on-action-disabled` | `gray-700` | `gray-400` | `gray-800` | Label on a disabled button. |
| `on-action-secondary` | `navy-900` | `navy-200` | `navy-950` | Label of a secondary button. |

| State | Primary button | Secondary button |
| --- | --- | --- |
| Default | `action-primary` fill, `on-action-primary` label | `action-secondary` fill, `on-action-secondary` label, 2px `rule-strong` border |
| Hover | `action-primary-hover` | `action-secondary-hover` |
| Pressed | `action-primary-pressed` | `surface-selected` |
| Focus | 3px `focus-ring`, 3px offset (4px in high contrast) | 3px `focus-ring`, 3px offset (4px in high contrast) |
| Disabled | `action-primary-disabled` fill, `on-action-disabled` label | `rule-default` border, `on-action-disabled` label |
| Selected (chips, scale steps, segments) | `chip-selected-bg` fill (`action-primary`), `chip-selected-fg` label | not used |

## Focus

| Role | Light | Dark | High contrast | Use |
| --- | --- | --- | --- | --- |
| `focus-ring` | `navy-700` | `navy-300` | `black` | Focus ring on every surface but the phoropter: 3px solid, 3px offset. |
| `focus-ring-inverse` | `white` | `white` | `white` | Focus ring on surface-inverse: 4px solid, 4px offset. |

## Highlight: what marks you

| Role | Light | Dark | High contrast | Use |
| --- | --- | --- | --- | --- |
| `highlight-fill` | `gold-400` | `gold-400` | `gold-400` | Marks you: your strength, your top match, your shape on a chart. Fill only, always labeled. |
| `highlight-line` | `gold-600` | `gold-300` | `gold-800` | Lines and outlines that mark you, such as your dashed outline on the radar. |
| `highlight-tint` | `gold-100` | `gold-900` | `gold-100` | Fill of the “you” chip. |
| `on-highlight-tint` | `gold-900` | `gold-100` | `gold-900` | Text on highlight-tint. Give the chip a 1px highlight-fill border on light surfaces. |

Gold has two jobs and no others. As hardware it is the hairline under the header (`rule-accent`, `shadow-header`) and the Rx rim. As highlight it marks you: the “you” chip, your top strength, your shape on a chart. It never fills a button, a large area or text.
