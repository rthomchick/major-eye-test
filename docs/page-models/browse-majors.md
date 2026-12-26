<!-- Copied from “Major Eye Test: page models” on Dec 25, 2026. “The canvases” are the images in design/, and links point to files in this repo. “Page N” means the file with that number in README.md. -->

# 7. Browse majors

**Status:** approved Dec 23, 2026 · **Canvas:** [Browse majors](../../design/browse-majors/)

## 1. Purpose, address and ways in

- **Purpose:** find a major by name, interest or field.
- **Address:** `/majors`. `/majors#field-SCI` goes to that field and opens it.
- **Ways in:** the header, the breadcrumb on a major’s page, and How it works.

## 2. Parts, in order

| # | Part | Carotte component | Where the content comes from | When it shows |
| --- | --- | --- | --- | --- |
| 1 | Header | GlobalHeader | Shared parts | Always |
| 2 | Title and intro | Text | App text, page text. Counts from data | Always |
| 3 | Test promo | TestPromo | Page text | No saved tests |
| 4 | Recent picks | CardRow, PickCard | Major: name, photo. Worked out: streak | One or more tests, up to seven cards |
| 5 | Search | TextField | Page text | Always |
| 6 | Jump to a field | JumpMenu | Field: name. Counts from data | Not on phones |
| 7 | Ten fields | FieldGroup | Field: name. Major: name, longer description, guide finished or not | Always, or only fields with matches |
| 8 | Feedback bar | FeedbackBar | Shared parts | Always |

In each field, finished guides come first, then A to Z. The first nine show.

**Recent picks** starts with the newest test, from most picked to least, then moves to the test before it until there are seven. Each major shows once, in the place it earned in its newest test. Its streak comes from that same test.

**Search** matches the start of words in a major’s name, description or field.

- Every word the student types has to match. Word order doesn’t matter.
- “Animal” and “animals” count as the same, and so do “&” and “and”.

## 3. Text only on this page

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **intro** | {total} majors across {fields} fields, from Nursing to Toy Design. | Always |  |
| **promoTitle** | Not sure where to start? Try Major Eye Test. | No tests |  |
| **promoText** | Bring your interests into focus and get personalized major recommendations. | No tests |  |
| **promoNote** | No sign-up. Takes about 3 minutes. | No tests |  |
| **newerPicks** | Newer picks | Arrow name, read aloud |  |
| **olderPicks** | Older picks | Arrow name, read aloud |  |
| **search** | Search by name or interest | Always |  |
| **searchHint** | Try “animals”, “building”, “writing” | Empty search box |  |
| **jump** | Jump to a field | Always, except phones |  |
| **jumpPrompt** | Choose a field | Always, except phones |  |
| **matches** | {number} matches · **One:** 1 match | Searching |  |
| **showAll** | Show all {number} | More than nine majors in the field |  |
| **noMatch** | No majors match “{search}”. Try a broader word, like “animals” or “building”. | Nothing found |  |
| **found** | {number} majors match. **One:** 1 major matches. | Read aloud after a search | New |

## 4. App text

**Already there:** Under construction, and “Beat 5 majors in a row”.

**To add (page 12):** Browse majors, Take the test, the `recent` group and `common.majors`.

## 5. States

| State | What causes it | What changes | On the canvas? |
| --- | --- | --- | --- |
| **No tests** | No saved tests | Test promo | Yes |
| **One or more tests** | Saved tests | Recent picks replaces the promo | Yes |
| **Recent picks scrolled** | Arrows or swipe | Both arrows work, and the edges fade | Yes |
| **Major with no photo** | No photo of its own | Plain card with the name and streak | No |
| **Major with no streak** | Never won twice in a row | No line under the name | No |
| **Field opened** | Show all | Every major shows. On desktop it can’t be folded back. | Yes |
| **Nine or fewer majors** | Small field | No Show all button | No |
| **Guide not finished** | No published guide | “Under construction” beside the name | Yes |
| **Switched-off major** | “In the test: No” | Hidden from the list and search. It stays in Recent picks. | No |
| **Searching** | Text in the search box | Only fields with matches, and every match shows | Yes |
| **No matches** | Nothing found | noMatch | Yes |
| **Only spaces typed** | n/a | Treated as an empty search | No |
| **Field list open** | Jump to a field. Not on phones. | Every field shows with its number of majors | Yes |
| **Field list open while searching** | Jump to a field, with text in the search box. Not on phones. | Only fields with matches show, each with its number of matches | Yes |
| **Jumped to a field** | Field menu, or the address | That field opens under the header, and the menu resets | Yes |
| **Jumped to a field while searching** | Field menu, with text in the search box. Not on phones. | The page moves to that field’s matches, as far as it can scroll. The search stays. | Yes |
| **Wrong field in the address** | Such as `/majors#field-ABC` | The page opens at the top | No |
| **Back from a major** | Browser’s Back button | The search, opened fields and place on the page return. This is kept for that tab only and never goes in the address. | No |
| **Opened from the header or a link** | n/a | Starts fresh | No |
| **JavaScript off** | Browser setting | All ten fields are open with all 290 majors. Search, the field menu, Recent picks and Show all are hidden. No message. | No |

## 6. Phones

- Every field starts folded, and pressing its name opens or closes it.
- The field menu is hidden. Recent picks is a swipe.

## 7. Links and buttons

| Label | What it does |
| --- | --- |
| Take the test | Home, `/` |
| A major’s name or card | /majors/\<id> |
| Show all | Opens the field in place |
| A field in the menu | Goes to that field and opens it |

## 8. Title, link preview, headings and screen readers

- **Page title:** Browse majors | Major Eye Test
- **Link preview title:** Browse majors
- **Link preview description:** the intro sentence
- **H1:** Browse majors. **H2:** the promo or Recent picks, then each field.
- **Read aloud:** `found` or `noMatch`, once typing pauses

## 9. Print

No Print button. The browser’s own print gives the list as it’s shown, without the header, search or feedback bar.

## 10. Gaps

**Carotte needs**

Fixed in Carotte, Dec 24, 2026.

- **Pick card:** a card with no photo shows an empty gray box. Many students will see it at launch, because only finished guides are sure to have a photo.
