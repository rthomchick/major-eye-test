# CareerPaths

Common career paths as tabs. Each panel has a photo, what the job is, pay, how to start and who hires.

## Use

Two to five paths. The panel holds a description, `SalaryRange`, a list of facts (To start, License, Growth, Openings, Jobs today, How much AI can do) and `WhoHires`. It can also carry the guide's own line about the job (`line`) and a note under the pay (`payNote`). With no photo the panel closes up. With JavaScript off, every career shows, one after another.

## Props

`paths` [{ name, image, alt, description, descriptionCite, line, lineCite, salary, payNote, facts: [[label, value, cite]], hires, hiresCite }] · `selected` · `onSelect` · `onCite`.

## Tokens

`tab-fg`, `tab-fg-current`, `tab-mark`, `tab-rule`, plus SalaryRange and WhoHires tokens.

## Phones

When the tabs don't fit, the row scrolls sideways. A soft fade on the edge that has more tabs shows there's more to swipe to, and the tabs snap to the left edge. Picking a tab that is partly hidden slides it to the left edge, so the next one peeks in. Labels are never shortened, shrunk or wrapped.

## Accessibility

A real tab list: arrow keys move between tabs and only the current tab is in the tab order. The arrow keys don't also scroll the row; the chosen tab scrolls into view instead, without animation when the reader asks for reduced motion.

Source: Major canvas (Careers, `.sl-card`).

## Motion

Another tab: the salary range and Who hires bars slide to the new job's values over duration-slow; new industries draw in. Text and photo change at once. See Motion.
