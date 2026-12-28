# Building a page

The Major page set the patterns. Home and Test follow them too. `CLAUDE.md` still decides what you may build and which document wins.

## The files of one page

| What | Major page's file |
|---|---|
| Address | `apps/web/src/pages/majors/[id].astro`. Short: it loads content and draws the page |
| What it shows | `src/major/view.ts`. Works out every word, figure and source once, while the site is built |
| How it's drawn | `src/major/MajorPage.astro`, with one `.tsx` file for each part that reacts to the student |
| Layout | `src/styles/major.css`. Only the space between parts, with Carotte's role tokens |
| Its words | `src/major/words.ts` |
| Its states | `src/dev/states/major.ts` |

Every page sits inside `src/layouts/Site.astro`. It adds the header, the feedback bar, the page title and the link preview. Pass `current` for the header link to mark, and `breadcrumb` if the page has one. Only Test passes `headerless`.

## Shared files: don't edit them

Other pages rely on these. If one has to change, stop and tell Richard, so it's changed once for everyone.

- In `apps/web/src/`: everything in `test-rules/`, `layouts/`, `shell/` and `test/`, and `history.ts`, `student.ts`, `setup-link.ts`, `home/message.ts`, `content.ts`, `photos.ts`, `words.ts`, `app-words.ts`, `carotte.js`, `styles/site.css`, `dev/Staged.astro`, `dev/replay.ts`, `dev/states/act.ts` and `dev/states/steps.ts`.
- `schema/`, `tests/helpers/`, `scripts/behavior/kit.ts` and everything straight inside `scripts/`.
- Add only your own lines to `dev/built-states.js`, `integrations/dev-pages.mjs`, `tests/all.mjs`, `CHANGELOG.md` and this guide.

## Text

- Shared words: `app('common.takeTest')`, from `data/app-text.json`.
- The page's own words: `say('likeTitle', { major })`, from `data/pages/<page>.json`. Make the page a `words.ts` like the Major page's.
- A name that isn't in the file, or a blank with nothing to fill it, stops the build. Never type a word into a component.
- `number: 1` picks the version for one.
- Carotte's own words come from the same file. Import its components from `src/carotte.js`.

## Data

- `loadContent()` in `src/content.ts` gives everything in `data/`, joined by ID. It runs only while the site is built.
- Do the working out in a plain `.ts` file that takes that content. Then `node` can test it without a browser.
- `virtual:catalog` is the short list of all 290 majors for scripts in the browser. Don't send the full catalog to a page.
- Big lists load from their own file, such as `/majors/geology/colleges.json`.
- If data is missing, leave the part out and close the gap, as the page model says. Never show a stand-in.
- Source markers: put `cite(id)` where the claim is, working from the top of the page down. That sets the numbers.

## Photos and printing

- `bannerPhoto(id, content)` is for a guide's banner, and `ownPhoto(id, content)` is for Browse majors and My results, both in `src/photos.ts`. They decide which photo may show, so no page repeats that rule. Get a picture's address from `virtual:photo-files`, by its Unsplash ID.
- `docs-for-content.md` says how to add photos and update the college data.
- **Print a summary** marks the page with `data-print="summary"`, then opens the print window: `src/major/print-summary.ts`, `Summary.astro` and `src/styles/summary.css`. The browser's own Print never sets that mark, so it prints the full page.
- Each part marked `data-whole` stays on one page. Mark any part you add, and never make the text smaller than 11 point.
- `scripts/check-print.ts` fails at three pages. Then ask Richard what to cut. To save the PDFs, add `--save <folder>`.

## The student's own results

- Only `src/student.ts` connects a page to saved tests. Call `useTests()` in a part. It's `undefined` until the page has looked, so the first drawing is the same for everyone.
- All scoring comes from `src/test-rules/`. Never work out a code, a share or a rank on a page.
- Saved settings, such as the route, go through `student().saveSettings()`.
- If a part reads saved settings when it starts and a press can change them, read them in a layout effect, as `src/home/Setup.tsx` does. On a slow phone, a plain effect runs after the first press and undoes it.
- To open Home with a message, use `homeWith('canceled')` or `homeWith('deleted')`, from `src/home/message.ts`.
- A counselor's setup reaches the Test page after the `#` in its address, and it's never saved. Read it with `readLink()` from `src/setup-link.ts`. Without one, the setup is in the saved settings.
- **Pausing the test:** the feedback sheet calls `const resume = pauseTest()` from `src/test/pause.ts` when it opens, and `resume()` when it closes. The test's keys and pick clock stop in between. On any other page it does nothing.
- **Test result:** a finished test opens `/my-results/test-<number>`. The page is empty until the browser has looked for that test, then `src/results/TestResult.tsx` shows the result or Page not found. Don't put anything on it before that, or it can flash. `src/results/view.ts` works out the words for Test result and My results. To check a result against the scoring module, use `showsTheScores()` from `scripts/read-result.ts`. For a test no history has, add `plays` to its state in `src/dev/states/results.ts`. For a new page, add its address to `src/addresses.ts`, so capital letters still find it.
- Nothing about the student leaves the browser. If a page would store or send anything new, stop and ask Richard.

## Scripts and JavaScript off

- A part gets `client:load` only if it reacts to the student. Everything else is plain HTML.
- Carotte hides most of its own controls when JavaScript is off. For yours, use the classes `only-with-scripts` and `only-without-scripts`.
- Everything that can be read has to be in the built page. If scripts load the rest of a list, put a plain copy in `<noscript>`.

## The bars at the top

- `src/shell/pinned-bars.ts` moves the header. A page with a breadcrumb or a section menu gets this by itself. Mark a section menu with `data-section-menu` and the class `site-menu`.
- Anything else that sticks sits at `calc(var(--hdr) + var(--crumb) + var(--menu))`.

## States

Every state in `docs/state-checks.md` needs a private address, so a person and the checks can open it.

1. Add the state to `src/dev/states/<page>.ts`: which sample, how many saved tests, what to change in the sample, what to press, and what shows once every press has counted. A page isn't ready until that shows. `Staged.astro` can also block saving, or add what comes after the page's address.
2. Add its address to `src/dev/built-states.js`, spelled as in `docs/state-checks.md`. Add the page's real addresses to `realPages` there.
3. For a new page, copy `src/dev/major-state.astro` and list it in `integrations/dev-pages.mjs`.

State pages keep made-up tests in memory only, and exist only on the sample site. To see them, run `npm run dev` and open `/dev/states`.

## Tests

| What | Where | Run it alone |
|---|---|---|
| What the page works out | `tests/<page>.mjs`, listed in `tests/all.mjs` | `node tests/major.mjs` |
| What happens when it's used: scrolling, pressing, the keyboard, large text, JavaScript off | `scripts/behavior/<page>.ts`. `kit.ts` there has three checks every page needs | `node scripts/check-behavior.ts copy link` |
| The related-majors map, for all 290 majors | `scripts/check-map.ts` | `node scripts/check-map.ts geology` |
| Scrolling sideways, text size, tap targets, at every page size | `scripts/check-pages.ts`, by itself | `node scripts/check-pages.ts --page /majors/geology` |
| The test's lenses, for all 290 majors: nothing cut, “5 in a row” only after a fifth win and inside the glass, room for a note | `scripts/check-lenses.ts`, on `/dev/lenses` | `node scripts/check-lenses.ts 1366x641` |
| The printed summary: two pages at most, sections whole, black, 11 point or bigger | `scripts/check-print.ts`, by itself | `node scripts/check-print.ts` |
| How each state looks, in three themes | `scripts/take-screenshots.ts`, by itself | Open `screenshots/index.html` |

- The last five open the finished sample site, so run `npm run build:samples` first.
- "Automatic test" states go in the first or second row.
- "First screenshots" states wait for Richard. Save one in `approved-screenshots/` only after he approves it.
- `npm run check` runs everything. Show Richard its output, and each changed state beside its picture.
