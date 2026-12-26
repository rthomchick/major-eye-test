# Voice & content

The [writing style guide](https://claude.ai/artifact/UrMDGbkhkSp6kPNsZ4EUQ8) decides how everything in Major Eye Test is worded (approved Dec 22). The [page models](https://claude.ai/artifact/U5eLzwke9iZaxrgRGebx1V) hold the exact text of every page. This page is a summary, plus the names that components use.

## In short

- Talk to one student, as "you". Be plain, brief and low-pressure.
- Write for high school and community college students equally.
- Use the eye-exam idea lightly, then say the real thing in ordinary words.
- Use sentence case. No emoji.
- Give every number a source, and never predict a student's own future.

## In components

- The glyphs ✓ ! → + – ↺ appear only as marks inside components.
- Keyboard hints name the keys plainly ("Keys: A or ←, B or →. Z to undo, Esc to cancel.") and are hidden on touch screens.
- Confirm-twice buttons read "Press again to …" ("Press again to discard your 11 picks").
- Pick counts read "Picked N times". A streak reads "Beat N majors in a row", or "Longest streak: N in a row" when it's shorter than the pick count. With no streak, there's no streak line.
- Sample majors, numbers and quotes in the page canvases are stand-ins, not real content.

## Fixed names

| Thing | Name |
| --- | --- |
| Header links | Take the test · My results · Browse majors · How it works |
| Results for one test | Test result |
| Results across tests | My results |
| Major guide sections | What it's like · Who it fits · Careers · Get ready |
| Module after the last section | Keep exploring (not in the section menu) |
| The two choices | A and B |
| Opening the feedback sheet | Give feedback (Send feedback is only its submit button) |
| What it's like heading | What it's like to major in {major} |
| Get ready card | What colleges look for |

## Words inside components

Most words come in as props. The rest are in one list, `Carotte.TEXT` (source: `components/src/text.jsx`), and the app can replace all of them with its App text:

```js
// apps/web/src/carotte.js, the one file every page and component imports Carotte from
import { setText } from '../../../packages/carotte/components/carotte.mjs';
import appText from './app-text.json';
setText(appText);
export * from '../../../packages/carotte/components/carotte.mjs';
```

- Import components from that file, never straight from Carotte. The words are then set both when the page is built and when it loads. Set in only one of the two, they switch back to Carotte's own.
- `setText` takes the whole App text list and skips the texts only the app uses. If the list lacks one of Carotte's words, a warning in the console names it.
- A text can have a `one` version, used when `{number}` is 1.
- To replace a few by name: `setText({ 'salary.noRange': 'No pay range for this job' })`.
- Keep the words in curly brackets, such as `{low}` and `{high}`. The component fills them in.
- Words that belong to one page, such as "Your test", are props. Pass them from that page's text file. Their defaults are only for previews.
- The app's own wording belongs in [App text](https://claude.ai/artifact/P81kgRHTXTh2BzEE8MgwKj#d194cc61-78c3), not in Carotte.

## Fields and interest types

The ten fields and the six interest types are in the [content models](https://claude.ai/artifact/P81kgRHTXTh2BzEE8MgwKj#92fdec61-7bb1), with their names, order, definitions and short phrases. Carotte doesn't keep its own copy. Components take them as props.
