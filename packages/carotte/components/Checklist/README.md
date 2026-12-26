# Checklist

**Not used (Dec 17):** the Get ready checklist was dropped from the guide. The component stays in Carotte in case a checklist is needed elsewhere.

What to do in high school, grouped by how much it matters. Checkmarks are saved only in this browser.

## Use

Three groups: Expected, Helps a lot, Nice to have. Each item is a class or an activity with one line on why. The count at the top says how many are done. Put a `details` disclosure in `foot` for “If your high school or college doesn’t offer something here”.

## Props

`title` · `groups` [{ tier, note, items: [{ name, kind, why }] }] · `checked` { [name]: true } · `onToggle(name, on)` · `foot`.

## Tokens

`checklist-box`, `checklist-box-on`, `checklist-rule`, `checklist-count`, `checklist-hover`.

## Accessibility

Each item is a button with `role="checkbox"` and `aria-checked`. The done count is announced politely.

Source: Major canvas (Get ready, `.gr-cl`).
