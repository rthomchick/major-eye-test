<!-- Copied from “Major Eye Test: content schema” on Dec 25, 2026. “The canvases” are the images in design/, and links point to files in this repo. -->

# Major Eye Test: content schema

Dec 23, 2026 · @Richard Thomchick

The schema turns the [content models](content-models.md) into file formats that a build can check: which files exist, what each field holds and what stops the build. Richard approved it on Dec 23, 2026, and updated it on Dec 24 and 25 to match the [page models](page-models/), the guide skills and the build plan.

## Which document decides

| Question | Where to look |
| --- | --- |
| What does a field mean, and who fills it? | [Content models](content-models.md) |
| How is it stored, and what stops the build? | This document explains it. The [schema files](../schema/README.md) decide, because the build runs them. |
| How should it be worded? | [Writing style guide](style-guide.md) |
| What data do we use, and how does the app behave? | [Product spec](spec.md) |

**Two formats.** Content is JSON, in `data/`. The rules are TypeScript, in `schema/`, written with a rule-checking library called Zod that Astro reads directly. Writers and the guide skills only ever write JSON.

**Examples are made up** unless a page says otherwise. Don’t copy one into real content. The complete set of samples is in `fixtures/`, and the automated tests are in `tests/`.

## The files

Written text and script-filled figures live in separate files, joined by ID. That way nobody types a number and no script touches approved text.

**Written, in `data/`**

| File | What it holds | Who writes it |
| --- | --- | --- |
| `majors.json` | All 290 majors | Claude drafts, Richard approves |
| `guides/<major-id>.json` | One guide per file | Guide drafter, then a named person signs off |
| `jobs/<job-id>.json` | One shared job per file | Guide planner proposes, Richard approves, guide drafter writes, a named person signs off |
| `fields.json` | The ten fields | Richard |
| `interest-types.json` | The six interest types | Richard |
| `slider-pairs.json` | The 28 slider pairs | Richard |
| `outcome-groups.json` | Each group’s official name and its name in a sentence | Claude drafts, Richard approves |
| `closed-colleges.json` | Colleges that closed before the federal list says so, each with its closing date and sources | Claude finds, Richard approves |
| `college-websites.json` | Colleges whose address in the federal list doesn’t work, each with the right one or “none”, and sources | Claude finds, Richard approves |
| `quotes.json` | Picked quotes only | Guide researcher suggests, Richard picks |
| `photos.json` | Approved photos, and photos waiting for their guide’s sign-off | Claude picks, Richard approves with the guide |
| `sources/<source-id>.json` | One web page per file | Guide researcher |
| `app-text.json` | Shared labels, messages and built sentences | Claude drafts, Richard approves |
| `pages/<page>.json` | The browser tab title, link preview and text for one page. There are eight. | Claude drafts, Richard approves |
| `how-it-works.json` | Sections and FAQs | Claude drafts, Richard approves |
| `employer-names.json` | BLS employer names and their plain versions | Claude drafts, Richard approves |
| `character-limits.json` | One row per field and place | Claude Code measures, Richard approves |
| `official-sources.json` | The official source list | Claude drafts, Richard approves |
| `reviewers.json` | The people who can sign off guides and jobs, with the date each was added | Richard. He’s the only one for now. |

**Filled by scripts, in `data/figures/`**

| File | What it holds |
| --- | --- |
| `majors.json` | Colleges, graduates and growth for each major |
| `jobs.json` | Pay, outlook, AI rating and employers for each job |
| `outcome-groups.json` | Outcome figures for each group |
| `colleges.json` | Every college |
| `major-colleges/<major-id>.json` | The colleges that award one major |
| `comparisons.json` | All U.S. jobs, and all recent graduates |
| `sources.json` | Downloaded data files and APIs |

Photo crops and How it works screenshots go in `data/images/`.

**No data file.** Saved tests and settings stay in the student’s browser. Feedback notes go to Richard’s Notion workspace, one row each. All three still have a format in the schema.

## What can wait until launch

Some content arrives in a later stage of the build. Until launch, the check lists each of these as missing, and the build carries on. Pages show their normal “missing” states.

- **Files:** `majors.json`, `photos.json`, `quotes.json`, `employer-names.json`, `outcome-groups.json`, `official-sources.json` and everything in `figures/`
- **Details of a major:** `nameInSentence`, `federalCodes`, `outcomeGroups` and `usuallyOfferedWithin`
- **Pictures:** the How it works screenshots

Every other file in `data/` has to be there from the start. Page 11 explains what stops these gaps from reaching students.

## Still open

None of these blocks the schema. Each has a place waiting for it.

1. The list that matches jobs to BLS codes.

Settled: the final federal codes and “usually offered within” (Dec 26), the majors’ outcome groups (Dec 31), and College Scorecard’s national pay, which the figures script takes only from bachelor’s degree rows (Dec 31).

# 2. Shared rules

These rules hold in every file, so the other pages don’t repeat them.

## IDs

An ID never changes, even when a name does.

| Record | How its ID is made | Example |
| --- | --- | --- |
| Major | Lowercase with hyphens. “&” becomes “and”, and apostrophes are dropped. | `agronomy-and-crop-science` |
| Field | Its code | `SCI` |
| Interest type | Its letter | `R` |
| Job | Readable name. The BLS code is a separate field. | `hydrologist` |
| Slider pair | Both ends, left first | `theory-to-practice` |
| Outcome group | Source, then subject | `nyfed-earth-sciences` |
| Source | Organization, then subject | `example-association` |
| College | Federal ID | `999001` |
| Photo | Unsplash ID | `U8Zq6oXjAr0` |
| Quote | Its major or field | `field-SCI` |
| App text | Two parts with a dot, as in Carotte | `salary.noRange` |
| Page text | One word, used once on its page | `intro` |

The ten field codes are SCI, CMP, ENG, HLTH, BUS, SOC, HUM, ARTS, EDU and AGR.

## Links between files

A file points to another record by its ID, in one direction only. If that record doesn’t exist, the build stops and names the file, the field and the ID.

## Dates

| Date | Format |
| --- | --- |
| Checked, signed or downloaded | `2026-12-23` |
| Published | `2026`, `2026-05` or a full date |
| Data year | `2025` or `2023-24` |
| A web page with no date | `"none"` |

## Marked spots for figures

Writers never type a figure. They leave a marked spot in curly brackets, and the build fills it in.

- **In a guide,** name the job first: `{hydrologist: median pay}`.
- **In a job’s own text,** leave the job out: `{median pay}`.
- **The allowed names** are median pay, low pay, high pay, growth, growth in words, openings, jobs today and AI rating.
- **In App text and page text,** a spot is one word, such as `{number}`, because Carotte can’t fill in longer ones.
- **A figure brings its own source,** so a marked spot needs no source letter.

The build stops on a misspelled spot, a job that isn’t in the guide, a figure with no data or an open bracket.

## Sources beside facts

Each sourced fact ends with a letter in square brackets. The letter matches a source and the passage that proves it. The page turns letters into numbers, so nobody types a number.

```json
{
  "text": "Most programs start with general chemistry.[a]",
  "proof": {
    "a": { "source": "example-association", "passage": "Made-up passage." }
  }
}
```

The tagline, courses and tags show their source in the list only, with no marker. Their `proof` is a plain list with no letters.

## Sign-off

A sign-off holds a name, a date and a `version`. The version is a fingerprint: a short code worked out from the approved text. If the text changes later, the fingerprint no longer matches and the build stops. If the major has its own photo, the guide’s sign-off also holds a photo code. It covers the photo, its crop center and the picture.

- **A real edit** needs a new sign-off. So does changing a guide’s photo or its crop.
- **A typo fix** adds a `typoFix` note with a name, date and new fingerprint. It can’t cover a new photo or crop.
- **Claude can’t sign off.** The check script rejects the name, but it can’t tell who typed a name. Richard’s approval of the pull request is the real safeguard.
- **Only people in `data/reviewers.json` can sign off.** The rule that refuses anyone else gets added during the build.
- **Lists have no sign-off field.** Merging them is the approval.

## Empty and missing values

| Case | What to write |
| --- | --- |
| An optional field with nothing in it | Leave the field out. Never use blanks, “TBD” or “n/a”. |
| Checked, and there isn’t one | `"none"` |
| A count the government hides | `"withheld"`, never 0 |
| Something a college didn’t report | `"not-reported"` |
| A required field with nothing in it, apart from the details that can wait until launch (page 1) | The build stops. An unfinished guide stays under construction instead. |
| A field that isn’t in the schema | The build stops, which catches misspelled field names. |

# 3. Major and shared lists

Every major needs a complete record by launch. Its figures live in a separate file that scripts fill.

**The schema has two rules for a major.** `major` is the complete one. `majorFile` also accepts a major without `nameInSentence`, `federalCodes`, `outcomeGroups` or `usuallyOfferedWithin`, so the build can start before those are ready. Astro and the check script use `majorFile`, and the check lists what’s missing.

## Major: `majors.json`

| Field | Rule | Required |
| --- | --- | --- |
| `id` | Never changes | Yes |
| `name` | Uses “&”, not “and” | Yes |
| `nameInSentence` | Lowercase, except languages, proper nouns and initials | Yes |
| `field` | One of the ten codes | Yes |
| `interestTypes` | Two different letters, strongest first | Yes |
| `mathLevel` | 1, 2 or 3 | Yes |
| `testDescription` | Up to 50 characters | Yes |
| `longerDescription` | Up to 85 characters | Yes |
| `federalCodes` | 2020 and 2010 codes, or `"none"` | Yes |
| `usuallyOfferedWithin` | One or more other majors that colleges do report | When no colleges report this one |
| `showGrowth` | Yes or no | When it had under 100 graduates in 2018–19. Allowed for any major. |
| `outcomeGroups` | One group each from College Scorecard and the New York Fed, or `"none"` | Yes |
| `inTheTest` | No switches a major off without deleting it | Yes |

```json
{
  "id": "geology",
  "name": "Geology",
  "nameInSentence": "geology",
  "field": "SCI",
  "interestTypes": ["I", "R"],
  "mathLevel": 2,
  "testDescription": "Made-up line of up to 50 characters",
  "longerDescription": "Made-up line of up to 85 characters.",
  "federalCodes": { "codes2020": ["40.0601"], "codes2010": ["40.0601"] },
  "outcomeGroups": {
    "collegeScorecard": "scorecard-geological-sciences",
    "newYorkFed": "nyfed-earth-sciences"
  },
  "inTheTest": true
}
```

- **Federal codes are text, not numbers,** so 30.0000 can’t turn into 30.
- **Two majors sharing the same codes** only warns.
- **Once testers start, a major is never removed.** The build stops if one disappears.

## Major figures: `figures/majors.json`

Scripts fill in `id`, `colleges`, `graduates` for each year, `growth`, `codesUsed` and `source`. A major that no college reports has no record here. The counts have to match the major’s college list.

## Field: `fields.json`

| Field | Rule |
| --- | --- |
| `id` | One of the ten codes |
| `name` | Uses “&” and keeps its capitals |
| `order` | 1 to 10, with no repeats |
| `stem` | Yes or no. Runs the STEM and Non-STEM shortcuts. |

## Interest type: `interest-types.json`

| Field | Rule |
| --- | --- |
| `id` | R, I, A, S, E or C |
| `name` | Such as “Realistic” |
| `definition` | Shown on results and in Who it fits |
| `shortPhrase` | Builds “Your picks point to” |

## Slider pair: `slider-pairs.json`

| Field | Rule |
| --- | --- |
| `id` | Both ends, left first |
| `left`, `right` | The words at each end. Step 1 is left, and step 5 is right. |
| `notWith` | Pairs that can’t share a guide with this one. Optional. |

Write `notWith` on only one of the two pairs. The check applies it both ways.

The ten fields and six interest types are fixed in the schema, so one can’t be added or removed by accident.

# 4. Guide

One file per major, at `guides/<major-id>.json`. The file name says which major it’s for, so there’s no field for that. Text is plain, with no bold and no links.

A **sourced** field holds `text` and `proof` with matching letters. **Advice** can leave `proof` out unless it states a fact. A **listed** field has a plain list of sources and no letters.

## Behind the scenes

| Field | Rule | Required |
| --- | --- | --- |
| `status` | `draft`, `ready-for-review` or `published` | Yes |
| `lastChecked` | A full date | Yes |
| `signOff` | Name, date and version, plus a `photo` code if the major has its own photo | To publish |
| `typoFix` | Name, date and version | After a typo fix |
| `reviewerNotes` | A list of `about` and `note`. Students never see them. | No |

## Banner and What it’s like

| Field | Rule | Required |
| --- | --- | --- |
| `tagline` | Listed | Yes |
| `whatItsLike.overview` | Sourced | Yes |
| `whatItsLike.video` | Link, title, who made it, and captions checked | No |
| `whatItsLike.firstYearCourses` | Listed | Yes |
| `whatItsLike.inCollege`, `atWork` | Short tags. Listed. | Yes |
| `whatItsLike.sliders` | Exactly five different pairs, each with a step from 1 to 5, a note and a reason | Yes |
| `whatItsLike.dayInTheLife` | A title, then stops with a time like “9:30 am”, an activity and a detail | Yes |

## Who it fits

| Field | Rule | Required |
| --- | --- | --- |
| `whoItFits.interestScores` | All six letters, each with a score from 1 to 5, a sentence and a reason | Yes |
| `whoItFits.loveIt` | Each line starts with “You” | Yes |
| `whoItFits.thinkTwice` | Describes the work, not a flaw in the reader | Yes |

- No other type may score above the major’s two, and its first type scores highest or ties.
- The math slider has to agree with the major’s math level: step 1 or 2 for level 1, step 3 for level 2, and step 4 or 5 for level 3.
- Reasons are for the reviewer. Students never see them.

## Careers

| Field | Rule | Required |
| --- | --- | --- |
| `careers.jobs` | Two to five job IDs in order, each with an optional line about how this major leads there | Yes |
| `careers.whatAiChanges` | Sourced, plus `writtenFor`: the AI answer it was written for | When at least one job has an AI rating |
| `careers.beforeFirstJob` | Exactly three steps, each with when, a title and text | Yes |

`writtenFor` is `probablyNot`, `dependsSomeShrink`, `dependsRatings`, `tooSoon` or `might`. If new data changes the answer, the check notices.

## Get ready

| Field | Rule | Required |
| --- | --- | --- |
| `getReady.howYouGetIn` | Sourced | Yes |
| `getReady.whereToCheck` | Plain text | Yes |
| `getReady.whatToDo` | One version for `highSchool`, one for `communityCollege` | Yes |
| `getReady.collegesLookFor` | A list for `everyone`, and one for `transfer` if it differs. Listed. | Yes |
| `getReady.pathway.highSchool` | `grades9And10`, `grade11`, `grade12` and `firstYearOfCollege` | Yes |
| `getReady.pathway.communityCollege` | `atCommunityCollege`, `beforeTransfer` and `afterTransfer` | Yes |
| `getReady.tips` | A question, an answer, and who it’s for. At least one for each route. | Yes |

## Keep exploring

| Field | Rule | Required |
| --- | --- | --- |
| `relatedMajors` | Major IDs, each with a short reason | No |
| `askQuestions` | Leave it out. Ask about the major isn’t in this version. | No |

## Part of a guide

```json
{
  "status": "draft",
  "lastChecked": "2026-12-23",
  "tagline": {
    "text": "Made-up tagline",
    "proof": [{ "source": "example-association", "passage": "Made-up passage." }]
  },
  "careers": {
    "jobs": [
      {
        "job": "hydrologist",
        "line": { "text": "Half of hydrologists earn over {hydrologist: median pay}." }
      },
      { "job": "geoscientist" }
    ]
  }
}
```

A complete example is in the [schema files](../schema/README.md), at `fixtures/guides/geology.json`.

## From draft to live

| Situation | What happens |
| --- | --- |
| Unfinished draft | It merges, and the page says it’s under construction |
| A job it uses isn’t approved yet | Counts as unfinished, not wrong |
| Published with a required field empty | The build stops, so the live page stays as it was |
| Published with no sign-off, or edited since | The build stops |
| Ready for review, but the AI text was written for another answer | The build stops |
| Published, then yearly data changes the AI answer | The page stays live, hides the “what AI changes” text and warns |

# 5. Job

Each job has two records with the same ID: text that people write and approve, and figures that scripts fill in every year.

## Written: `jobs/<job-id>.json`

| Field | Rule | Required |
| --- | --- | --- |
| `blsCode` | Such as `19-2043`. No two jobs share one. | Yes |
| `name` | Plain and singular | Yes |
| `description` | Sourced. True for every major that uses the job. | Yes |
| `howToStart` | Sourced. What the typical degree misses. | No |
| `license` | Sourced. Says so when none is usually needed. | Yes |
| `mostlySelfEmployed` | Yes adds “Pay covers employees only” | Yes |
| `artOrDesign` | Yes adds the note about image and video tools | Yes |
| `signOff` | Name, date and version | Before a published guide uses it |
| `typoFix` | Name, date and version | After a typo fix |

```json
{
  "blsCode": "19-2043",
  "name": "Hydrologist",
  "description": {
    "text": "Made-up line about the work.[a]",
    "proof": { "a": { "source": "example-association", "passage": "Made-up passage." } }
  },
  "license": {
    "text": "Usually no license is needed. Rules vary by state.[a]",
    "proof": { "a": { "source": "example-association", "passage": "Made-up passage." } }
  },
  "mostlySelfEmployed": false,
  "artOrDesign": false
}
```

## Filled by scripts: `figures/jobs.json`

| Field | Rule | Required |
| --- | --- | --- |
| `id`, `blsCode`, `blsName` | The code has to match the written record | Yes |
| `pay.per` | `year` or `hour`. Never converted. | Yes |
| `pay.median` | An amount. `moreThan` marks pay above BLS’s cap. | Yes |
| `pay.low`, `pay.high` | Both or neither | If published |
| `degreeToStart` | BLS’s own wording. The plain version is in App text. | Yes |
| `growth`, `openings`, `jobsToday` | From the same BLS file | Yes |
| `aiRating` | Low, Moderate, High or Very high | If published |
| `whoHires` | Up to three kinds of employer with shares, largest first. Shares are of everyone in the job, the self-employed included. | If published |
| `wideGroup` | `true` when BLS has the job only as part of a wider group. Then there’s no `pay.low`, `pay.high` or `whoHires`. | If so |
| `sources` | One source ID for each part | Yes |

```json
{
  "id": "hydrologist",
  "blsCode": "19-2043",
  "blsName": "Made up",
  "pay": {
    "per": "year",
    "median": { "amount": 90000 },
    "low": { "amount": 60000 },
    "high": { "amount": 150000 }
  },
  "degreeToStart": "Bachelor’s degree",
  "growth": 1.5,
  "openings": 400,
  "jobsToday": 6300,
  "aiRating": "High",
  "whoHires": [
    { "employer": "State government, excluding education and hospitals", "share": 26 }
  ],
  "sources": {
    "pay": "bls-pay",
    "outlook": "bls-outlook",
    "aiRating": "bls-ai",
    "whoHires": "bls-employers"
  }
}
```

The build stops when BLS uses an employer or degree name that has no plain version yet. That way, students never see BLS’s long names.

# 6. College and Outcome group

Scripts fill almost everything here once a year. Only the outcome groups’ names are written and approved.

## College: `figures/colleges.json`

| Field | Rule | Required |
| --- | --- | --- |
| `id`, `name` | Six-digit federal ID, and the name as published | Yes |
| `city`, `state` | Two-letter code, including DC and territories | Yes |
| `position` | Latitude and longitude. Also runs “Near me”. | Except territories |
| `type` | `public`, `private-nonprofit` or `private-for-profit` | Yes |
| `size` | `under-1000`, `1000-4999`, `5000-9999`, `10000-19999`, `20000-plus` or `not-reported` | Yes |
| `admissionRate` | 0 to 100, or `too-few-applicants` when fewer than 20 people applied | If published |
| `openAdmission` | Yes, no or `not-reported` | Yes |
| `website` | A full link | If published |
| `stillOpen` | Yes or no | Yes |

The file lists its sources once, for college details, admissions and the newest federal list.

A college in `closed-colleges.json` isn’t open, whatever the federal list says. That file holds each college’s `id`, `name`, `closed` date (a month is enough if no source gives the day) and `sources`.

An address in `college-websites.json` wins over the federal one. If it says “none”, the college’s name has no link.

```json
{
  "id": "999001",
  "name": "Example State University",
  "city": "Springfield",
  "state": "CA",
  "position": { "latitude": 37.1, "longitude": -120.2 },
  "type": "public",
  "size": "20000-plus",
  "admissionRate": 62.4,
  "openAdmission": false,
  "website": "https://www.example.edu",
  "stillOpen": true
}
```

## Each major’s colleges: `figures/major-colleges/<major-id>.json`

Each entry is a college ID and its graduates:

```json
{
  "source": "ipeds-completions",
  "colleges": [
    { "college": "999001", "graduates": 141 },
    { "college": "999003", "graduates": "withheld" }
  ]
}
```

- **The banner has to match this list.** The build stops if the college count or the graduate total is different.
- **A withheld count** still counts as a college, but adds nothing to the graduate total.

## Outcome group names: `outcome-groups.json`

| Field | Rule |
| --- | --- |
| `id` | Starts with `scorecard-` or `nyfed-` |
| `from` | `college-scorecard` or `new-york-fed` |
| `officialName` | Kept for checking |
| `nameInSentence` | Claude drafts it and Richard approves it |

All four are required.

## Outcome group figures: `figures/outcome-groups.json`

| Field | Which groups | Rule |
| --- | --- | --- |
| `pay` | College Scorecard | Amount and years after graduating, always together |
| `inCollegeJobs` | New York Fed | Share in jobs that need a college degree |
| `graduateDegree` | New York Fed | Share who also have a graduate degree |
| `unemployment` | New York Fed | Recent graduates |

- **A figure that isn’t published is left out.** The page hides it, and any sentence about it.
- **`whoWasCounted` is stored once for each figure,** because the New York Fed counts ages 22 to 27 for some figures and 25 to 65 for others.
- **`inCollegeJobs` is worked out.** The New York Fed publishes the opposite share, so the script subtracts it from 100.

# 7. Photo, Quote and Source

Photos and quotes are optional for every major. Claude picks photos, and Richard approves each one as part of its guide. A photo can be in the file before it’s approved, but it stays off the live site until then. Sources are how a reviewer checks a claim without redoing the research.

## Photo: `photos.json`

| Field | Rule | Required |
| --- | --- | --- |
| `id` | Unsplash ID | Yes |
| `subject` | One major, field or job, such as `major-geology`. One photo each. | Yes |
| `page` | The photo’s Unsplash page. The check matches it to the ID. | Yes |
| `photographer` | Name and profile link | Yes |
| `cropCenter` | One point, as percentages from the left and top | Yes |
| `downloaded`, `license` | The only license allowed is “Unsplash License” | Yes |
| `approved` | The date Richard approved it. A photo picked for a guide leaves this out, because the guide’s sign-off approves it. | Field photos and the six chosen before the build |
| `description` | For screen readers | Job photos only |

```json
{
  "id": "U8Zq6oXjAr0",
  "subject": "major-geology",
  "page": "https://unsplash.com/photos/made-up-U8Zq6oXjAr0",
  "photographer": {
    "name": "Valentin Lacoste",
    "profile": "https://unsplash.com/@made-up"
  },
  "cropCenter": { "x": 50, "y": 40 },
  "downloaded": "2026-12-23",
  "license": "Unsplash License",
  "approved": "2026-12-20"
}
```

The ID and photographer are the real Geology pick. The links, crop center and date are made up. The page adds the tracking tags to credit links, so nobody types them.

## Quote: `quotes.json`

| Field | Rule | Required |
| --- | --- | --- |
| `id` | Its major or field, such as `field-SCI`. One quote each. | Yes |
| `words` | Exact, up to 120 characters, with no quotation marks | Yes |
| `name`, `whoTheyAre` | Such as “marine biologist” | Yes |
| `said` | At least the year | Yes |
| `setup` | What they were talking about and why it matters. Includes the year. | Yes |
| `proof` | An `original` source and the passage | Yes |
| `extraClaim` | Text with its own proof | No |

```json
{
  "id": "field-SCI",
  "words": "Made-up words about looking closely at the world.",
  "name": "Example Person",
  "whoTheyAre": "marine biologist",
  "said": "1985",
  "setup": "on her first dive as a student, in 1985",
  "proof": { "source": "example-interview", "passage": "Made up." }
}
```

## Source: `sources/<source-id>.json`

| Field | Rule | Required |
| --- | --- | --- |
| `title`, `organization`, `link` | What students see in the source list | Yes |
| `kind` | One of the seven below | Yes |
| `covers` | The country, or a named state, college or other area | Except `original` |
| `date` | Publication date, data year or `"none"` | Yes |
| `lastChecked` | When someone last opened it | Yes |

| Kind | What it is |
| --- | --- |
| `official` | Government data, licensing boards and program accreditors |
| `college` | A college’s own pages, for that college only |
| `association` | Professional associations |
| `research` | Published research |
| `news` | Only for something recent that the others don’t cover |
| `own-program` | An organization describing its own program |
| `original` | Where a quote was first said or written |

The first five follow the style guide’s ranking, from best to last resort.

```json
{
  "title": "Made-up title",
  "organization": "Example Association",
  "link": "https://example.org/one",
  "kind": "association",
  "covers": { "area": "country" },
  "date": "2026-05",
  "lastChecked": "2026-12-23"
}
```

## Downloaded data: `figures/sources.json`

These records have the same fields as a source, with three differences:

1. Each has its own `id`, because they share one file.
2. `dataYears` replaces `date`. It’s a list, because growth uses two years.
3. Each has a `downloaded` date, plus a `fileName` or an `apiAddress`.

Whether a source is on the official list isn’t stored here. It gets looked up in `official-sources.json`.

# 8. App text and How it works

App text is one list of every shared label, message and built sentence. Page text is the words that only one page uses. How it works is the help page, stored as sections and FAQs.

## App text: `app-text.json`

| Field | Rule | Required |
| --- | --- | --- |
| `id` | Two parts, such as `salary.noRange` | Yes |
| `kind` | `label`, `message`, `built-sentence`, `set-answer`, `guide-note`, `feedback-question` or `screen-reader` | Yes |
| `text` | Curly brackets mark what data fills in | Yes |
| `when` | The exact condition | Yes |
| `one` | The version for exactly one | If it counts something |
| `phone` | Only where it differs | No |
| `translatorNote` | Flags idioms | No |
| `proof` | Source and passage, with letters | If it states a fact |

```json
{
  "id": "picks.times",
  "kind": "built-sentence",
  "text": "Picked {number} times",
  "one": "Picked 1 time",
  "when": "On a major the student has picked at least once"
}
```

- **Text inside Carotte uses Carotte’s own IDs.** Those entries can have a version for `one`, but not a `phone` version or `proof`. A few have separate IDs instead, such as `unlock.one` and `unlock.many`.
- **“Will AI take my job?” has ten entries:** `aiAnswer` and `aiNext` for each of the five cases. The build stops if one is missing.
- **Degree names come from BLS’s wording.** “Bachelor’s degree” becomes `degree.bachelorsDegree`.

### Words that depend on a figure

Round first, then choose the words, so they always agree with the number a student sees.

| Case | Rule |
| --- | --- |
| A share, such as “nearly half” | Round to a whole percent, then use the table in the content models |
| A share under 5% | Hide the sentence |
| A job that holds steady | A drop of 2% or less, using the rounded number |

## Page text: `pages/<page>.json`

Each of the eight pages keeps its own text in one file.

| Field | Rule | Required |
| --- | --- | --- |
| `tabTitle` | Shown in the browser tab | Yes |
| `linkPreview` | A title and description. Without one, the page uses Home’s. | No |
| `text` | Same fields as App text, with a one-word `id`, such as `intro` | At least one |

```json
{
  "tabTitle": "404: Page not found | Major Eye Test",
  "text": [
    {
      "id": "home",
      "kind": "label",
      "text": "Go to the home page",
      "when": "Always"
    }
  ]
}
```

- **The eight files** are `home`, `test`, `test-result`, `my-results`, `browse-majors`, `major`, `how-it-works` and `not-found`.
- **One home for every piece of text.** Words used on two or more pages, in a shared part or in Carotte’s own words go in App text.
- **Each page has its own list of fill-ins,** in `schema/pages.ts`. The build stops on one that isn’t on the page’s list.

## How it works: `how-it-works.json`

The file has two lists, `sections` and `faqs`, with the same fields.

| Field | Rule | Required |
| --- | --- | --- |
| `id` | Other pages link to it | Yes |
| `title` | The question, for an FAQ | Yes |
| `text` | A list of blocks: `paragraph`, `bullets` or `highlight` | Yes |
| `screenshot` | Desktop image, phone image and a description | Sections about a page |
| `order`, `shown` | Position, and yes or no | Yes |
| `proof` | For the reviewer. Students don’t see it. | If it states a fact |

```json
{
  "id": "majors",
  "title": "Browse majors",
  "text": [
    { "paragraph": "**Browse majors** lists all {majors} majors by field, with a search box." }
  ],
  "screenshot": {
    "desktop": "how-majors-desktop.webp",
    "phone": "how-majors-phone.webp",
    "description": "Browse majors: Recent picks, the search box and the first field"
  },
  "order": 5,
  "shown": true
}
```

The only formatting allowed is `**bold**`, `*italic*`, bullets and the highlighted box. The number of majors is always `{majors}`, never typed.

# 9. Records the app keeps

The app writes all three of these. Only a feedback note ever leaves the browser, and only when the student sends it.

Saved tests and settings carry a `format` number, so a later version of the app can still read what students already saved.

## Saved test

| Field | Rule |
| --- | --- |
| `number` | The test’s only ID, used in its address. Stays the same when older tests drop off. Starts again at 1 after Delete all my tests. |
| `finished` | Date and time |
| `setup` | Rounds, fields and whether descriptions were on |
| `rounds` | At least three. Each has majors `a` and `b`, the `pick` and the time in milliseconds. |

All are required. Results aren’t stored, because the app works them out from the picks.

```json
{
  "number": 12,
  "finished": "2026-12-23T18:05:00Z",
  "setup": { "rounds": 25, "fields": ["SCI", "AGR"], "showDescriptions": true },
  "rounds": [
    { "a": "geology", "b": "hydrology", "pick": "a", "ms": 2100 },
    { "a": "geology", "b": "horticulture", "pick": "a", "ms": 1800 },
    { "a": "geology", "b": "microbiology", "pick": "b", "ms": 3400 }
  ]
}
```

- The app keeps the newest 50 tests.
- If one saved test is damaged, the app skips it and keeps the rest.

## Settings

| Setting | Allowed values | If missing or damaged |
| --- | --- | --- |
| `rounds` | 15, 25, 40 or `until-done` | 25 |
| `fields` | One or more of the ten | All ten |
| `showDescriptions` | Yes or no | Yes |
| `route` | `high-school` or `community-college` | `high-school` |
| `unlockSeen` | Yes or no | No |
| `testerCode` | Up to 24 letters, numbers, hyphens or underscores | None |
| `browserId` | Random, made by the app | A new one |
| Feedback waiting to send | A list of notes | None |

A damaged setting falls back by itself and leaves the others alone. “Delete all my tests” deletes the tests, feedback waiting to send, `testerCode` and `browserId`, resets the setup and resets `unlockSeen`. `route` stays.

## Feedback note

| Field | Rule | Required |
| --- | --- | --- |
| `id` | Random, made in the browser | Yes |
| `answers` | Stored by question ID | At least one |
| `testerCode` | Same rule as in Settings | No |
| `page` | Where the sheet was opened. One of nine, including `page-not-found`. | Yes |
| `guide`, `section` | Only on a major’s page | No |
| `device`, `testsTaken`, `browserId` | Added automatically | Yes |
| `interestCode` | Added automatically. Two or three letters. | Once there’s a test |
| `sent` | Added by the server, never by the browser | Yes |

Each note is one row in a Notion database, with nothing inside its page. The note’s ID stops it being saved twice when the browser retries. Each note moves to Notion’s Trash after 25 days and is gone within 3 months.

| Question ID | Allowed answers |
| --- | --- |
| `closerLook`, `easyToUse`, `recommend` | 1 to 5 |
| `newMajor` | `yes`, `no` or `not-sure` |
| `mostUseful` | `the-test`, `my-results`, `what-its-like`, `who-it-fits`, `careers`, `get-ready` or `not-sure` |
| `whereNow` | `high-school`, `community-college`, `four-year-college`, `working-or-break` or `something-else` |
| `comment` | Up to 1,500 characters |

The server refuses any field that isn’t listed, so a name or email field can’t be saved.

# 10. Supporting files

Six small files back up the content types.

| File | What each entry holds |
| --- | --- |
| `employer-names.json` | `blsName` and your plain `name` |
| `figures/comparisons.json` | All U.S. jobs: growth, yearly pay and hourly pay. All recent graduates: unemployment. Each has a source. |
| `character-limits.json` | One row per field and place |
| `official-sources.json` | Organization, website, kind and what to use it for |
| `reviewers.json` | The name of someone who can sign off, and the date they were added |

All recent graduates has to come from the same New York Fed table as the majors.

## Character limits

| Field | Rule | Required |
| --- | --- | --- |
| `field` | Such as `major.testDescription` | Yes |
| `place` | Such as “Test lens” | Yes |
| `device` | `desktop`, `phone` or `both` | Yes |
| `limit` | A number, or `"none"` | Yes |
| `ifTooLong` | `fails-the-check`, `wraps`, `cut-off` or `stops-accepting-text` | Yes |
| `status` | `decided`, `proposed` or `open` | Yes |
| `lines`, `fewest`, `most` | Numbers | No |
| `longestExample`, `setBy`, `source` | Text | No |

```json
{
  "field": "major.testDescription",
  "place": "Test lens",
  "device": "both",
  "limit": 50,
  "ifTooLong": "fails-the-check",
  "status": "decided"
}
```

This limit is real.

- **The tightest limit wins** when a field appears in several places.
- **Only decided limits stop the build.**
- **Content limits live only in this file,** so no other file repeats 50, 85 or 120.
- **Two form limits are also fixed in the schema:** 1,500 characters for a comment and 24 for a tester code. The browser and server need them, so change both places together.

## BLS employer names

```json
{
  "blsName": "State government, excluding education and hospitals",
  "name": "State government"
}
```

# 11. Checks

One rule sorts every check: stop when something is always wrong, warn when it might be right, and leave judgment to a person.

**The check script** is `scripts/check.ts`. It isn’t the guide checker, which is a skill that reads sources. The script sorts what it finds into three lists:

- **To fix:** something is wrong. The build stops.
- **To look at:** something might be wrong.
- **Missing until a later stage:** nobody has supplied it yet. The build carries on. Page 1 lists what can be missing.

## When they run

| When | What runs |
| --- | --- |
| While the guide skills work | The check script, on one guide and on everything |
| Every pull request | Everything that doesn’t need the internet, compared with what main already has |
| Before a guide is published, and once a year | All of that, plus opening every link |
| Before launch | Also: nothing is missing, all ten field photos exist, and every character limit is decided |

A stop means the change can’t be merged, so the live site stays as it was. The build has to run the check script first, because Astro doesn’t stop on a missing record or a repeated ID. The script that opens links isn’t written yet.

## What stops the build

| Area | Stops when |
| --- | --- |
| **Fields** | A required field is empty, an unknown field appears or a value isn’t allowed |
| **Links between files** | A record is missing, or an ID or web page is saved twice |
| **Figures** | A marked spot is misspelled or has no data, totals don’t match, or an employer or degree has no plain name |
| **Sources** | A sourced field has no source and passage, or its letters don’t match |
| **Estimates** | Interest scores or the math slider disagree with the major, or two sliders can’t go together |
| **Limits** | Text is over a decided limit |
| **Wording** | Straight quotes or apostrophes, long dashes, arrows or middle dots |
| **Page text** | A page’s file is missing, a file isn’t one of the eight pages, an ID repeats on a page or a fill-in isn’t on that page’s list |
| **Typed figures** | A percentage, dollar amount or large number typed in a guide or job |
| **Sign-off** | A published guide has none, changed since, or was signed by Claude |
| **Majors** | A major disappears after testers start |
| **Lost content** | A change removes a file or detail that main already has |
| **Launch** | Anything is still missing |

## What only warns

- **Wording in guides and jobs:** other digits, number words, “most graduates”, “&” outside a name, sentences of 25 words or more, and words the word list avoids.
- **Records:** something nothing uses, two majors sharing federal codes, a link to a switched-off major, a news source, or a source last checked over a year ago.
- **App text:** a counting sentence with no version for one, or a Carotte text that’s missing.
- **Page text:** words that are already stored somewhere else.
- **Web links:** a broken link. It never removes the fact.

Each pull request shows warnings only for the files it changes.

## What a person checks

- **Truth:** the source backs the exact claim, quotes are exact and hard facts aren’t softened.
- **Judgment:** estimates and their reasons make sense, and both routes are equally complete.
- **Writing:** it’s clear, fair, free of hype and true for both a 16-year-old and a 35-year-old. This includes commas before “and”, which a script can’t judge.
- **Photos and safety:** no recognizable faces or logos, and every suggested place is safe.

The guide checker flags problems first, but only a named person can sign off.

## What the guide skills see

The check script can report on one guide. This is for the made-up Hydrology draft in the samples:

```
hydrology: draft
Still to write (6)
  - whatItsLike is missing
  - whoItFits is missing
  - careers.beforeFirstJob is missing
  - getReady is missing
  - geological-technician isn’t approved yet
  - careers.whatAiChanges is missing; write it for “probablyNot”
```

## Tested on Dec 23 to 25, 2026

- The complete samples pass with the page text files. A larger set with all 290 majors passed on Dec 23, before the page text files were added.
- 115 deliberate mistakes and gaps each gave the right result: 93 stopped the build, 9 only warned and 13 were listed as missing.
- 32 tests of saved tests, settings and feedback notes came out right.
- A real Astro build of the 290-major set worked on Dec 23, with one guide live and one unfinished. On Dec 25, a real Astro build of the samples also worked with details missing.
- **Not tested:** real BLS, College Scorecard, New York Fed or college files, and whether web links open.

The files, the check script and the tests are in [Major Eye Test: schema files](../schema/README.md).
