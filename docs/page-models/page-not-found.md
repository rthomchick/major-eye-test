<!-- Copied from “Major Eye Test: page models” on Dec 25, 2026. “The canvases” are the images in design/, and links point to files in this repo. “Page N” means the file with that number in README.md. -->

# 10. Page not found

**Status:** approved Dec 23, 2026 · **Canvas:** none. The layout copies the top of How it works.

## 1. Purpose, address and ways in

- **Purpose:** say the page isn’t there, and offer a way back in.
- **Address:** it keeps whatever address the student typed, so they can fix a typo.
- **Ways in:** any wrong address, a test that isn’t in this browser, or anything else under `/my-results/`, such as `/my-results/abc`.

## 2. Parts, in order

| # | Part | Carotte component | Where the content comes from | When it shows |
| --- | --- | --- | --- | --- |
| 1 | Header, with no page marked as current | GlobalHeader | Shared parts | Always |
| 2 | Title and message | Text | Page text | Always |
| 3 | One button | Button | Page text | Always |
| 4 | Feedback bar | FeedbackBar | Shared parts | Always |

## 3. Text only on this page

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **title** | 404: Page not found | Always | New |
| **text** | The page or resource you asked for isn’t there. | Always | New |
| **home** | Go to the home page | Always | New |

## 4. App text

None of its own.

## 5. States

| State | What causes it | What changes |
| --- | --- | --- |
| **Wrong address** | Typo, or a page that doesn’t exist | The page as described |
| **Test not in this browser** | Another browser, deleted, or older than the newest 50 | The same page. The browser checks first, so no empty result flashes up. |
| **Student with saved tests** | Saved tests | The header also shows My results |
| **Capital letters or an extra slash** | Such as `/Majors/Geology/` | The right page opens instead, `/majors/geology` |
| **JavaScript off, test address** | Browser setting | `common.needsScripts`, because the browser can’t check for the test |

## 6. Phones

The same, with smaller type. The heading wraps to two lines.

## 7. Links and buttons

| Label | What it does |
| --- | --- |
| Go to the home page | Home, `/` |

## 8. Title, link preview, headings and screen readers

- **Page title:** 404: Page not found | Major Eye Test
- **Link preview:** the same as Home
- **H1:** 404: Page not found
- **Search engines:** told not to list it

## 9. Print

Nothing special.

## 10. Gaps

**For the build:** a wrong address also sends the standard 404 code. A missing test can’t, because only the browser knows which tests it has.
