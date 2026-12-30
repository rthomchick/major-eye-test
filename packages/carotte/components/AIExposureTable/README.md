# AIExposureTable

Will AI take my job: each career’s growth and how much of its work AI can do, as four squares and words.

## Use

Beside the “Will AI take my job?” answer in Careers. Levels 1–4 read Low, Moderate, High, Very high. The words always come with the squares. A job with no `level` shows `notRated` instead, the page's text for it. Keep the note that the rating compares jobs with each other.

On phones, and from 861 to 1040px where the table sits in half a page, each row stacks: career and growth on one line, the squares and words below. The heading row keeps Career and Job growth by {year}. The growth figures’ own source marker shows at every size, so the percentages stay labelled and sourced.

## Props

`rows` [{ career, growth, level (1–4), text }] · `year` · `cite` (the AI ratings’ source) · `growthCite` (the growth figures’ source) · `onCite` · `notRated`.

Pass `year` from the BLS data file, such as 2035. Never type it. Without it, the heading reads “Job growth”.

## Tokens

`meter4-on`, `meter4-off`, `meter4-edge`.

Source: Major canvas (Careers, `.ax-cars`).

## Motion

Draws in once, the first time it scrolls into view: the filled squares pop in left to right, row by row (duration-draw, ease-enter). Reduced motion: appears finished. See Motion.
