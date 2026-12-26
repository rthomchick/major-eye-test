<!-- Copied from “Major Eye Test: page models” on Dec 25, 2026. “The canvases” are the images in design/, and links point to files in this repo. Page 11, Feedback review, isn’t included, because it isn’t built. -->

# Major Eye Test: page models

Dec 23, 2026 · @Richard Thomchick

A page model says what goes on one page: its parts in order, where each piece of content comes from, the exact text that appears only there, and what shows in every state. The build is written from these pages.

## How to read it

**Status:** Richard approved every page on Dec 23, 2026, and updated them on Dec 24 and 25. Everything here is decided unless it’s marked **Open** or **Proposed**. Page 11, Feedback review, isn’t built in this version.

Every page model has the same ten parts:

1. Purpose, address and ways in
2. Parts, in order
3. Text only on this page
4. App text
5. States
6. Phones
7. Links and buttons
8. Title, link preview, headings and screen readers
9. Print
10. Gaps

| Word in the tables | Meaning |
| --- | --- |
| **Page text** | Text that appears on this page only. Part 3 has the exact words. |
| **App text** | Shared text. Page 12 has the new and changed entries, and the schema files have the rest. |
| **Settings, Saved tests** | What the browser remembers about this student |
| **Worked out** | Calculated from data or saved tests |
| **{curly brackets}** | Filled in by the app |
| **One:** | The version for a count of one |
| **Mark: blank** | The same words as the canvas |
| **Mark: Changed** | Different words from the canvas |
| **Mark: New** | Not on the canvas |

## Which document decides

| Question | Document |
| --- | --- |
| What goes on a page, and what does its own text say? | This document, until the build starts. Then the text files decide. |
| How does it look? | Page canvases and [Carotte](../../packages/carotte/README.md) |
| How should it be worded? | [Writing style guide](../style-guide.md) |
| What data do we use, and how does the app behave? | [Product spec](../spec.md) |
| What fields are there, and what shows when one is missing? | [Content models](../content-models.md) |
| How is it stored and checked? | [Content schema](../content-schema.md) and its [files](../../schema/README.md) |

## The pages

| Page | Address | Model |
| --- | --- | --- |
| Header, breadcrumb and feedback | On most pages | [2. Shared parts](shared-parts.md) |
| Home | `/`, and `/feedback` with the sheet open | [3. Home](home.md) |
| Test | `/test` | [4. Test](test.md) |
| Test result | `/my-results/test-<number>` | [5. Test result](test-result.md) |
| My results | `/my-results` | [6. My results](my-results.md) |
| Browse majors | `/majors` | [7. Browse majors](browse-majors.md) |
| Major | `/majors/<id>` | [8. Major](major.md) |
| How it works | `/how-it-works` | [9. How it works](how-it-works.md) |
| Page not found | Any wrong address | [10. Page not found](page-not-found.md) |

[Page 12](app-text.md) has the shared text to add or change.

An address uses `#` only for a real place on a page, such as `/majors#field-SCI`.

## How the text is stored

**Every piece of text has one home.**

- **App text** (`app-text.json`) holds anything used on two or more pages, in a shared part or in Carotte’s own words.
- **Page text** (`data/pages/<page>.json`) holds everything else, in one file per page. There are eight: `home`, `test`, `test-result`, `my-results`, `browse-majors`, `major`, `how-it-works` and `not-found`.
- **How it works** sections and FAQs stay in `how-it-works.json`.

Each page file has a `tabTitle`, an optional `linkPreview` and a `text` list. Each entry in the list has the same fields as App text.

## Rules for the build

1. **No cookies.** Guide videos load only when a student presses Play.
2. **Feedback lasts 3 months.** The server deletes old notes automatically and never writes answers to its log.
3. **Reports show totals only,** with no group smaller than five.
4. **The data statement on How it works has to match what the app does.** Change both together.

## Before testers start

1. Take the 10 screenshots for How it works.
2. Print a test result, combined results and one major’s summary on paper.
3. Ask testers to use Give feedback inside the app. An emailed link can open in a different browser, and that note would arrive without their tests.

## Open items

None of these block the build from starting.

1. Character limits. The pages list tight spots to measure.
2. The site’s web address, which printed pages need.
3. The link preview picture. Someone has to export the eye chart.
4. Sources for two sentences on a major’s page: `earlySignal` and `artNote`.
5. A review of the data statement by someone qualified, before the app is shared publicly.
