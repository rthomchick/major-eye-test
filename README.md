# Major Eye Test

A web game that helps high school and community college students find college majors worth exploring, with a guide page for each major. Built with [Astro](https://astro.build) and the Carotte design system.

## Run it

You need Node 22.23.4 or newer.

1. Run `npm ci` once, to install everything at its locked version.
2. Run `npm run dev`.
3. Open one of the private pages:
   - <http://localhost:4321/dev/states> lists every state in `docs/state-checks.md`. A state opens once its page is built.
   - <http://localhost:4321/dev/components> shows every component in every state.
   - <http://localhost:4321/dev/review> shows the review page with made-up guides and jobs.

There are no product pages yet, so the home page says "not found".

## Two builds

| | Live build | Sample build |
|---|---|---|
| Command | `npm run build` | `npm run build:samples` |
| Majors | The 290 real majors | The 290 real majors |
| Everything else | Only what's in `data/` | Made-up samples from `fixtures/`, for 11 of the majors |
| "Sample content" bar | No | On every page |
| Private `/dev` pages | No | Yes |
| Can go live | Yes | Never |

`npm run dev` shows the sample version. If you change something in `fixtures/` or `data/`, start it again.

## Check everything

1. Run `npx playwright install chromium` once. The checks open the pages in their own copy of this browser.
2. Run `npm run check`. It takes a few minutes, and each failure names the file and the rule.
3. Open `screenshots/index.html` to see each built state beside its picture.

It runs both builds, the types, the tests, the simulation, the content rules and the color rule. Then it opens the pages and measures scrolling, text size and tap targets. For now, the pages are `/dev/components` and any state listed in `apps/web/src/dev/built-states.js`.

GitHub runs the same checks on every pull request and every push to `main`. Six computers share them, so they finish sooner, and “Check everything” passes only if all six do. `scripts/check-steps.ts` says what each one runs. On a pull request, it also compares `data/` with `main`. A lost file or detail stops it. A lost major shows a warning, until testers start.

## Commands

| Command | What it does |
|---|---|
| `npm run check` | Runs every check, and takes the screenshots |
| `npm run dev` | Runs the site on your computer, with the samples and the private `/dev` pages |
| `npm run review` | Opens the private review page for the real guides and jobs. `docs-for-content.md` says how to use it |
| `npm run sign-off -- guide <id> "<name>"` | Saves a reviewer's approval, and marks the guide published. Use `job` for a job's text. Only Richard runs it |
| `npm run build` | Checks `data/`, makes the live build, then looks through it for samples |
| `npm run build:samples` | Makes the sample build |
| `npm start` | Serves the last live build |
| `npm run start:samples` | Serves the last sample build |
| `npm run majors` | Makes `data/majors.json` from `docs/major-descriptions.csv`. Run it after the sheet changes |
| `npm run colleges` | Gets the government's college data, once a year. `docs-for-content.md` says how |
| `npm run check-links` | Opens every link in `data/`, slowly, and lists the ones that don't work. Add `-- --guide <id>` for one guide's links. It only warns |
| `npm run downloads` | Confirms that the yearly files from the Bureau of Labor Statistics, the New York Fed and College Scorecard are in `downloads/` and are the right ones, then records them. `docs-for-content.md` says how |
| `npm run figures` | Fills in the outcome and job figures from those files. Add `-- --try 19-2043` to see one BLS job’s figures, with the file and row each came from, without saving |
| `npm run photos -- --from <folder>` | Crops the photos in `data/photos.json` from originals kept outside the project |
| `npm run simulate` | Has 6,000 made-up students take tests with the app's own rules, and compares the scores with the baseline in `docs/spec.md` |
| `npm run types` | Checks the code for mistakes |
| `npm run validate` | Checks the real content in `data/`, and lists what's still missing. Refuses samples and unknown sign-offs |
| `npm run validate:samples` | Checks the made-up samples in `fixtures/` |
| `npm test` | Tests the checkers, the samples and the scripts |

## Where things are

| Folder | What's in it |
|---|---|
| `apps/web/` | The website |
| `packages/carotte/` | The Carotte design system |
| `data/` | Real content, including every word the site shows |
| `fixtures/` | Made-up samples, never shown on the live site. Its README says which sample shows what |
| `schema/`, `scripts/` | The content rules, and the checks |
| `screenshots/` | What the last check took. It's made again each time, and isn't in Git |
| `docs/`, `design/` | What to build, and how it looks |

`CLAUDE.md` lists which document answers which question.

## Licenses

- **Photos** are used under the [Unsplash License](https://unsplash.com/license). This repo's license, if it gets one, doesn't cover them.
- **Fonts** (Zilla Slab and Atkinson Hyperlegible) are used under the SIL Open Font License 1.1.
