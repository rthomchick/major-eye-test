# Typography

Two families, both from Google Fonts.

- **Zilla Slab** (family `display`), weights 500, 600 and 700: headings, the wordmark, eye-chart letters and big figures. It is the slab on the eye chart.
- **Atkinson Hyperlegible** (family `body`), 400, 400 italic and 700: everything else. It was drawn for low-vision readers; keep it.
- Family `mono` is the system monospace, for codes only.

## Styles

| Style | Size | Use |
| --- | --- | --- |
| `page-title` | 59.2px, fluid down to 38.4px | One per page |
| `chart-letter` | 48px | Interest-code letters, eye-chart letters |
| `section-title` | 28px | Sections and field heads |
| `subhead` | 22px | Sub-sections, lens tags |
| `card-title` | 19.2px | Titles in cards and rows |
| `wordmark` | 23.2px | The header wordmark only |
| `lead` | 22px | One intro paragraph per page |
| `body` | 17px | Reading text |
| `label` | 16px bold | Buttons, form labels |
| `secondary` | 15.2px | Supporting text, chips, meters |
| `small` | 14px | Badges, pills, fine print |

## Rules

- Display styles are 700. Weights 500 and 600 are loaded for longer display lines in a major guide, such as quotes and summaries; do not use them for headings.
- Body styles are 400. Bold (700) marks a row title or a current item; do not bold whole paragraphs.
- Hovering a header link bolds it. Reserve its bold width so the row does not shift.
- Balance headings (`text-wrap: balance`).
- Keep body paragraphs to `measure` (70ch) and a `lead` to 40ch.
- Nothing is smaller than `small` (14px), except the lens description on phone lenses under 194px across, which is 13px (Rick, Dec 19).
- No all-caps except the wordmark.
