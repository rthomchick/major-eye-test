<!-- Copied from “Major Eye Test: page models” on Dec 25, 2026. “The canvases” are the images in design/, and links point to files in this repo. “Page N” means the file with that number in README.md. -->

# 4. Test

**Status:** approved Dec 23, 2026 · **Canvas:** [Test](../../design/test/)

## 1. Purpose, address and ways in

- **Purpose:** pick between two majors, over and over, without distraction.
- **Address:** `/test`
- **Ways in:** Start the test, or the address itself, which starts a test with the saved setup.

## 2. Parts, in order

| # | Part | Carotte component | Where the content comes from | When it shows |
| --- | --- | --- | --- | --- |
| 1 | Round and progress | GameHead | App text. Worked out: round | Always |
| 2 | Question | Text | Page text | Always |
| 3 | Note | GameNote | Page text | See part 5 |
| 4 | Two lenses | Phoropter | Major: name, test description. Field: name. App text: streak | Always. The field shows only when descriptions are off. |
| 5 | Controls | ConfirmButton, Button | Page text | Always. See my results needs three picks. |
| 6 | Keyboard hint | Text | Page text | Not on touch screens |
| 7 | Feedback bar | FeedbackBar | Shared parts | Always |

There’s no header. The site title isn’t a link here, so a student can’t leave by accident.

## 3. Text only on this page

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **question** | Which looks more interesting? | Always |  |
| **pickMore** | Pick {number} more to see results · **One:** Pick 1 more to see results | Fewer than 3 picks |  |
| **familiar** | You’ll see a few familiar majors along the way. That’s on purpose. | Until 3 picks, if the student has picked a major in the chosen fields in an earlier test |  |
| **playoff** | Playoff: favorites from your past tests face off. | The 3 playoff rounds |  |
| **cancel** | Cancel test | Always |  |
| **discard** | Press again to discard your {number} picks · **One:** Press again to discard your pick | First press, with picks |  |
| **undo** | Undo | Always |  |
| **seeResults** | See my results | 3 or more picks |  |
| **keys** | Keys: A or left arrow, B or right arrow. Z to undo, Esc to cancel. | Not on touch screens | Changed |
| **newMajor** | Round {number}. New major in {side}: {major}. | Screen readers, after each pick | New |

## 4. App text

**Already there:** the round counter and every streak badge.

**To add (page 12):** `common.storageBlocked` and `common.needsScripts`, shared with Home.

## 5. States

| State | What causes it | What changes | On the canvas? |
| --- | --- | --- | --- |
| **Round 1** | Start | Undo is off, and `pickMore` counts down from 3 | Yes |
| **After a pick** | Lens, or a key | The pick stays with its badge. The other lens gets a new major. | Yes |
| **Three picks** | n/a | See my results appears, and `pickMore` goes | Yes |
| **Five in a row** | Same major picked five times | “5 in a row. Time for a new major”, then both lenses change. The winner leaves the test. | Yes |
| **Second test on** | One saved test, with a pick in the chosen fields | The `familiar` note | Yes |
| **Playoff** | Two saved tests, 15 or more rounds and four favorites. Never in “Until done” | The `playoff` note | Yes |
| **Descriptions off** | Setup | The field name replaces the description | Yes |
| **Until done** | Setup | “Round 13”, with no total | Yes |
| **Last round** | Final pick, or no major can face the winner | Saves the test and opens Test result | Yes |
| **Cancel, no picks** | Cancel test | Returns Home at once, with no message | Prototype |
| **Cancel, with picks** | Cancel test | `discard` for 4 seconds. A second press returns Home. | Yes |
| **Reload, Back or close** | With picks | The browser’s own “Leave site?” warning. If they leave, the picks are gone. | No |
| **Feedback sheet open** | Give feedback | Test keys stop working, and the clock that times each pick pauses | No |
| **Student in another tab** | Switching tabs or apps | The clock pauses | No |
| **Few majors, many rounds** | One small field | Majors come around again, the one seen longest ago first. | No |
| **Saved data blocked** | Browser setting | `common.storageBlocked`, in place of the test | No |
| **JavaScript off** | Browser setting | `common.needsScripts`, in place of the test | No |

## 6. Phones

- The lenses stack, with A on top. Turned sideways, they sit side by side.
- The site title and keyboard hint are hidden.
- The badge gets shorter (“3 in a row”) and replaces the description while it shows.
- “Until done” reads “Round 13 of ∞”.

## 7. Links and buttons

| Label | What it does |
| --- | --- |
| Lens A, lens B | Picks that major |
| Undo | Goes back one pick. Picking the same major again brings the same next major |
| Cancel test | Returns Home (see part 5) |
| See my results | Saves the test and opens its result, such as `/my-results/test-20` |

## 8. Title, link preview, headings and screen readers

- **Page title:** Test | Major Eye Test
- **Link preview:** the same as Home
- **H1:** Which looks more interesting?
- **Each lens** reads as one button: the letter, major, description and streak.
- **Read aloud:** `newMajor` after each pick, and the five-in-a-row message.

## 9. Print

Nothing special.

## 10. Gaps

**Carotte needs**

Fixed in Carotte, Dec 24, 2026.

- **Lenses:** they announce five in a row, but not a new major.

**Other gaps**

- **Tight spot:** TESOL in a 170px phone lens. The spec already says it has to fit.
- **Settled Dec 24:** the scoring and matchup rules are in the [product spec](../spec.md), under Test rules. They don’t change this page’s text.
