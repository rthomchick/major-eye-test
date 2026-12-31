# Lens

One lens of the phoropter: a major the student can pick.

## Use

Holds the letter tag, the major's name, a description and, after a win, a badge. The lens face is white in every theme, so lens colors never change. A keyboard focus ring draws on the housing in `lens-focus`.

**Fitting long content (Rick, Dec 18 and Dec 19).**
- **Names stay whole**, however long (TESOL is 55 characters).
- **Descriptions** are 50 characters at most (Rick, Dec 19; the limit was 70).
- **The field** (“Math, Data & Computing”) shows only when descriptions are off. With a description it repeats what the description says and costs a line the long names need.
- **On a phone the description always shows inside the lens** (Rick, Dec 19). It is never left out because the lens is small, and it does not move outside the lens. The one exception is the streak badge: while the badge shows, it takes the description's place, because a student who sees the badge has probably already read the description. The full text stays in the screen-reader label either way.
- **Phone lens type.** On phones the lens shrinks so both fit on screen, down to 170px across, so the type is set from the glass (the lens is a size container, `container-type: inline-size`, so this follows the lens, not the window). The text block is 76% of the glass and sits a little above centre, which puts the description in the widest part of the circle. On a 170px lens the name is 14px and the description is 13px with a 1.15 line height. From 194px across the description is 14px or more, and the name grows with the lens to 20.8px. The 13px description is the one exception to the 14px text floor (Rick, Dec 19).
- **Retirement on small lenses.** Under 220px of glass, “5 in a row” is set narrower, so its corners stay inside the lens. On the smallest tablet lenses, 172 to 200px of glass, it’s 64% of the glass at most.
- **Off phones (Dec 27)** the type is also set from the glass, never from the window. The name goes from 16px to 32.8px, smaller after 28 characters (`is-long`), and the description from 14px to 18.4px. The whole description always shows, with or without the badge. Measured with all 290 majors on lenses from 224px to 374px, in Chromium: nothing is cut or runs past the glass.
- **Lines on phones.** The description shows up to four lines. After a long name it shows three, except on lenses under 194px across, where the 13px type leaves room for a fourth. Anything cut ends in an ellipsis.
- **What fits (measured Dec 19 with all 283 majors, in simulated WebKit and Chromium).** With every description cut to 50 characters, 281 of 283 show in full inside a 170px lens with nothing cut, and all 283 do from 180px up. The two that don't are Philosophy, Politics & Economics (PPE) and TESOL: a name that long needs a shorter description. With the badge showing, all 283 fit at every size.
- **Until the copy is rewritten.** 208 of the 283 catalog descriptions are over 50 characters. On a 170px lens 42 of them are cut with an ellipsis and 16 run past the glass; on a 194px lens none are. The copy pass is on the product spec's backlog.
- **Landscape.** See Phoropter: a phone turned sideways gets the lenses side by side at 170px or more.
- **The badge** says “Beat 1 major”, then “Beat 3 majors in a row” (the streak rule in Voice & content). Phones say “3 in a row”, because the bottom of a round lens is too narrow for the long form. So does any lens under 275px across. The label always has the long form.

## Props

`side` A | B · `name` · `field` (shown only when descriptions are off) · `description` (50 characters max) · `kept` (true, or the number of majors beaten in a row) · `showDescription` · `layout` desktop | phone (leave it out in the app: the screen decides) · `retiring` (set by Phoropter: this lens's major is retiring, so its badge pops) · `retiredPop` (show the retirement pop frozen) · `onPick(side)`.

## Motion

The eye-exam feel (Motion step 3, Dec 18). A new major turns in like a lens being dialed into place: from -70° at 0.9 scale and blurred, to rest and sharp (duration-turn, 450ms, ease-enter). The major it replaces dims and turns away on a copy that can't be clicked (duration-base, ease-exit). A major that was just kept clicks into focus (a slight blur and 0.97 scale to sharp, duration-base). When a streak reaches 3 or more, four gold glints twinkle around the badge (duration-sparkle, 700ms); when a major retires after 5 in a row, its badge pops up out of the lens instead (the “sparkle pop tart”): it rises to the middle, turns gold and reads “5 in a row / Time for a new major” while glints burst around it, and the next major turns in after it. `retiredPop` (a number) freezes that pop at its peak, for state boards.

None of it holds up the next pick: the lens is a live button the whole time, and a new pick replaces whatever is still moving. The lens works out what changed itself (a new name turns in; the same name with a higher count clicks), so keyboard picks get the same motion. Reduced motion: none of it; the new major is simply there.

## Tokens

`lens-ring-a`, `lens-ring-b`, `lens-glass`, `lens-focus`, `lens-kept-bg`. The sparkle is `gold-500`.
