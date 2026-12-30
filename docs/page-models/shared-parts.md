<!-- Copied from “Major Eye Test: page models” on Dec 25, 2026. “The canvases” are the images in design/, and links point to files in this repo. “Page N” means the file with that number in README.md. -->

# 2. Shared parts

**Status:** approved Dec 23, 2026 · **Canvases:** [Global navigation](../../design/global-navigation/), [Feedback](../../design/feedback/)

The header, breadcrumb, feedback bar and feedback sheet appear on most pages. They have no address of their own.

## 1. Where each part appears

| Page | Header | Link marked as current | Breadcrumb | Feedback bar and sheet |
| --- | --- | --- | --- | --- |
| Home | Yes | Take the test | No | Yes |
| Test | Hidden | n/a | No | Yes |
| Test result | Yes | My results | No | Yes |
| My results | Yes | My results | No | Yes |
| Browse majors | Yes | Browse majors | No | Yes |
| Major | Yes | Browse majors | Yes | Yes |
| How it works | Yes | How it works | No | Yes |
| Page not found | Yes | None | No | Yes |

## 2. Parts, in order

| # | Part | Carotte component | Where the content comes from | When it shows |
| --- | --- | --- | --- | --- |
| 1 | Header | GlobalHeader, Wordmark | App text. Saved tests: how many | See part 1 |
| 2 | Breadcrumb | Breadcrumb | App text. Field: name. Major: name | Major page only |
| 3 | Feedback bar | FeedbackBar | App text | See part 1 |
| 4 | Feedback sheet | FeedbackSheet, RatingScale, ChipGroup, TextField | App text. Settings: tester code | After Give feedback, or at `/feedback` |

**Order inside the sheet:** title and introduction, seven questions, tester code, the privacy lines with their link, then Cancel and Send feedback.

## 3. Text only on this page

None. Shared text always lives in App text.

## 4. App text

The menu, breadcrumb, feedback bar and feedback button labels already exist. Page 12 lists everything to add, including the seven questions. The app adds the numbers 1 to 7, so they aren’t part of the text.

## 5. States

### Header and breadcrumb

| State | What causes it | What changes | On the canvas? |
| --- | --- | --- | --- |
| **No tests** | First visit, or all tests deleted | My results is hidden | Yes |
| **One or more tests** | A finished test | My results appears with the count | Yes |
| **Menu open** | Menu button | A panel lists every link. Close, a link, a press outside or Esc closes it. | Yes |
| **Links don’t fit** | Screen under 800px wide | The Menu button replaces the links | No |
| **Scrolling a Major page** | Scrolling down or up | The breadcrumb pushes the header away. Scrolling up brings it back. | Yes |
| **Scrolling any other page** | No breadcrumb or section menu | The header stays in place | No |
| **During a test** | Test page | The header is hidden | A note only |

### Feedback

| State | What causes it | What changes | On the canvas? |
| --- | --- | --- | --- |
| **Closed** | Default | Only the bar shows | Yes |
| **Open, nothing answered** | Give feedback | Send feedback is off | Yes |
| **Opened by a direct link** | `/feedback`, with or without a tester code | Home opens with the sheet already up. Cancel, Close and Back to the page leave the student on Home. | No |
| **Something answered** | Any answer or comment | Send feedback turns on. A tester code alone doesn’t count. | Yes |
| **Changing an answer** | Pressing the chosen answer again | It clears, for chips and for the 1 to 5 scales | Chips only |
| **Tester code remembered** | The student came from a tester link | The box is filled in, and they can change it | No |
| **Bad tester code** | Sending with a wrong character | `feedback.testerCodeError` shows beside the button | Prototype |
| **Comment full** | 1,500 characters | The box stops, and `feedback.commentFull` shows under it | No |
| **Sending** | Send feedback | The button says “Sending…” and turns off. The questions lock until it’s done. | Prototype |
| **Sent** | It worked | The sheet shrinks to the thank-you, and the form clears | Yes |
| **Saved for later** | It didn’t send | The same small sheet, with the two `feedback.waiting` texts | No |
| **Can’t send or save** | It didn’t send, and the browser blocks storage | The sheet stays open with `feedback.failed`, and the answers stay | No |
| **Closed without sending** | Close button, Esc or the dimmed page | Answers stay until the page reloads | Prototype |
| **Canceled** | Cancel | Answers clear | Prototype |

**What’s recorded with a note:** the page. On a Major page, it also records the major and the section marked in the menu. A page under construction has no section. A note from a direct link records the page as `feedback`, so it can be told apart in Notion.

## 6. Phones

- The header is one row with the site title and Menu. With text at 200%, the whole site title still fits on phones down to 360px wide.
- The breadcrumb drops the field and can cut the major’s name short.
- The feedback bar says “Help us improve.”
- The sheet covers 82% of the screen instead of 78%.

## 7. Links and buttons

| Label | What it does |
| --- | --- |
| Site title | Home, `/` |
| Take the test | Home, `/`, where the test starts |
| My results | /my-results |
| Browse majors, Majors | /majors |
| How it works | /how-it-works |
| Field name in the breadcrumb | That field, such as `/majors#field-SCI` |
| Give feedback | Opens the sheet over the current page |
| Send feedback | Sends the answers |
| Your data | /how-it-works#privacy |
| Cancel | Clears the answers and closes |
| Close | Closes and keeps the answers |
| Back to the page | Closes the sheet |

## 8. Titles, headings and screen readers

- **Page titles:** each page sets its own.
- **Favicon and app icon:** the same on every page, Page not found included. The files come from Carotte (Marks).
- **Headings:** the header, breadcrumb and bar have none. The sheet’s title is an H2.
- **Names read aloud:** Main (header links), Breadcrumb, Feedback (bar), and the sheet’s own title.
- **The current page** is announced in the header and breadcrumb.
- **When the sheet opens,** focus moves into it and stays there. When it closes, focus returns to the button that opened it.
- **Read aloud when they appear:** errors, the full-comment message and both closing messages.
- **No skip link.** The header links stay as they are.

## 9. Print

None of the shared parts print, except the breadcrumb. It prints once at the top of a full guide, without sticking to each page.

## 10. Gaps

**Carotte needs**

Fixed in Carotte, Dec 24, 2026.

- **Menu button:** it has to appear on any screen under 800px, not only on phones.
- **Site title:** a real link and its screen-reader name.
- **Feedback sheet:** its “saved for later” version, and room for the new privacy lines and link.
- **1 to 5 scales:** they have to clear when the chosen answer is pressed again.
- **Built-in words:** the header’s links and the sheet’s title, introduction and thank-you have to come from App text.

**Tight spots to measure**

- Give feedback in the phone bar
- The privacy lines at the bottom of the phone sheet
