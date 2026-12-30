# RecentTests

Test history: past tests as a row of cards that scrolls sideways, with round arrows at both ends. The heading reads “Test history (12)” (renamed from Recent tests on Dec 18); the component keeps its name.

## Use

Top of My results. Cards are 232px wide and snap as they scroll. The arrows sit outside the content column, tuck in closer up to 1320px so the page never scrolls sideways, and hide at 600px and under, where the row scrolls by touch. A fade shows at each end that has more. The arrows show only while there is something to scroll to.

The scrolling row itself is a CardRow.

## Props

`title` (Test history) · `count` · `startPage` (start scrolled by that many pages) · `takeHref` (makes Take another test a link) or `onTakeAnother` · children (TestCards).

## Tokens

TestCard tokens, `shadow-control`, `surface-page` for the fades.

## Accessibility

The section and the focusable list are both named by `title`, and arrow keys scroll the list. Arrows are labeled Newer tests and Older tests and disable at the ends.

Source: My results canvas (`.recent-wrap`, `.sessions`, `.rec-arrow`).
