# GlobalHeader

The site header: links in a bar on desktop, a Menu button and panel on phones.

## Use

- Desktop: wordmark at the left, four links at the right; the current page is bold with a 3px `header-mark` bar under it.
- Phone: the wordmark and a Menu button in one 54px row, pinned at the top (until a breadcrumb or section menu pushes it out, below). Menu opens a panel with every link; the current page is bold with a 4px bar at its left. Close, a pick, a press outside or Esc closes it, and Esc returns focus to Menu. The links become the Menu button below 800px, the one part of Carotte that doesn't switch at 600px.
- My results is hidden until a first test is saved, then reads “My results (12)”.
- On phones and desktop (phones Dec 17, desktop Dec 18), the first bar under the header pushes it out of view: the Breadcrumb, or the SectionNav on a page without one. With neither, the header stays pinned. Once the bar's own place meets the header's bottom edge, scrolling down moves the header up in step with the scroll (`transform: translateY(-Npx)`, no transition) while the bar's `top` drops to 0. Any scroll up of a few pixels brings the header back (duration-base, ease-standard on `transform` and the bars' `top`). It stays in place while the menu is open, and a jump from the section menu never brings it back. Under reduced motion it reappears without sliding. The page does this, not the component.
- During a test the header is hidden; the test shows GameHead instead.
- The bar sits on `shadow-header`, the gold hairline.

## Layout

The white bar runs the full window width; its wordmark and links sit on the page column (`ct-page`: `content-max` plus a `gutter` each side), so the site title lines up with the first line of every page at any width. Phones: 16px on the left, 6px on the right for the Menu button. Decided Dec 18; it used to be inset a fixed 50px from the window edge.

## Props

`layout` desktop | phone (leave it out in the app: the screen decides) · `current` test | results | browse | help · `testsCount` · `homeHref` (where the site title goes) · `links` [{ id, href }] with the ids above; their names come from App text · `menuOpen`, `onMenuToggle(open)` to control the phone menu.

## Tokens

`header-bg`, `header-fg`, `header-mark`, `header-divider`, `header-button-bg-open`, `shadow-header`, `shadow-popover`, `header-height`.
