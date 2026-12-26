# Feedback color

Feedback in Major Eye Test is rare and low-stakes, so the set is small: red for errors, a signal orange that only fills a warning sign, and the interface’s own navy and ink for everything else.

| Role | Light | Dark | High contrast | Use |
| --- | --- | --- | --- | --- |
| `feedback-error` | `red-700` | `red-400` | `red-800` | Errors and destructive confirms: text, icon and border. Always with an icon. |
| `feedback-error-tint` | `red-50` | `red-950` | `red-50` | Background of an error message. |
| `feedback-success` | `navy-800` | `navy-300` | `navy-900` | Success, on trial: check icon and words, no green. |
| `feedback-success-tint` | `navy-50` | `navy-950` | `navy-50` | Background of an inline success message. |
| `feedback-info` | `gray-900` | `gray-200` | `gray-950` | Info icon and text. |
| `feedback-info-tint` | `gray-50` | `gray-900` | `gray-50` | Background of an info note. |
| `feedback-warning-fill` | `amber-500` | `amber-500` | `amber-500` | Fills the warning triangle and its 4px rule. Never text, never a tint. |
| `feedback-warning-mark` | `black` | `black` | `black` | The mark inside the warning triangle. Warning text is text-primary. |

## The rules

- **Every state pairs color with an icon and words.** Error: a filled circle with an ×. Success: a filled circle with a check. Info: an outlined circle with an i. Warning: a filled orange triangle with a black mark.
- **Red has two jobs.** `lens-a` on the test and on decorative elements such as the favicon, and `feedback-error` everywhere else, for errors and destructive confirms (“Press again to delete all 12 tests”). This is the one interface exception to reserving the lens colors. Error red is a step darker than lens A, so it can be text: 7.2:1 on white and 6.2:1 on clinic gray.
- **Green stays the test’s alone.** Success is navy with a check. It is a trial: if testers miss success messages, add a green that is clearly not lens B, with its own contrast and ΔE check.
- **Orange never sets text, and has no tint.** Dark amber looks the same as `feedback-error` to colorblind readers (ΔE 1–2), and pale amber matches the gold tints. As a fill it stays ΔE 18 from error red. It stays clear of gold by shape: triangles and rules, never chips or hairlines.
- **Negative numbers are not errors.** A falling job-growth figure is `text-primary` with a minus sign, never red.
- **Feedback colors never appear in charts**, and chart colors never carry feedback.

## Patterns

| Pattern | Colors |
| --- | --- |
| Inline field error | 2px `feedback-error` border on the field; × icon and message in `feedback-error`, bold, under it. The message says how to fix it. |
| Destructive confirm (first press arms it) | Button switches to `feedback-error-tint` fill, 2px `feedback-error` border and label, with the × icon. A `text-link` beside it backs out. |
| Failed action | `feedback-error-tint` panel, `text-primary` words, × icon in `feedback-error`, a secondary button in `feedback-error` to retry. |
| Toast | `action-primary-pressed` (navy-950) fill, white text, check icon. Success only. |
| Inline success | `feedback-success-tint` panel, check icon in `feedback-success`, `text-primary` words. |
| Info note | `feedback-info-tint` panel, outlined i icon in `feedback-info`, `text-primary` words. |
| Warning | `surface-card` panel with a 1px `rule-control` border and a 4px `feedback-warning-fill` rule on the left; filled triangle; `text-primary` words. |
