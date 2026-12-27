# MajorMap

The map of related majors: the major in the middle, its closest relatives on the inner ring, the next step out on the outer ring.

## Use

In Keep exploring. Inner majors are sized by how closely they match. Outer majors hang off the inner major they are closest to. A dot marks majors that have a guide (`guide`); a dashed gold ring marks a strong fit for the student’s interest code. Reset clears the selection.

Selecting a major fills the side panel: its field and description, **How it relates to** the major in the middle (a short list of reasons), its interest code and math, and two actions. **Center the map here** (`onCenter`) redraws the map around that major, and **Read the guide** (from `href`) opens it. For a major with no finished guide (no `guide`), that button says **See this major**, because its page is under construction (Richard, Dec 22). An outer-ring major also says which inner major it connects through. ×, Esc, a click on the major in the middle or on an empty part of the map goes back to the major in the middle. When the map is centered somewhere other than the guide's own major (`center.home: false`), the middle major gets its own Read the guide (or See this major) action, and **Reset** takes the map back to the guide's own major (`onBack`; its accessible name adds `backLabel`, as in “Reset: back to Geology”). There's no separate Back button (removed Dec 18): Reset covers it.

**Change from the canvas:** the canvas colored each major by its field. Carotte has no field colors, so every major is navy and the field is named in the side panel instead. The legend drops “Color = field”.

## Props

`center` { name, inText, field, description, code, math, home, href, guide } · `inner` [{ name, size (0–1), guide, fit, field, description, code, math, why [], href }] · `outer` [{ name, parent (index into inner), guide, fit, why [], href, … }] · `onCenter(name)` · `onBack` · `backLabel` · `yourCode` · `selected` · `onSelect` · `legendOpen` (start with the legend open; its button still toggles it) · `level` (the title's heading level, 2 to 4; the names inside follow it) · `layout` desktop | phone (leave it out in the app: the screen decides).

`inText` is a major's name inside a sentence, lowercase except for languages and proper nouns: “Related to geology”. Without it, sentences use `name`.

The major in the middle is the subject of the map. It sits on a `viz-focus` disc, a halo that the links run across, with a white edge and its name under the disc. Size alone made it read as one more, bigger dot. The gold dashed fit ring and the guide dot still draw on it if it has them.

The outer ring has set places, each far enough from the next for a name and a 44px target, and none right at the top or bottom. Each outer major takes the free place nearest the inner major it hangs off, so names and circles never pile up, however many majors share one relative (Richard, Dec 26). It holds up to 22 majors.

Names longer than 16 characters wrap onto two lines at the space nearest the middle. An outer-ring name that would still run off the map's edge takes a third line.

**Phones**: only the inner ring shows. At phone width the outer ring's names shrink too small to read and crowd the edge, so the inner ring is drawn as a tall oval at the screen's own size, between Reset and Legend. Names are 14px or more, in lines of up to 14 characters (Richard, Dec 25). A name that would take five lines or more gets lines of up to 16 characters instead. If its circle is on the left or right, the name also sits 8 units farther from the middle, so it stays clear of the names and circles next to it. This drawing is used up to 860px wide. The legend drops “Outer ring: less closely related”. The side panel leaves out interest code and math, but keeps the “Select a major on the map” line. Pages that describe the outer ring in their intro should hide that sentence on phones.

**From 861px to 1279px**: both rings show, the side panel sits under the map, and names are drawn larger as the map shrinks, so they stay 14px or more.

## Tokens

`mmap-bg`, `mmap-card`, `mmap-rule`, `mmap-orbit`, `mmap-edge`, `mmap-edge-hot`, `mmap-node`, `mmap-node-edge`, `mmap-center-halo`, `mmap-guide`, `mmap-fit`, `mmap-sel`, `mmap-label`, `mmap-label-soft`.

## Accessibility

Each major has at least 44px to press, more than its circle shows. Every major is a focusable button with a label that includes “has a guide” and “strong fit”. Enter or Space selects it. The side panel is a polite live region.

Source: Major canvas (Keep exploring, `.kxm`).

## Motion

Draws in once, the first time it scrolls into view: the middle major first, then each relative pops in as its link traces out from the middle, around the ring, then the outer ring; names fade in last (duration-draw, ease-enter, duration-stagger apart).

**Center the map here** (and Reset back to the guide's major): majors on both maps glide to their new places and sizes over duration-draw with ease-standard, and the selected major glides into the middle. Then links, names and majors new to the map draw in. Majors that leave go at once. Each major is placed with a CSS translate (and a matching `transform` attribute) so it can glide; hover and selection rings fade over duration-fast. Reduced motion: the new map appears at once. See Motion.
