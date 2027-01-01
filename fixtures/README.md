# Samples

Everything here is made up, for building and testing. It never reaches the live site, and nothing here should be copied into `data/`.

`npm run build:samples` and `npm run dev` use these samples with the 290 real majors. Only the 11 majors in `majors.json` have figures, colleges or guides. The rest show their normal "missing" states.

## How to tell a sample

`scripts/check-copies.ts` refuses anything in `data/` with one of these marks, or that matches a sample exactly:

- Text with "Made-up", with a capital M
- Names that start with "Example"
- Links to example.org, example.edu or example.gov, and source IDs that start with `example-`
- Federal codes that start with 99, and college IDs that start with 999

Give every new sample at least one of them.

`long-guide.json` isn't a guide of its own. It has longer text for Geology, to test a printed summary that runs onto a second page.

## What isn't made up

- The names, fields and descriptions of the 11 majors. Italian also has its real interest types and math level, because its guide has to match them.
- The names and government codes of the jobs.
- The six chosen photos' IDs and photographers. The pictures are drawn stand-ins, not the photos.
- Copies of approved text: App text, page text, How it works, the shared lists and the two sources on interest types. The sample build takes these from `data/`, their real home.

## Which sample shows what

| To see | Use |
|---|---|
| A complete guide, with a video, a quote, a photo and four jobs | Geology |
| A job with a photo | Hydrologist and Geoscientist, in Geology. The other sample jobs have none |
| A guide with gaps: no video, quote, photo or related majors, some outcome figures missing, and a job with no pay range, employers or AI rating | Italian |
| Under construction, with a half-written draft | Hydrology |
| Under construction, with no guide at all | Microbiology |
| No federal code, "usually offered within" another major | Motorsport Engineering |
| A review page with every kind of result, a problem, a note and a claim Claude couldn't check | Geology, at `/dev/review/geology` |
| A review page for a draft that stopped, with no checker's report | Hydrology, at `/dev/review/hydrology` |
| A job's review page | Geological technician, at `/dev/review/geological-technician` |
| No samples at all | Any major not in `majors.json`, such as Biology |
| Five or fewer colleges | Hydrology, Italian |
| All 60 colleges, including two closed and three in U.S. territories | Studio Art |
| Pay above the government's limit | Mining engineer, in Geology |
| Hourly pay, and mostly self-employed | Translator, in Italian |
| Figures only for a wider group of jobs | Tour guide, at `/dev/states/major/wider-group`. No sample guide lists it |

## Saved histories

`histories/<number>-tests.json` is what a student's browser holds after that many tests, in the format that `schema/records.ts` checks.

- **0, 1, 2 and 3:** none, then the first tests of Theo, the worked example in `docs/test-rules.md`. His expected results are in `tests/test-rules/examples/`.
- **12 and 51:** made-up students from a copy of the approved simulator in `tests/test-rules/simulator/`, so their matchups follow the test rules. After 51 tests, the browser keeps the newest 50, numbered 2 to 51.

## Other files

`research/` has made-up research files, in the format that `research/README.md` explains. Only the review page and its tests read them.

`feedback.json` has made-up answers for the feedback sheet's private state pages. `longComment` repeats until the box is full.

`components.json` and the three `.svg` images are only for `/dev/components`. The ten `how-*.webp` images are 1-pixel stand-ins for the How it works screenshots.
