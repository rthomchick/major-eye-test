<!-- Copied from “Major Eye Test: page models” on Dec 25, 2026. “The canvases” are the images in design/, and links point to files in this repo. “Page N” means the file with that number in README.md. -->

# 9. How it works

**Status:** approved Dec 23, 2026 · **Canvas:** [How it works](../../design/how-it-works/)

## 1. Purpose, address and ways in

- **Purpose:** explain the test, the results and what happens to a student’s data.
- **Address:** `/how-it-works`
- **Section addresses:** `#what`, `#test`, `#results`, `#history`, `#majors`, `#privacy`, `#adults` and `#faq`. Each question also has its own.
- **Ways in:** the header, “More about interest codes” on both results pages, and “Your data” in the feedback sheet.

## 2. Parts, in order

| # | Part | Carotte component | Where the content comes from | When it shows |
| --- | --- | --- | --- | --- |
| 1 | Header | GlobalHeader | Shared parts | Always |
| 2 | Title and intro | Text | Page text | Always |
| 3 | Take the test, Browse majors | Button | App text | Always |
| 4 | On this page | PageToc | How it works section: title | Always |
| 5 | Seven sections | Prose, Screenshot | How it works section: title, text, screenshot | Always |
| 6 | FAQs | Question | FAQ: title, text | Always |
| 7 | Feedback bar | FeedbackBar | Shared parts | Always |

The sections and FAQs keep their own file, `how-it-works.json`. This page lists only what changes in it.

## 3. Text only on this page

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **title** | How Major Eye Test works | Always |  |
| **intro** | An eye exam asks “Better with A, or B?” until things come into focus. This does the same with college majors: you pick between two at a time, and a picture of what interests you comes into focus. | Always |  |
| **time** | It takes about 3 minutes. There are no right answers, no sign-up and nothing to grade. | Always |  |
| **contents** | On this page | Always |  |
| **faqs** | FAQs | Always |  |

### “Your data” section

This is the app’s one data statement. It replaces the section’s current text. Shorter versions elsewhere have to say the same thing.

> **No sign-ups, no cookies.** Your tests and results stay in your browser.

- **We collect only the feedback you choose to send.** The company that hosts our site also keeps a log of visits.
- **We use it only to make Major Eye Test better.**
- **We don’t ask for your name or email.** Please leave personal details out of your comments.
- **We never sell it or share it.** If we publish anything, it’s totals, never one person’s answers.
- **We delete it within 3 months.**

> **The details**

- With your answers, we save the date and time, the page you were on, the guide and section you were reading, your type of device, your interest code, how many tests you’ve taken, random IDs for your note and this browser, and your tester code, if you have one.
- Your browser also keeps your test setup, your high school or community college choice, a random ID, which messages you’ve seen, and your tester code, if you have one. This tab also remembers your last search on Browse majors.
- If your feedback can’t send, it waits in your browser and sends the next time you open Major Eye Test.
- When you send feedback, our server remembers your IP address for up to an hour, to limit repeat messages. We never save it with your feedback.
- The services that run the app store feedback for us. Like most websites, ours also keeps a log of visits, with IP addresses, for 90 days. If you used a tester link, the log may include your tester code.
- Some guides have a video from another website. If you play it, that site may use cookies or collect information about your visit.
- “Near me” in Where to apply uses your location to sort colleges by distance. Your location stays on your device.
- Using a shared or school computer? Use **Delete all my tests** on My results when you’re done, then close the tab. It keeps only your high school or community college choice. Clearing your browser data erases everything.
- Switching devices starts you fresh, because your history stays in this browser.

The short version, for anywhere a single line is needed, is “No sign-ups, no cookies.”

### Two FAQs

One sentence is added to the end of each.

| Question | Added sentence |
| --- | --- |
| Can I share my results? | Sending a link won’t work, because your results are saved only in your browser. |
| Where did my tests go? | The app keeps your newest 50 tests, so older ones drop off. |

### One new FAQ

It goes right after “How does a test choose its majors?”

> **How is my interest code worked out?**
>
> We estimate that each major fits two of the six interest types. For each type, we compare how often you picked it with how often it came up.
>
> If Social majors came up 20 times and you picked them 14 times, Social gets 70%. Your three highest types make your code, strongest first.
>
> If your third letter says **toss-up**, it was close. One more pick for the next type would have caught it.
>
> A letter marked **Stable** on My results was in your code in at least 75% of your tests.

### Two section changes

| Section | New text |
| --- | --- |
| Take the test, first paragraph | Press **Start the test** to begin. Your first test uses 25 rounds across all majors. After that, it starts with your last setup. Select **Adjust** first if you want to change things. |
| My results, second paragraph | Take more tests to see which interests hold steady. Use **Delete all my tests**, at the bottom of the page, to start fresh. |

## 4. App text

Take the test and Browse majors (page 12).

## 5. States

| State | What causes it | What changes | On the canvas? |
| --- | --- | --- | --- |
| **No tests, or some tests** | Saved tests | Only the header changes | Yes |
| **Reading a section** | Scrolling | “On this page” marks it. Not on phones. | Yes |
| **FAQ opened** | Pressing a question | The answer shows below it. Any number can be open. | Yes |
| **Link to one FAQ** | Its address | The page goes to it and opens it | No |
| **Section or FAQ hidden** | Set to hidden in its file | It’s left out of the page and “On this page” | No |
| **JavaScript off** | Browser setting | Everything shows, with every answer open | No |

## 6. Phones

- “On this page” sits under the intro, in two columns.
- Each screenshot shows the phone version of that page.

## 7. Links and buttons

| Label | What it does |
| --- | --- |
| Take the test | Home, `/` |
| Browse majors | /majors |
| A line in On this page | Goes to that section |
| An FAQ | Opens or closes its answer |

## 8. Title, link preview, headings and screen readers

- **Page title:** How it works | Major Eye Test
- **Link preview title:** How Major Eye Test works
- **Link preview description:** How the test works, how to read your results and what happens to your data.
- **H1:** the title. **H2:** each section and FAQs. **H3:** each question.
- **Read aloud:** every screenshot has a description, which is already written.

## 9. Print

No Print button. The browser’s own print opens every FAQ and leaves out the header, “On this page” and the feedback bar.

## 10. Gaps

- **Screenshots:** a script takes all 10 (five pages, desktop and phone) from the finished app, just before the tester round. It uses made-up tests only. Until then, the current pictures are placeholders.
- **Settled Dec 24:** the interest code text matches the scoring rules in the [product spec](../spec.md), under Test rules.
- **Before a public launch:** have someone qualified review the data statement.
