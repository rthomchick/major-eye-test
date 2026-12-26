# Major Eye Test

A web game that helps high school and community college students find college majors worth exploring, with a guide page for each major. Built with [Astro](https://astro.build) and the Carotte design system.

## Run it

You need Node 22.23.4 or newer.

1. Run `npm ci` once, to install everything at its locked version.
2. Run `npm run dev`.
3. Open <http://localhost:4321/dev/components> to see every component in every state.

There are no product pages yet, so the home page says "not found".

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site on your computer, with the private `/dev` pages |
| `npm run build` | Checks `data/`, then makes the live build, without the `/dev` pages |
| `npm start` | Serves the last build |
| `npm run types` | Checks the code for mistakes |
| `npm run validate` | Checks the real content in `data/` |
| `npm run validate:samples` | Checks the made-up samples in `fixtures/` |
| `npm test` | Tests the content checker |

## Where things are

| Folder | What's in it |
|---|---|
| `apps/web/` | The website |
| `packages/carotte/` | The Carotte design system |
| `data/` | Real content, including every word the site shows |
| `fixtures/` | Made-up samples, never shown on the live site |
| `schema/`, `scripts/` | The content rules, and the checker that runs them |
| `docs/`, `design/` | What to build, and how it looks |

`CLAUDE.md` lists which document answers which question.

## Licenses

- **Photos** are used under the [Unsplash License](https://unsplash.com/license). This repo's license, if it gets one, doesn't cover them.
- **Fonts** (Zilla Slab and Atkinson Hyperlegible) are used under the SIL Open Font License 1.1.
