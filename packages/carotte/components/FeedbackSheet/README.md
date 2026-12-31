# FeedbackSheet

The feedback form, grown up out of the feedback bar into a sheet over the page.

## Use

Give feedback grows the bar upward into this sheet: 78% of the screen on desktop, 82% on phones, over a scrim. The header and the Cancel / Send feedback footer stay put; the questions scroll between them. On phones, a message such as “We couldn’t send your answers” takes its own line above the buttons. An error starts with the × icon. Send feedback stays disabled until something is answered. After sending, the sheet shrinks to a short thanks with a button back to the page. `waiting` shows the same small sheet for answers that couldn't be sent and are saved to send later (Dec 24).

`dataHref` adds the privacy lines after the questions, with their link to the data statement.

**Two ways out (Dec 19).** The close button, Esc and a click on the dimmed page call `onClose`: close the sheet and keep the answers until the page reloads. Cancel calls `onCancel`: clear the answers and close. After a send, Back to the page calls `onClose` and the form is cleared. Without `onCancel`, Cancel falls back to `onClose`.

## Props

`open` · `title` · `intro` · children: the questions (RatingScale, ChipGroup, TextField) · `status`, `statusKind` error | success · `canSend` · `sending` · `sent` · `waiting` · `dataHref` · `onClose` (keep the answers) · `onCancel` (clear them) · `onSend` · `doneTitle`, `doneText`, `doneAction` · `contained` (inside its parent) · `height`.

## Tokens

`sheet-bg`, `sheet-rule`, `sheet-scrim`, `shadow-sheet`, `z-sheet`. It rises out of the footer (duration-slow, ease-enter) while the scrim fades in (duration-base). When `open` turns false it sinks back into the footer while the scrim fades out (duration-base, ease-exit), then unmounts, so keep it rendered and pass `open` rather than removing it. The change to the thank-you state eases its height. Under reduced motion it appears and goes at once.

## Accessibility

A modal dialog named by its title. When it opens, focus moves to the sheet; Tab and Shift+Tab stay inside it and wrap at its ends (the sheet makes every step itself, because Safari’s Tab key skips buttons and links and used to go past the last one, Dec 30); when it closes, focus goes back to the control that opened it (Give feedback). Esc closes it from anywhere on the page. When the form gives way to a closing message, focus moves to the message, so it's read aloud. To open the sheet from a direct link, open it once the page has loaded, so focus moves into it. A sheet that is already open when the page loads (state boards, previews) leaves focus where it is, and a `contained` sheet doesn't listen for Esc. The sheet itself shows no focus ring, since it isn't a control; everything inside it does.
