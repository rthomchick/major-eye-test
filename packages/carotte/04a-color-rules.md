# Color rules

How Carotte’s color stays accessible and consistent, who may change it, and how it ships.

## Accessibility

- Body text is 4.5:1 or more on its surface in light and dark, and 7:1 or more in high contrast.
- Large text (24px, or 18.5px bold), icons, control borders, focus rings and chart marks are 3:1 or more, and 4.5:1 or more in high contrast (the warning triangle’s fill is the one exception; its black outline carries the boundary).
- Color is never the only signal. Feedback has icons and words, lenses have letters, chart series have legends or labels, and selected states change their border as well as their fill.
- Colors that must be told apart differ in lightness, not hue alone.
- Dark and high contrast use their own steps, checked against their own surfaces.
- Reduced motion stops the Rx rim.

## Approved pairings

Every pairing below is checked in all three themes by the build. The minimum is for light and dark, then for high contrast. Pair a token with a surface that is not listed only after checking it.

| Foreground | Background | Kind | Minimum | Light | Dark | High contrast |
| --- | --- | --- | --- | --- | --- | --- |
| `text-primary` | `surface-page` | text | 4.5 / 7 | 17.9 | 16.6 | 21.0 |
| `text-primary` | `surface-card` | text | 4.5 / 7 | 21.0 | 14.9 | 21.0 |
| `text-primary` | `surface-quiet` | text | 4.5 / 7 | 19.6 | 11.7 | 19.6 |
| `text-muted` | `surface-page` | text | 4.5 / 7 | 7.8 | 10.6 | 12.6 |
| `text-muted` | `surface-card` | text | 4.5 / 7 | 9.2 | 9.5 | 12.6 |
| `text-muted` | `surface-quiet` | text | 4.5 / 7 | 8.6 | 7.5 | 11.7 |
| `text-soft` | `surface-page` | text | 4.5 / 7 | 5.6 | 7.9 | 9.2 |
| `text-soft` | `surface-card` | text | 4.5 / 7 | 6.5 | 7.1 | 9.2 |
| `text-soft` | `surface-quiet` | text | 4.5 / 7 | 6.1 | 5.6 | 8.6 |
| `text-link` | `surface-page` | text | 4.5 / 7 | 7.9 | 10.6 | 12.8 |
| `text-link` | `surface-card` | text | 4.5 / 7 | 9.2 | 9.5 | 12.8 |
| `text-link` | `surface-quiet` | text | 4.5 / 7 | 8.6 | 7.5 | 11.9 |
| `text-on-inverse` | `surface-inverse` | text | 4.5 / 7 | 13.8 | 13.8 | 13.8 |
| `text-link-hover` | `surface-card` | text | 4.5 / 7 | 16.0 | 11.9 | 16.0 |
| `on-action-primary` | `action-primary` | text | 4.5 / 7 | 12.8 | 9.5 | 16.0 |
| `on-action-primary` | `action-primary-hover` | text | 4.5 / 7 | 9.2 | 11.9 | 12.8 |
| `on-action-primary` | `action-primary-pressed` | text | 4.5 / 7 | 16.0 | 7.1 | 21.0 |
| `on-action-secondary` | `action-secondary` | text | 4.5 / 7 | 12.8 | 11.9 | 16.0 |
| `on-action-secondary` | `action-secondary-hover` | text | 4.5 / 7 | 11.9 | 9.3 | 14.9 |
| `text-primary` | `surface-selected` | text | 4.5 / 7 | 19.5 | 14.9 | 19.5 |
| `rule-control` | `surface-page` | boundary | 3 / 4.5 | 3.9 | 5.7 | 12.6 |
| `rule-strong` | `surface-page` | boundary | 3 / 4.5 | 10.9 | 10.6 | 16.0 |
| `focus-ring` | `surface-page` | boundary | 3 / 4.5 | 5.6 | 10.6 | 21.0 |
| `action-primary` | `surface-page` | boundary | 3 / 4.5 | 10.9 | 10.6 | 16.0 |
| `rule-control` | `surface-card` | boundary | 3 / 4.5 | 4.5 | 5.1 | 12.6 |
| `rule-strong` | `surface-card` | boundary | 3 / 4.5 | 12.8 | 9.5 | 16.0 |
| `focus-ring` | `surface-card` | boundary | 3 / 4.5 | 6.6 | 9.5 | 21.0 |
| `action-primary` | `surface-card` | boundary | 3 / 4.5 | 12.8 | 9.5 | 16.0 |
| `focus-ring-inverse` | `surface-inverse` | boundary | 3 / 4.5 | 13.8 | 13.8 | 13.8 |
| `focus-ring` | `surface-selected` | boundary | 3 / 4.5 | 6.1 | 9.5 | 19.5 |
| `feedback-error` | `surface-page` | text | 4.5 / 7 | 6.2 | 7.4 | 10.0 |
| `feedback-error` | `surface-card` | text | 4.5 / 7 | 7.2 | 6.6 | 10.0 |
| `feedback-error` | `feedback-error-tint` | text | 4.5 / 7 | 6.7 | 6.9 | 9.3 |
| `feedback-success` | `surface-page` | text | 4.5 / 7 | 7.9 | 10.6 | 12.8 |
| `feedback-success` | `surface-card` | text | 4.5 / 7 | 9.2 | 9.5 | 12.8 |
| `feedback-success` | `feedback-success-tint` | text | 4.5 / 7 | 8.6 | 9.5 | 11.9 |
| `feedback-info` | `feedback-info-tint` | text | 4.5 / 7 | 11.7 | 9.3 | 14.9 |
| `text-primary` | `feedback-error-tint` | text | 4.5 / 7 | 19.5 | 15.4 | 19.5 |
| `text-primary` | `feedback-success-tint` | text | 4.5 / 7 | 19.5 | 14.9 | 19.5 |
| `text-primary` | `feedback-info-tint` | text | 4.5 / 7 | 19.6 | 11.7 | 19.6 |
| `feedback-warning-fill` | `surface-card` | graphic | 3 / 3 | 3.3 | 4.8 | 3.3 |
| `feedback-warning-mark` | `feedback-warning-fill` | graphic | 3 / 4.5 | 6.4 | 6.4 | 6.4 |
| `on-highlight-tint` | `highlight-tint` | text | 4.5 / 7 | 10.8 | 10.8 | 10.8 |
| `highlight-line` | `surface-card` | graphic | 3 / 4.5 | 4.6 | 9.4 | 9.2 |
| `viz-ink` | `surface-card` | graphic | 3 / 4.5 | 9.2 | 7.1 | 12.8 |
| `viz-highlight-line` | `surface-card` | graphic | 3 / 4.5 | 4.6 | 9.4 | 9.2 |
| `lens-a` | `lens-face` | graphic | 3 / 4.5 | 4.7 | 4.7 | 4.7 |
| `lens-b` | `lens-face` | graphic | 3 / 4.5 | 6.3 | 6.3 | 6.3 |

Every chart color clears 3:1 on `surface-card` in light and dark, so any of them can be a 2px line or an 8px dot; four sit close to the line on white (slate, amethyst, peridot and aqua, 3.0–3.3:1), so never make their marks thinner. `highlight-fill` and `viz-highlight` always come with a label or an outline in their `-line` partner; `feedback-warning-fill` is never text.

## Governance

- **Source of truth.** `build/tokens/*.tokens.json` (DTCG). Change colors there, run the build, and publish `tokens.json` and `build/dist/carotte.css` with it. A color edited on this page changes only `tokens.json`: copy the change into `build/tokens` before the next build, or the build will overwrite it.
- **Layers.** Pages use roles and meanings, never palette steps. Components use component tokens (`button-…`, `chip-…`, `lens-…`, `rxsum-…`, `mmap-…` and so on; 245 in all), kept in `build/tokens/components.tokens.json`; each points at a role, so it follows every theme. A new component adds its tokens there.
- **Adding a color.** Use an existing palette step if one works. A new role needs a new job, a value in every theme, and a row in Approved pairings. A new chart color means re-running the colorblind check on the whole categorical order.
- **Reserved colors.** The duochrome red and green: lens tokens only (plus error red’s family), on the test and on decorative elements such as the favicon. Gold: hardware and “you” only. Feedback colors: never in charts. Chart colors: never feedback.
- **Versioning.** `tokens.json` `version` counts releases. Renaming or removing a token is a breaking release; adding one, or changing a value within its role, is not.

### Renamed and removed in version 2

| Was | Now |
| --- | --- |
| `text` | `text-primary` |
| `rule` | `rule-default` (`rule-control` for inputs and chips) |
| `action`, `action-hover`, `on-action` | `action-primary`, `action-primary-hover`, `on-action-primary` |
| `focus`, `focus-on-inverse`, `focus-form` | `focus-ring`, `focus-ring-inverse`, `focus-ring` |
| `accent`, `accent-soft` | `text-link` or `viz-ink` by use; `surface-selected` |
| `positive`, `positive-soft` | `feedback-success`, `feedback-success-tint` |
| `caution` | `feedback-warning-fill`, with `text-primary` words |
| `negative`, `negative-soft` | `feedback-error`, `feedback-error-tint` for errors; `text-primary` with a minus sign for falling figures |
| `meter-fill`, `meter-rest` | `viz-ink`, `viz-context` |
| `rx-ring-1` … `rx-ring-4` | `rx-rim-1` … `rx-rim-3` |
| `field-…` (all ten fields) | removed: charts color by series order |
| palette `red-50/500/700`, `green-…`, `teal-…`, `orange`, `ochre`, `brown`, `olive`, `grass`, `blue`, `indigo`, `purple`, `magenta`, `rust`, `gray-150` | removed; the lens values live on as `duochrome-…` |

## Delivery

| File | What | Made by |
| --- | --- | --- |
| `build/tokens/palette.tokens.json` | Palette, DTCG | the source |
| `build/tokens/roles.light.tokens.json`, `roles.dark.tokens.json`, `roles.high-contrast.tokens.json` | Roles per theme, DTCG references into the palette | the source |
| `build/tokens/meanings.light.tokens.json`, `meanings.dark.tokens.json`, `meanings.high-contrast.tokens.json` | Meanings per theme | the source |
| `build/tokens/components.tokens.json` | Component tokens, one value each, pointing at roles | the source |
| `build/style-dictionary.config.mjs` | Builds the CSS with Style Dictionary 5.8.0 | |
| `build/dist/carotte.css` | CSS custom properties: palette and light in `:root, [data-theme="light"]`, then `[data-theme="dark"]` and `[data-theme="high-contrast"]`, roles as `var()` references | the config |
| `build/to-carotte.mjs` | Writes the `color` family of `tokens.json` for this page | |
| `tokens.json` | This page’s tokens | `to-carotte.mjs` |

To build: in a folder with `style-dictionary@5.8.0` installed, run `node build/style-dictionary.config.mjs`, then `node build/to-carotte.mjs`.

In code, load `carotte.css` and set the theme on the root: `<html data-theme="dark">`. To follow the device, set `data-theme` from `matchMedia('(prefers-contrast: more)')` first, then `matchMedia('(prefers-color-scheme: dark)')`. Let a person override both.

In Figma (the Figma step), the same files become three variable collections: Palette (one mode, hidden from publishing), Roles and Meanings (Light, Dark and High contrast modes). A token’s Figma name is its group, a slash and the rest: `surface/page`, `viz/cat-1`, `navy/800`.
