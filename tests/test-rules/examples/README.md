# Test rules: worked examples

Expected answers for checking a build of the Major Eye Test rules. Give the build the same picks, and it should produce the same results. The rules themselves are in the product spec, under "Test rules". If they and this file ever differ, the spec wins.

Every student here is made up.

## What's in test-rules-examples.json

- **catalog**: the 290 majors, each with its field and two interest types, main type first
- **theo**: one student with three tests, worked through in the rules document
- **edges**: 11 special cases, such as ties and two-letter codes
- **students**: 25 more students with one to five tests each, including "Until done" tests

## Each test

- **rounds**: the test's length, or null for "Until done"
- **fields**: the fields the student chose
- **picks**: each round's two majors (a and b), the pick, and the time in milliseconds (ms)
- **arrivals**: each major that came up, why it came up (kind), and every major the rules allowed at that point (choices). Where the rules leave several, a build may show any of them.

The special cases have picks and results only.

## Results

"results" covers all of a student's tests together. "firstTestResults" covers only the first.

- **code**, **toss**: the interest code, and whether its third letter is a toss-up
- **types**: for each type, times picked, then times shown
- **fields**: for each field, times picked, then times shown
- **stand**: the fields that stand out
- **majors**: each major picked, and how many times
- **sentence**, **combinedSentence**: the majors named on Test result and on My results. "twice" means they were picked at least twice, and "once" means no major was.
- **top**: "Your top majors". Each has its rating, times picked, number of tests it was picked in, and longest run.
- **stable**: for each letter, the tests it was in the code for, the number of tests, and whether it's Stable
- **close**: the close calls in each test, counting the first round as 0
- **median**: the middle decision time in each test
- **fit**: the majors with a "strong fit" ring
- **few**: whether the note about too few fields shows

Ratings match if they agree to four decimals.
