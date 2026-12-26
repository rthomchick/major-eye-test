<!-- Copied from “Major Eye Test: test rules and worked examples” on Dec 25, 2026. “The canvases” are the images in design/, and links point to files in this repo. -->

# Major Eye Test: test rules and worked examples

Dec 24, 2026 · @Richard Thomchick

These are all the rules for scoring a test and choosing its matchups, approved on December 24, 2026. They’re also in the [product spec](spec.md), which wins if the two ever differ. This document adds the worked examples.

## Two details added last

1. **Which of two majors was seen longest ago.** When both were last seen in the same round, the one the student passed on counts as seen longer ago. This only matters when no new majors are left.
2. **Majors switched off after launch.** A switched-off major never comes up again. Picks from before still count in the student’s results.

## Results rules

### The interest code

1. **Count.** Each time a major shows, add one showing to both of its types. Each time it’s picked, add one pick to both. Both types count the same, and every round counts, including rounds where a winner stays.
2. **Pick rate.** Picks ÷ showings, not rounded.
3. **Order.** Highest pick rate first. The code is the first three letters.
4. **Leave out** any type that was never picked. The code can then have two letters.
5. **Ties.** More picks goes first. If that’s tied too, the type that was the main (first) letter in more of the picked majors. If still tied, the order is R, I, A, S, E, C.
6. **Combined code.** Add up the picks and showings from every saved test, then use the same rules.

### The third letter is a toss-up

It turns gray when one more pick for the fourth-ranked type would have caught it.

- Gray if (fourth type’s picks + 1) ÷ fourth type’s showings is at least the third letter’s pick rate.
- Never gray if fewer than four types were picked.
- A gray letter still counts as one of the student’s top types.

### Stable

A letter in the combined code is Stable when all three are true:

- The student has at least three saved tests.
- The letter is in the code of at least 75% of them. A gray letter counts.
- It isn’t the toss-up letter in the combined code.

### A field stands out

All three must be true:

- It has at least 3 picks, and at least 1 in 5 of all picks.
- It was picked more than half the times it showed up.
- At least two different majors in it were picked.

Name two fields at most, in field-list order.

**Field-list order:** most picks, then higher pick rate, then the app’s field order. That order is Natural Sciences; Math, Data & Computing; Engineering & Technology; Health & Medicine; Business & Management; Social Sciences; Humanities & Languages; Arts, Design & Media; Education & Public Service; Agriculture & Environment.

### Majors in one test

- **Order:** most picks, then the one picked most recently.
- **Summary sentence:** name up to three majors picked at least twice, in that order. If there are none, use “You picked {majors}.” with the first three.
- **On My results:** use the “Your top majors” order, and picks from all tests.

### Your top majors, across tests

Beating a strong major counts for more than beating a weak one. This is a Bradley–Terry rating.

1. Give every major that came up one pretend win and one pretend loss against an average major rated 1.
2. Start every rating at 1.
3. Work out each new rating from the old ones: (wins + 1) ÷ (the sum, over its rounds, of 1 ÷ (its rating + its opponent’s rating), plus 2 ÷ (its rating + 1)).
4. Repeat until no rating changes by more than one part in a million.
5. List up to five majors picked at least once, highest first. If ratings match to four decimals, more picks goes first, then the one picked most recently.

“Beat N majors in a row” is the longest run in any one saved test.

### On a major’s page

- **Student’s shape:** each point sits at that type’s pick rate, from 0% at the center to 100% at the edge. A type that never came up sits at 50%.
- **“Strong fit” ring:** both of the major’s types are in the student’s code, in any order. There are no rings without a saved test.

### Tests with only a few fields

Under the code, show: “This code may say more about the fields you chose than about you. Take a test with all fields to compare.”

- It shows when any of the six types belongs to fewer than five majors in the chosen fields.
- My results uses the fields from all saved tests together.

## Matchup rules

The pick stays and one new major arrives. After five wins in a row, that major leaves the test and two arrive.

### Choosing the next major

Check these in order, and stop at the first one that gives a major:

1. **Playoff.** In the last three rounds of a test with a playoff, use its majors.
2. **Repeat or wildcard.** From the second test on, count the majors as they arrive, starting with the first pair as 1 and 2. The 5th, 10th, 15th and so on are repeats. The 8th, 18th, 28th and so on are wildcards.
3. **Opening.** During the opening rounds, show something different.
4. **Turns.** Something different, then a close cousin, then a favorite, and around again. If there’s no cousin or favorite left, show something different.
5. **Nothing new left.** Bring back the major seen longest ago.

The turn order pauses for repeats, wildcards and the opening, then picks up where it left off.

### Always true

- The major is in a field the student chose.
- It hasn’t won five in a row in this test, and it isn’t being saved for the playoff.
- It hasn’t faced the current winner in this test.
- It hasn’t faced the current winner in an earlier test, unless every major left has. Then use the one that faced it longest ago.
- When a rule leaves several majors, choose one at random.

### The opening

| Test | Opening rounds |
| --- | --- |
| Fewer than 15 saved picks in all | 35% of the rounds, to the nearest whole number, with halves rounded up |
| For 15 / 25 / 40 rounds, that’s | 5 / 9 / 14 |
| “Until done”, with fewer than 15 saved picks | 9 |
| 15 or more saved picks | None. Turns start right away |

### What each kind means

- **Something different:** a new major from the field the student has seen least. Within that field, it’s the one whose two types they’ve seen least, adding the two counts together. Count each major once for every test it came up in, including this one.
- **Close cousin:** a new major in the same field as the current winner that shares at least one type with it, in any order. After five wins, use the major that just won. For the second major of a new test, use the first one.
- **Favorite:** a new major with both types in the student’s code so far, in one of the three fields they’ve picked most. If there are none, any field will do. “So far” means every saved pick plus this test’s picks.
- **Wildcard:** any new major in the chosen fields.
- **New** means the student hasn’t seen it in any saved test or in this one.

### Repeats

They alternate: a favorite first, then a close call, and so on. Each test starts again with a favorite.

- **Favorite:** a major picked in an earlier test that has come up in the fewest tests. Ties go to the higher place in “Your top majors” when the test started.
- **Close call:** a major the student passed on after more than 1.4 times their median pick time in that test. Use the most recent one the student hasn’t seen since.
- **Skip** a major already shown in this test.
- **If there’s no close call,** use a favorite. If there’s no favorite either, go on to the next step in the list.

### The playoff

It needs two saved tests, a test of 15 or more rounds, and four favorites. “Until done” tests don’t have one.

1. When the test starts, go down the “Your top majors” ranking from earlier tests. Use only majors in the chosen fields, and skip one that has already faced a major you’ve taken. Stop at four and save them for the end.
2. **First playoff round:** both lenses change to the fourth and third.
3. **Second:** the winner faces the second.
4. **Third:** the winner faces the first.
5. The four stand in for the test’s first four repeats. Those places go on to the next step in the list.

With fewer than four, the test ends with ordinary rounds.

### The end, and Undo

- A test ends after its last round, when the student presses See my results, or when no major can face the winner. Each way, it’s saved and its results open.
- **Undo** puts everything back as it was before the last pick, including the turn order. Making the same pick again brings the same next major.

## Worked example: Theo’s three tests

Theo is made up. He takes three 15-round tests with all fields.

### Test 1

| Round | What arrives | Facing | He picks | Seconds |
| --- | --- | --- | --- | --- |
| 1 | Something different: Medical Humanities (IS) and Homeland Security (EC) | Each other | Medical Humanities | 2.2 |
| 2 | Something different: Studio Art (AR) | Medical Humanities | Medical Humanities | 2.3 |
| 3 | Something different: Finance (EC) | Medical Humanities | Medical Humanities | 2.7 |
| 4 | Something different: Soil Science (IR) | Medical Humanities | Medical Humanities | 7.2 |
| 5 | Something different: Music Therapy (SA) | Medical Humanities | Music Therapy | 4.3 |
| 6 | Something different: Information Systems (CE) | Music Therapy | Music Therapy | 3.7 |
| 7 | Cousin: Nursing (SI) | Music Therapy | Nursing | 3.0 |
| 8 | Favorite: American Studies (IA) | Nursing | Nursing | 4.4 |
| 9 | Something different: Aviation (Professional Pilot) (RC) | Nursing | Nursing | 2.1 |
| 10 | Cousin: Health Sciences (SI) | Nursing | Health Sciences | 2.4 |
| 11 | Favorite: Asian American Studies (IS) | Health Sciences | Health Sciences | 2.7 |
| 12 | Something different: Peace & Conflict Studies (SE) | Health Sciences | Health Sciences | 3.6 |
| 13 | Cousin: Nutrition & Dietetics (SI) | Health Sciences | Nutrition & Dietetics | 3.0 |
| 14 | Favorite: Latin American Studies (IA) | Nutrition & Dietetics | Nutrition & Dietetics | 3.2 |
| 15 | Something different: Biophysics (IR) | Nutrition & Dietetics | Nutrition & Dietetics | 3.0 |

The opening is rounds 1 to 5. Turns start with the major that arrives in round 6.

**What his Test result shows:**

- **Interest code: S, I, A.** S was picked 15 of 21 times (71%), I 13 of 21 (62%) and A 2 of 6 (33%). R, E and C were never picked, so there’s no toss-up.
- **Field that stands out:** Health & Medicine, 11 of 14. Humanities & Languages has 4 picks, but only 4 of 8 showings, which isn’t more than half.
- **Majors picked most:** Medical Humanities (4), then Nutrition & Dietetics, Health Sciences and Nursing (3 each, most recent first), then Music Therapy (2).
- **Summary sentence names:** Medical Humanities, Nutrition & Dietetics and Health Sciences.
- **Close calls:** his median time is 3.0 seconds, so anything over 4.2 counts. Those are Soil Science (round 4), Medical Humanities (round 5) and American Studies (round 8).

### Test 2

He has 15 saved picks, so there’s no opening.

| Round | What arrives | He picks |
| --- | --- | --- |
| 1 | Something different: Marketing (EC). Cousin: Esports Management (EC) | Esports Management |
| 2 | Favorite: French (AS) | French |
| 3 | Something different: Game Art (AR) | French |
| 4 | **Repeat, a favorite:** Nutrition & Dietetics (SI) | Nutrition & Dietetics |
| 5 | Cousin: Gerontology (SI) | Nutrition & Dietetics |
| 6 | Favorite: Linguistics (IA) | Nutrition & Dietetics |
| 7 | **Wildcard:** Entomology (IR) | Nutrition & Dietetics |
| 8 | Something different: Emergency Management (EC) | Nutrition & Dietetics, five in a row |
| 9 | **Repeat, a close call:** American Studies (IA). Cousin of Nutrition & Dietetics: Diagnostic Medical Sonography (RI) | American Studies |
| 10 | Favorite: Russian (AS) | Russian |
| 11 | Something different: Surveying & Geomatics (CR) | Russian |
| 12 | Cousin: Chicana/o & Latina/o Studies (IS) | Chicana/o & Latina/o Studies |
| 13 | **Repeat, a favorite:** Health Sciences (SI) | Health Sciences |
| 14 | Favorite: English Literature (AI) | Health Sciences |
| 15 | Something different: Bakery Science & Management (RE) | Health Sciences |

### Test 3

The playoff majors are chosen before the test starts, from his ranking after two tests:

| Place | Major | In the playoff? |
| --- | --- | --- |
| 1 | Nutrition & Dietetics | Yes, as first |
| 2 | Health Sciences | No. It faced Nutrition & Dietetics |
| 3 | Nursing | Yes, as second |
| 4 | French | No. It faced Nutrition & Dietetics |
| 5 | Medical Humanities | Yes, as third |
| 6 | Music Therapy | No. It faced Nursing |
| 7 | Chicana/o & Latina/o Studies | Yes, as fourth |

Rounds 1 to 12 are ordinary. The 5th and 10th majors take turns as usual, because the playoff stands in for those repeats. The 8th, Portuguese, is a wildcard. Then:

| Round | Matchup | He picks |
| --- | --- | --- |
| 13 | Chicana/o & Latina/o Studies or Medical Humanities | Chicana/o & Latina/o Studies |
| 14 | Chicana/o & Latina/o Studies or Nursing | Nursing |
| 15 | Nursing or Nutrition & Dietetics | Nutrition & Dietetics |

### His combined results

| Type | Picks | Showings | Pick rate |
| --- | --- | --- | --- |
| S | 39 | 57 | 68% |
| I | 36 | 59 | 61% |
| A | 8 | 21 | 38% |
| R | 3 | 14 | 21% |
| C | 2 | 14 | 14% |
| E | 2 | 15 | 13% |

- **Code: S, I, A.** One more pick for R would make 4 of 14 (29%), which is below 38%, so A isn’t a toss-up.
- **Stable:** S and I, each in 3 of 3 codes. A is in 2 of 3 (67%), so it isn’t Stable.
- **Fields that stand out:** Health & Medicine (21 of 28) and Social Sciences (10 of 14).

| Your top majors | Rating | Picks | Picked in | Longest run |
| --- | --- | --- | --- | --- |
| Nutrition & Dietetics | 16.5478 | 9 | 3 tests | 5 |
| Health Sciences | 6.4610 | 6 | 2 tests | 3 |
| Gender & Women’s Studies | 5.6504 | 5 | 1 test | 5 |
| Nursing | 3.4244 | 4 | 2 tests | 3 |
| Cognitive Science | 3.2580 | 3 | 1 test | 3 |

Ratings are for the build only. Students see the order, not the numbers.

## Small examples for ties and edges

The full picks for each one are in the examples file, under the name in the first column.

| Example | What happened | Answer |
| --- | --- | --- |
| tie-picks | I was picked 3 of 6 times and E 2 of 4. Both are 50% | I goes first, because it has more picks. Code: C, I, E |
| tie-main | A and S each have 1 of 1, both from Japanese (AS) | A goes first, because it’s the main letter. Code: A, S, R |
| tie-order | A and S each have 1 of 3, and neither was a main letter | A comes before S in the fixed order. Code: I, R, A |
| two-letters | Only R and E were picked | The code has two letters: R, E |
| toss-exact | Third letter C has 3 of 6 (50%). Fourth type A has 2 of 6, and one more pick makes 50% | C is gray |
| toss-no | Third letter A has 3 of 6 (50%). Fourth type R has 1 of 6, and one more pick makes 33% | A isn’t gray |
| field-half | Health & Medicine was picked 4 of 8 times | It doesn’t stand out. Exactly half isn’t more than half |
| field-one-major | Health & Medicine has 5 picks, all Music Therapy | It doesn’t stand out, because only one major was picked |
| field-three | Social Sciences (3 of 4), Health & Medicine (3 of 5) and Business & Management (3 of 5) all pass | Name Social Sciences, then Health & Medicine |
| picked-once | Four picks, all different majors | “You picked Environmental Health, Soil Science and Political Science.” The latest three, newest first |
| close-call-edge | The median time is 4.000 seconds. Two majors were passed on after 5.600 and 5.601 seconds | Only 5.601 is a close call. Exactly 1.4 times doesn’t count |

## Using the examples as build tests

The examples come as one file, test-rules-examples.json. It has Theo’s three tests, the 11 small examples above and 25 more made-up students. Together they cover every kind of arrival, including small fields that run out and “Until done” tests that end by themselves.

- **Results:** give the build the picks. It should return the same code, toss-up, fields, majors, ratings and Stable letters.
- **Matchups:** some rules choose at random, so two correct builds won’t show the same majors. For each arrival, the file lists every major the rule allows. The build should come up with that same list, then continue from the major in the file.
