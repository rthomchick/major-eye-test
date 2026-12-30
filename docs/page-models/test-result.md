<!-- Copied from “Major Eye Test: page models” on Dec 25, 2026. “The canvases” are the images in design/, and links point to files in this repo. “Page N” means the file with that number in README.md. -->

# 5. Test result

**Status:** approved Dec 23, 2026 · **Canvas:** [Test result](../../design/test-result/)

## 1. Purpose, address and ways in

- **Purpose:** show what one test points to, and lead to the majors behind it.
- **Address:** `/my-results/test-<number>`, such as `/my-results/test-20`. Tests are numbered in order, starting at 1. Numbering starts over after a student deletes all their tests.
- **Ways in:** the last pick, See my results, or View results on My results.
- **Only in the browser that took the test.** In any other browser, the address opens “404: Page not found” or that browser’s own test with the same number.

## 2. Parts, in order

| # | Part | Carotte component | Where the content comes from | When it shows |
| --- | --- | --- | --- | --- |
| 1 | Header | GlobalHeader | Shared parts | Always |
| 2 | Link back, print | Link, Button | Page text. Saved tests: how many | Always |
| 3 | Card heading | RxCard | Saved test: date, setup. Worked out: picks, majors seen | Always |
| 4 | Unlocked note | UnlockNote | Page text | First time the third test’s result opens |
| 5 | What your picks point to | RxSummary | Interest type: short phrase. Field: name. Major: name | Always |
| 6 | Interest code | InterestCode, InfoTip | Interest type: name, definition. Worked out: letters | Always |
| 7 | Eye meter | FocusMeter | App text, page text. Saved tests: how many | Always |
| 8 | How your picks lean | LeanMeters | Interest type: name. Worked out: percents | Always. A type that never came up has no bar. |
| 9 | Majors you picked the most | PickList | Major: name. Worked out: picks, streak | Always, up to six |
| 10 | Fields you showed interest in | FieldDots | Field: name. Worked out: counts | Always |
| 11 | Explore your top majors | GuideCard | Major: name. Guide: published or not | Always, up to three |
| 12 | Talk it over | List | App text | Always |
| 13 | Take another test, Give feedback | Button, Link | App text | Always |
| 14 | Bring this to a counselor | Handout | App text | Always |
| 15 | Feedback bar | FeedbackBar | Shared parts | Always |

**Streak line:** “Beat 4 majors in a row” is the major’s longest run of wins in that test, from 2 to 5. Below 2, there’s no line. Ecology can show “Picked 7 times” and “Beat 4 majors in a row” together, because it lost once and came back.

Claude’s write-ups are in the backlog, so nothing shows in their place.

## 3. Text only on this page

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **title** | Test result | Always |  |
| **allResults** | All results ({number}) | Two or more tests. With one, the link says “My results”. |  |
| **print** | Print test result | Always |  |
| **pointTo** | Your picks point to: | Always |  |
| **pickedOnce** | You picked {majors}. | No major was picked twice |  |
| **codeThree** | Your three strongest interest types: | Three letters |  |
| **codeFewer** | Your strongest interest types: | Two letters |  |
| **firstLook** | One test is a first look. Take another to see what holds. | First test |  |
| **seeCombined** | Your combined results are in My results. | Three or more tests |  |
| **shortFirst** | This test was short: {number} picks. Take a longer one to see more majors. | First test, under 15 picks | Changed |
| **unlockTitle** | Combined results unlocked | Third test, first time |  |
| **unlockText** | 3 tests in. See what holds steady. | Same |  |
| **unlockButton** | See combined results | Same |  |
| **mostPicked** | Majors you picked the most | Always |  |
| **fieldsTitle** | Fields you showed interest in | Always |  |
| **fieldsNote** | Each dot is one time a field showed up. Filled means you picked it. | Always |  |
| **seenOnce** | Seen once, too soon to tell | Field came up once and was picked |  |
| **exploreTitle** | Explore your top majors | Always |  |
| **exploreText** | Read what each one is really like, who it fits and where it leads. | At least one card has a finished guide |  |

**How the eye meter reads.** It always follows the student’s number of tests.

| Tests | Text |
| --- | --- |
| 1 | **Early read.** One test is a first look. Take another to see what holds. |
| 1, under 15 picks | **Early read.** This test was short: 9 picks. Take a longer one to see more majors. |
| 2 | **Getting clearer.** 2 tests in. Take one more test to unlock your combined results. |
| 3 | **Getting clearer.** 3 tests in. Your combined results are in My results. |
| 4 or more | **Sharp read.** 12 tests in. Your combined results are in My results. |

## 4. App text

**Already there:** the interest code labels, eye labels, lean bar readings, field counts, “Picked 5 times”, “Beat 5 majors in a row”, the unlock sentence `unlock.one` and “Reviewed with”.

**To add (page 12):** the `results` group, which My results shares, and `common.fields`.

**The interest code note** is `interest.typesIntro`, then `results.codeOrder` and the `results.moreCodes` link. My results uses the same one.

## 5. States

| State | What causes it | What changes | On the canvas? |
| --- | --- | --- | --- |
| **First test** | One saved test | Link says “My results”, and the first eye is lit | Yes |
| **Two tests** | Two saved tests | `unlock.one` follows the count | No |
| **Third test, first time** | Combined results just unlocked | The gold note, once only | Yes |
| **Four or more tests** | n/a | Sharp read | Yes |
| **Older result** | View results | Same page. The eye meter uses today’s number of tests. | Yes |
| **Short first test** | Under 15 picks | `shortFirst`. A later short test has no message. | Changed |
| **Very short test** | No major picked twice | `pickedOnce` replaces the summary, and the code can have fewer letters | Yes |
| **Picked more times than its longest run** | A major lost and came back | Both numbers show, such as Picked 7 times and Beat 4 majors in a row | No |
| **Toss-up third letter** | One more pick for the next type would have caught the third letter | Gray letter with “(toss-up)” | Yes |
| **Few majors for a type** | Any single field, or some small sets | The `results.fewFields` note shows in Carotte’s info box, between the interest code and the eye meter | No |
| **Some fields only** | Setup | “3 fields” in the heading | Yes |
| **One field only** | Setup | “1 field”, and the summary skips the field sentence | No |
| **No field stands out** | No field passes all three checks | The field sentence is hidden | No |
| **Every field picked** | n/a | “Seen but not picked” is hidden | Yes |
| **No finished guides** | All three under construction | `exploreText` is hidden. Cards say “See this major”. | A note only |
| **Fewer than three top majors** | The same major kept winning | One or two cards | No |
| **Switched-off major** | “In the test: No” | Still shows, with its link | No |
| **Test not in this browser** | Another browser, deleted, or older than the newest 50 | “404: Page not found” (page 10) | No |
| **Interest code note open** | The info button | The note opens beside the code. The button, Esc or a press outside closes it. | Yes |
| **Printed** | Print test result | The card alone, on white. See part 9. | Yes |
| **JavaScript off** | Browser setting | common.needsScripts | No |

## 6. Phones

- Everything stacks in one column, and the guide cards become a list.
- The heading details sit under the title.

## 7. Links and buttons

| Label | What it does |
| --- | --- |
| My results, All results | /my-results |
| Print test result (two places) | Opens the print window |
| See combined results | /my-results#combined |
| Info button | Opens the interest code note. Esc or a press outside closes it. |
| More about interest codes | /how-it-works#results |
| A major’s name, or its card | That major’s page |
| Take another test | Home, `/` |
| Give feedback | Opens the feedback sheet |

## 8. Title, link preview, headings and screen readers

- **Page title:** Test result | Major Eye Test. With JavaScript off, it’s “Major Eye Test”.
- **Link preview:** the same as Home. The page can’t show anyone’s result to someone else.
- **Search engines:** told not to list any test result.
- **H1:** Test result
- **H2:** Your interest code, How your picks lean, Your picks, What’s next. The unlocked note is also an H2.
- **H3:** the parts inside each section
- **Read aloud:** every bar and field has its numbers in words.

## 9. Print

The card prints on white, without the header, link back, guide cards, buttons, info button, Print link or feedback bar. `results.printFoot` goes at the bottom, under “Reviewed with”, with the site’s home address.

Print the finished page on paper before testers start.

## 10. Gaps

**Carotte needs**

Fixed in Carotte, Dec 24, 2026.

- **Interest code:** on phones, “(toss-up)” wraps and pushes one letter’s name out of line.
- **Built-in words:** several headings and the counselor band have to come from App text.

**Other gaps**

- **Settled Dec 24:** the scoring rules are in the [product spec](../spec.md), under Test rules.
- **Canvas sample:** in the three-field sample, Conventional (33%) is in the code but Enterprising (40%) isn’t. The scoring rules now prevent that, so the sample needs new numbers.
