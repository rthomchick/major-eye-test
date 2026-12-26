# Test rules simulator

Plays the Major Eye Test with made-up students whose real interests are known, then reports how often the results are right. The product spec holds the rules (under "Test rules") and the baseline scores. If they and this file ever differ, the spec wins.

## Files

- simulator.c: the program
- m.txt: the 290 majors, one per line. Each line has a field number, then the main interest type, then the second type.

Types: 0 R, 1 I, 2 A, 3 S, 4 E, 5 C.
Fields: 0 Natural Sciences, 1 Agriculture & Environment, 2 Arts, Design & Media, 3 Business & Management, 4 Education & Public Service, 5 Engineering & Technology, 6 Health & Medicine, 7 Humanities & Languages, 8 Math, Data & Computing, 9 Social Sciences.

## Repeat the baseline

Keep both files in one folder, then run:

    gcc -O3 -o simulator simulator.c -lm
    ./simulator 6000 25 0 0 1

It takes about 10 seconds. In the output, T1, T3 and T6 mean after 1, 3 and 6 tests. These should match the spec:

| Output | Meaning | T1 | T3 | T6 |
|---|---|---|---|---|
| all3 | All three letters right | 28 | 38 | 45 |
| two+ | At least two letters right | 89 | 94 | 97 |
| top5 listed | True top five majors on "Your top majors" | 14 | 27 | 34 |
| old matchup | Head-to-heads repeated from an earlier test | 0% in all | | |

## Options, in order

1. Number of students.
2. Rounds in each test: 15, 25 or 40.
3. Fields. 0 means all. For some fields, add up 2 to the power of each field number: 1 is Natural Sciences only, 256 is Math, Data & Computing only, 257 is both.
4. How clear the student's interests are: 0 clear, 1 mild, 2 careless picks.
5. How much a major's second type counts to the student, compared with its main type. The baseline uses 1.
6. Optional. b ignores the matchup rules and shows majors at random, for comparison. Use - to skip it.
7. Optional. How many tests use the fields in option 3 before the student switches to all fields.

If a rule is broken during a run, the program stops and says which one.

## Know before using it

- **The students are assumptions.** The scores compare versions of the rules. They don't predict real students.
- **After any change to the rules or types, run it again** with the same options and compare with the baseline.
- **One tie-break differs from the spec.** When a student's favorite fields are tied, this program uses the field order above, not the app's order. Checked on December 24, 2026: with the app's order, no baseline score moved by more than 1 point.
- **Don't build the app from this file.** Use the rules in the spec, and test the build with the worked examples.
- "Until done" tests aren't covered.
