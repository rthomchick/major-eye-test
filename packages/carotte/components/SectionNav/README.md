# SectionNav

The section menu of a major guide: What it’s like, Who it fits, Careers, Get ready.

## Use

It sits under the banner, then pins under the breadcrumb. The marked link follows the section you are reading; Keep exploring keeps Get ready marked. Tapping a link scrolls to that section. On phones the links sit in a strip that scrolls sideways if it runs out of room. When it does, the edge with more links fades (36px, in the menu’s own background), and the marked link slides fully into view as you read on (decided Dec 17). Desktop never fades.

## Layout

Runs the full window width; its contents sit on the page column (`gutter` each side, `content-max` wide), on the same left edge as the site title. Decided Dec 18.

## Props

`sections` [{id, label}] (defaults to the four guide sections) · `current` · `layout` desktop | phone (leave it out in the app: the screen decides) · `onSelect(id)`.

## Tokens

`sectionnav-bg`, `sectionnav-border`, `sectionnav-fg`, `sectionnav-mark`.
