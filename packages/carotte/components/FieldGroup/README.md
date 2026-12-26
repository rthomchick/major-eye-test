# FieldGroup

One field in Browse majors: its name and count over a heavy rule, then its majors in three columns, each with a one-line description.

## Use

Ten in a row, one per field, in the field order used everywhere. Folded short, a field shows nine majors and Show all N; once opened it lists every major. Both ways, majors with a finished guide come first, then A to Z, and there is no way to fold it back. A major whose guide isn’t finished (`guide: false`) has a quiet “Under construction” label beside its name (Richard, Dec 22). While searching, only fields with matches show, every match is listed, and the count reads "1 match" or "N matches". Give each an `id` so Jump to a field can scroll to it. Three columns on desktop, two on tablets. On phones each field is a row that opens in place to list all its majors, one per line; while searching, every field with matches starts open.

## Props

`id` · `title` · `countLabel` · `majors` [{id, name, href, desc, guide}] · `fold` (how many show before Show all on wide screens; pass every major) · `moreLabel` · `open` · `onToggle(open)` · `onMore` · `layout` desktop | phone (leave it out in the app: the screen decides).

## Tokens

`fieldgroup-rule`, `fieldgroup-count`, `fieldgroup-item-rule`, `fieldgroup-desc`. There’s no “Full guide” badge, because every guide is complete (decided Dec 22).

Source: Browse majors canvas (First visit, Field expanded, Searching).
