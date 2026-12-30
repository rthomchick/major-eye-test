# Changelog

What changed in Major Eye Test, newest first.

## Unreleased

### Added

- Checks for the faults found in stage 5: labels in a major's banner and the AI table stay inside their boxes, the test's buttons clear the feedback bar on three short phones, with room for phones that draw letters wider, the longest names fit the lenses on small tablets, interest code names don't touch at 320px, feedback errors start with the × icon, the arrows on Recent picks and Test history show from 601px, and screen readers get the right words for a toss-up and a guide card.
- The behavior checks can run in another browser: `BROWSER=webkit node scripts/check-behavior.ts` uses the engine behind Safari.
- One workspace for the website (`apps/web`) and the Carotte design system (`packages/carotte`), with every package locked to an exact version.
- The website's shell: Astro 7 with its Node server, React 18, Carotte's styles, and fonts served from the site itself.
- The device's theme: high contrast first, then dark, otherwise light. It's set before the page appears.
- Carotte's icons for browser tabs and phone home screens.
- A private page at `/dev/components` that shows every Carotte component in every state. The live build leaves it out.
- Made-up samples for that page, in `fixtures/components.json`.
- The 290 real majors, in `data/majors.json`, made from `docs/major-descriptions.csv` by a script that can run again.
- Astro reads and checks the content through the schema.
- Two builds: the live one, which reads only `data/`, and a sample one with a "Sample content" bar.
- Fuller samples: a complete Geology guide, an Italian guide without its optional parts, 60 colleges, jobs, figures, a quote, drawn photos, and saved histories of 0, 1, 2, 3, 12 and 51 tests.
- A check that refuses samples, example sources and unknown sign-offs in `data/`, and one that looks through the finished live build.
- A private page at `/dev/states` that lists all 153 states.
- `npm run check`, which runs every check with one command, and names the file and the rule when something fails.
- Checks for colors, sideways scrolling, text size and tap targets.
- Screenshots in light, dark and high contrast, with a page that shows each state beside its picture.
- A GitHub workflow that runs the same checks on every pull request and every push to `main`.
- GitHub shares the checks between six computers, so they finish sooner. A test makes sure that none is left out.
- The scoring rules, in one module that the browser, the server and the simulation will share. Tests check it against all the worked examples.
- The rules that choose each major, with Undo, in the same module as scoring. Tests replay every matchup in the worked examples.
- `npm run simulate`, which has the baseline's 6,000 made-up students take tests with the app's own rules and compares the scores with the baseline. `npm run check` runs it too.
- The history module, the only code that reads or writes saved tests and settings in the browser.
- Federal codes for all 290 majors, how each name reads inside a sentence, and “usually offered within” for the 13 majors no college reports. Richard approved them on Dec 26, 2026; the reasons are in `research/majors/major-lists.md`.
- The rule for how close two majors are, with tests that hold it to ten approved maps. The related-majors map will use it.
- The Major page, at `/majors/<id>` for all 290 majors: a finished guide, or a page under construction.
- The header, breadcrumb and feedback bar that every page shares.
- The feedback sheet: Give feedback opens it over any page, and `/feedback` opens Home with it up. Notes go to Notion, each one once. If a note can't be sent, it waits in the browser and goes at the next visit. Notes older than 25 days go to Notion's Trash every day by themselves. `/api/health` says whether feedback is working. It needs a Notion database first: `docs-for-builders.md` says how.
- A private page for each state of the Major page and the shared parts, open from `/dev/states`.
- Test result, at `/my-results/test-<number>`: one saved test's summary, interest code, picks and majors to explore. The server gets only the number. A test this browser doesn't have shows Page not found, and nothing else first.
- My results: every saved test, and combined results from the third one on. Delete all my tests goes Home.
- Both print as the card alone, on white.
- Page not found, with the 404 code. An address with capital letters or an extra slash opens the right page.
- A private page for each state of the three, except a major that's switched off. A test covers that one, because none are.
- A check that uses the pages the way a student would: scrolling, pressing, the keyboard, large text and JavaScript off.
- `docs-for-builders.md`: how a page gets its text, data and states, and how it's tested.
- A check that draws the related-majors map for all 290 majors at 390, 900 and 1280px wide. It fails if two names overlap, or if one major's circle covers another's.
- Real college data, for the 2023–24 school year: 2,221 colleges, and the ones that award each of 277 majors. Every major's page now has its Where to apply list, map and banner figures. The six majors in the spec match its table exactly.
- Browse majors, at `/majors`: all 290 majors by field, with a search, a field menu and Recent picks. `/majors#field-SCI` opens that field. Going back from a major brings back the search, the opened fields and the place on the page. The browser keeps those with that tab's own history, and nothing sends them.
- `npm run colleges`, which gets that data once a year. It saves nothing unless every table is whole, the six majors match and the new files pass the project's own check.
- `npm run photos`, which crops each approved photo to 1200 by 800 from an original kept outside the project.
- How it works, at `/how-it-works`. Each section and question has its own address. Its ten screenshots are taken at Launch; until then the live site shows the text without them.
- The Geology photo, by Valentin Lacoste on Unsplash, with its credit. Richard approved the crop on Dec 27, 2026.
- Growth shows for the 19 majors with under 100 graduates in 2018–19. Richard decided this on Dec 27, 2026.
- `data/closed-colleges.json`, a list kept by hand of colleges that closed before the government's list says so. It has sixteen, each with its closing date and sources. City College-Hollywood, Oakland City University, Marymount Manhattan College, Northpoint Bible College, California College of ASU and Polytechnic University of Puerto Rico-Miami joined on Dec 29, 2026. The site and `npm run colleges` both follow it, so an update can't undo it.
- `data/college-websites.json`, a list kept by hand of colleges whose address in the government's list doesn't work. It gives 32 colleges their right address, each with a source. Richard approved 30 on Dec 28, 2026, and Warner University and Toccoa Falls College on Dec 29. A college with no right address can say so, and its name shows without a link. `npm run colleges` never changes the list.
- "Too few applicants to show a rate", for the colleges with under 20 first-year applicants. They sort with the colleges that have no rate.
- An approval date for photos. A major's photo stays off the site until it has one or its guide is published; its page shows the field's photo until then. Field photos have to have a date.
- A guide's sign-off now covers its photo. If the photo, its crop or the picture changes later, the build stops until there's a new sign-off.
- 38 pairs of majors that always count as close on the related-majors map, such as Economics and Finance. Each is on the other's inner ring, with "Similar subjects" as a reason. Richard chose them by judgment on Dec 26, 2026. `research/majors/major-lists.md` lists them.
- Print a summary, on every finished guide: US Letter paper, black on white. It has the route the student chose and leaves out their interest code. It aims for one page, and a long one goes on to a second with its sections kept whole. A new check prints every finished guide, lists the ones that take two pages, and fails at three.
- A check of the test's lenses: all 290 majors fit at five screen sizes, “5 in a row” shows only after a real fifth win, and a note on a phone makes the lenses smaller. It uses a new private page, `/dev/lenses`.
- Home, at `/`: the eye chart, the setup card with its options, and Start. A counselor's link sets up the test for one visit and never replaces the student's own setup. A tester link saves its code and shows nothing.
- Home's check: its links, messages, blocked saving, keyboard, and every width from 320 to 1366px. Each page's behavior checks now have their own file in `scripts/behavior/`.
- Checks for small tablets, text at 200% on a phone, the feedback bar with JavaScript off, and how many pages a test result prints on. They're in `scripts/behavior/fits.ts`.
- Checks for words that are cut off or on top of each other with text at 200% on a phone, on every kind of page, and for filling in the feedback form at that size by touch and by keyboard. They're in `scripts/behavior/large-text.ts`.
- The Test page, at `/test`: one round at a time, by mouse, touch or keyboard, with Undo, Cancel and the playoff. A finished test is saved in the browser and opens its result.
- A pause for the test, which stops its keys and the clock that times each pick. It starts when the student goes to another tab or app, and the feedback sheet will use it too.
- A temporary scoring check at `/my-results/test-<number>`, on the sample site only, until Test result is built. The live build's check refuses it.
- Test's check: whole tests by mouse and by keyboard, three in a row with a playoff, and each saved result compared with the scoring module.
- Private state pages wait until a page can really take a press, and each one says what its presses should show. On a slow computer, Test's lost the first one. A check opens them all with the processor slowed.
- `docs-for-content.md`, with the college data and photo steps that were in `docs-for-builders.md`.

### Changed

- Twelve approved pictures are new. Eight on the Major page show job growth's own source, two of the feedback sheet show the × icon, and two of the Test page on a phone show the smaller question. Richard approved them on Dec 30, 2026.
- The smallest screen is now 320px wide, not 360px. The page checks look for sideways scrolling from there. The private `/dev/components` page stays at 360px. Richard decided this on Dec 30, 2026.
- How it works says that the test starts with the student's last setup, that the browser remembers which messages they've seen, that a tab remembers their last search, and to close the tab on a shared computer. The feedback sheet says that it sends the section and two random IDs. Richard approved the words on Dec 30, 2026.
- The spec, content models and page models match what the app does: ages with each figure, Show fewer, the AI table's headings and light colors on paper.
- The arrows on Recent picks and Test history show on small tablets too, not only on wide screens. (Carotte)
- Screen readers hear which letter of an interest code is a toss-up on a test card, and “Read the Geology guide” on a guide card. (Carotte)
- Feedback errors start with an × icon, so they don't depend on color. (Carotte)
- In high contrast, the keyboard's outline is thicker. (Carotte)
- “Delete all my tests” now also deletes feedback that's waiting to send, the tester code and the browser's random ID. The choice of high school or community college stays. Richard approved this on Dec 29, 2026.
- While a feedback note is sending, its questions are locked, so an answer can't change without being sent.
- When every test was taken on one day, combined results show that date once: “Dec 20, 2026”.
- The behavior checks now open How it works' private state pages on a slow computer too.
- Claude now picks, downloads and crops every photo, and Richard approves it with the guide. The spec, content models and content schema say so (Richard, Dec 27).
- The documents match the college data: closed colleges, too few applicants, when growth shows, and 13 majors with no graduates, not 14.
- Growth no longer shows for seven majors that include a federal code that was new in 2020. `research/majors/major-lists.md` has the reason.

- College lists cite the government file that says which colleges have open admission.
- The schema no longer expects `figures/us-map.json`, because Carotte has its own state outlines.
- A state with no drawing now gets a screenshot of its whole page.
- Private state pages are checked for sideways scrolling at every 40th width and wherever the layout changes. Real pages are still checked at every width.
- The page check waits until every part of a page has started, then measures until two measurements in a row agree. A slow computer no longer reports small text and tap targets that aren't real.
- The private `/dev` pages are now part of the sample build only.
- `npm test` runs its files side by side.
- A new test never takes the number of a damaged one, as long as that number can still be read.
- If the browser gets stuck on a screenshot, `npm run check` tries once more on a fresh page. If that fails too, it names the component.
- In `CLAUDE.md`, Carotte wins over the design images where it makes text or tap targets bigger, or draws the majors map differently.
- Below 800px, a result shows in one column. On paper it keeps two. (Carotte)
- Locked feedback questions are gray, and the chosen answer is a darker gray. (Carotte)
- In high contrast, locked feedback questions have dashed edges, and locked text boxes are gray. (Carotte)
- `docs/` now covers the list of corrected college websites, everything that “Delete all my tests” deletes, and the date on My results when every test was on one day.
- “Your data” on How it works now covers everything the app keeps or sends: what goes with feedback, what stays in the browser, how long the server remembers an IP address, and what “Delete all my tests” leaves. Richard approved the words on Dec 29, 2026.
- The approved pictures of “An outcome figure is missing” and “College list failed” now show the age note and the outline on Try again, on desktop and phone. Richard approved them on Dec 30, 2026.

### Fixed

- The AI table's job growth heading has its own source. It used to share the marker for the AI ratings. (Carotte and the app)
- On short phones, the test's buttons no longer start under the feedback bar. On the narrowest ones, all three fit on one row. A note under the question can still push them down until the student scrolls.
- On small tablets, the search box on Browse majors has the whole row.
- In Safari's engine, a first visit to a section's address on How it works sometimes stopped halfway. The page now goes straight there, without gliding.
- On small tablets, the labels in a major's banner stay inside their cards. (Carotte)
- On small laptops, nothing in the AI table runs past its edge. (Carotte)
- On small tablets, long names fit inside the test's lenses, with the streak badge too. (Carotte)
- On phones 320px wide, the names in an interest code no longer touch. (Carotte)
- Source markers and the links on test cards are easier to tap, and the keyboard's outline goes around them. (Carotte)
- Links in the header no longer push each other aside when the mouse is over one. (Carotte)
- “Jump to a field” closes when the keyboard moves on, and the option it's on scrolls into view. (Carotte)
- If the college list can't load after “Show all”, the message and Try again come into view, screen readers read the message, and the keyboard is on Try again. Before, all of that was above the screen.
- “Show fewer colleges” goes back to the end of the short list. It used to leave the student far down the page, in Sources.
- The browser's own Print leaves out the college map if the country hasn't loaded yet. It used to print loose dots and numbers.
- Test result, 440 to 600px wide: the date, picks and fields sit under the title, and the guide cards are a list, as on any phone.
- My results, on phones up to 600px wide: the combined card's details always sit under its title. On the widest phones, they were beside it.
- After a canceled test, Home keeps the setup from a counselor's link for the rest of that visit. The student's own saved setup still never changes.
- Each note about ages on a Major page shows with its own figure. Both used to go if either figure was missing.
- An address with extra slashes in the middle goes to the page it means. `/my-results//test-3` was Page not found, and `/majors//geology` kept the wrong address.
- An address with a stray % is Page not found. It was a bare “Bad request.”
- `/dev/states` says “Automatic test only” for a state with a test and no page, and opens Major's “Three or more tests”.
- A feedback comment can have any characters. One with a lone { or } was refused before.
- A printed summary that needs a second page anyway keeps all three “love it” and all three “think twice” lines. Two of each is only for when that makes it fit on one page.
- The printed table of jobs shows hourly pay as “$24.00 an hour”, not “$24.00 typical hourly pay”.
- “5 in a row” shows only when a major really wins its fifth in a row. It no longer shows when a playoff starts, after Undo, or when a major on 4 wins loses. (Carotte)
- On phones, the edge of the lens no longer trims the corners of the gold “5 in a row” badge at the sizes we check. The Lenses check now follows the badge through its animation at six sizes. (Carotte)
- On small laptops, no major's description is cut off, and no long name runs into the edge of the lens. (Carotte)
- On phones, the lenses shrink to make room for a note under the question. (Carotte)
- On the desktop map of related majors, names and circles no longer overlap. Each outer major has a place of its own on the ring. (Carotte)
- On the phone map of related majors, a long name no longer runs into the name next to it. (Carotte)
- With JavaScript off, the links in the phone header have their full 44px to tap. (Carotte)
- “Sources” no longer shows a 0 when a major has no sources yet. (Carotte)
- Notes on `/dev/components` use Carotte's quieter text color, as intended.
- The worked examples now say correctly when the note about too few fields shows. It was wrong in 45 results.
- On small tablets, words in a result no longer overlap or run out of their box. (Carotte)
- With text at 200% on a 390px phone, the pages we check no longer scroll sideways. (Carotte)
- With text at 200% on a phone, students can reach and answer every question in the feedback form. Its heading and buttons used to take up all the room. (Carotte)
- With text at 200% on a 390px phone, words are no longer cut off or on top of each other in results, maps, college lists, job facts and Home's options. (Carotte)
- With JavaScript off, the Give feedback bar is hidden, because it couldn't do anything. (Carotte)
- Every sample test result prints on two pages at most. Many took three. The eye meter's words go under the eyes on paper. (Carotte)
