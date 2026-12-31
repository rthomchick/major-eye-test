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
- That check also prints whole pages with the browser's own Print, and looks for every source and photo credit. It prints every sample guide from three computer widths. Of the finished guides in `data/`, it prints only the three with the longest pages, from one width, so it stays quick when there are many. Its output names the three, and so does `npm run check`.

## The student's own results

- Only `src/student.ts` connects a page to saved tests. Call `useTests()` in a part. It's `undefined` until the page has looked, so the first drawing is the same for everyone.
- All scoring comes from `src/test-rules/`. Never work out a code, a share or a rank on a page.
- Saved settings, such as the route, go through `student().saveSettings()`.
- If a part reads saved settings when it starts and a press can change them, read them in a layout effect, as `src/home/Setup.tsx` does. On a slow phone, a plain effect runs after the first press and undoes it.
- To open Home with a message, use `homeWith('canceled')` or `homeWith('deleted')`, from `src/home/message.ts`.
- A counselor's setup reaches the Test page after the `#` in its address, and it's never saved. Read it with `readLink()` from `src/setup-link.ts`. Without one, the setup is in the saved settings. Cancel test hands it back to Home the same way, with `homeWith()` from `src/home/message.ts`.
- **Pausing the test:** the feedback sheet calls `const resume = pauseTest()` from `src/test/pause.ts` when it opens, and `resume()` when it closes. The test's keys and pick clock stop in between. On any other page it does nothing.
- **Test result:** a finished test opens `/my-results/test-<number>`. The page is empty until the browser has looked for that test, then `src/results/TestResult.tsx` shows the result or Page not found. Don't put anything on it before that, or it can flash. `src/results/view.ts` works out the words for Test result and My results. To check a result against the scoring module, use `showsTheScores()` from `scripts/read-result.ts`. For a test no history has, add `plays` to its state in `src/dev/states/results.ts`. For a new page, add its address to `src/addresses.ts`, so capital letters still find it.
- **Wrong addresses:** `src/right-address.ts` sees each request before Astro's own server does. It puts extra slashes right and makes a stray % Page not found. `src/addresses.ts` decides which page an address means. This runs only in a built site, not with `npm run dev`.
- Nothing about the student leaves the browser. If a page would store or send anything new, stop and ask Richard.

## Feedback

| What | Where |
|---|---|
| The bar and its sheet, on every page | `src/feedback/Feedback.tsx`, from `layouts/Site.astro` |
| What a note holds | `src/feedback/note.ts` |
| Notes that wait in the browser, one per key, `met:feedback:<note ID>` | `src/feedback/waiting.ts` and `send.ts`. “Delete all my tests” clears them through `removeAll()` |
| Taking a note, and saying whether feedback works | `src/pages/api/feedback.ts` and `health.ts` |
| Saving once, the daily cleanup, the log | `src/feedback/server/service.ts` |
| Everything Notion needs to be told | `src/feedback/server/notion.ts` |

- **To open the sheet from a page:** make a link with `href="/feedback"` and `data-open-feedback`. A plain press opens it over the page. With JavaScript off, the link goes to `/feedback`.
- **The page a note records** comes from the address. If yours can't tell, put `data-feedback-page="page-not-found"` on its `<main>`.
- **The log never has an answer, a tester code or an address in it.** Don't log an error as it is: Notion's can repeat what was sent. Use `safely()`.
- **60 notes an hour from one address** goes by the address of whatever connects to the server. Behind a hosting service, that can be the same for many students. The documents don't say which address header to trust, so the server trusts none.
- **The checks never reach the real Notion.** The sample site only knows a stand-in, `scripts/behavior/notion.ts`. The live site leaves Notion alone while only this computer can open it.

### Setting up Notion

Make a database with these columns. Spell the names exactly like this. Notion adds the choices of a Select column by itself.

| Column | Type | What's in it |
|---|---|---|
| `id` | Title | The note's random ID |
| `sent` | Date | When the server got it |
| `page` | Select | Where the student was |
| `guide` | Text | Which major's page |
| `section` | Select | Which part of that page |
| `closerLook` | Number | Question 1, from 1 to 5 |
| `newMajor` | Select | Question 2 |
| `easyToUse` | Number | Question 3, from 1 to 5 |
| `mostUseful` | Select | Question 4 |
| `recommend` | Number | Question 5, from 1 to 5 |
| `whereNow` | Select | Question 6 |
| `comment` | Text | Question 7 |
| `testerCode` | Text | |
| `device` | Select | Phone, tablet or computer |
| `testsTaken` | Number | |
| `interestCode` | Text | |
| `browserId` | Text | The browser's random ID |

1. In Notion, make an internal connection. It needs three abilities: **Read content**, **Insert content** and **Update content**. It needs no user information and no comments.
2. Give that connection access to this one database and nothing else.
3. Put its key in `NOTION_TOKEN` and the database's ID in `NOTION_DATABASE_ID`, in the hosting service's settings. Set `HOST` to `0.0.0.0` there too. Without that, nobody can reach the server, and feedback stays off.

- **Use the database only for these notes.** Anything in it older than 25 days goes to Trash, also rows added by hand.
- **If the key has an end date,** feedback stops on that day.
- **A Free Notion workspace can fill up.** Each note counts toward its block limit, and deleting notes doesn't give the room back.

### Is it working?

Open `/api/health`. It answers `200` with `"feedback": "working"`, or `503` with `"not working"` and one of these reasons:

- "Its settings aren't complete": one of the three settings above is missing.
- "A column in its Notion database is missing or has the wrong type": the log says which. New notes may be refused. Old ones still go to Trash.
- "The last note wasn't saved": Notion refused a note or didn't answer.
- "The last cleanup of old notes failed": also when Notion can't be reached.

After a note wasn't saved, it goes back to `working` when a note is saved. If no student sends one, send one yourself to check. After anything else, it goes back by itself at the next look at Notion, at most 15 minutes later. Don't make a hosting service restart or stop the server because of this address: the rest of the site works without Notion.

The cleanup starts with the server and runs every 24 hours after that, so the hosting service must not put the server to sleep.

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

## The review page

`/dev/review` is in `src/dev/review.astro` and `src/dev/review/`: `read.ts` reads the files, `match.ts` puts each checker's result with its claim, `view.ts` works out what to show, and `ReviewPage.astro` draws it. A result that could belong to two claims isn't guessed. It's listed on its own.

The sample site has the page, for the checks. The real content has it only while `npm run review` runs, and `scripts/check-live-build.ts` stops a live build that has it.

## Tests

| What | Where | Run it alone |
|---|---|---|
| What the page works out | `tests/<page>.mjs`, listed in `tests/all.mjs` | `node tests/major.mjs` |
| What happens when it's used: scrolling, pressing, the keyboard, large text, JavaScript off | `scripts/behavior/<page>.ts`. `kit.ts` there has three checks every page needs | `node scripts/check-behavior.ts copy link` |
| The related-majors map, for all 290 majors | `scripts/check-map.ts` | `node scripts/check-map.ts geology` |
| Scrolling sideways, text size, tap targets, at every page size | `scripts/check-pages.ts`, by itself | `node scripts/check-pages.ts --page /majors/geology` |
| The test's lenses, for all 290 majors: nothing cut, “5 in a row” only after a fifth win and inside the glass, room for a note | `scripts/check-lenses.ts`, on `/dev/lenses` | `node scripts/check-lenses.ts 1366x641` |
| The printed summary: two pages at most, sections whole, black, 11 point or bigger. The browser's own Print: every source, at 21 scales on Letter and A4, for every sample guide and the three real guides with the longest pages | `scripts/check-print.ts`, by itself | `node scripts/check-print.ts` |
| How each state looks, in three themes | `scripts/take-screenshots.ts`, by itself | Open `screenshots/index.html` |

- The last five open the finished sample site, so run `npm run build:samples` first.
- The behavior checks use Chromium. `BROWSER=webkit` before the command uses the engine behind Safari instead, and `BROWSER=firefox` uses Firefox. Install either once with `npx playwright install webkit` or `firefox`. A few checks work only in Chromium, because they print, or slow the processor down.
- "Automatic test" states go in the first or second row. If one has no page to open, name its test under `testedOnly` in `src/dev/built-states.js`, and `/dev/states` says "Automatic test only".
- "First screenshots" states wait for Richard. Save one in `approved-screenshots/` only after he approves it.
- `npm run check` runs everything. Show Richard its output, and each changed state beside its picture.
