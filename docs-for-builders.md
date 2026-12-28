# Building a page

The Major page set the patterns. Copy them for every other page. `CLAUDE.md` still decides what you may build and which document wins.

## The files of one page

| What | Major page's file |
|---|---|
| Address | `apps/web/src/pages/majors/[id].astro`. Short: it loads content and draws the page |
| What it shows | `src/major/view.ts`. Works out every word, figure and source once, while the site is built |
| How it's drawn | `src/major/MajorPage.astro`, with one `.tsx` file for each part that reacts to the student |
| Layout | `src/styles/major.css`. Only the space between parts, with Carotte's role tokens |
| Its words | `src/major/words.ts` |
| Its states | `src/dev/states/major.ts` |

Every page sits inside `src/layouts/Site.astro`. It adds the header, the feedback bar, the page title and the link preview. Pass `current` for the header link to mark, and `breadcrumb` if the page has one.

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

## College data and photos

**College data, once a year:** `npm run colleges -- --tables <folder outside the project>`. The folder keeps each table, so a second try doesn't ask for it again. The script stops, and leaves last time's files alone, if anything is missing or the six majors in the spec don't match.

- As of Dec 27, 2026, the Urban Institute's service blocks this script. The current data was built from tables downloaded that day. Don't disguise the script. Ask them to allow it.
- `scripts/college-data.ts` has the rules, the two school years and the six majors' figures. New years need new figures, checked by hand.
- `showGrowth` in `data/majors.json` is Richard's decision. A major with under 100 graduates in the first year has to have it. `false` hides growth for any major, such as one with a federal code that was new in 2020.

**Closed colleges:** the government's list can be a year or more behind. When a college closes, add it to `data/closed-colleges.json` with its federal ID, its name as the government has it, its closing date and a source. Use a year and month if no source gives the day. The site follows the list on the next build, without running `npm run colleges`. Add a college only in its last month or later, because its pages say "No longer open" right away.

**Photos:** Claude picks, downloads and crops every photo. Richard approves a major's photo when he signs off its guide, and the ten field photos once, as a set.

1. Download the photo with the free download on its own Unsplash page. If the page blocks it, stop and say so. Don't work around it, and don't ask Richard to download it.
2. Keep the original outside the project, with the Unsplash ID in its name.
3. Add it to `data/photos.json`. Copy the photographer and links from Unsplash. Leave out `approved`, unless Richard has already approved the photo. Field photos can't go in without it.
4. Run `npm run photos -- --from <folder>`.

A major's photo shows only once it has an `approved` date or its guide is published. Until then, the banner has the field's photo, and the build leaves the waiting picture out of the site. That rule is in `src/photos.ts`, and no page should repeat it:

- `bannerPhoto(id, content)` is for a guide's banner. It falls back to the field's photo.
- `ownPhoto(id, content)` is for Browse majors and My results. It's undefined if there's no approved photo, and then the card is plain.

**After the sign-off:** a guide's `signOff` has a `photo` code as well as its `version`. The code covers the photo, its crop center and the picture itself. If any of them changes, the build stops until Richard signs off again. A typo fix can't renew it. Get the code with `node scripts/check.ts --photo-fingerprint geology`, and add it only when he signs off. Leave `photo` out if the major has no photo of its own.

Get a picture's address from `virtual:photo-files`, by its Unsplash ID.

## The student's own results

- Only `src/student.ts` connects a page to saved tests. Call `useTests()` in a part. It's `undefined` until the page has looked, so the first drawing is the same for everyone.
- All scoring comes from `src/test-rules/`. Never work out a code, a share or a rank on a page.
- Saved settings, such as the route, go through `student().saveSettings()`.
- If a part reads saved settings when it starts and a press can change them, read them in a layout effect, as `src/home/Setup.tsx` does. On a slow phone, a plain effect runs after the first press and undoes it.
- To open Home with “Test canceled” or “All tests deleted”, use `homeWith('canceled')` or `homeWith('deleted')`, from `src/home/message.ts`.
- A counselor's setup reaches the Test page after the `#` in its address, and it's never saved. Read it with `readLink()` from `src/setup-link.ts`. Without one, the setup is in the saved settings.
- Nothing about the student leaves the browser. If a page would store or send anything new, stop and ask Richard.

## Printing

- **Print a summary** marks the page with `data-print="summary"`, then opens the print window. `src/major/print-summary.ts` does that, `Summary.astro` has the content, and `src/styles/summary.css` has the look.
- The browser's own Print never sets that mark, so it prints the full page.
- It aims for one page. If it runs over, each list drops its third line. If it still runs over, the third lines come back and it goes on to a second page.
- Each part marked `data-whole` stays on one page. Mark any part you add. The sources and address stay with the last section.
- `scripts/check-print.ts` lists each guide that takes two pages, and fails at three. Then ask Richard what to cut. Three made-up long guides in `src/dev/states/major.ts` test one, two and three pages. Never make the text smaller than 11 point.
- The address at the bottom is the one the page is open at, so it needs no setting.
- To save the PDFs, run `node scripts/check-print.ts --save <folder>` after a build.

## Scripts and JavaScript off

- A part gets `client:load` only if it reacts to the student. Everything else is plain HTML.
- Carotte hides most of its own controls when JavaScript is off. For yours, use the classes `only-with-scripts` and `only-without-scripts`.
- Everything that can be read has to be in the built page. If scripts load the rest of a list, put a plain copy in `<noscript>`.

## The bars at the top

- `src/shell/pinned-bars.ts` moves the header. A page with a breadcrumb or a section menu gets this by itself. Mark a section menu with `data-section-menu` and the class `site-menu`.
- Anything else that sticks sits at `calc(var(--hdr) + var(--crumb) + var(--menu))`.

## States

Every state in `docs/state-checks.md` needs a private address, so a person and the checks can open it.

1. Add the state to `src/dev/states/<page>.ts`: which sample, how many saved tests, what to change in the sample, and what to press. `Staged.astro` can also block saving, or add what comes after the page's address.
2. Add its address to `src/dev/built-states.js`, spelled as in `docs/state-checks.md`. Add the page's real addresses to `realPages` there.
3. For a new page, copy `src/dev/major-state.astro` and list it in `integrations/dev-pages.mjs`.

State pages keep made-up tests in memory only, so they never touch tests saved in your browser. They exist only on the sample site.

To see them, run `npm run dev` and open `/dev/states`.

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
