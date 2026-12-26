# PickList

A list of majors with a count on the right: the majors picked most, or the ranked top majors.

## Use

- Test result: “Majors you picked the most”, with “Picked 5 times” and “Beat 5 majors in a row”.
- My results: “Your top majors” uses `ranked` for the rank numbers; “Recent picks” uses `times`, a number: it shows as 5× and is read as “Picked 5 times”.
- Each name links to its guide, with a 2px underline that darkens on hover.

## Props

`title` · `note` · `items` [{ name, href, detail, count (words) or times (a number) }] · `ranked`.

## Tokens

`picks-rule`, `picks-rank`, `majorlink-underline`, `majorlink-underline-hover`.

Source: Test result canvas and My results canvas (`.topmajors`, `.tm`, `.majlink`).
