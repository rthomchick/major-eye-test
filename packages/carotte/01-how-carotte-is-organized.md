# How Carotte is organized

## Three layers of color

| Layer | Names look like | What it holds | Who may use it |
| --- | --- | --- | --- |
| Palette | `gray-300`, `navy-800`, `white` | Raw values with no meaning attached | Only other tokens |
| Roles | `surface-card`, `text-muted`, `action-primary`, `feedback-error` | What a color is for in the interface | Pages and components |
| Meanings | `lens-a`, `rx-rim-2`, `viz-cat-1` | What a color stands for in Major Eye Test: the test, and charts | Pages and components |

A role or meaning token points at a palette token, once per theme. To change a color, change the palette value or repoint the role; never edit a page.

Chart colors are picked by series order (`viz-cat-1` first), never by field or by rank. Fields of study have no colors of their own.

Component tokens are the fourth layer: `button-primary-bg`, `chip-selected-bg`, `lens-ring-a` and so on. Each points at one role (a few lens tokens point at the palette, because the lens face is white in every theme), so components follow light, dark and high contrast without their own theme values.

## Components

Components are React components styled by plain CSS classes (`ct-…`) on Carotte tokens: `components/bundle.js` (assigns `window.Carotte`), `components/carotte.mjs` (the same components as a module, for Astro), `components/bundle.css`, types in `components/index.d.ts`, sources in `components/src`. Claude Code can use the React directly or port the markup and CSS to another stack.

| Group | Components |
| --- | --- |
| Actions | Button, Link, IconButton, Chip, ChipGroup, SegmentedControl, TextField, Select, Checkbox, RatingScale |
| Navigation | Wordmark, GlobalHeader, Breadcrumb, SectionNav, FeedbackBar |
| Feedback | Toast, InlineMessage, FieldError, ConfirmButton, FeedbackSheet, Placeholder |
| Home | EyeChart, StartCard, TestOptions |
| Guide | PageToc, Question, Prose, Screenshot |
| Browse | CardRow, PickCard, PickTestCard, FieldGroup, JumpMenu, TestPromo |
| Test | GameHead, GameNote, Lens, Phoropter |
| Results | Badge, InfoTip, RxCard, RxSection, RxSummary, InterestCode, FocusMeter, LeanMeters, CodeStrip, PickList, FieldDots, GuideCard, TestCard, RecentTests, ExploredMeter, Heatmap, Handout, UnlockPanel, UnlockNote |
| Major content | Cite, MajorBanner, PullQuote, VideoFrame, QuickFacts, TagCard, Spectrum, DayTimeline, FitBars, InterestMap, FitList, KeyFigures, SalaryRange, WhoHires, CareerPaths, AIExposureTable, Pathway, StatCallout, ShareBand, GetReadyHero, Checklist, SchoolList, MajorMap, AskPanel, SourceList |

The nine page canvases are the page templates, the tier above the components.

Type, spacing, radius, shadow, border, size, breakpoint, z-index, duration and easing are single-layer scales. Shadows that draw a rule have a light and a dark value.

## Naming

Names are lowercase words joined by hyphens. The first word is the group.

| Carotte token | CSS variable | Figma variable |
| --- | --- | --- |
| `surface-card` | `--surface-card` | `surface/card` |
| `viz-cat-1` | `--viz-cat-1` | `viz/cat-1` |
| `radius-md` | `--radius-md` | `radius/md` |
| family `display` | `--font-display` | text styles in the Display group |

In Figma, keep three variable collections that match the layers: Palette (one mode), Roles and Meanings (Light, Dark and High contrast modes). Hide Palette from pickers so designs can only choose roles and meanings.

## Names the page canvases used

The page canvases were written with an earlier set of CSS variables. Replace them as follows.

| Canvas variable | Carotte token |
| --- | --- |
| `--room` | `surface-page` |
| `--room-2` | `surface-track` |
| `--chart`, `--card` | `surface-card` |
| `--tint` | `surface-quiet` |
| `--housing` | `lens-housing` (`surface-inverse` for tooltips) |
| `--ink` | `text-primary` (or `action-primary`, `rule-strong`, `focus-ring` by use) |
| `--muted` | `text-muted` |
| `--soft` | `text-soft` |
| `--line` | `rule-default` (`rule-control` on inputs and chips) |
| `--hair` | `rule-quiet` |
| `--red`, `--a` | `lens-a` |
| `--green`, `--b` | `lens-b` on the test; `feedback-success` elsewhere |
| `--accent` | `text-link` or `viz-ink` by use |
| `--accent-soft`, `--b-soft` | `surface-selected`; `lens-b-soft` on the test |
| `--a-soft` | `lens-a-soft` |
| `--warn` | `feedback-warning-fill` |
| `--acc`, `--acct` | `viz-ink` and `text-link` |
| `--r-sm`, `--r`, `--r-lg` | `radius-sm`, `radius-md`, `radius-lg` |
| `--display`, `--body`, `--mono` | families `display`, `body`, `mono` |
| `--h1` | type style `page-title` |
