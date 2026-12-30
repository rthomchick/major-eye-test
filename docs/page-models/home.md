<!-- Copied from “Major Eye Test: page models” on Dec 25, 2026. “The canvases” are the images in design/, and links point to files in this repo. “Page N” means the file with that number in README.md. -->

# 3. Home

**Status:** approved Dec 23, 2026 · **Canvas:** [Home](../../design/home/)

## 1. Purpose, address and ways in

- **Purpose:** explain the test in a few seconds and start it.
- **Address:** `/`. The address `/feedback` opens this page with the feedback sheet up.
- **Ways in:** the site title, Take the test, a shared link, a counselor link such as `/?rounds=20&areas=SCI,ENG,HLTH&desc=0`, a tester link such as `/?t=T07`, or a feedback link such as `/feedback?t=T07`.

## 2. Parts, in order

| # | Part | Carotte component | Where the content comes from | When it shows |
| --- | --- | --- | --- | --- |
| 1 | Header | GlobalHeader | Shared parts | Always |
| 2 | Eye chart | EyeChart | Page text | Always |
| 3 | Introduction | Text | Page text | Always |
| 4 | Setup card | StartCard | Settings: rounds and fields. Worked out: how many majors | Always |
| 5 | Options | TestOptions | Field: names, order, STEM. Settings. Saved tests: majors seen | After Adjust |
| 6 | Start and time note | Button | Page text. Worked out: minutes | Always |
| 7 | Confirmation | Toast | Page text | After canceling a test or deleting all tests |
| 8 | Feedback bar | FeedbackBar | Shared parts | Always |

## 3. Text only on this page

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **chart** | MAJOR / EYE TEST / WHICH COLLEGE MAJOR / LOOKS MORE INTERESTING TO YOU / A OR B | Always |  |
| **chartLabel** | Major Eye Test: which college major looks more interesting to you, A or B? | Screen readers |  |
| **intro** | Two majors at a time. Pick the one that looks more interesting. Your pick stays and the other one changes. Go with your gut; there are no wrong answers. | Always |  |
| **yourTest** | Your test | First visit, counselor link or changed setup |  |
| **sameAsLast** | Same as last time | Saved test, setup unchanged |  |
| **summaryAll** | {number} rounds, all {total} majors | All fields |  |
| **summaryAllOpen** | Until you’re done, all {total} majors | All fields, no set rounds |  |
| **summaryFields** | {number} rounds, {fields} ({majors}) | Some fields |  |
| **summaryFieldsOpen** | Until you’re done, {fields} ({majors}) | Some fields, no set rounds |  |
| **untilDone** | Until done | Rounds button |  |
| **included** | Includes {number} of {total} majors. **One:** Includes 1 of {total} majors. | A field is on | Changed |
| **unseen** | {number} you haven’t seen yet. **One:** 1 you haven’t seen yet. | Has a saved test |  |
| **seenAll** | You’ve seen them all. | None are new | New |
| **addField** | Add a field to see more new majors. | Fewer than 18 are new, and a field is off | Changed |
| **noFields** | Pick at least one field. | No fields on |  |
| **start** | Start the test | Always |  |
| **time** | About {number} minutes. **One:** About 1 minute. | Set rounds |  |
| **noTime** | Stop whenever you like. | Until done |  |
| **saved** | Saved only in this browser. | Always |  |
| **canceled** | Test canceled. Nothing was saved. | After canceling with picks |  |
| **deleted** | All your tests are deleted, and setup is back to the defaults. | After deleting all tests |  |

## 4. App text

**Already there:** Adjust, Done, the options labels, All, STEM and Non-STEM.

**To add (page 12):** `common.fields` and `common.majors` in the summary, `common.storageBlocked` and `common.needsScripts`.

## 5. States

| State | What causes it | What changes | On the canvas? |
| --- | --- | --- | --- |
| **First visit** | No saved tests | “Your test”, 25 rounds, all fields, descriptions on | Yes |
| **Returning** | Saved test | “Same as last time” with the last setup | Yes |
| **Setup changed** | Any change in the options | “Your test”. The summary, count and time update right away. | No |
| **Options open** | Adjust | Adjust becomes Done | Yes |
| **Until done** | Picked in the options | `noTime` replaces the minutes | Yes |
| **STEM preset** | STEM, in the options | Only the five STEM fields stay on, and the summary and count update | Yes |
| **Few new majors** | Fewer than 18 in the chosen fields | `addField` shows | Yes |
| **No new majors** | All seen | `seenAll`, plus `addField` if a field is off | No |
| **No fields** | All turned off | `noFields` shows, and Start is off | Yes |
| **Counselor link** | Link sets rounds, fields or descriptions | “Your test” with the options open, for this visit only. An unusual number, such as 20, joins the rounds buttons. | Yes |
| **Bad counselor link** | Unknown field, 1 or 2 rounds, or more than 100 | That part is ignored, and the usual setup is used for it. 0 rounds isn’t a mistake: it means “Until done”. | No |
| **Tester link** | ?t=T07 | Looks the same. The code is saved for feedback. | No |
| **Feedback link** | /feedback | The feedback sheet is already up, with the tester code from the link filled in | No |
| **Test canceled** | Cancel test with picks | The `canceled` message. A counselor’s setup stays for this visit. | Yes |
| **All tests deleted** | From My results | The `deleted` message, and first-visit setup | On My results |
| **Saved data blocked** | Browser setting | `common.storageBlocked` shows, and Start is off | No |
| **JavaScript off** | Browser setting | `common.needsScripts` shows in place of the setup card | No |

**Minutes** are rounds × 7 seconds, rounded: 15 rounds is about 2 minutes, 25 is about 3 and 40 is about 5.

## 6. Phones

The order changes to eye chart, Start, time note, setup card, options, introduction. That keeps Start above the feedback bar.

## 7. Links and buttons

| Label | What it does |
| --- | --- |
| Start the test | Saves the setup and opens `/test`. A counselor’s setup isn’t saved. |
| Adjust, Done | Opens or closes the options |
| Rounds, fields, All, STEM, Non-STEM, descriptions | Change the setup in place |

## 8. Title, link preview, headings and screen readers

- **Page title:** Major Eye Test | Explore college majors
- **Link preview title:** Major Eye Test
- **Link preview description:** Pick between two college majors at a time, then see what your picks point to. About 3 minutes, no sign-up.
- **Link preview picture:** the eye chart, on every page of the app. Its description is `chartLabel`.
- **H1:** the eye chart, read as `chartLabel`.
- **Read aloud when they change:** the majors count and both confirmations.

## 9. Print

Nothing special.

## 10. Gaps

**Carotte needs**

Fixed in Carotte, Dec 24, 2026.

- **Rounds buttons:** on a phone, a counselor’s fifth button breaks the row onto two lines.
- **Built-in words:** the eye chart, “Your test” and “Until done” have to come from this page’s text.

**Other gaps**

- **Tight spot:** the setup summary already wraps on phones.
- **To make:** someone has to export the link preview picture.
