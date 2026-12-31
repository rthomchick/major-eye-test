# MajorBanner

The top of a major guide: its name, a one-line pitch, three figures (Fast Facts) and a photo with a gold edge.

## Use

First block of every guide, under the breadcrumb. On phones the photo goes first and the figures shrink. A long name gets smaller until its longest word fits beside the photo, or on a phone. All 290 names fit from 320px up, measured in Chromium.

**Fast Facts.** Three figures, always in this order: Colleges offering it, Graduates per year, Growth since 2019 (label decided Dec 17). The component formats every value:

- Counts of 1,000 or more read compact: one decimal at most, always rounded up, “.0” dropped, with k, M or B. 3,683 → “3.7k”, 5,421 → “5.5k”, 4,000 → “4k”, 1,250,000 → “1.3M”. Counts under 1,000 show as they are (“352”). Decided Dec 17 so values fit the phone cards at 390px and narrower.
- A minus sign is a true minus (U+2212): “−31%”. Growth within ±2% reads “Steady”; never “0%”.
- A fact with no number is left out, and the other facts close up. A major with no facts at all shows no figure cards; the name and pitch stay.

`compactNumber(n)` and `formatFact(value)` are exported for any other place that shows the same figures.

**Photo.** 3:2 with a 6px gold edge (`rule-accent` on every guide: fields have no colors) and an Unsplash credit, “Photo: Name on Unsplash”, with the name linked to the photographer (`creditHref`) and “Unsplash” to the photo (`photoHref`). The photo is decorative (`alt=""`); the name is the heading.

## States

| State | When | What shows |
|---|---|---|
| Default | The major has its own photo and all three figures | As above |
| Field photo | The major has no photo of its own | The generic photo for its field (one per field, 10 in all) with that photo’s credit; nothing marks it as generic |
| Fewer figures | One figure has no number (for example, too few graduates in 2018–19 to show growth) | The remaining figures, closed up |
| No figures | The major has no federal program code, or no college reports it | Name and pitch only, no figure cards |
| Phone | 600px wide and under | Photo first, then name, pitch and smaller figure cards |

## Props

`name` · `lede` · `stats` [{ label, value }] (value may be a number or a string; it is formatted for you) · `photo` { src, alt, credit, creditHref, photoHref } · `layout` desktop | phone (leave it out in the app: the screen decides).

## Tokens

`banner-stat-bg`, `banner-photo-bg`, `banner-photo-edge`, `banner-credit`.

Source: Major canvas (Geology: desktop).
