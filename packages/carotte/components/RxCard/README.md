# RxCard

The results card: the Rx mark and title, the test details on the right, and the counselor handout as its footer.

## Use

Wraps one set of results: **Test result** for a single test, **Combined results** on My results. Put `RxSummary` first, then `RxSection`s. Pass `Handout` as `handout` so it runs edge to edge at the foot. It prints flat on white, without its buttons.

`level` is the title's heading level: 1 on Test result, 2 on My results. What sits directly in the card is one level below, and what sits in a section is one below the section's title.

## Props

`title` (Test result) · `level` (1) · `meta` (lines shown at the right: date, counts, fields) · `handout` · children.

## Tokens

`rx-card-bg`, `rx-card-rule` (the 3px rule under the header), `rx-meta-fg`, `shadow-raised`, `radius-lg`.

Source: Test result canvas and My results canvas (`.rx`, `.rx-head`).
