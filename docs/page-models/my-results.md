<!-- Copied from “Major Eye Test: page models” on Dec 25, 2026. “The canvases” are the images in design/, and links point to files in this repo. “Page N” means the file with that number in README.md. -->

# 6. My results

**Status:** approved Dec 23, 2026 · **Canvas:** [My results](../../design/my-results/)

## 1. Purpose, address and ways in

- **Purpose:** keep every test in one place and show what holds steady across them.
- **Address:** `/my-results`. The combined card is `/my-results#combined`.
- **Ways in:** My results in the header, the link back from Test result, or See combined results.

## 2. Parts, in order

| # | Part | Carotte component | Where the content comes from | When it shows |
| --- | --- | --- | --- | --- |
| 1 | Header | GlobalHeader | Shared parts | Always |
| 2 | Title and saved note | Text | App text, page text | Always |
| 3 | Test history | RecentTests, TestCard | Saved tests. Interest type: short phrase. Major: name | Always, newest first |
| 4 | Unlock panel | UnlockPanel | App text | One or two tests |
| 5 | Print | Button | Page text | Three or more tests |
| 6 | Combined results | RxCard, RxSummary | Worked out from every saved test | Three or more tests |
| 7 | Interest code, eye meter, lean | InterestCode, FocusMeter, LeanMeters | Interest type. Worked out: letters, Stable | Three or more tests |
| 8 | Your top majors | PickList | Major: name. Worked out: ranking | Same, up to five |
| 9 | Recent picks | PickList | Major: name. Worked out: newest test first | Same, up to five |
| 10 | How much you’ve explored | ExploredMeter | Worked out: majors seen, out of all 290 | Same |
| 11 | Your fields, test by test | Heatmap | Field: name. Worked out: counts per test | Same, newest test first |
| 12 | Talk it over, counselor band | List, Handout | App text | Same |
| 13 | Delete all my tests | ConfirmButton | Page text | Always |
| 14 | Feedback bar | FeedbackBar | Shared parts | Always |

**Recent picks** shows each major once, in the place it earned in its newest test. Browse majors uses the same rule.

“Your code, test by test” stays hidden. The page doesn’t suggest a next test.

## 3. Text only on this page

The title is App text: `common.myResults`. The combined card’s title is `unlock.label`, “Combined results”.

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **saved** | Your tests are saved only in this browser. If you clear your browser data or switch devices, you’ll start fresh. | Always | Changed |
| **history** | Test history | Always |  |
| **print** | Print combined results | Three or more tests |  |
| **tests** | {number} tests | Card heading |  |
| **dates** | {first} to {last} | Card heading. If every test was on one day, only that date shows. |  |
| **pointTo** | Across your tests, your picks point to: | Combined |  |
| **oneField** | Across {number} tests, your picks leaned toward one field: {field}. | One field stands out | New |
| **twoFields** | Across {number} tests, your picks leaned toward two fields: {fields}. | Two stand out |  |
| **codeThree** | Your three strongest interest types, across all your tests: | Combined, three letters |  |
| **codeFewer** | Your strongest interest types, across all your tests: | Combined, two letters | New |
| **topThree** | Top 3 in {count} of {number} tests | Under each letter |  |
| **steady** | Your first two letters are holding steady. | Both letters are Stable |  |
| **neutral** | Across all your tests. The middle line is neutral: picked about as often as not. | Combined |  |
| **topMajors** | Your top majors | Combined |  |
| **pickedIn** | Picked in {number} tests. **One:** Picked in 1 test. | Under each top major |  |
| **explored** | How much you’ve explored | Combined |  |
| **fieldsTitle** | Your fields, test by test | Combined |  |
| **showAll** | Show all {number} fields | More than five fields |  |
| **showFewer** | Show fewer fields | List is open |  |
| **delete** | Delete all my tests | Always |  |
| **deleteConfirm** | Press again to delete all your tests | First press |  |

## 4. App text

The same groups as Test result, plus the test cards, the unlock panel and `lens.beatMany` (“Beat 5 majors in a row”), which already exist. The `recent` group (page 12) is shared with Browse majors.

## 5. States

| State | What causes it | What changes | On the canvas? |
| --- | --- | --- | --- |
| **No tests** | Bookmark or typed address | Goes to Home, with no message | No |
| **One test** | n/a | One card, and “Take two more tests to unlock your combined results.” | Yes |
| **Two tests** | n/a | Two cards, and “Take one more test to unlock your combined results.” | Yes |
| **Three tests** | n/a | Combined results, with “Getting clearer. 3 tests in.” | No |
| **Four or more** | n/a | Sharp read | Yes |
| **First two letters Stable** | The Stable rule in the spec | `steady` follows the count. Otherwise the message ends after the count. | Yes |
| **No field stands out** | No field passes all three checks | The field sentence is hidden | No |
| **Few majors for a type** | Any single field, or some small sets | The `results.fewFields` note shows in Carotte’s info box, between the interest code and the eye meter | No |
| **History scrolled** | Arrows or swipe | Edges fade, and both arrows work | Yes |
| **All fields shown** | Show all | The button says Show fewer fields | Yes |
| **Five or fewer fields** | Narrow tests | No Show all button | No |
| **Field didn’t come up** | n/a | Empty, outlined box | Yes |
| **More than 50 tests** | Oldest drop off | Numbers continue, so the newest can be Test 57 while the header says 50 | No |
| **Damaged test** | Bad saved data | It’s skipped, and the rest show | No |
| **Delete, first press** | Delete all my tests | `deleteConfirm` for 3.5 seconds | Yes |
| **Delete, second press** | Same | Goes to Home with the `deleted` message | Yes |
| **Interest code note open** | The info button | The same note as on Test result opens beside the combined code | Yes |
| **Printed** | Print combined results | The combined card alone, on white. See part 9. | Yes |
| **JavaScript off** | Browser setting | common.needsScripts | No |

## 6. Phones

- Test history is a swipe, with the next card peeking in.
- The combined card is one column. The heading details sit under the title.
- Your fields, test by test scrolls sideways, starting at the newest test.
- Delete all my tests moves to the left.

## 7. Links and buttons

| Label | What it does |
| --- | --- |
| Take another test | Home, `/` |
| View results | That test, such as `/my-results/test-20` |
| A major’s name | That major’s page |
| Newer tests, Older tests | Scroll the history |
| Info button, More about interest codes | Same as Test result |
| Print combined results (two places) | Opens the print window |
| Show all, Show fewer | Open or close the list in place |
| A box in the fields chart | Shows its count |
| Delete all my tests | Two presses, then Home |

## 8. Title, link preview, headings and screen readers

- **Page title:** My results | Major Eye Test
- **Link preview:** the same as Home
- **H1:** My results
- **H2:** Test history, then the unlock panel’s sentence or Combined results
- **H3:** Your interest code, How your picks lean, Your picks, What’s next. The parts inside Your picks and What’s next are H4.
- **Read aloud:** “5×” is read as “Picked 5 times”.

## 9. Print

Only the combined card prints, with the same rules as Test result. The fields chart prints its newest 12 tests, and five fields unless the student opened the rest. Then it prints all ten. The print version turns off the chart’s minimum width, so it fits the paper.

## 10. Gaps

**Carotte needs**

Fixed in Carotte, Dec 24, 2026.

- **Results card:** it always uses a main heading. Its level needs a setting.
- **Test history:** with two tests on a wide screen, both arrows show with nothing to scroll.
- **Recent picks:** “5×” isn’t read as words yet.
- **Fields chart:** a print version without its minimum width, and “Show all fields” has to accept a number.

**Settled Dec 24:** the scoring rules are in the [product spec](../spec.md), under Test rules.
