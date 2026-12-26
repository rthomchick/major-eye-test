# LeanMeters

How the picks lean across the six interest types, with a neutral line in the middle.

## Use

Six rows, strongest first. Each bar starts at the middle line, which means “picked about as often as not”, and runs right when the type was picked more than that, left when less (decided Dec 17: the old bars grew from the left edge, so a type picked less than neutral still looked like some interest). “Less” and “More” sit under the ends. Each bar is square where it meets the middle line and rounded at its outer end. Mark the top types with `top`: they fill in navy, the rest in gray; a top type can still sit just left of the line. Keep the note under the bars.

## Props

`title` · `rows` [{ label, value (0–100), top }] · `note`.

## Tokens

`lean-track`, `lean-top`, `lean-rest`, `lean-neutral`.

## Accessibility

Each bar is an image labeled with its type, value, whether it is more or less than neutral, and whether it is a top type. The percentages are shown as text.

Source: Test result canvas (`.meter`).

## Motion

Draws in once, the first time it scrolls into view: each bar grows out from the neutral middle line, row by row (duration-draw, ease-enter, duration-stagger apart). If the values change in place, bars slide to their new length over duration-slow. Reduced motion: appears finished. See Motion.
