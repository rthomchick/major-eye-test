# Screenshot

A picture of an app page in a section of a guide page: in a browser frame on desktop, in a phone frame on phones.

## Use

- On How it works, each section about a page (What it is, Take the test, Read your results, My results, Browse majors) shows a Screenshot of that page, right under the section heading. Sections that aren’t about one page (Your data, For parents and counselors, FAQs) have none. Decided Dec 18.
- Put it in a Prose `section` right after the `h2` (heading, then picture, then text). Prose gives it 16px above and 24px below. Dec 18: the picture first sat above the heading; Rick swapped them.
- Pass both pictures, the phone one as `phone`, and the screen picks which to load. Desktop pages show the desktop picture (`device="desktop"`), full width of the text column, under a slim browser bar with three dots. Phones show the phone picture (`device="phone"`), 272px wide at most, centered in a dark phone frame.
- The pictures are static images taken from the Carotte prototypes, above the fold (1280 × 735 and 390 × 779, without the feedback bar). They don’t follow Carotte by themselves: retake them when a page they show changes.
- Write `alt` as what the screen shows, starting with the page name (“Home: the eye chart, your test setup and Start the test”). A `caption` is optional and short.

## Props

`src` · `alt` · `device` (`desktop` or `phone`) · `width`, `height` (the picture’s size, to hold its space while it loads) · `phone` { src, width, height } · `caption`.

## Tokens

`shot-border`, `shot-bar-bg`, `shot-dot`, `shot-bezel`, `shot-caption`, `prose-rule`, `shadow-raised`.

Source: How it works canvas.
