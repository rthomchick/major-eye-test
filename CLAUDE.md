# Major Eye Test

A web game that helps high school and community college students find college majors worth exploring, with a guide page for each major. Built with Astro and the Carotte design system. Many of its users are minors.

Richard owns this project. He isn't a developer, so explain choices by what they change for him, for students or for the build.

## Where to look

| Question | File |
|---|---|
| How should it look? | `design/`, or `approved-screenshots/` for a state with no drawing |
| How should it be worded? | `docs/style-guide.md` |
| How does it behave? What data does it use? | `docs/spec.md` |
| How does the test choose majors and score? | `docs/spec.md`, "Test rules"; examples in `tests/test-rules/` |
| What fields does content have? What if some is missing? | `docs/content-models.md` |
| What are a page's states and exact words? | `docs/page-models/` |
| What format does a data file use? | `schema/`, explained in `docs/content-schema.md` |
| How do I use a component? | `packages/carotte/README.md`, then that component's README |

## If they disagree

1. The images in `design/` win on look and layout, except where Carotte makes text or tap targets bigger, or draws the majors map differently. There, Carotte wins until the images are redrawn.
2. The style guide wins on wording.
3. The spec wins on data and behavior.
4. The content models win on fields and missing content.
5. The page models win on exact text and states.

`schema/` wins over `docs/content-schema.md`, because the build runs it.

If a conflict changes what a student sees, stop and ask Richard. If something is missing, stop and report it. Never guess.

## Content

- Show only words that come from `data/` or Carotte's text file. Never copy words, majors, numbers or quotes from an image.
- Real content goes in `data/`, and made-up samples go in `fixtures/`. Never copy one into the other.
- Never type a figure into written text, and never invent a value to fill a gap.
- If the right data isn't available, stop and ask. Don't swap in something close.

## Code

- Use Carotte components and its role and meaning tokens. No hex values and no palette tokens.
- Import Carotte through `apps/web/src/carotte.js`. Leave out its `layout` setting, because components follow the screen by themselves.
- Don't edit `packages/carotte`, `design/`, `docs/` or `tests/test-rules/`. Report what needs to change.
- Add or change a file in `approved-screenshots/` only after Richard approves that screenshot.
- The browser, server and simulation share one scoring module. One history module reads and writes saved tests.
- Don't build the AI features, the feedback review page or a theme control.

## Privacy

- No accounts, no cookies, and no new calls to other sites when a page loads.
- Never store or log names, emails, IP addresses or a student's answers. Feedback notes go only to Notion.
- If the app stores or sends anything new, stop and ask. "Your data" on How it works has to match.
- This repo is public. Never commit a key, password or real student data.

## Before you say it's done

1. Run `npm run check` and show its output.
2. Show screenshots of each changed state beside its image in `design/` or `approved-screenshots/`.
3. List anything that fails, is missing or differs from the documents.

Never weaken or skip a check to make it pass.

## Git

- Start each branch from the latest `main`.
- Work on a branch and open a pull request. Never push to `main`, and never merge.
- Never deploy, or create anything that costs money or goes public, without Richard's OK.
- In a new worktree, run `npm ci` first.
