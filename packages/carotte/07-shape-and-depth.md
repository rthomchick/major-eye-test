# Shape & depth

## Corners

- `radius-md` (12px): buttons, cards, inputs, toasts.
- `radius-lg` (16px): surfaces that hold cards, such as the Rx slip, banner photos and the top corners of sheets.
- `radius-sm` (6px): tiny marks, such as heatmap cells and checklist boxes.
- `radius-pill`: badges, chips, tag pills and every bar.
- `radius-circle`: lenses, dots and round icon buttons.

Capsules and circles are shapes, not steps on the scale. A capsule says "label" or "amount"; a circle says "lens" or "point".

## Borders

Width carries weight: `border-hair` divides, `border-control` outlines, `border-strong` selects, `border-focus` focuses. Dashed `rule-default` means empty or optional.

## Depth

The room is flat. Use, in this order:

1. A rule: `rule-default`, `shadow-rule-below`, `shadow-rule-above` (`shadow-header` under the global header).
2. A surface change: `surface-card` on `surface-page`, `surface-quiet` inside a card.
3. A shadow, only for things that truly sit above the page: `shadow-raised` (the Rx slip, the home eye chart), `shadow-control` (round buttons over content), `shadow-popover` (menus), `shadow-sheet` (bottom sheets), `shadow-phoropter` (the phoropter), `shadow-housing` (the round lens housing on a major guide).

Do not add shadows to ordinary cards.

## Stacking

`z-sticky` < `z-feedback-bar` < `z-header` < `z-menu` < `z-toast` < `z-sheet`.
