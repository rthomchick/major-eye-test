# Layout & spacing

## Page frame

- Every page sits on one column, the frame the Major guide set (decided Dec 18): content up to `content-max` (1180px), centered, with `gutter` (50px) on each side, so the frame is `page-max` (1280px). At `bp-phone` and below the gutter is `gutter-phone` (16px).
- Use the `ct-page` class for the column. The header's wordmark and links, the breadcrumb and the section menu sit on the same column, so the site title, the breadcrumb and the first line of the page share one left edge at every window width. Bars (header, breadcrumb, section menu, feedback bar) still run the full window width; only their contents follow the column.
- A page that wants a narrower reading width (running text at `measure`) starts at the column's left edge and leaves the spare room on the right. It never centers inward.
- The global header is sticky, `header-height` tall, `surface-card` with `shadow-header`, the gold hairline.
- The feedback bar is fixed to the foot of the page; leave room for it above the page's last element.

## Common arrangements

| Pattern | Arrangement |
| --- | --- |
| Page banner | Two columns, 1.25fr and 1fr, `space-40` apart |
| Stat cards | Three equal columns, `space-12` apart |
| Major lists | Three columns, `space-32` apart; one column on phones |
| Phoropter | Two lenses side by side, `space-64` apart, inside `space-24` of housing |
| Meter row | Label, bar, value in one row, `space-10` apart |

## Spacing scale

Use the `space-…` steps for padding and gaps. The number in the name is the pixel value.

- Inside a control: `space-2` to `space-8`.
- Inside a card: `space-18` top and bottom, `space-20` left and right.
- Between cards: `space-12`.
- Between blocks: `space-16` to `space-32`.
- Between sections: `space-48`; at the foot of a page: `space-64`.

## Breakpoints

- `bp-phone` (600px): the phone layout, on every page and component. Three exceptions: the header shows its Menu button below 800px, the results card has one column below 800px (on screens only), and the lenses keep their phone form on a phone turned sideways.
- `bp-narrow` (860px): two-column heroes and card grids stack or drop to two columns. A major’s day and pathway run down the page. The AI table and the first-job steps do so up to 1040px.
- `bp-wide` (1099px): the section rail on a major guide gives way to the section bar.

Design each template at 1280px (desktop) and 390px (phone).

## Phone or desktop

- The screen decides (Dec 24). A component with no `layout` setting switches by itself, before any script runs.
- `ct-only-wide` and `ct-only-phone` show a page's own part on one of the two.
- In `bundle.css`, a component's `--auto` rules repeat its `--phone` rules inside the breakpoint. Change both together.
- With JavaScript off, folded content opens and controls that need a script are hidden, the feedback bar included.
- Text at 200% on a phone leaves about 195px of room. At 300px and under, side-by-side parts stack and long headings get smaller, so nothing scrolls sideways.
- Interest letters stack at 340px and under. The smallest phone width supported is 320px.

## On paper

- Paper always gets the light theme. The header, feedback bar, menus and screen-only buttons don't print, and the breadcrumb prints once.
- The results card prints flat, in two columns, and charts keep their colors. A list never splits between pages.
- `ct-no-print` hides a page's own part on paper. `ct-only-print` shows it only there.
