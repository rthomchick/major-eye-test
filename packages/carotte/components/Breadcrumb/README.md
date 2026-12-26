# Breadcrumb

Majors / field / major at the top of a major guide; phones drop the field.

## Use

It sits under the header. As you scroll down it pins at the top and pushes the header out of view, in step with the scroll; any scroll up brings the header back above it (phones Dec 17, desktop Dec 18). Pinned, it drops its bottom border because the section menu pins right under it. The last item is the page and is not a link.

## Layout

Runs the full window width; its contents sit on the page column (`gutter` each side, `content-max` wide), on the same left edge as the site title. Decided Dec 18.

## Props

`items` [{label, href}] · `layout` desktop | phone (leave it out in the app: the screen decides) · `pinned`.

## Tokens

`crumb-bg`, `crumb-border`, `crumb-link`, `crumb-separator`, `crumb-current`.
