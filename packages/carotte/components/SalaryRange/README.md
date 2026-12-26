# SalaryRange

Pay for a job: typical pay, the middle 80% of earners, and all U.S. jobs as a dashed line.

## Use

Inside a career panel. Use the same `max` for every career on a page so the bars compare. The key under the bar explains the marks. Leave out `low` and `high` when the range isn’t published: the bar shows the median alone and says “Range not published for this job” (`salary.noRange`; see Voice & content to change it).

- `hourly`: every amount is by the hour, with cents and its own label, “typical hourly pay”. Never convert it to a yearly figure.
- `over`: `high` or `median` when that figure is above the government's cap. It reads “more than $239,200”, and the bar runs to the end. `overText` is the page's text for it, with {pay}.

## Props

`median` · `low` · `high` · `all` · `max` · `hourly` · `over` · `overText` · `cite` · `onCite` · `big` · `showKey`.

## Tokens

`salary-track`, `salary-range`, `salary-median`, `salary-all`.

## Accessibility

The bar is an image labeled with all three numbers, and “Most earn $59,330 to $200,230” is shown as text.

Source: Major canvas (Careers, `.x-pay`).

## Motion

Draws in once, the first time it scrolls into view: the range grows out from its middle, the median tick pops in halfway, and the all-U.S.-jobs line fades in at the end. In career paths, another tab slides the range, median and line to their new places over duration-slow; the dollar figures change at once. Reduced motion: appears finished. See Motion.
