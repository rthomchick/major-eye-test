# RxSummary

The headline of a set of results, inside the gold rim: what the picks point to.

## Use

One per results card, right under the header. The label says whose picks (“Your picks point to:”, “Across your tests, your picks point to:”). The headline is two interest phrases joined by “and”. The sentence below names the fields and majors the student kept coming back to.

The rim is a gold conic gradient that turns once every 3.5 seconds (duration-rim, ease-linear). The first time it comes into view, the label, headline and sentence come into focus from an 8px blur, a beat apart (duration-focus, 600ms, ease-enter), and the rim starts turning only after that (Motion step 3, results reveal). As it starts, the rim swells out once in a soft gold glow and fourteen gold glints twinkle around it, in the rim's three golds and four sizes, over about 1.8 seconds: the Test glints turned up a notch, from the canvases' original sparkle (Rick, Dec 18). The glints are decorative (`aria-hidden`) and never show on the `still` version, in print or under reduced motion. It stops under `prefers-reduced-motion`, and `still` stops it anywhere (print, screenshots). This replaces the canvases’ red-to-green “rainbow bright” rim, because red and green belong to the test.

On My results the box sits near the top of the page, so the reveal would be over before anyone looks. There it takes `ring="scroll"`: the words still come into focus on view, but the rim stays still and the swell, glints and turning wait for the reader's first scroll, then start at once (Rick, Dec 18). Test result keeps the default, `ring="view"`.

## Props

`label` · `headline` · children (the sentence) · `still` · `ring` (`"view"`, the default, or `"scroll"`).

## Tokens

`rxsum-bg`, `rxsum-rim-1`, `rxsum-rim-2`, `rxsum-rim-3` (which point at `rx-rim-1` to `-3`).

Source: Test result canvas and My results canvas (`.rx-field`), recolored as the Atelier “Gold rim”.
