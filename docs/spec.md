<!-- Copied from “Major Eye Test: product spec” on Dec 25, 2026. “The canvases” are the images in design/, and links point to files in this repo. -->

# Major Eye Test: product spec + Claude Code handoff

Dec 22, 2026 · @Richard Thomchick

## Summary

This spec describes Major Eye Test: what it does, how it behaves and how to build it. It’s a new product, built from scratch in Astro on the Carotte design system, following the designs in Figma. The first phase of the buildout works from the Claude page canvases. The spec covers the eye-exam test, results and history, Browse majors, researched guides (89 in the first set), the school finder and tester feedback. The PRD covers the problem, the hypothesis and how we’ll know it’s working.

Where the sources disagree, the canvases win on look and layout, the [writing style guide](style-guide.md) decides wording (Richard, Dec 22), the UX copy pass is a closed review, kept as history (reviewed with Richard on Dec 18; its Status columns say what was accepted, changed or not taken), this spec wins on data and behavior, the content models win on fields and missing content, and the page models win on exact text and states (Richard, Dec 24). The canvases’ majors, numbers and quotes are sample content: they show the template, not the guide text. The photo banner at the top of guide pages is specified in full under “Guide hero banner”.

**Content models:** finished (Richard, Dec 22). The [content models](content-models.md) decide fields, limits, checks and what shows when content is missing. The [content schema](content-schema.md) is finished too (Richard, Dec 23). Build the data files from it.

**Building it:** the build plan has the stages, repo setup and prompts. This spec says what the app does, not how to run the build.

Design sources

| Source | What it decides |
| --- | --- |
| Page canvases: [Home](../design/home/), [Test](../design/test/), [Test result](../design/test-result/), [My results](../design/my-results/), [Browse majors](../design/browse-majors/), [Major](../design/major/), [How it works](../design/how-it-works/), [Feedback](../design/feedback/), [Global navigation](../design/global-navigation/), Favicon | Look and layout at 1280px and 390px. Each canvas holds only its Carotte States and Carotte Prototypes pages, the official designs (Richard, Dec 22); build from those. Earlier designs are on Design exploration, for reference only |
| [Carotte design system](../packages/carotte/README.md) | Tokens, themes, components (React and plain CSS) and their phone behavior, and the favicon and app icon files |
| [Writing style guide](style-guide.md) | How everything is worded: voice, plain language, sources, inclusive language, guide wording, grammar and the word list. Richard approved it on Dec 22. It decides wording |
| [Content models](content-models.md) | What each kind of content holds: its fields, limits and checks, who fills them, where they appear and what shows when something is missing. Richard approved them on Dec 22 |
| [Content schema](content-schema.md) | How each kind of content is stored and checked: file names, field names, allowed values and what stops the build. Richard approved it on Dec 23 |
| [Page models](page-models/) | Every page’s states and exact text, error messages included. Richard approved them on Dec 23 |
| UX copy pass | History only: the December wording review, closed Dec 22. Its missing-content table and translation notes have moved to the [content models](content-models.md). Richard reviewed it on Dec 18, and its Status columns say what was accepted. It no longer decides wording |
| Design critique | Findings from Dec 11 and their status |

## Product overview

Major Eye Test helps high school and community college students discover college majors and academic interests, then learn what each major really involves. It couples a fast “eye test” game with personalized “test results” and a comprehensive guide to every major.

**Who it's for**

- High school students early in college planning, mostly on phones and school Chromebooks. Many are minors.
- Community college students choosing a major or planning to transfer. They can be any age, including people who are working or coming back to school.
- Parents and counselors, who read the printable results ("Bring this to a counselor") and the user guide.
- A round of young-adult testers (high school age, 14 and up), through tester links and the feedback sheet.

**What it does**

| Part | Page | What the student gets |
| --- | --- | --- |
| The test | Home, then Test | Two majors at a time as lenses A and B; the pick stays, the other is replaced, for a set number of rounds or until they’re done |
| Test result | Test result | A printable "Rx slip" for one test: what the picks point to, the interest code, majors picked most, fields they showed interest in, and guides to explore |
| My results | My results | Every finished test, saved in the browser, plus combined results from the third test on |
| Browse majors | Browse majors | All 290 majors grouped by field, with the student's recent picks first |
| Guides | One page per major | Complete, researched guides only, 89 in the first set, each published once it’s reviewed. Every other major’s page says “This guide is under construction.” |
| How it works | How it works | Plain-language user guide, including what data is kept |
| Feedback | A sheet that grows up from the footer on every page. A direct link, /feedback, opens Home with the sheet up. | Seven optional questions (the last is a comment) and an anonymous tester code |

Page addresses are listed under Architecture and repo.

**Rules every feature follows**

- Every number has a source in the page’s source list. Composites, estimates, AI drafts and "not a quality ranking" lists are labeled as such.
- A label says exactly what its number measures. Never substitute data that answers a different question; stop and ask instead.
- Nothing a student types or picks goes to an AI. The AI features are in the backlog.
- No accounts and no server-side student data in v1; history lives in the browser.
- Plain words, sentence case, "&" in major and field names, and the rules in the writing style guide.

## Architecture and repo

The app is built from scratch with Astro (Richard, Dec 20) on the Carotte design system (Richard, Dec 19). Most pages are built ahead of time from content files in the repo. A small server on Railway handles feedback and opens Test result pages. The test, its scoring and the student’s history run in the browser.

*Diagram: Tests stay in the browser; only feedback a student sends is saved elsewhere (System architecture · browser, server, Notion, data)*

Browser · Test, results, My results · Guides, Browse majors · How it works, feedback · Test, scoring and history · localStorage keeps tests\
Astro app on Railway · Serves prebuilt pages · Checks feedback notes · Sends them to Notion · Clears old notes daily\
Notion · One row for each note · In Trash after 25 days\
Build scripts · Schools and Fast Facts · Career and outcome figures\
data/ in the repo · Catalog (290 majors) · Guides (89) · Schools, careers, photos\
Approved content · Majors, guides and jobs · Photos from Unsplash · Claude drafts, people approve\
Sources, build time only · Urban Institute IPEDS API · BLS, NY Fed, Scorecard\
HTTPS\
notes\
built into pages\
writes\
added\
used only when building

Outside data sources are used only when content is built, never when a page loads. The server sends feedback notes to Notion and clears old ones every day.

**Repo layout** (monorepo; Richard, Dec 21)

| Folder | What it holds |
| --- | --- |
| `apps/web` | The Astro app: pages, server routes, and the code for the test, scoring and history |
| `packages/carotte` | The Carotte design system, as its own self-contained package |
| `data/` | Content and data files. What’s in each is in the [content models](content-models.md) |
| `schema/` | The content schema, written from the finished content models |
| `scripts/` | Data builds, validation and the test simulation |
| `docs/` | This spec and its supporting docs |
| `tests/` | Automated tests |
| design/ | Pictures of the page designs |
| fixtures/ | Made-up samples for building and testing. They never reach the live site |
| research/ | The evidence behind each guide and job. It never reaches the live site |

**Page addresses** (approved by Richard, Dec 23)

| Page | Address | How it’s made |
| --- | --- | --- |
| Home, with the test settings | `/` | Built ahead |
| Test | `/test` | Built ahead; the test runs in the browser |
| Test result | `/my-results/test-<number>` | Made on request; the browser fills in the saved test |
| My results | `/my-results` | Built ahead; the browser fills in saved tests |
| Browse majors | `/majors`; `/majors#field-SCI` opens a field | Built ahead |
| Guide page | `/majors/<id>` | Built ahead, one page per major (290) |
| How it works | `/how-it-works` | Built ahead |
| Home, with the feedback sheet open | `/feedback` | Built ahead |
| 404: Page not found | Any address that doesn’t exist | Built ahead |

Each test result’s address sits under My results. The tests exist only in the student’s browser. Opening a result sends the server its test number, but not the picks. A test that isn’t in the student’s browser opens “404: Page not found”. An address uses # only for a real place on a page, such as /majors#field-SCI.

**How the parts work**

- **Server:** Astro’s Node adapter in standalone mode. Every page is built ahead except Test result. The server has two addresses of its own: /api/feedback takes in notes, and /api/health says whether feedback is working.
- **Carotte in Astro:** Carotte’s components are React, and Astro turns React into HTML on the server. Carotte works on the server since Dec 24, so a guide’s text shows even before scripts run. Pages import it from `carotte.mjs`, through one shared file that also sets the words.
- **Interactive parts:** send scripts to the browser only for components that need them, such as the test, the charts, the maps, the menus and the feedback sheet.
- **Test and scoring code:** one shared module, used by the browser, the server and the simulation, so all three always agree.
- **History:** one history module reads and writes saved tests in the browser. Nothing else touches them.
- **School finder:** the map and the school list load that major’s school data as a static file, only on the pages that need it.
- **Fonts:** self-hosted. Zilla Slab 500, 600 and 700, and Atkinson Hyperlegible 400, 400 italic and 700 (SIL OFL).

**Server settings** (never sent to the browser)

| Setting | What it does |
| --- | --- |
| `NOTION_TOKEN` | The key for Richard’s Notion connection |
| `NOTION_DATABASE_ID` | The database that holds feedback notes |
| `HOST`, `PORT` | Where the server listens |

Fields have no colors of their own. The banner’s photo edge is Carotte gold on every guide, and charts color series by order, never by field.

## Data and build pipeline

All content is static files in `data/`, built by scripts and committed; nothing is fetched from outside services when a page loads.

The table lists the data the app needs and the rules already decided. Fields, limits and checks are in the [content models](content-models.md). File names are in the [content schema](content-schema.md).

| Data | Where it comes from | Rules |
| --- | --- | --- |
| Majors catalog (290) | Written by hand: name, field, two-letter interest code, math level (1–3) and two descriptions | 10 fields (`SCI CMP ENG HLTH BUS SOC HUM ARTS EDU AGR`). IDs are slugs that spell "and" even when the name uses "&", and they never change, so saved tests and links never break. Athletic Training isn’t in the catalog, because its bachelor’s programs are being phased out in favor of a master’s degree. Colleges still awarded 697 bachelor’s degrees in it in 2023–24. Once testers start, a major is never deleted. An “In the test” yes-or-no field switches it off instead (Richard, Dec 22; see [Major](content-models.md)) |
| Federal program codes | Matched by hand and checked against the NCES CIP 2010→2020 crosswalk | 13 majors have no graduates in the federal data (e.g. Esports Management). Every major’s codes still need a final check |
| School data | IPEDS 2023–24 bachelor's completions, directory and admissions, via the Urban Institute Education Data API (no key) | About 350 polite requests, 3–5 minutes. The build checks the shape of the API’s answers and keeps the last good files if the API fails |
| U.S. map | us-atlas | Albers USA paths worked out ahead of time; no map library in the browser |
| Guides (89) | Claude drafts and checks the claims, then a named person signs off (see Content) | Written new for this app. The build fails if a guide points to a source, a figure or a related major that doesn’t exist |
| Career and outcome figures | BLS, New York Fed and College Scorecard files, downloaded by hand once a year | See Career numbers and Outcome figures below |
| Fast Facts | IPEDS bachelor’s completions for two years | See Part 2 of Guide hero banner |
| Photos | Unsplash. Claude picks, downloads and crops each one. Richard approves it as part of the guide (Richard, Dec 27) | See Part 3 of Guide hero banner |

**IPEDS details the build must handle:** program codes are integers (`03.0104` is queried as `30104`); `award_level=7` is bachelor's; suppressed counts (−3) show as "withheld", not zero; Puerto Rico and territories are listed but not mapped. Those 13 majors show an empty state that points to the majors they’re usually offered within.

**Guide research standard:** career pay, outlook, employers and AI ratings from BLS data files (see Career numbers below), BLS field-of-degree data (2024) where useful; requirements from accreditors, licensing bodies and university admissions and transfer pages; program examples from the repo's own IPEDS data. Data is annual, so rebuild once a year.

**Career numbers (Richard,** **Dec 20):** one shared record per job, built by a script from BLS files that Richard downloads once a year. Guides point to the record and never hold their own copy of a number.

- Each career maps to one BLS occupation code. Entries that aren’t separate BLS jobs (“RN in government”, “Animator at a software publisher”) move to the nearest real job, with the variation described in words and no separate pay.
- Richard approves the list matching careers to BLS codes once, before any guide uses it. Later additions get the same check.
- Every record stores the file name, data year and download date.
- When BLS publishes a job only as part of a wider group, the page shows the group’s typical pay, growth and AI rating, with no pay range and no employers, and says so (Richard, Dec 31).
- Who hires sorts every employer into the same 62 kinds and shows the three largest. An employer is left out if BLS hides a share that could be larger than it. If all three are left out, Who hires is hidden.
- The shares in Who hires are of everyone in the job, the self-employed included, so the three can add up to well under 100%. Self-employed workers aren’t listed as an employer.
- Where self-employment is common (art, music, photography, writing), the page says the pay covers employees only.
- Beside the AI table, the page says the ratings compare jobs and don’t predict job loss. For art and design careers, it adds that the ratings mostly don’t reflect image and video tools.
- The page says “AI”. The source list uses BLS’s current name, “Super Intelligence (SI) exposure categories” (checked on bls.gov Dec 20).
- License rules aren’t in these files, so they stay as written text that gets reviewed.

**Outcome figures in Careers (Richard, Dec 20):** pay after graduating (College Scorecard), and the share in jobs that need a college degree, the share with a graduate degree and unemployment (New York Fed). They can cover a broader group than the major, and the label always names that group. The number of years after graduating comes from the College Scorecard file and is never typed. Unemployment is compared only with all recent graduates, from the same New York Fed table (Richard, Dec 22; see [College and Outcome group](content-models.md)).

- A group is used only if it includes the major, not if it’s just similar. If none does, the figure is hidden. Richard approved the groups for all 290 majors on Dec 31, 2026. The reasons are in `research/majors/outcome-groups.md`. Music Education was rechecked: its College Scorecard group is teacher education for specific subjects, and it has no New York Fed group.
- Each figure stores the group, who was counted and the data year.
- Wording, headlines included: “jobs that need a college degree”, never “jobs that use their degree”; “Nearly half of adults with an earth sciences degree also have a graduate degree”, never “go on to earn”.
- The pay figure says it covers working graduates who received federal student aid.
- Headlines are built from the same figures, so a headline and its number can’t disagree after a data update.
- The graduate-degree share appears in Careers only, never in the banner.
- Richard approves the list matching majors to groups once, before any guide uses it.
- The New York Fed and College Scorecard files join the yearly downloads, and each record stores the file name, data year and download date.

**Interest scores and vibe sliders (Richard, Dec 20):** both stay as estimates on a five-step scale. Claude suggests a step and a reason, and the reviewer approves it.

- Both charts are labeled as estimates. How it works also says the catalog letters are estimates.
- The validator fails a guide if any other type ranks above either of the catalog’s two letters, or if the first letter isn’t highest or tied for highest. Ties are allowed.
- O\*NET’s ratings of a major’s main jobs are a second opinion only. Where they support ranking Conventional above a catalog letter, the catalog changes; where they don’t, the guide’s score comes down.
- Richard approved the types and math level for all 290 majors on Dec 24. They’re in the [major descriptions sheet](major-descriptions.csv). A later change needs a new simulation run, compared with the baseline in Test rules.
- Sliders come from one shared list of pairs, and each guide picks five.
- The shared slider list is in Interest codes and sliders to approve. The interest codes there are out of date.

**Two descriptions per major (Richard, Dec 20):** a lens line of 50 characters or fewer, used only in the test, and the catalog description, used in Browse, search, the major map and pages under construction, with a limit of 85 characters. Every major needs both, and Richard approved all 290 of each on Dec 23.

**Opening quotes (Richard,** **Dec 20):** well-known people, primary sources only: a transcript, a recording, an interview or the person’s own work. Quote sites don’t count. Claude suggests candidates and Richard picks.

- The order stays the same: a quote about the major, then one about its field, then nothing. A missing quote never holds up a guide.
- The first batch is 10 field quotes, one per field. Quotes for single majors come later.
- Each quote stores the words, who said it, when, the setup line, why they’re relevant and the source link. Claims about the person, such as “studied geology at Caltech”, need their own source.
- The limit is 120 characters.

**Tips and first-year courses (Richard, Dec 20):**

- **“If your high school or college doesn’t offer it” tips** show openly under the Get ready steps, with a plain heading, on both the High school and Community college routes. The layout is on the Major canvas (Carotte States). Richard approved it on Dec 23.
- **The general and field tips planned for baseline pages** are on hold. Pages under construction don’t show them (Richard, Dec 22; see [Major](content-models.md)).
- Tips are reviewed like any other text. Check every free class or program that a tip mentions.
- **First-year courses** are labeled as typical and varying by college, and each guide needs a source for them.
- No text may point to a section that isn’t on the page.

**Careers and related majors (Richard, Dec 21):**

- AI exposure uses BLS’s own words: Low, Moderate, High, Very high.
- “Will AI take my job?” opens with one of four set answers, chosen by the data (Richard, Dec 22). A job “holds steady” if its expected drop is 2% or less, using the rounded number students see.
  - **Probably not:** every job is expected to grow or hold steady.
  - **It depends on the job:** the jobs get different answers.
  - **Too soon to tell:** the jobs are expected to shrink, and their AI rating is Low or Moderate.
  - **It might:** the jobs are expected to shrink, and their AI rating is High or Very high.
- A job with only an hourly rate (such as musicians) shows hourly pay with its own label, never converted to a yearly figure. Carotte’s pay bar has an hourly version.
- Each guide lists two to five careers.
- A guide’s hand-picked related majors, each with a short reason, stay as an optional boost to the map built from the catalog. For a major whose guide is under construction, the map uses the catalog alone.

## The test

A student picks between two majors, lens A and lens B; the pick stays and the other is swapped for a new major, until the round count is reached or they choose See my results.

**Setup** (on Home)

- An eye-chart card with Start above the fold on a phone. It remembers the last rounds, fields and Show descriptions choice (met:settings), so a returning student taps Start once; options sit behind Adjust. The start note reads “About 3 minutes. Saved only in this browser.”
- Rounds: 15, 25, 40 or "Until done". Fields: any of the 10, with All, STEM and Non-STEM shortcuts.
- Shows how many in-scope majors the student hasn't seen; when few, suggests adding a field.
- Counselor presets by link: /?rounds=20&areas=SCI,ENG,HLTH&desc=0 (rounds can be 3 to 100, or 0 for until done; desc=0 hides descriptions). A preset link changes the setup for that visit only and never replaces the student’s saved choices (Richard, Dec 22). Tester links: /?t=T07.

**The loop**

- Each lens shows the major's name and a short description. The field shows only when descriptions are turned off. Keys: A or ←, B or →, Z to undo, Esc to cancel; the key hint shows on desktop only. Keys are ignored while typing or in a dialog.
- "Pick N more to see results" until 3 picks; then See my results appears.
- Five in a row: a major picked 5 times running is retired from that test and both lenses refresh. The lens badge counts the streak ("Beat 4 majors in a row"), and on the fifth it pops up, turns gold and reads “5 in a row / Time for a new major”. There’s no toast, and the interface never says “retired” (Richard, Dec 18).
- Decision time is recorded, and passing on a major after more than 1.4× the student’s median time in that test marks a close call.
- Cancel needs a second press if picks would be lost (“Press again to discard your 11 picks”). The global nav hides during a test; the feedback footer stays, and the lenses size to the screen, down to 170px.
- Phone lens size: each lens is clamp(170px, 50svh − 176px − half the note's height, min(76vw, 300px)). The 176px covers the fixed parts of the screen (progress, question, controls, feedback footer). A note under the question takes half its height off each lens: 15px for the one-line playoff note, 27px for the two-line familiar-majors note. On short screens the 170px minimum wins and the controls sit under the feedback bar until the student scrolls, which is accepted (Richard, Dec 20).
- Desktop lens size: the phoropter sizes to the screen height (560–860px wide, about 860px at 1280×800), and names, field labels and descriptions grow with the lens (descriptions about 14–18px). Decided Dec 12.
- Lens description limit: 50 characters or fewer (Richard, Dec 19). Longer text fails the check and is never cut off (Richard, Dec 22). Every lens line is checked on a 170px lens before the list is approved; Philosophy, Politics & Economics (PPE) and TESOL get no separate cap (Richard, Dec 21).
- Phoropter promo: every major carries a promo of title, field and mini-description (see [Major](content-models.md)). The lens reads it, so its length limit can be checked when the content is written rather than discovered on screen.
- On a phone the phoropter stands upright so the lenses stay round, with one row of controls. Long names stay whole (TESOL runs to 55 characters); descriptions are capped at 50 (Richard, Dec 19). The field line shows only when descriptions are off. Off phones, the whole description always shows, with or without the streak badge. Descriptions stay on phones (Richard, Dec 19): a phone lens always shows the description inside the lens, down to the 170px minimum lens, at 13px under 194px across and 14px above; the streak badge takes its place while it shows. A phone turned to landscape lays the phoropter on its side with a 170px minimum lens, and the page scrolls; the feedback bar covering the bottom of the lenses until the student scrolls is accepted (Richard, Dec 20). Phones, and any lens under 275px, shorten the badge to “3 in a row” (Richard, Dec 18). A new major turns in like a lens being dialed into place (from -70° and a blur, 450ms); the one it replaces turns away; a kept major clicks into focus; a streak of 3 or more gets a short gold sparkle; a retirement (5 in a row) has no toast: the badge pops up out of the lens, turns gold and reads “5 in a row / Time for a new major” before both new majors turn in; the interface never says “retired” (Richard, Dec 18). None of it holds up the next pick (motion step 3, decided Dec 18) (off with reduced motion).

**How a test chooses its majors:** the exact rules are in Test rules, below. One shared module holds them, used by the browser and the simulation.

- Repeats are never marked on cards (it would bias choices). Repeat tests show one note that familiar majors are on purpose, and a How it works FAQ explains the mix.
- Change the rules only with a new simulation run, compared with the baseline on the same made-up students.

**Scoring:** the interest code (Holland/RIASEC) uses pick rates; ranking majors across tests uses Bradley–Terry ratings, which adjust for opponents (under winner-stays, a champion collects easy wins).

## Test rules

These are the exact rules for scoring a test and choosing its matchups (Richard, Dec 24). Worked examples for every rule are in [Major Eye Test: test rules and worked examples](test-rules.md). To check a build, use the [test rules examples file](../tests/test-rules/examples/README.md). To compare a rule change with the baseline, use the [test rules simulator](../tests/test-rules/simulator/README.md).

### Results: the interest code

1. **Count.** Each time a major shows, add one showing to both of its types. Each time it’s picked, add one pick to both. Both types count the same, and every round counts, including rounds where a winner stays.
2. **Pick rate.** Picks ÷ showings, not rounded.
3. **Order.** Highest pick rate first. The code is the first three letters.
4. **Leave out** any type that was never picked. The code can then have two letters.
5. **Ties.** More picks goes first. If that’s tied too, the type that was the main (first) letter in more of the picked majors. If still tied, the order is R, I, A, S, E, C.
6. **Combined code.** Add up the picks and showings from every saved test, then use the same rules.

**Toss-up.** The third letter is gray if (the fourth-ranked type’s picks + 1) ÷ that type’s showings is at least the third letter’s pick rate. It’s never gray if fewer than four types were picked. A gray letter still counts as a top type.

**Stable.** A letter in the combined code is Stable when the student has at least three saved tests, the letter is in the code of at least 75% of them (a gray letter counts), and it isn’t the toss-up letter in the combined code.

**Tests with only a few fields.** Under the code, on Test result and My results, show: “This code may say more about the fields you chose than about you. Take a test with all fields to compare.” It shows when any of the six types belongs to fewer than five majors in the chosen fields. My results uses the fields from all saved tests together.

### Results: fields

A field stands out when all three are true:

- It has at least 3 picks, and at least 1 in 5 of all picks.
- It was picked more than half the times it showed up.
- At least two different majors in it were picked.

Name two fields at most, in field-list order: most picks, then higher pick rate, then the app’s field order (SCI, CMP, ENG, HLTH, BUS, SOC, HUM, ARTS, EDU, AGR).

### Results: majors

- **Order in one test:** most picks, then the one picked most recently.
- **Summary sentence:** name up to three majors picked at least twice, in that order. If there are none, use “You picked {majors}.” with the first three. My results uses the “Your top majors” order, and picks from all tests.
- **“Beat N majors in a row”** is the longest run in any one saved test.
- **Student’s shape on a major’s interest map:** each point sits at that type’s pick rate, from 0% at the center to 100% at the edge. A type that never came up sits at 50%.
- **“Strong fit” ring on the related-majors map:** both of the major’s types are in the student’s code, in any order. There are no rings without a saved test.
- **A major switched off after launch** never comes up again. Picks from before still count in the student’s results.

**Your top majors** is ranked by Bradley–Terry ratings:

1. Give every major that came up one pretend win and one pretend loss against an average major rated 1.
2. Start every rating at 1.
3. Work out each new rating from the old ones: (wins + 1) ÷ (the sum, over its rounds, of 1 ÷ (its rating + its opponent’s rating), plus 2 ÷ (its rating + 1)).
4. Repeat until no rating changes by more than one part in a million.
5. List up to five majors picked at least once, highest first. If ratings match to four decimals, more picks goes first, then the one picked most recently.

### Matchups: choosing the next major

The pick stays and one new major arrives. After five wins in a row, that major leaves the test and two arrive. For each arrival, check these in order and stop at the first one that gives a major:

1. **Playoff.** In the last three rounds of a test with a playoff, use its majors.
2. **Repeat or wildcard.** From the second test on, count the majors as they arrive, starting with the first pair as 1 and 2. The 5th, 10th, 15th and so on are repeats. The 8th, 18th, 28th and so on are wildcards.
3. **Opening.** During the opening rounds, show something different.
4. **Turns.** Something different, then a close cousin, then a favorite, and around again. If there’s no cousin or favorite left, show something different.
5. **Nothing new left.** Bring back the major seen longest ago. If two were last seen in the same round, the one the student passed on counts as seen longer ago.

The turn order pauses for repeats, wildcards and the opening, then picks up where it left off.

These are always true:

- The major is in a field the student chose.
- It hasn’t won five in a row in this test, and it isn’t being saved for the playoff.
- It hasn’t faced the current winner in this test.
- It hasn’t faced the current winner in an earlier test, unless every major left has. Then use the one that faced it longest ago.
- When a rule leaves several majors, choose one at random.

### Matchups: what each kind means

- **New:** the student hasn’t seen it in any saved test or in this one.
- **Opening:** a student with fewer than 15 saved picks in all gets one. It’s 35% of the rounds, to the nearest whole number, with halves rounded up (5 of 15, 9 of 25, 14 of 40), or 9 rounds in an “Until done” test. With 15 or more saved picks there’s no opening, and turns start right away.
- **Something different:** a new major from the field the student has seen least. Within that field, it’s the one whose two types they’ve seen least, adding the two counts together. Count each major once for every test it came up in, including this one.
- **Close cousin:** a new major in the same field as the current winner that shares at least one type with it, in any order. After five wins, use the major that just won. For the second major of a new test, use the first one.
- **Favorite:** a new major with both types in the student’s code so far, in one of the three fields they’ve picked most. If there are none, any field will do. “So far” means every saved pick plus this test’s picks.
- **Wildcard:** any new major in the chosen fields.
- **Repeat:** a favorite first, then a close call, and so on, starting again with a favorite in each test. Skip a major already shown in this test.
  - A repeat favorite is a major picked in an earlier test that has come up in the fewest tests. Ties go to the higher place in “Your top majors” when the test started.
  - A close call is the most recent one the student hasn’t seen since. If there isn’t one, use a favorite. If there’s no favorite either, go on to the next step.

### Matchups: the playoff

It needs two saved tests, a test of 15 or more rounds, and four favorites. “Until done” tests don’t have one, and with fewer than four favorites the test ends with ordinary rounds.

1. When the test starts, go down the “Your top majors” ranking from earlier tests. Use only majors in the chosen fields, and skip one that has already faced a major you’ve taken. Stop at four and save them for the end.
2. In the first playoff round, both lenses change to the fourth and third.
3. The winner faces the second, then the winner of that faces the first.
4. The four stand in for the test’s first four repeats. Those places go on to the next step in the list.

### Matchups: the end, and Undo

- A test ends after its last round, when the student presses See my results, or when no major can face the winner. Each way, it’s saved and its results open.
- Undo puts everything back as it was before the last pick, including the turn order. Making the same pick again brings the same next major.

### Simulation baseline

The first simulation ran on Dec 24 with these rules, all 290 majors, all fields and 25-round tests, using 6,000 made-up students. Compare any later change with it, on the same made-up students.

| Measure | After 1 test | After 3 | After 6 |
| --- | --- | --- | --- |
| All three letters right | 28% | 38% | 45% |
| At least two letters right | 89% | 94% | 97% |
| True top five majors on “Your top majors” | 14% | 27% | 34% |
| Head-to-heads repeated from an earlier test | None | None | None |

How strongly types, fields and personal taste affect a made-up student’s picks is an assumption, so these scores compare versions of the rules. They don’t predict real students.

## Test result

Test result is a printable "Rx slip" for one test, in the same order as My results. The finished test is saved before it renders; `/my-results/test-<number>` reopens any test saved in that browser.

| Group | Contents |
| --- | --- |
| Lead | "Your picks point to:" and a short phrase built from the code; the interest code with a short meaning under each letter from the canonical six-type set, the third letter gray when it's a toss-up, and an info button linking to /how-it-works#results (the “Read your results” section); the focus meter, an eye icon with “Early read.” to “Sharp read.” (1 test, 2–3, 4+); How your picks lean (six bars that run right or left from a neutral middle line, for picked more or less than neutral, with “Less” and “More” under the ends; decided Dec 17) |
| Your picks | Majors you picked the most (top six; “Picked N times”, with “Beat N majors in a row” under the name. N is the major’s longest run of wins in that test, from 2 to 5. Below 2, there’s no line); Fields you showed interest in (dots, with “8 of 11” beside each field; a field that showed up more than 12 times gets a short bar instead of dots; decided Dec 17), then “Seen but not picked: x; y; z.” |
| What's next | Explore your top majors: guide cards for the top majors (visible "Read the guide", aria-label “Read the {Major} guide”; while a guide is under construction, “See this major” instead; Richard, Dec 22); Talk it over, with the same two questions for every student; Take another test, with Give feedback as a link; a "Bring this to a counselor, teacher or family member" band with Print test result and a "Reviewed with" line |

- The lead box has a moving rim and a one-time intro when it first scrolls into view (letters build in, the summary fades in); reduced motion skips both. In Carotte the intro is the results reveal (motion step 3, decided Dec 18): the words in the gold rim come into focus from a blur over 600ms, then the rim swells once in a soft gold glow and starts turning while fourteen gold glints in three golds twinkle around it (the Test glints turned up a notch; Richard, Dec 18; on My results the rim’s part waits for the reader’s first scroll), and the interest-code letters rise into focus one at a time.
- Print also sits above the slip, next to My results (n). A print stylesheet hides the nav and footer.
- The slip header stays short; how a test chooses its majors (new, repeats on purpose, playoff, wildcards) is a How it works FAQ.
- In the backlog: What Claude noticed and Claude's suggested majors (Dec 17).
- Left out on purpose: Keep going (+15 rounds), Copy my results, an inline interest-code explainer (it’s on How it works), streak capsules, and a footer line “An exploration game, not a placement test.” The link back to My results says “All results (12)” (decided Dec 18).

## My results

My results (`/my-results`, "My results (n)" in the nav) shows every saved test and, from the third test on, combined results in the same order as Test result. Before the first finished test it isn’t in the nav.

**Storage:** browser localStorage only, behind the history module (see Architecture and repo): `met:sessions` holds up to 50 tests, oldest dropped if storage fills. Tests are numbered in order, starting at 1. A number never changes, even when the oldest tests drop off, and it’s the test’s only ID. After Delete all my tests, numbering starts again at 1 (Richard, Dec 23). No test is stored on the server. If accounts arrive later, the history module is the only part that changes. **Delete all my tests** sits at the bottom of the page and needs a second press (“Press again to delete all your tests”); it also deletes feedback waiting to send, the tester code and the random browser ID, and resets the setup and the “Combined results unlocked” message, then returns the student to Home with a toast, so there is no empty My results page.

**Test history:** one sideways row of cards, newest first (arrows and edge fades on wide screens; swipe with the next card peeking on phones). Each card leads with that test's theme (its "points to" phrase), then the test number and date, the code in smaller type with a gray toss-up letter, picks and majors seen, the major picked most, and View results. Take another test is a text link beside the Test history heading.

**Combined results** (after one or two tests, a full-width panel says "Take two more tests to unlock your combined results." or "Take one more test…", with Take another test)

| Group | Contents |
| --- | --- |
| Lead | "Across your tests, your picks point to:" (same rim and intro as Test result). Then, laid out like Test result (decided Dec 18): the combined code and the focus meter on the left, How your picks lean across all tests on the right (the same diverging bars as Test result), and nothing else. Your code, test by test (the strip of each test’s code) is hidden for now (Richard, Dec 18); Carotte keeps CodeStrip for when it comes back. |
| Your picks | Your top majors (Bradley–Terry ranked, no percentages; "Picked in N tests. Beat 5 majors in a row." under the name) beside Recent picks, which uses the Browse majors rule (decided Dec 17): the majors picked most, newest test first, so both pages show the same order; My results shows the first five and Browse up to seven. Your top majors also stops at five (decided Dec 18). Each row has the count on the right (“5×”) and the streak and test under the name. Neither column has a lead-in line under its heading. Then How much you've explored; Your fields, test by test (field × test heat strip, one column per test, newest first, names pinned left, top 5 with Show all; five shades with a “Picked less … Picked more” key and a “Didn’t come up” swatch, and each cell’s value on hover or tap; decided Dec 17) |
| What's next | Talk it over; the counselor band with Print combined results |

- An interest letter gets the Stable badge when it was in the top three in at least three out of four tests, with at least three tests taken, and it isn’t a toss-up now. After exactly three tests, that means all three. “Your first two letters are holding steady.” shows only when both of those letters are Stable (Richard, Dec 22).
- In the backlog: What Claude noticed across your tests (Holds steady and Shifting) and Claude's next-test card (Dec 17).
- A major’s page uses the code from the student’s latest test after one or two tests, then the combined code from the third test on.

## Browse majors

Browse majors (/majors) is headed “Browse majors”, with the intro “290 majors across 10 fields, from Nursing to Toy Design.” It lists every major grouped by field, with the student's recent picks first.

- Recent picks: up to seven photo cards in a sideways row, the majors picked most, newest test first. Each major shows once, in the place it earned in its newest test (Richard, Dec 23). My results uses the same rule for its Recent picks list (decided Dec 17). Each card has the major’s own photo if there is one (if not, it’s a plain card with no photo, never a field photo; Richard, Dec 20), its name linking to the guide, and its streak (“Beat 5 majors in a row”, the streak rule under Test result; Dec 18). An optional quieter card at the start names the test the picks came from (the testCard tweak, off by default). Arrows tuck in below 1300px.
- First visit, no tests yet: the test promo (Carotte TestPromo) takes Recent picks’ place, under the intro and above search. Decided Dec 17: the Panel, full width (a band edge to edge with a rule above and below), on desktop and phones. Everything is left-aligned on the page column: the heading, one line, then the Take the test button with a short note beside it (decided Dec 18). Phones stack them, with the button full width. The wording (decided Dec 18): “Not sure where to start? Try Major Eye Test.”, “Bring your interests into focus and get personalized major recommendations.”, “No sign-up. Takes about 3 minutes.”
- Search matches major names, descriptions and field names, so a student can type an interest ("animals"); "&" and "and" match alike. Each word a student types has to match the start of a word. Word order doesn’t matter, and singular and plural count as the same (Richard, Dec 23). No match: “No majors match “quidditch”. Try a broader word, like “animals” or “building”.”
- Going back from a major returns the search, the opened fields and the place on the page. This is kept for that tab only and never goes in the address. Opening Browse majors from the header or a link starts fresh (Richard, Dec 23).
- Jump to a field is a menu that scrolls to a field; it doesn’t filter. Then majors grouped by field: 9 shown on desktop, finished guides first (Richard, Dec 22), then Show all; fields fold on a phone. /majors#field-SCI opens a field.
- There’s no “Full guide” badge, because every published guide is complete (Richard, Dec 22). A major whose guide isn’t finished has a quiet “Under construction” label beside its name (Richard, Dec 22; see [Major](content-models.md)).

## Guide pages

Every major has a guide page at `/majors/<id>`. Only complete guides are published (Richard, Dec 22). The first set is 89 majors (nine per field, except Health & Medicine, which has eight); the other 201 come later. Each guide is published once it passes review. Until then, its page says “This guide is under construction.” That page also has the banner, Where to apply, the related-majors map and the source list (Richard, Dec 22; see [Major](content-models.md)). This way, review doesn’t hold up the launch (Richard, Dec 20). A guide is for exploring one major, careers included; comparing majors is secondary. Geology is the reference major on the Major canvas. Five more majors are on Design exploration, useful for checking content length, not for look.

All guide text is written new for this app. The parts below are decided; each part’s fields, limits and what shows when content is missing are in [Guide](content-models.md). A guide is complete when everything we write is filled in, including A day in the life. Everything we have to find, such as photos, quotes, videos and outside data, is optional and never holds up a guide (Richard, Dec 22).

**Page structure** (one scrolling page; components are Carotte’s)

| Part | What it holds | Components |
| --- | --- | --- |
| Banner | Breadcrumb, the major’s name, a one-line pitch, three Fast Facts and a credited photo (see Guide hero banner) | Breadcrumb, MajorBanner |
| Section menu | What it’s like · Who it fits · Careers · Get ready, pinned under the breadcrumb | SectionNav |
| What it’s like | “What it’s like to major in {major}”; an opening quote; a video, or three quick-fact cards when there’s none; The vibe (school vs. work tags, "this ↔ that" scales); A day in the life (a student’s day on a horizontal timeline, marked as a composite) | PullQuote, VideoFrame, QuickFacts, TagCard, Spectrum, DayTimeline |
| Who it fits | “Is {major} a good fit for you?” with how the student’s code overlaps the major’s (or a Take the test prompt); “What are interest types?” disclosure; interest-type bars; the student’s shape over the major’s on an interest map; "You'll probably love it if" and "Think twice if" | FitBars, InterestMap, FitList |
| Careers | Career outlook figures; Common career paths (tabs, each with photo, pay range, how to start, outlook and who hires; each job’s text is written once and shared by every guide that lists it, Richard, Dec 22; see [Job](content-models.md)); "Will AI take my job?", opening with one of four set answers, with a table of Career, Job growth by 2035 and AI exposure (Low, Moderate, High, Very high); “Will I get hired when I graduate?”; “What to do before your first job” (three steps on an arrow); a share band with Copy link and Print a summary | KeyFigures, CareerPaths, AIExposureTable, StatCallout, Pathway, ShareBand |
| Get ready | How students get into the major, what to do on the selected route and “What colleges look for”; a High school / Community college switch; “Pathway into {major}” by grade, ending at the start of college; Where to apply (school list and map) | GetReadyHero, SegmentedControl, Pathway, SchoolList |
| Keep exploring | “More majors to explore”: the related-majors map; Sources. A continuation, not in the section menu | MajorMap, SourceList |

- Navigation: the global header, breadcrumb and section menu pin at the top (decided Dec 8; see Global nav). The menu marks the section in view, and Keep exploring keeps Get ready marked. On phones the menu strip scrolls sideways if it runs out of room.
- Phones: Common career paths scroll sideways with an edge fade and snap, and a partly hidden tab slides into view when picked; labels never shrink or wrap. The career pathway and the grade pathway turn vertical, and the career pathway keeps its arrowhead. The AI table stacks each row and keeps its heading row.
- Related-majors map: the major in the middle, its eight closest relatives on the inner ring and twelve more on the outer ring, sized by how close they are, from the catalog (field, interest types, similar federal codes, math). Richard approves the exact rule in stage 3 of the build plan. A guide’s hand-picked related majors move up on its map and show their reason (Richard, Dec 21). Selecting a major fills a side panel: its field and description, how it relates to the major in the middle, and two actions, Center the map here and Read the guide (“See this major” while its guide is under construction; Richard, Dec 22). A dot marks majors with a finished guide. Reset, the middle dot, an empty spot on the map and Esc clear the selection; after recentering, Reset also takes the map back to the guide’s own major (there’s no separate Back to {major} button). On phones only the inner ring shows, and the panel drops interest code and math.
- Not part of a guide (decided Dec 17 and 20): Myth vs. reality, Insider notes, Try it now, a four-year roadmap (first-year courses are included), Choosing a school, specialties, campus tour questions, video searches and a professional’s day in the life.
- Pages under construction say “This guide is under construction.” (Richard, Dec 22). They also have the banner, with the catalog description as its tagline, then Where to apply, the related-majors map and the source list (see [Major](content-models.md)).

**Get ready**

- Opens “Answer first”: how students get into the major in one or two sentences (open major, apply after the first year, audition, portfolio), what to do on the selected route, “Varies by college” and where to check, and “What colleges look for”: admissions factors only, each with a source (Richard, Dec 22).
- A High school / Community college switch changes the pathway between the grade-by-grade route and the transfer route. The browser remembers the choice (met:stage).
- No checklist (decided Dec 17).
- One kind of content: complete, reviewed and sourced (Richard, Dec 22). There’s no Claude-written plan on request (decided Dec 17).

**Where to apply**

- A ranked list and U.S. map of colleges that awarded the major in 2023–24, linked both ways (select a dot to highlight its school). The list shows the top colleges with a “Show all 352 colleges” button. The admission rate is labeled as covering first-year applicants to the whole college, not transfer students (Richard, Dec 22); the map notes schools in Puerto Rico and other territories that are in the list but not on the map.
- Default sort is graduates in the exact program, labeled “This isn’t a quality ranking.” Other sorts: highest admission rate, with open admission at the top and unpublished rates and colleges with too few applicants last; A–Z; Near me (browser location, never sent). Filters: state (map zooms), public or private, size. On phones the two menus run full width.
- Majors with no federal code say so and point to the majors they're usually offered within. Known caveat: online mega-universities top the graduates sort for some majors; the ranking note explains it.

**Ask about the major** is in the backlog. The page leaves it out completely.

## Navigation, How it works, feedback and review

**Global nav** (on every page)

- A full-width white band pinned to the top with a thin rule under it, content aligned to the page column. Page column (decided Dec 18, taken from the Major guide): every page puts its content in one column, up to 1180px wide with 50px gutters (a 1280px frame), 16px gutters on phones; the header’s wordmark and links, the breadcrumb and the section menu sit on the same column, so the site title and the first line of every page share one left edge at any window width. Bars still run full width. Carotte’s ct-page class, gutter and page-max tokens set the column. Links: Take the test, My results (n), Browse majors, How it works; My results appears after the first finished test. Bold for hover and the current page, plus a bar under the current page; links reserve their bold width so nothing shifts. Browse majors is current on guides, My results on Test result.
- On screens 800px and wider, one top nav shows all four links. Below 800px, the wordmark and a Menu button (hamburger icon plus the word "Menu") share one 54px row, and the whole row stays pinned, so the site title never scrolls away (unless a breadcrumb or section menu pushes it out; see below). Menu opens a panel under the row with all four links as full-width rows, the current page bold with a bar; tapping outside or the X closes it. Desktop row: 68px. Decided Dec 8 and confirmed Dec 11.
- Publishes its height as `--hdr` for every sticky bar and jump target. Hidden during a test; not sticky in print. Rejected: a bottom tab bar, shortened labels.
- Header on phones and desktop (rule decided Dec 17 for phones and Dec 18 for desktop, for every page): the first bar under the header pushes it out of view. That bar is the breadcrumb; on a page without one, the section menu; on a page with neither, the header stays pinned at the top. Once the bar’s own place meets the header’s bottom edge, scrolling down moves the header up in step with the scroll, and the bar takes its place at the top. Any scroll up of a few pixels drops the header back in (200ms). It stays in place while the menu is open, and a jump from the section menu never brings it back. Under reduced motion it reappears without sliding. Adding a breadcrumb or section menu to a page turns this on with no other change. See the prototypes on the Major canvas’s Carotte Prototypes page.
- All links open in the same tab; Back restores scroll position.
- The site title is type only, with no logo beside it. Rejected: the phoropter as a logo next to the wordmark (Richard, Dec 24).

**How it works** (/how-it-works): the user guide for students, parents, counselors and colleagues: taking the test, reading results, My results, guides, Get ready, Where to apply, how Claude helps write guides, "Your data", and FAQs (including how a test chooses its majors). Its "On this page" panel uses scroll spy. Richard approved the text on Dec 18; it’s on the How it works canvas. Content model (Dec 18): each section about a page (What it is, Take the test, Read your results, My results, Browse majors) shows a screenshot of that page (desktop or phone) under its heading, then text that describes the page as a whole rather than each of its parts; Your data, For parents and counselors and FAQs have no screenshot. The screenshots are static images of the finished app, shown with Carotte’s Screenshot component. A script takes all 10 (five pages, desktop and phone) with made-up tests, just before the tester round and again whenever those pages change. Until then, the current pictures are placeholders (Richard, Dec 23). The Claude features section is hidden for now.

**Feedback**

- A 64px white footer pinned to every page, including during the test: "Help improve Major Eye Test. What's working, and what's confusing?" ("Help us improve." at 600px and below) and a Give feedback button. Not dismissible; pages reserve its space. Decided Dec 13.
- Give feedback (in the footer, or the Give feedback link on Test result) expands the footer upward into a sheet over the current page: 78% of the screen tall on desktop, 82% on phone, with the page and its header dimmed behind it. The title and close button stay at the top and Cancel and Send feedback at the bottom; only the questions scroll.
- Seven optional questions: 1. Did it point you to majors worth a closer look? (1–5, Not at all to Definitely) 2. Did it show you a major you hadn’t thought about before? (Yes, No, Not sure) 3. How easy was the test to use? (1–5, Very hard to Very easy) 4. Which part was most useful? (The test itself, My results, What a major is like, Who it fits, Careers, Get ready and where to apply, Not sure yet) 5. How likely are you to recommend it to a friend? (1–5, Not likely to Very likely) 6. Where are you right now? (High school, Community college, Four-year college, Working or taking a break, Something else) 7. Anything else? (a comment, 1,500 characters). Then the tester code (24 characters, “Like T07”). All three scales are 1–5. Q4’s guide options follow the guide’s sections (Richard, Dec 18).
- Send feedback stays disabled until at least one answer is picked or a comment is typed. A bad tester code shows "Tester codes can only use letters, numbers, hyphens and underscores." beside the button.
- The close button, Esc or a click on the dimmed page closes the sheet and keeps the answers until the page reloads; Cancel clears them and closes. While the sheet is open, focus stays inside it and returns to the button that opened it. After a send, the sheet shrinks to "Thanks for the feedback!" with a way back to the page, and the form is cleared.
- The sheet saves the screen it was opened from (and the guide and section) with the answers.
- /feedback is for direct links, such as tester emails (?t=T07). It opens Home with the sheet already up and the tester code filled in. Cancel, Close and Back to the page leave the student on Home. The note records that it came from a direct link.
- Tester codes from /?t=T07 are remembered per browser and attached to notes. Each note also carries screen, device type, tests taken, interest code and a random browser ID; no names, emails or IPs.
- POST /api/feedback: strict validation (known values only, including the 1–5 scales) and 60 notes per IP per hour. Answers and IP addresses are never written to the server log.
- **Notes go straight to Notion (Richard, Dec 24).** They go to Richard’s current free workspace. People are added only as guests. Each note is one row in a database, with nothing inside its page. A note the browser sends twice is saved once.
- **Notes are cleared automatically.** Once a day, the server moves notes older than 25 days to Trash. Notion can keep them up to 60 more, so they’re gone within the 3 months promised to students.
- **If Notion refuses a note or the cleanup fails,** the server writes a log line with no answers in it, and /api/health says feedback isn’t working, so Richard can be warned.
- Notes that fail to send wait in the browser and retry next visit (“We couldn’t send your answers right now. They’re saved in this browser and will send the next time you open Major Eye Test.”).

**Review page:** tabled (Richard, Dec 24). Richard reads notes in Notion. /review shows “404: Page not found”.

## AI features

None are built in this version (Richard, Dec 24). The app calls no AI, and needs no AI key or setting. The earlier plans are kept outside this page, for later.

Claude does help write guides before they’re published, using four skills in the repo that see no student data.

## Design system

The app uses [Carotte](../packages/carotte/README.md), the Major Eye Test design system: tokens, three themes, and React components styled with plain CSS. Its color direction is Atelier: clinic gray, midnight navy for anything you can act on, and antique gold for the phoropter hardware and for whatever is the student’s own. Decided Dec 13–17.

| Part | Rule |
| --- | --- |
| Layers | Palette → roles (`surface-`, `text-`, `rule-`, `action-`, `focus-`, `highlight-`, `feedback-`) → meanings (`lens-`, `rx-rim-`, `viz-`) → component tokens. Pages and components use roles and meanings, never palette steps |
| Reserved colors | Red and green: test lenses A and B, and decorative elements such as the favicon, only. Red is also used for errors and destructive confirms, a step darker and always with an × icon. Gold: the hardware and “you” only. Feedback colors never appear in charts, and chart colors never mean feedback. Success uses navy for now (green if that causes problems); warning is a signal-orange fill |
| Favicon and app icon | The phoropter: blank lenses in browser tabs, A and B in the lenses on phone home screens (Richard, Dec 24). The files are in Carotte’s build/dist/favicon folder, and its Marks page says what each is for. The app copies them to apps/web/public unchanged, links them from every page, and lists the two Android sizes in a web manifest |
| Fields | No field colors. Charts color series by order (`viz-cat-1` first), never by field or rank |
| Themes | Light, dark and high contrast, set with `data-theme` on the html element. Follow `prefers-contrast`, then `prefers-color-scheme`. There’s no theme control (Richard, Dec 24) |
| Type | Zilla Slab (500, 600, 700) for headings and anything that reads like an eye chart; Atkinson Hyperlegible (400, 400 italic, 700) for everything else. Body text never under 14px |
| Shape and depth | `radius-md` for controls and cards, `radius-lg` for the surfaces that hold them, `radius-pill` for capsules. Rules before shadows; only the Rx slip and the home eye chart float |
| Targets and focus | Everything tappable at least `tap-min` (44px), except links inside a sentence or in the Sources list (Richard, Dec 21); `focus-ring` on every interactive element |
| Motion | Built in three steps (decided Dec 18). Step 1, the basics, is in Carotte (Motion page, duration and easing tokens, Motion specimen card): state changes fade over 150ms; menus, popovers and disclosure content fade in over 250ms and leave at once; the feedback sheet rises over 350ms and, when closed, sinks back into the footer over 250ms (Richard, Dec 18); pages cross-fade (view transitions) while the desktop header holds still; height is never animated. Step 2, data visualization, is in Carotte too (decided Dec 18): each chart draws in once, the first time it is mostly in view (40% of it showing, or half the screen for tall ones, held 150ms so a quick scroll past doesn’t use it up; on canvas States boards everything shows finished and motion plays only in the prototypes; Richard, Dec 18) (bars grow from their baseline, dots and cells pop in, spectrum markers start at the middle and travel out to their value, a day-in-the-life timeline builds stop by stop as its line travels from the first stop to the last (Richard, Dec 18), the Major map draws from the middle out; 500ms a mark, 40ms apart); when data changes in place, marks slide to their new values over 350ms; centering the Major map on another major glides the majors that stay, then draws in the rest; hover and tap values appear at once while the highlight fades in over 150ms; numbers never count up. Step 3, marquee moments, is in Carotte too (decided Dec 18), with an eye-exam feel (lenses turn, things go from blurred to sharp; firm, no bounce): the lens turn-in, pick feedback, streak and retirement sparkles, the results reveal (including the focus meter’s current eye coming into focus), a gold “Combined results unlocked” note on the third test’s result whose See combined results button gets a gold ring and glints (new UnlockNote; shown the first time that result opens only; Richard, Dec 18), a pulsing status line while an answer is on its way (Ask about a major), and a shimmer on placeholders (new Placeholder component). The only real wait is Ask about a major, a Claude feature, so boards for the waiting states are parked with Ask (Richard, Dec 18); the pieces stay in Carotte. The test is never held up: lenses stay clickable through all of it. Only the Rx rim and loading states loop. Reduced motion turns everything off, smooth scrolling and the page cross-fade included. Motion closed Dec 18 (Richard); the two new copy lines were closed Dec 19, kept as written (see the copy pass); still open: a real-device check (iPhone SE, Safari) before the tester round |
| Delivery | DTCG token files built with Style Dictionary into `carotte.css` (three themes) and `carotte-foundations.css`; components in `bundle.js` (`window.Carotte`), `carotte.mjs` for Astro, `us-map.mjs` for the college map and `bundle.css`, types in `index.d.ts`. In Figma, three variable collections match the layers |

- Components come in groups (Actions, Navigation, Feedback, Home, Guide, Browse, Test, Results, Major content). Each README gives props, tokens, phone behavior and accessibility. Claude Code can use the React directly or port the markup and CSS.
- Fonts are self-hosted (SIL OFL), because the app makes no outside calls on page load. Carotte’s own pages load them from Google Fonts.
- Buttons: Primary for the page’s main action, Secondary, and Text (link-style) for lesser actions; Copy link and Print a summary on a guide are Secondary and Text. Button text keeps its color on hover inside link-styled areas.
- Layout: content in an 1180px column; header, breadcrumb and footer bands are full width. Phone layout at 600px wide and under, on every page and component (Richard, Dec 20). Carotte’s components follow this by themselves. There are two exceptions below 800px: the header shows the Menu button, and the results card has one column. The lenses also keep their phone form on a phone turned sideways.
- With JavaScript off, Home, Test, Test result and My results show a message asking students to turn it on. Browse majors, majors’ pages and How it works show everything that can be read, without the parts that need it (Richard, Dec 23). Every page then uses the light colors, even on a dark or high-contrast device (Richard, Dec 30).
- Words: sentence case; no tracked all-caps labels, middle-dot strings or arrows appended to links; "&" in major and field names (IDs still spell "and"). Carotte’s Voice & content page lists the fixed names.

## Privacy, accessibility and content rules

These rules protect an audience that includes many minors, and the product's credibility; a change that breaks one needs Richard's explicit OK.

**Privacy**

- The app has no accounts and never stores names, emails or IP addresses. Our host, Railway, keeps a log of visits, with IP addresses, for 90 days. We can’t turn that off. Tests, settings, notes waiting to send and the tester code live in browser localStorage (`met:` keys); "Near me" location never leaves the device.
- The app sets no cookies. Guide videos load only when a student presses Play, because the video’s website may set its own cookies. “Your data” on How it works says so (Richard, Dec 23).
- The server stores no tests, picks or results. A feedback note holds the answers plus the anonymous context listed above, and is kept only in Notion.
- Feedback is used only to make Major Eye Test better, and it’s never sold or shared. Anything published is totals only, with no group smaller than five (Richard, Dec 23).
- The user guide's "Your data" section must match what the code actually sends. Update both together.
- Never name or identify testers; the first tester is "a 17-year-old tester" in any write-up.

**Accessibility**

- Text contrast at least 4.5:1, and 3:1 for large text and marks that carry meaning; high contrast raises these to 7:1 and 4.5:1. Carotte’s build checks every approved color pairing in all three themes.
- Body text never under 14px. One exception (Richard, Dec 19): the lens description is 13px on phone lenses under 194px wide. A 14px floor was applied across all canvases on Dec 12, chart and map labels included.
- Tap targets at least 44px, except links inside a sentence or in the Sources list (Richard, Dec 21); WCAG 2.2 exempts inline targets. The “Picked most” link on a test card isn’t inside a sentence, so it needs the full 44px (Richard, Dec 30). Citation markers have a 44 × 44px tap area (Carotte’s Cite, Dec 17). Side by side, each can be as narrow as 30px, and on neighboring lines as small as 24 × 24px, the least that WCAG 2.2 allows (Richard, Dec 30).
- Every interactive element works by keyboard with a visible focus ring; keyboard shortcuts never fire in form fields or dialogs.
- Color is never the only cue: lenses carry A and B, feedback carries an icon and words, chart series have a legend or labels, and selected states change their border as well as their fill.
- Reduced motion turns all motion off: animations, transitions, smooth scrolling and the page cross-fade, and charts appear finished instead of drawing in (decided Dec 18). Decorative images have empty alt text; charts and maps have text equivalents (the school list mirrors the map; the interest-type bars and the map’s side panel carry what the two maps show).

**Content**

- Every number has a source in the page’s numbered list. Numbered markers sit beside facts, except on the banner, the tagline and the short tags (Richard, Dec 22). Composites (day in the life), estimates (interest scores and vibe sliders) and non-quality rankings (the school list) carry a label.
- Guides are reviewed before publishing; nothing unreviewed reaches students.
- What “reviewed” means (Richard, Dec 20): one named person reads all of a guide’s writing, checks the quote and every checkable fact against a source, cited or not, and signs off. A fact with no source gets one or gets cut. The guide stores the reviewer, the date and the version they approved.
- After an edit, the reviewer approves only what changed. Typo fixes don’t need a new sign-off, and neither does a data refresh (Richard, Dec 20).
- A separate Claude pass checks claims against their sources before the reviewer does and flags problems. It never counts as the sign-off (Richard, Dec 20).
- No typed numbers in written text. Figures, and phrases that depend on them (“faster than average”), are filled in from the data (Richard, Dec 20).
- All 89 guides start as drafts.
- Don't swap in a different data source or a broader measure when the intended one isn't available. Stop and ask (the rejected graduate-degree Fast Fact is the example). One approved exception (Richard, Dec 20): the outcome figures in Careers, which name the group they cover.
- Missing content: a guide with an empty required field stays under construction. If a published guide has one, the build stops and the live page stays as it was. Each optional part hides or falls back (the field’s photo, figures without a number hidden, a field-level quote, the no-video state), so students never see brackets or tokens. The rule for each field is in the [content models](content-models.md).
- Writing rules for every guide (decided Dec 18): follow the writing style guide. Guides have no Ask questions in this version.

## Guide hero banner

Every guide opens with a photo banner: a sticky breadcrumb, the major's name and tagline, three standardized Fast Facts, and a credited photo. The approved design is the Geology banner (Top of the page, Carotte States) on the [Major canvas](../design/major/) (desktop 1280px and phone 390px), built with Carotte’s MajorBanner. Earlier banners for all six sample majors are on Design exploration. Where the Major canvas and this spec differ, the canvas wins on look and this spec wins on data and behavior. Build it in three pull requests, in this order.

### Part 1: Banner layout and breadcrumb

Name, tagline and Fast Facts sit on the left, with a credited photo on the right (desktop) or across the top (phone). The interest lens and match note are in Who it fits, not in the banner. Pay, growth, math level and typical degree aren’t shown as banner facts (decided Dec 17).

**Breadcrumb bar**

- On desktop reads `Majors / <Field name> / <Major name>`; on phones `Majors / <Major name>` (below). "Majors" links to Browse majors, the field links to `#field-<code>` on Browse majors, and the major name is plain text with `aria-current="page"`. The major name is the page title once the banner scrolls away.
- A `<nav aria-label="Breadcrumb">` with an `<ol>`; separators are `aria-hidden`.
- Full-width white bar directly under the global nav, 1px rule above and below in the line color, content aligned to the 1180px column. Sticky at `top: var(--hdr)` for the whole page: it never scrolls away, and the section menu pins directly under it. On phones and desktop it pushes the header out of view as the reader scrolls down and moves up to top: 0; it hides during a test like the header and doesn't stick in print.
- Desktop text 15px, padding 11px top and bottom. Phone text 14px, padding 10px 16px, one line: the major name truncates with an ellipsis.
- On phones the breadcrumb drops the field: `Majors / <Major name>`. That gives the name about 295px at 390px wide, so all but the very longest names (TESOL, 82% shown) fit without truncating.

**Section menu**

- A horizontal menu directly under the banner: What it’s like, Who it fits, Careers, Get ready. Each links to its section; Keep exploring follows Get ready and isn’t in the menu.
- Same band as the breadcrumb: full-width white, 1px rule above and below, links aligned to the 1180px column. Desktop 16px text, 54px tall; phone 15px, 48px tall, scrolling sideways if the names outgrow the screen.
- Sticky directly under the breadcrumb: `top: calc(var(--hdr) + <breadcrumb height> - 1px)`, so the two 1px rules overlap. Once it pins, three bars stay at the top on desktop: global nav, breadcrumb, section menu (165px, measured). On phones the global nav hides on scroll down (see Global nav), so the pinned stack is the breadcrumb and section menu (88px) until the reader scrolls up (142px with the header). Not sticky in print.
- Marks the section being read in bold with a bar, like the global nav (scroll spy).
- Decided Dec 8 (option E, on the Global navigation canvas’s Carotte Prototypes page): the menu never shows the major's name, because the pinned breadcrumb already ends with it. Nothing slides or fades when the menu pins, and the links stay on one row on phones 375px and wider. Set aside after mocking: the name inside the menu (A), name plus a section picker (C), name only while scrolling down (D), a two-row bar (B), and no breadcrumb with a name row (F). Decided Dec 17: when the phone strip does overflow (narrower phones, longer names), the edge with more links fades, as on the career-path tabs, and the marked link slides fully into view as you read on (Carotte SectionNav).

**Desktop (over 600px)**

| Element | Spec |
| --- | --- |
| Layout | Two-column grid, 1.25fr text / 1fr photo, 40px gap, items centered vertically; 44px space above, 52px below |
| Title | `h1`, Zilla Slab 700, 62px, line-height 1.02, 18px below |
| Tagline | Atkinson 400, 22px, line-height 1.45, max 40ch, 32px below |
| Fast Facts | Three equal white cards in a row, 12px gap, 16px padding, `radius-md` corners; label 16px bold, then the value in Zilla Slab 700 at 34px, 8px between |
| Photo | 3:2, `radius-lg` corners, soft shadow, a 6px gold band (Carotte rule-accent) along the bottom edge; fields have no colors |
| Credit | Under the photo, right-aligned, 14px, muted: "Photo: \<Name> on Unsplash" (see Part 3) |

**Phone (600px and under)**

| Element | Spec |
| --- | --- |
| Order | Breadcrumb, photo, credit, title, tagline, Fast Facts |
| Photo | 3:2, inside the page margins, 16px rounded corners (radius-lg), soft shadow, a 6px gold band along the bottom edge |
| Credit | Right-aligned, 14px, 8px below the photo |
| Title | 44px, line-height 1.02, 12px below |
| Tagline | 19px, line-height 1.45, 20px below |
| Fast Facts | Three cards in a row, 8px gap, 12px padding; label 14px bold, value 26px; the value never wraps. With compact counts (“3.7k”, “12.5k”) and no unit on growth (“−31%”), every value fits a 109px card at 390px (checked Dec 17) |

- The photo is decorative: `alt=""`. The major's name is already the `h1`.
- Majors without a photo get a generic photo for their field (10 field photos) with its credit (decided Dec 13). Field photos appear only here, on guide banners (Richard, Dec 20). The banner’s states (default, field photo, fewer figures, no figures, phone) and the pull quote’s (major quote, field quote, no quote) are documented in Carotte’s MajorBanner and PullQuote.
- Pages under construction get the same banner; their tagline is the catalog description.

### Part 2: Fast Facts

Every banner shows the same three facts, in this order, all from federal IPEDS bachelor's completions data for the major's own program codes. "Fast Facts" is an internal name; it never appears on the page.

| Order | Label | Value | Definition |
| --- | --- | --- | --- |
| 1 | Colleges offering it | `352` | Colleges that awarded at least one bachelor's degree (first major) in any of the major's program codes in 2023–24 |
| 2 | Graduates per year | `3,700` | Sum of those bachelor's degrees in 2023–24. Shown compact (decided Dec 17): 1,000 or more reads with k, M or B, one decimal at most, always rounded up, “.0” dropped (3,683 → “3.7k”, 4,000 → “4k”); under 1,000 shows as is. Carotte’s MajorBanner formats it (formatFact) |
| 3 | Growth since 2019 | `−31%` | Change in that sum from 2018–19 to 2023–24, rounded to a whole percent. Within ±2% shows "Steady"; otherwise a sign and number with a true minus sign (U+2212), never "0%". The label is “Growth since 2019” (decided Dec 17, replacing the copy pass’s “Change since 2019”), so the value carries no unit: “−31%” |

**Data rules**

- Query: Urban Institute Education Data API, `college-university/ipeds/completions-cip-6/<year>/`, filtered `award_level=7` (bachelor's), `majornum=1`, `sex=99`, `race=99`; sum `awards_6digit`, treating negative codes (missing, suppressed) as 0; follow `next` to page through.
- Use the per-college endpoint, not `/summaries`: the summary endpoint ignores the sex and race filters and returned about 3× the true total in testing (Microbiology 2023: 6,351 vs. 2,117).
- The 2023–24 totals must match the school data exactly; fail the build if they don't.
- 2018–19 used the CIP 2010 code set and 2023–24 uses CIP 2020. Map each major's codes back through the NCES CIP 2010→2020 crosswalk before querying 2018, so a renumbered program isn't counted as a drop.
- The 13 majors with no graduates in the federal data show no Fast Facts; the banner keeps its title and tagline.
- Majors with fewer than 100 graduates in 2018–19 show "Growth since 2019" only if the change is still meaningful; flag them in the build output for review (small bases swing wildly). It’s also hidden when a major includes a federal code that was new in 2020, because the two years count different programs (Richard, Dec 27). A fact without a number is left out and the others close up (Carotte MajorBanner, Fewer figures state).

**Build step**

- A build script writes one record per major: how many colleges offer it, graduates in each of the two years, growth, and the program codes used for each year. It also records both years and the source. The fields are in [Major](content-models.md). File names are in the [content schema](content-schema.md).
- Store raw numbers; format in the page so rules can change without a rebuild.
- Sources go in the guide's Sources list at the bottom of the page, not in the banner: "U.S. Department of Education, IPEDS completions 2018–19 and 2023–24, via Urban Institute Education Data Portal."

**Values for the six mocked-up majors** (checked Dec 7, 2026)

| Major | Colleges | Graduates 2023–24 | Graduates 2018–19 | Growth since 2019 |
| --- | --- | --- | --- | --- |
| Geology | 352 | 3,683 | 5,332 | −31% |
| Industrial & Systems Engineering | 142 | 5,421 | 6,633 | −18% |
| Microbiology | 82 | 2,117 | 2,443 | −13% |
| Music Education | 417 | 3,201 | 3,195 | Steady |
| Studio Art | 512 | 9,281 | 8,983 | +3% |
| Horticulture | 34 | 574 | 521 | +10% |

### Part 3: Photo pipeline

Each major gets one Unsplash photo, cropped to 3:2 at build time for both desktop and phone and served from the repo with a credit. Claude picks, downloads and crops each photo, and Richard approves it as part of the guide (Richard, Dec 27). Nothing is picked at runtime.

**Choosing a photo**

- Look for landscape photos under the free Unsplash License only, never Unsplash+ (Richard, Dec 20). The Unsplash connector can help with searching. Photos are downloaded from their own pages on unsplash.com.
- Show people doing the work where possible (a lab, a field site, a rehearsal), not objects or stock poses. No identifiable minors as the subject, no close-ups of recognizable faces, no prominent logos (Richard, Dec 20), no text in the image.
- The photo must still read when cropped to 3:2; reject panoramas and tall shots.
- Record each choice in a photo record: which major, field or career it’s for, the Unsplash ID and page, the photographer and their profile link, the center of the crop, the download date and the license. Career photos also store alt text. Each record is one photo (Richard, Dec 21). The fields are in [Photo, Quote and Source](content-models.md). File names are in the [content schema](content-schema.md).

**Download and crop**

- Claude downloads each photo with the free download on its unsplash.com page, under the Unsplash License (Richard, Dec 27). If the page blocks it, Claude stops and says so. It doesn’t work around the block or ask Richard to download the photo. Originals go in a backed-up folder outside Git, with the Unsplash ID in each name.
- A major’s photo stays off the live site until its guide is signed off. Until then, the page shows the field’s photo. Changing the photo or its crop later needs a new sign-off. The 6 photos already chosen count as approved (Richard, Dec 27).
- A build script reads the originals from that folder and makes one 1200×800 WebP crop of each, around its crop center, at quality about 78. Commit only the WebP crops.
- Serve with `width`/`height` attributes to prevent layout shift; `loading="eager"` and `fetchpriority="high"` on the hero only.

**Credit**

- Text: "Photo: \<Photographer> on Unsplash", linking the name to the photographer's profile and "Unsplash" to the photo page, both with `?utm_source=major_eye_test&utm_medium=referral` as the Unsplash guidelines ask.
- Repeat the credit in the guide's Sources list.

**Photos already chosen**

| Major | Photographer | Unsplash ID |
| --- | --- | --- |
| Geology | Valentin Lacoste | `U8Zq6oXjAr0` |
| Horticulture | Katrien Van crombrugghe | `mqJp2Bv6bkM` |
| Industrial & Systems Engineering | Alberto Rodríguez | `-aCrA9FmT8Y` |
| Microbiology | Guy Grandjean | `b5wbCTg4vUI` |
| Music Education | Samuel Sianipar | `4TNd3hsW3PM` |
| Studio Art | Cat Guffin | `0Ip-dmYYIcI` |

Order (Richard, Dec 20): the 10 field photos and these 6 first. Field photos don’t belong to a guide, so Richard approves all 10 once, as a set (Richard, Dec 27). Then the guides going to testers, then the rest by field. It’s a goal, not a gate: a missing photo never holds up a guide. Career photos, one per job, wait until after the tester round; a career panel without one closes up, with no gray box.

## Acceptance criteria and test plan

Every pull request must keep the whole-product checks green; the hero banner parts add their own checks, run on the six mocked-up majors plus one major with no guide and one with no federal code.

**Whole product (every pull request)**

- [ ] `npm run build` and `npm run validate` pass (the catalog and every guide are valid, and every source resolves). The build runs the check first and stops if it finds a problem
- [ ] A 15-round test runs start to finish by mouse and by keyboard (A, B, Z, Esc), and results show the counted slip
- [ ] Every test follows Test rules, including when a matchup may repeat and when a test has a playoff; the simulation’s results don't get worse than the baseline
- [ ] My results shows Test history and the unlock panel after one or two tests and combined results from the third (the third test’s result says “Combined results unlocked” with See combined results, the first time it opens); deleting all tests returns to Home with a toast
- [ ] Browse majors search, field jump links and Recent picks work; a guide, a page under construction and a no-code page all load with their Where to apply state, and a half-filled major shows no brackets or tokens
- [ ] Feedback sheet opens from the footer on every page, sends each note to Notion once and keeps the tester code; a direct link opens Home with the sheet up and the tester code filled in
- [ ] A note older than 25 days moves to Trash without anyone doing it by hand; no answer or IP address appears in the server log; and /api/health says so when Notion refuses a note
- [ ] The 10 How it works screenshots show the finished app, with made-up tests only
- [ ] Screenshots at 1280px and 390px of setup, test, Test result, My results, Browse majors and one guide show no overflow, and the nav, breadcrumb and footer never cover content, apart from the test’s controls, which may sit under the feedback bar until the student scrolls (Richard, Dec 20)
- [ ] No new network calls on page load; nothing new written to localStorage or sent to the server without updating "Your data"
- [ ] Every page uses only Carotte role and meaning tokens (no hex values, no palette steps) and renders in light, dark and high contrast; red and green appear only on the test lenses, on decorative elements such as the favicon, and (red only) in errors
- [ ] Every page shows the favicon in light and dark browser tabs, and adding the site to an iPhone or Android home screen shows the app icon
- [ ] Every item under Phones, tablets and Chromebooks below still passes

**Phones, tablets and Chromebooks** (from the Dec 19 mobile diagnostic, which shows where each one fails in today’s designs)

- [ ] Every page sets `<meta name="viewport" content="width=device-width, initial-scale=1">`
- [ ] Checks run at page sizes with the browser’s bars showing: 375×629, 390×664, 440×763, 360×676 and 1366×641, plus 1280×800. 390×844 is a phone’s screen size, not its page size
- [ ] The phone layout starts at 600px on every page and component, checked at 600px and 601px. The header and the results card’s columns are the exceptions, checked at 799px and 800px
- [ ] Every tap target is at least 44×44px, including the wordmark, breadcrumb, chips, map buttons, the High school / Community college switch and citation markers; links inside a sentence are exempt, and so are links in the Sources list. Two source markers side by side share the space between them, so each can be as narrow as 30px. Markers on neighboring lines share it too, so each can be as small as 24×24px, and a press on a number always goes to its own source
- [ ] No text is under 14px except the 13px lens description. Today the phone wordmark, the chart axis and key labels, and the map labels are too small
- [ ] Up to 1040px wide, the AI table keeps all three headings, with “How much AI can do” on its own line
- [ ] With the keyboard open, the feedback comment box and Send feedback stay in view
- [ ] No page scrolls sideways from 320px to 1366px wide
- [ ] With text enlarged to 200%, no page scrolls sideways and both majors’ names stay readable in the lenses
- [ ] The finished app is checked on a physical phone before the tester round

**Hero banner**

**Breadcrumb**

- [ ] Reads `Majors / <Field> / <Major>` on desktop and `Majors / <Major>` on phones, on every guide page; the links work; the major is plain text with `aria-current="page"`
- [ ] Stays pinned while scrolling, on desktop and phone, pushing the header out of view as the reader scrolls down; doesn't stick in print
- [ ] On a 390px screen it stays on one line; every name up to 39 characters shows in full, and the longest (TESOL, 55 characters) truncates with an ellipsis
- [ ] Scroll-depth test at 1280×800 and 390×664 (the Carotte Prototypes page of the Global navigation canvas): the breadcrumb stays pinned flush under the nav for the whole page, the section menu pins flush under the breadcrumb with no gap or overlap, and the pinned stack is no taller than 165px desktop / 142px phone. On phones and desktop, the breadcrumb pushes the header out in step with the scroll and ends at the top, any scroll up brings the header back, and a section-menu jump never does; on a page with neither bar, the header stays pinned
- [ ] Section links land each heading below the pinned menu (`scroll-margin-top` = nav + breadcrumb + menu height), and the menu marks the section in view
- [ ] At 360px wide the section menu shows that it scrolls
- [ ] Tester round: on a phone, students use the section menu to move between sections, and say whether three pinned bars feel cramped

**Banner layout**

- [ ] Desktop at 1280px and phone at 390px match the canvas within a few pixels: sizes, spacing and order as in Part 1
- [ ] No Fast Facts value wraps or overflows its card at 390px (check `scrollWidth <= clientWidth` on each value)
- [ ] The interest lens and match note appear in Who it fits, not the banner
- [ ] A major with no photo shows its field’s generic photo and credit, with no empty box
- [ ] Lighthouse accessibility score unchanged or better; text on cards meets 4.5:1 contrast

**Fast Facts**

- [ ] The six majors show exactly the values in the Part 2 table
- [ ] "Steady" shows for changes within ±2%; negative values use U+2212; nothing shows "0%"
- [ ] The 2023–24 graduate total for every major equals the sum in its school data (build fails otherwise)
- [ ] Majors with no federal code or no reporting colleges show the banner without Fast Facts
- [ ] Sources list at the bottom of the guide names IPEDS (both years) and the Urban Institute portal

**Photos**

- [ ] Every shown photo has a photo record and a credit with both links and UTM parameters
- [ ] Each crop is a 1200×800 WebP under 250 KB
- [ ] No layout shift when the photo loads (CLS under 0.05)

**How to test**

- Add a Playwright script (`scripts/check-hero.mjs`) that loads each test major at the page sizes listed under Phones, tablets and Chromebooks, saves screenshots and runs the overflow and contrast checks. Run it in CI on every pull request.
- Unit-test the formatting helpers (compact counts, Steady threshold, minus sign) with `node --test`.

## Repo setup and launch

Both are in the build plan, so each instruction lives in one place.

## Out of scope, open questions and risks

**Backlog** (planned for after v1, not to be built now)

- Claude’s write-ups on results (Dec 17): What Claude noticed and Claude’s suggested majors on Test result; Holds steady and Shifting and the next-test idea on My results. Until then no page shows them, and How it works doesn’t mention them.
- Feedback review page (Richard, Dec 24): a private page with totals, filters and every note. Its page model is kept. Still to define: how it scores the 1–5 recommend question.
- Smart cropping for photos (Richard, Dec 24): the best crop is found automatically, instead of from one crop center picked for each photo.
- Ask about the major, and Claude’s other live features (Richard, Dec 24). Writing the three Ask questions for each guide waits until then.

**Out of scope for this spec**

- Accounts, the account-aware nav, a phone tab bar and cross-device history: designed on the exam room identity canvas, not to be built until Richard decides.
- Guides beyond the 89, including a ninth Health & Medicine guide (after v1; Richard, Dec 20), and changes to the test rules without a simulation run.
- Backlog ideas not yet approved: a combined prep checklist across a student's top majors, a residential-campus filter, a saved school shortlist, program-level earnings, export and import of history.
- Fast Facts not listed in Part 2. Rejected after review: admission rate (exists only per college; weighted by graduates it made Nursing look 84% easy) and share with a graduate degree (published only for 37 broad fields, not per major).
- Test page on phones: scroll to the controls after the first pick (Richard, Dec 20). On short phone screens the control row (Cancel test, Undo, See my results) sits under the feedback bar until the student scrolls. That is acceptable and not a defect (Richard, Dec 20). Also accepted the same day: the same control row under the feedback bar on a 1366×768 Chromebook, until the student scrolls. Home on phones was fixed instead (Richard, Dec 20): the stack under the eye chart is now Start the test (with its time note), then the test settings card, then the intro paragraph, so the button sits above the feedback bar even at 375×548. Desktop keeps the intro first. Enhancement: when the student picks their first lens, the page scrolls on its own so the controls are in view.

**Still open**

- After the first five guide reviews, Richard decides whether 50 guides, five per field, is still the right target before testers start.
- Two or three colleagues will check 10 signed guides against their sources, one from each field. It’s a second look, not the sign-off. Still to do: ask them, and pick the guides.
- The build plan lists everything else that’s open, with the stage it holds up.

**Also decided**

- **Smallest phone lens (Richard, Dec 19 and 21):** at 170px, the name is 14px and the description is 13px with a 1.15 line height, in a text block 112px wide, raised 4px above center. In landscape the phoropter keeps its minimum size and doesn’t shrink to fit. Carotte does this.
- **Short phones (Dec 19):** on screens up to 600px wide and 760px tall, the question drops to 24px on one line, and the space above and below the lenses shrinks. Under 375px wide, the buttons sit closer so they stay on one row. Carotte does this.
- **Hidden on phones (Richard, Dec 21):** “Jump to a field” on Browse majors, and the sentence explaining the major map’s rings. The school list’s “Most graduates in this major” sort label shows in full and wraps on narrow phones.

**Risks**

| Risk | Effect | Mitigation |
| --- | --- | --- |
| Not deployed yet | The tester round can't start | Go online before recruiting testers (stage 7 of the build plan) |
| Guides drift out of date | Wrong pay, outlook or requirements shown to students | Yearly rebuild of data; dated sources; outside spot-check |
| Browser-only history | Students lose tests when they clear data or switch devices | Explained in "Your data"; one history module, so accounts can be added later |
| Online mega-universities top the school list | Misleading "established program" ranking for some majors | Ranking note today; residential-campus filter later |
| Program code renumbering between CIP 2010 and 2020 | A renamed program looks like a sharp drop in Fast Facts (unchecked for Industrial & Systems Engineering, −18%) | Crosswalk the 2018 codes; flag any major whose code set changed |
| Small majors | A few dozen graduates make growth swing ±50% | Flag bases under 100 for review before showing. Growth is also hidden for majors with a federal code that was new in 2020 |
| Urban Institute API changes or outages | Builds can't refresh school data or Fast Facts | Committed data files; the build checks response shape and keeps the last good file |
| Unsplash photo removed by its author | Credit links break | Crops live in the repo; a yearly check re-verifies photo pages |

As of Dec 25, 2026.
