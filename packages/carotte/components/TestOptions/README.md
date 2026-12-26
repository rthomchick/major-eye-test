# TestOptions

The options under Adjust on Home: how many rounds, which fields, and whether each lens shows a description.

## Use

Below StartCard, open only after Adjust. Three parts:

- **How many rounds:** 15, 25, 40 or Until done (value 0). Pass all of them in `roundOptions`, with the last one's label from Home's text. A counselor link can add its own number, such as 20; five buttons stay on one row on phones.
- **Fields to include:** the ten field chips with their major counts, and three presets: All, STEM, Non-STEM. The scope line under them counts the majors included and, once there are saved tests, how many are still unseen. `scopeNote` adds a bold warning: "Add a field to see more new majors." With no field on, the scope is "Pick at least one field." and Start the test is disabled.
- **Descriptions:** a checkbox labeled “Show a short description under each major”.

The board works out the numbers; the component only shows them.

## Props

`id` · `rounds` · `roundOptions` · `onRounds(value)` · `fields` [{ id, label, count, on }] · `onField(id)` · `onPreset('all' | 'stem' | 'nonstem')` · `scope` · `scopeNote` · `showDescriptions` · `onShowDescriptions(checked)`.

## Tokens

`options-bg`, `options-preset`, `options-scope`, `options-note`. Built from SegmentedControl, Chip and Checkbox, which keep their own tokens.

Source: Home canvas (Adjust open, Until done, STEM, One field, No fields, Counselor link).
