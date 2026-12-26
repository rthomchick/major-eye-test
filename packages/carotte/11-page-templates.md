# Page templates

Nine page canvases define the product. Each becomes a page template in the app, at 1280px and 390px. Majors, numbers and quotes shown in them are sample content.

Every canvas has a **Carotte States** page and a **Carotte Prototypes** page, desktop and phone, built from these components. Build from those. The older States and Prototype pages are the designs from before Carotte.

Every prototype board is one screen, not the whole page: 1280 × 800 on desktop and 390 × 844 on phones (decided Dec 18). The page scrolls inside the board, so what shows when it opens is what a reader sees above the fold, and scrolling tests the scroll depth. States boards still show the whole page.

| Page | What it is | States drawn |
| --- | --- | --- |
| [Home](https://claude.ai/artifact/34RyxwJuJpWrqS1o1VVP1J) | Start page and test setup | First visit · Returning · Until done · STEM only · No fields · Few fresh · Adjust open · Counselor link · Canceled · Menu open (phone) |
| [Test](https://claude.ai/artifact/KiZ87AVxeSC3dY6zRrgdjj) | The A-or-B rounds on the phoropter | Round 1 · Round 2 · Round 12 of 25 · Last round · Playoff rounds · Until done · Cancel tapped once · No description · Repeat note · Retired |
| [Test result](https://claude.ai/artifact/K86i8XHYDmPPbKhBttZn6t) | The Rx slip for one test | First test · Latest · Third letter a toss-up · Narrowed · Ended early · Minimum · Code note · Print |
| [My results](https://claude.ai/artifact/SYepgn7Hw8VQo1vFNgTVFL) | All tests, combined after three | One test · Two tests · Twelve tests · All fields · Scrolled · Code note · Delete all tapped once · Deleted · Print |
| [Browse majors](https://claude.ai/artifact/6wBzaPqgQmHzHVHM4wnoYT) | Every major, grouped by field | First visit (with the test promo) · Returning · Expanded · Picks scrolled · Jump open · Jumped · Search · No match |
| [Major](https://claude.ai/artifact/4ViKiZY7F3JjqtNWcs5qYr) | The guide to one major | Top of the page · What it's like (with a video, no video) · Who it fits (test taken, no test, interest types explained) · Careers (first path, another path) · Get ready (high school, community college) · Keep exploring (sources open or collapsed, Ask shown, legend open) · Under construction. Geology is the sample major; five more are on the Content stress test page |
| [Feedback](https://claude.ai/artifact/JE3WWvtF6A7zgwRr56PqqP) | The feedback sheet | Closed · Open · Filled · Sent |
| [How it works](https://claude.ai/artifact/4kCy2bNC5gyotLFgky9pCX) | A section per page, each led by a Screenshot, then FAQs | No tests yet · Returning · Question open · Section |
| [Global navigation](https://claude.ai/artifact/HxL4au61NBjpRGvEdU7S85) | Header, breadcrumb, section menu, footer | Header per current page · First visit · Phone menu open · Pinned on scroll · Breadcrumb · Footer with feedback bar |

## Rules that hold across templates

- Three tests unlock combined results on My results.
- Deleting all tests returns the reader to Home; there is no empty My results page.
- Feedback opens as a sheet that grows up from the footer over the current page.
- The phone header uses a Menu button that opens the four header links as full-width rows.
- Header on every page, phones (decided Dec 17) and desktop (Dec 18): the first bar under the header pushes it out of view as the reader scrolls down. That bar is the Breadcrumb; without one, the SectionNav; with neither, the header stays pinned. Any scroll up brings the header back; a jump from the section menu never does. Adding a breadcrumb or section menu to a page turns this on.
- Wording follows the [writing style guide](https://claude.ai/artifact/UrMDGbkhkSp6kPNsZ4EUQ8). The [page models](https://claude.ai/artifact/U5eLzwke9iZaxrgRGebx1V) hold the exact text of every page. Words on the canvases can be out of date.
