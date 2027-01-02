# Workflow test

Can the guide skills run inside a workflow, where agents run them instead of a person? Tested before the first batch of guides.

## Test 1: January 1, 2027

**Result: failed.** The research was done, but its report didn't come back, so the test stopped after the first of three skills.

Job: Speech-language pathologist. Branch: `guides-batch-1`, from `main` at `664f51a`. The plan was research, draft, check, one after another.

| Skill              | Ran     | Workflow waited | Result came back | Wrote only its own files |
| ------------------ | ------- | --------------- | ---------------- | ------------------------ |
| `guide-researcher` | Yes     | Yes, 3 minutes  | **No**           | Yes                      |
| `guide-drafter`    | Not run |                 |                  |                          |
| `guide-checker`    | Not run |                 |                  |                          |

**What the researcher wrote:** `research/jobs/speech-language-pathologist/evidence.json`, with 25 facts and no gaps, and 7 new records in `data/sources/`. Afterwards `node scripts/check.ts` said "0 to fix". Nobody has checked the facts yet.

### Problem 1: the report was lost

The workflow asked its agent to answer by filling in a form. The skill runs as an agent inside that agent, and it got the same form. It put its summary in the form and ended, so the agent waiting for it received "this skill ended without a final reply".

The fault is in the workflow script, not the skill.

**Fix to test:** don't use the form on any agent that runs a skill. Have it answer in plain text.

### Problem 2: temporary files can collide

This didn't cause a failure, because only one skill was running. It could with three.

The skill kept its downloaded pages and its scripts in one temporary folder that every agent shares. It used plain names, such as `bls.html`, `onet.html` and `w.py`. Another researcher could pick the same names, and then one job could save a passage from another job's page.

**Fix to test:** when starting a skill, give it a temporary folder of its own, named after the job or major.

### Also seen

- bls.gov and careeronestop.org refused the download. The skill didn't work around that. It read the bls.gov page with the page-reading tool and marked those passages `"exactText": false`. careeronestop.org refused that tool too, so it isn't used.

## Test 2: January 1, 2027

**Result: passed.** All three skills ran, one at a time, and every report came back. Both fixes from test 1 worked.

| Skill              | Job                         | Ran | Workflow waited      | Result came back | Wrote only its own files | Kept to its own temporary folder |
| ------------------ | --------------------------- | --- | -------------------- | ---------------- | ------------------------ | -------------------------------- |
| `guide-researcher` | Audiologist                 | Yes | Yes, about 3 minutes | Yes              | Yes                      | Yes                              |
| `guide-drafter`    | Speech-language pathologist | Yes | Yes, about 2 minutes | Yes              | Yes                      | Yes                              |
| `guide-checker`    | Speech-language pathologist | Yes | Yes, about 2 minutes | Yes              | Yes                      | Yes                              |

**How this was confirmed:** from the saved record of each run and a comparison of every file in `data/` and `research/` before and after, not only from what the agents said. No run started before the one before it ended. No existing file changed.

**What they wrote**

- Researcher: `research/jobs/audiologist/evidence.json`, with 25 facts and no gaps, and 4 new records in `data/sources/`.
- Drafter: `data/jobs/speech-language-pathologist.json` and its `notes.json`.
- Checker: `report.json` for Speech-language pathologist. 7 of 8 results are supported, and 1 goes back to the researcher.

Afterwards `node scripts/check.ts` said "0 to fix".

### Problem 3: a download named this project

The Audiologist researcher labeled its downloads "major-eye-test-research (script download)". That's honest, because it doesn't pretend to be a browser. But it gave this project's name to bls.gov, onetonline.org, asha.org and careeronestop.org, which they didn't need.

**Fix for the batch:** when starting a skill, tell it to leave the download tool's own name as it is, and never to name this project.

### Also seen

- The checker first opened part of `docs/style-guide.md` with a shell command, which the shared rules don't allow. It said so, and read that part again the right way.
- The checker found a real problem. "Required" is too broad for a speech-language pathologist's license, because New York and Pennsylvania exempt some people who work in schools.

## How the batch has to start each skill

1. The agent that runs a skill answers in plain text, never in a form.
2. Each run gets its own temporary folder, named after the skill and the job or major.
3. Downloads keep the tool's own name, and never name this project.

## The first batch: January 1 and 2, 2027

**Result: it worked.** 115 skill runs wrote 12 jobs and 5 guides, with the three rules above. With the 4 runs in the tests, that's all 119 that Richard approved. Every report came back, and no more than three skills ran at once.

This covers what the tests didn't: three skills at once, whole guides, and `fix`, `recheck` and `final`.

**How this was confirmed:** each changed file was matched to a skill run that was allowed to write it. No skill committed, signed, changed a skill or named this project in a download.

### What the skills need

These came up in more than one job or guide.

1. **Passages that stop too early.** The researcher saved a sentence without the heading, limit or condition beside it, and the guide then said too much. Seen in Physical & Health Education, Music Performance, English Literature and Data Science.
2. **Hard facts left out or softened.** The drafter had the fact in the evidence and dropped it, or turned it into a question. Seen in all five guides and three jobs.
3. **One place's rule written as everyone's.** Seen in Physical & Health Education, Music Performance and Data Science. License lines had a similar problem: "required" was too broad for Speech-language pathologist and Audiologist.
4. **Old pages.** The researcher used an old catalog when a newer one was online. Seen in Communication Sciences & Disorders, Physical & Health Education and Data Science.
5. **Opening `docs/` with a shell command.** The shared rules say to use the Read tool. Many runs did this first, then said so. Nothing in `docs/` changed.
6. **Fixed problems that still show as open.** In the recheck, the checker often writes a fixed item in new words or under a new place. The review page then can't tell that it replaces the old one. The batch's 17 review pages still list 12 problems as unsolved, and all 12 are fixed. They also list 12 places that the report "doesn't cover". The checker did check them, but wrote the claims in its own shorthand. Seen in all five guides and five jobs. **A fix that worked:** in the last round, the checker was told to keep each item's `where` word for word and to start the reason with "Fixed". All six items it rechecked left the review pages.
7. **Sources nobody uses.** The batch added 293 source records, and no guide or job uses 128 of them. They do no harm, but the check script warns about each one.

### Also seen

- bls.gov refused every plain download. The skills read it with the page-reading tool, so a person has to compare those passages with the page before signing.
- One round of fixes wasn't enough for Audiologist, Music Performance, Communication Sciences & Disorders or Data Science. Richard allowed one more for each, and all four passed.
- One recheck opened another run's temporary files. It didn't change them.
