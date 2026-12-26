# SchoolList

Where to apply: a sort and filter bar, numbered colleges with graduates and admission rate, and their map.

## Use

In Get ready, under “Where to apply”. The app does the sorting and filtering and passes the result; this shows it. Without a map the list runs full width.

Pass every college and `fold={5}`: five show until `moreLabel` (“Show all 352 colleges”) is pressed, and with JavaScript off they all do.

The admission rate covers first-year applicants to the whole college, not transfer students, and its label says so.

- **Menus:** Sort by and State are the browser's own menus under a drawn button, so they work by keyboard and touch. More filters opens rows of chips. Clear filters shows when `onClear` is set.
- **A college:** `admitted` is a rate, “85%”, and makes a sentence. `admission` replaces it with your words: “Open admission”, “Admission rate not published”, “No longer open”. `grads` can be “Withheld”. With no `href`, the name is plain text. A linked name has 44px to press.
- **Messages:** `message` takes the list's place (loading, failed, no matches), `note` goes under the list, and `status` is only read aloud.
- **The map:** a dot for each college, sized by graduates and colored by type, with the first five numbered like the list. The numbers stay 14px or more on every screen. Pointing at a dot or a college lights up the other. `zoom` shows one state. With the whole list open, the map stays beside it; set `--map-top` to the height of the page's pinned bars.

On phones the two menus run full width, Near me and More filters share a row, and each college’s figures sit under its name.

## Props

`schools` [{ id, name, href, place, grads, admitted, admission, type public | nonprofit | forprofit, x, y }] · `sort`, `state` { value, options, onChange } · `near` { on, onChange } · `filters` [{ label, options, on, onChange }] · `onClear` · `fold` · `open` · `moreLabel` · `onMore` · `message` · `note` · `status` · `map` { outlines, zoom, label, typeLabels, keyLabel, off }.

`outlines` comes from `components/us-map.mjs`, which also says how to work out `x` and `y`. A college with no `x` and `y`, as in Puerto Rico, is listed but not mapped.

## Accessibility

The map repeats the list, so to a screen reader it's one picture with a label, and its dots aren't Tab stops. Moving through the list by keyboard lights up each college's dot.

## Tokens

`schools-bg`, `schools-rule`, `schools-num-bg`, `schools-num-fg`, `toolbtn-bg`, `toolbtn-bg-hover`, `majorlink-underline`.

Source: Major canvas (Get ready, `.wa-panel`).
