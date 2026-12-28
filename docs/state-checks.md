# Major Eye Test: page states and how to check them

Written on Dec 25, 2026, from the [page models](page-models/README.md) and the build plan. There are 153 states, and each one is checked in one of four ways.

| How to check | States | What to do |
| --- | --- | --- |
| Matches its image | 71 | Compare it with the image in `design/`. It should match in look and layout. |
| Nearest image | 30 | Not drawn. Compare it with the image named here, and list what should differ. |
| First screenshots | 21 | Not drawn. Show Richard the first screenshots, then follow “Approved screenshots” below. |
| Automatic test | 31 | About what happens, not how it looks. Cover it with a test. |

**Image names:** `home/first-visit` (desktop and phone) means `design/home/first-visit-desktop.png` and `design/home/first-visit-phone.png`. Where only one size is named, only that size was drawn.

**Exact words** come from the page models and `data/`, never from an image.

## Approved screenshots

For the 21 states marked “First screenshots”:

1. Show Richard the desktop and phone screenshots, in the light theme.
2. Once he approves them, save them on the same branch as `approved-screenshots/<page>/<state>-desktop.png` and `-phone.png`, in lowercase with hyphens. For example, `approved-screenshots/home/javascript-off-phone.png`.
3. From then on, compare the state with those two files.

Never add, change or replace a file there until Richard approves it. If a state is built but has no approved screenshots, report it.

## Shared parts

Causes, changes and exact words: [Shared parts](page-models/shared-parts.md), “States”.

| State | How to check | Image |
| --- | --- | --- |
| No tests | Matches its image | `global-navigation/header-no-tests-yet` (desktop), `global-navigation/header-menu-open-no-tests-yet` (phone) |
| One or more tests | Matches its image | `global-navigation/header-12-tests-browse-majors-marked` (desktop), `global-navigation/header-menu-closed-12-tests-browse-majors-marked` (phone), `global-navigation/header-take-the-test` (desktop), `global-navigation/header-my-results` (desktop), `global-navigation/header-browse-majors` (desktop), `global-navigation/header-how-it-works` (desktop), `global-navigation/header-no-page-marked` (desktop) |
| Menu open | Matches its image | `global-navigation/header-menu-open-take-the-test` (phone), `global-navigation/header-menu-open-my-results` (phone), `global-navigation/header-menu-open-browse-majors` (phone), `global-navigation/header-menu-open-how-it-works` (phone), `global-navigation/header-menu-open-no-page-marked` (phone) |
| Links don’t fit | Nearest image | `global-navigation/header-menu-closed-12-tests-browse-majors-marked` (phone) |
| Scrolling a Major page | Matches its image | `global-navigation/breadcrumb-microbiology-top-of-the-page` (desktop and phone), `global-navigation/breadcrumb-microbiology-pinned` (desktop and phone), `global-navigation/breadcrumb-geology-top-of-the-page` (desktop and phone), `global-navigation/breadcrumb-geology-pinned` (desktop and phone), `global-navigation/breadcrumb-horticulture-top-of-the-page` (desktop and phone), `global-navigation/breadcrumb-horticulture-pinned` (desktop and phone), `global-navigation/breadcrumb-music-education-top-of-the-page` (desktop and phone), `global-navigation/breadcrumb-music-education-pinned` (desktop and phone), `global-navigation/breadcrumb-studio-art-top-of-the-page` (desktop and phone), `global-navigation/breadcrumb-studio-art-pinned` (desktop and phone), `global-navigation/breadcrumb-industrial-and-systems-engineering-top-of-the-page` (desktop and phone), `global-navigation/breadcrumb-industrial-and-systems-engineering-pinned` (desktop and phone), `global-navigation/section-menu-at-the-top-of-the-page` (desktop and phone), `global-navigation/section-menu-pinned-what-its-like-marked` (desktop and phone), `global-navigation/section-menu-pinned-who-it-fits-marked` (desktop and phone), `global-navigation/section-menu-pinned-careers-marked` (desktop and phone), `global-navigation/section-menu-pinned-get-ready-marked` (desktop and phone) |
| Scrolling any other page | Automatic test |  |
| During a test | Nearest image | `test/round-1` (desktop and phone) |
| Closed | Matches its image | `feedback/footer-closed` (desktop and phone), `global-navigation/feedback-footer` (desktop and phone) |
| Open, nothing answered | Matches its image | `feedback/footer-opened` (desktop and phone) |
| Opened by a direct link | Nearest image | `feedback/footer-opened` (desktop and phone), `home/first-visit` (desktop and phone) |
| Something answered | Matches its image | `feedback/filled-in-scrolled-to-the-end` (desktop and phone) |
| Changing an answer | Automatic test |  |
| Tester code remembered | Automatic test |  |
| Bad tester code | Nearest image | `feedback/filled-in-scrolled-to-the-end` (desktop and phone) |
| Comment full | First screenshots |  |
| Sending | Nearest image | `feedback/filled-in-scrolled-to-the-end` (desktop and phone) |
| Sent | Matches its image | `feedback/sent` (desktop and phone) |
| Saved for later | First screenshots |  |
| Can’t send or save | First screenshots |  |
| Closed without sending | Automatic test |  |
| Canceled | Automatic test |  |

## Home

Causes, changes and exact words: [Home](page-models/home.md), “States”.

| State | How to check | Image |
| --- | --- | --- |
| First visit | Matches its image | `home/first-visit` (desktop and phone) |
| Returning | Matches its image | `home/returning-same-as-last-time` (desktop and phone), `home/menu-open` (phone) |
| Setup changed | Automatic test |  |
| Options open | Matches its image | `home/adjust-open` (desktop and phone) |
| Until done | Matches its image | `home/until-done` (desktop and phone) |
| STEM preset | Matches its image | `home/stem-preset` (desktop and phone) |
| Few new majors | Matches its image | `home/one-field-mostly-seen` (desktop and phone) |
| No new majors | Nearest image | `home/one-field-mostly-seen` (desktop and phone) |
| No fields | Matches its image | `home/no-fields-picked` (desktop and phone) |
| Counselor link | Matches its image | `home/counselor-link-preset` (desktop and phone) |
| Bad counselor link | Automatic test |  |
| Tester link | Automatic test |  |
| Feedback link | Nearest image | `home/first-visit` (desktop and phone), `feedback/footer-opened` (desktop and phone) |
| Test canceled | Matches its image | `home/after-canceling-a-test` (desktop and phone) |
| All tests deleted | Nearest image | `my-results/after-deleting-everything-back-on-home` (desktop and phone) |
| Saved data blocked | First screenshots |  |
| JavaScript off | First screenshots |  |

## Test

Causes, changes and exact words: [Test](page-models/test.md), “States”.

| State | How to check | Image |
| --- | --- | --- |
| Round 1 | Matches its image | `test/round-1` (desktop and phone) |
| After a pick | Matches its image | `test/after-the-first-pick` (desktop and phone) |
| Three picks | Matches its image | `test/round-12-of-25` (desktop and phone) |
| Five in a row | Matches its image | `test/retired-after-5-in-a-row` (desktop and phone) |
| Second test on | Matches its image | `test/second-test-familiar-majors-note` (desktop and phone) |
| Playoff | Matches its image | `test/playoff-rounds` (desktop and phone) |
| Descriptions off | Matches its image | `test/descriptions-off` (desktop and phone) |
| Until done | Matches its image | `test/until-done` (desktop and phone) |
| Last round | Matches its image | `test/last-round` (desktop and phone) |
| Cancel, no picks | Automatic test |  |
| Cancel, with picks | Matches its image | `test/cancel-tapped-once` (desktop and phone) |
| Reload, Back or close | Automatic test |  |
| Feedback sheet open | Automatic test |  |
| Student in another tab | Automatic test |  |
| Few majors, many rounds | Automatic test |  |
| Saved data blocked | First screenshots |  |
| JavaScript off | First screenshots |  |

## Test result

Causes, changes and exact words: [Test result](page-models/test-result.md), “States”.

| State | How to check | Image |
| --- | --- | --- |
| First test | Matches its image | `test-result/first-test` (desktop and phone) |
| Two tests | Nearest image | `test-result/first-test` (desktop and phone) |
| Third test, first time | Matches its image | `test-result/third-test-combined-results-unlocked` (desktop and phone) |
| Four or more tests | Matches its image | `test-result/latest-of-12-tests` (desktop and phone) |
| Older result | Matches its image | `test-result/latest-of-12-tests` (desktop and phone) |
| Short first test | Nearest image | `test-result/ended-early-after-9-picks` (desktop and phone) |
| Very short test | Matches its image | `test-result/after-only-3-picks` (desktop and phone) |
| Picked more times than its longest run | Nearest image | `test-result/latest-of-12-tests` (desktop and phone) |
| Toss-up third letter | Matches its image | `test-result/third-letter-a-toss-up` (desktop and phone) |
| Few majors for a type | First screenshots |  |
| Some fields only | Matches its image | `test-result/test-narrowed-to-3-fields` (desktop and phone) |
| One field only | Nearest image | `test-result/test-narrowed-to-3-fields` (desktop and phone) |
| No field stands out | Nearest image | `test-result/latest-of-12-tests` (desktop and phone) |
| Every field picked | Matches its image | `test-result/latest-of-12-tests` (desktop and phone) |
| No finished guides | Nearest image | `test-result/latest-of-12-tests` (desktop and phone) |
| Fewer than three top majors | Nearest image | `test-result/after-only-3-picks` (desktop and phone) |
| Switched-off major | Automatic test |  |
| Test not in this browser | Automatic test |  |
| Interest code note open | Matches its image | `test-result/interest-code-note-open` (desktop and phone) |
| Printed | Matches its image | `test-result/printed` (desktop and phone) |
| JavaScript off | First screenshots |  |

## My results

Causes, changes and exact words: [My results](page-models/my-results.md), “States”.

| State | How to check | Image |
| --- | --- | --- |
| No tests | Automatic test |  |
| One test | Matches its image | `my-results/one-test` (desktop and phone) |
| Two tests | Matches its image | `my-results/two-tests` (desktop and phone) |
| Three tests | Nearest image | `my-results/12-tests` (desktop and phone) |
| Four or more | Matches its image | `my-results/12-tests` (desktop and phone) |
| First two letters Stable | Matches its image | `my-results/12-tests` (desktop and phone) |
| No field stands out | Nearest image | `my-results/12-tests` (desktop and phone) |
| Few majors for a type | First screenshots |  |
| History scrolled | Matches its image | `my-results/test-history-scrolled` (desktop and phone) |
| All fields shown | Matches its image | `my-results/all-fields-shown` (desktop and phone) |
| Five or fewer fields | Nearest image | `my-results/12-tests` (desktop and phone) |
| Field didn’t come up | Matches its image | `my-results/12-tests` (desktop and phone) |
| More than 50 tests | Automatic test |  |
| Damaged test | Automatic test |  |
| Delete, first press | Matches its image | `my-results/delete-all-tapped-once` (desktop and phone) |
| Delete, second press | Matches its image | `my-results/after-deleting-everything-back-on-home` (desktop and phone) |
| Interest code note open | Matches its image | `my-results/interest-code-note-open` (desktop and phone) |
| Printed | Matches its image | `my-results/printed` (desktop and phone) |
| JavaScript off | First screenshots |  |

## Browse majors

Causes, changes and exact words: [Browse majors](page-models/browse-majors.md), “States”.

| State | How to check | Image |
| --- | --- | --- |
| No tests | Matches its image | `browse-majors/first-visit` (desktop and phone) |
| One or more tests | Matches its image | `browse-majors/returning-12-tests` (desktop and phone) |
| Recent picks scrolled | Matches its image | `browse-majors/recent-picks-scrolled` (desktop and phone) |
| Major with no photo | First screenshots |  |
| Major with no streak | Nearest image | `browse-majors/returning-12-tests` (desktop and phone) |
| Field opened | Matches its image | `browse-majors/field-expanded` (desktop and phone) |
| Nine or fewer majors | Nearest image | `browse-majors/first-visit` (desktop and phone) |
| Guide not finished | Matches its image | `browse-majors/field-expanded` (desktop and phone) |
| Switched-off major | Automatic test |  |
| Searching | Matches its image | `browse-majors/searching` (desktop and phone) |
| No matches | Matches its image | `browse-majors/no-matches` (desktop and phone) |
| Only spaces typed | Automatic test |  |
| Field list open | Matches its image | `browse-majors/jump-to-a-field-list-open` (desktop) |
| Field list open while searching | Matches its image | `browse-majors/jump-to-a-field-while-searching` (desktop) |
| Jumped to a field | Matches its image | `browse-majors/jumped-to-engineering-and-technology` (desktop) |
| Jumped to a field while searching | Matches its image | `browse-majors/jumped-to-agriculture-while-searching` (desktop) |
| Wrong field in the address | Automatic test |  |
| Back from a major | Automatic test |  |
| Opened from the header or a link | Automatic test |  |
| JavaScript off | First screenshots |  |

## Major

Causes, changes and exact words: [Major](page-models/major.md), “States”.

| State | How to check | Image |
| --- | --- | --- |
| No test yet | Matches its image | `major/no-test-taken-yet` (desktop and phone) |
| One or two tests | Nearest image | `major/test-taken` (desktop and phone) |
| Three or more tests | Automatic test |  |
| Toss-up third letter | Automatic test |  |
| With a video | Matches its image | `major/with-a-video` (desktop and phone) |
| No video | Matches its image | `major/no-video-for-this-major` (desktop and phone), `major/top-of-the-page` (desktop and phone) |
| No quote or photo for the major | Nearest image | `major/top-of-the-page` (desktop and phone), `major/no-video-for-this-major` (desktop and phone) |
| No banner figures | Nearest image | `major/top-of-the-page` (desktop and phone) |
| An outcome figure is missing | First screenshots |  |
| Every outcome figure is missing | First screenshots |  |
| Job: no pay range | Nearest image | `major/first-career-path` (desktop and phone) |
| Job: no employers listed | Nearest image | `major/first-career-path` (desktop and phone) |
| Some jobs not rated | First screenshots |  |
| No jobs rated | Nearest image | `major/first-career-path` (desktop and phone) |
| AI text out of date | Nearest image | `major/first-career-path` (desktop and phone) |
| Route | Matches its image | `major/starting-in-high-school` (desktop and phone), `major/starting-at-community-college` (desktop and phone), `major/tips-under-the-steps` (desktop and phone) |
| College list | First screenshots |  |
| Five or fewer colleges | Nearest image | `major/starting-in-high-school` (desktop and phone) |
| No colleges | First screenshots |  |
| Major selected on the map | Nearest image | `major/sources-open` (desktop and phone) |
| Map legend open | Matches its image | `major/map-legend-open` (desktop and phone) |
| Interest types explained | Matches its image | `major/interest-types-explained` (desktop and phone) |
| Another career path opened | Matches its image | `major/first-career-path` (desktop and phone), `major/another-career-path-opened` (desktop and phone) |
| Sources collapsed | Matches its image | `major/sources-open` (desktop and phone), `major/sources-collapsed` (desktop and phone) |
| Under construction | Matches its image | `major/under-construction` (desktop and phone) |
| Switched-off major | Automatic test |  |
| JavaScript off | First screenshots |  |

## How it works

Causes, changes and exact words: [How it works](page-models/how-it-works.md), “States”.

| State | How to check | Image |
| --- | --- | --- |
| No tests, or some tests | Matches its image | `how-it-works/no-tests-yet` (desktop and phone), `how-it-works/with-saved-tests` (desktop and phone) |
| Reading a section | Matches its image | `how-it-works/reading-your-data` (desktop) |
| FAQ opened | Matches its image | `how-it-works/a-question-opened` (desktop and phone) |
| Link to one FAQ | Automatic test |  |
| Section or FAQ hidden | Automatic test |  |
| JavaScript off | Nearest image | `how-it-works/no-tests-yet` (desktop and phone) |

## Page not found

Causes, changes and exact words: [Page not found](page-models/page-not-found.md), “States”.

| State | How to check | Image |
| --- | --- | --- |
| Wrong address | First screenshots |  |
| Test not in this browser | Automatic test |  |
| Student with saved tests | Automatic test |  |
| Capital letters or an extra slash | Automatic test |  |
| JavaScript off, test address | First screenshots |  |

## Images that aren’t a state of their own

| Image | How to use it |
| --- | --- |
| `major/section-careers-geology` (desktop) | One section of the Major page, for layout. |
| `major/section-what-its-like-geology` (desktop) | One section of the Major page, for layout. |
| `major/section-what-its-like-microbiology` (desktop) | One section of the Major page, for layout. |
| `major/section-get-ready-geology` (desktop) | One section of the Major page, for layout. |
| `major/section-who-it-fits-geology` (desktop) | One section of the Major page, for layout. |
| `major/section-geology` (desktop) | One section of the Major page, for layout. |
| `major/section-keep-exploring-geology` (desktop) | One section of the Major page, for layout. |
| `major/claude-connected-ask-about-geology` (desktop and phone) | **Don’t build it.** The AI features aren’t in this version. |
| `major/section-under-construction-oceanography` (desktop) | One section of the Major page, for layout. |

## Special cases

- **The three-field sample:** compare the layout of `test-result/test-narrowed-to-3-fields` only, because its numbers break the scoring rules.
- **Few-fields note:** use Carotte’s info box, between the interest code and the eye meter.
- **Missing career figures:** the remaining parts fill the space. If “Will I get hired?” is hidden, the card beside it takes the full width.
- **Major’s printed summary:** make a first version. It’s on US Letter paper, black on white, in the style of `test-result/printed`, with text no smaller than 11 point. If it runs over, show two “love it” and two “think twice” lines. If it still runs over, show all three of each and continue on a second page, with sections kept whole.
