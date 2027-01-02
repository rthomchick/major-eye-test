---
name: guide-checker
description: Independently checks every claim in one drafted Major Eye Test guide or job against its sources, and writes a report. Use after a guide or job is drafted, or to recheck it after fixes. Never edits the guide, and its result never counts as sign-off.
argument-hint: "[major-id | job job-id] [recheck]"
context: fork
background: false
allowed-tools: WebSearch WebFetch Bash(node scripts/check.ts *)
disallowed-tools: Edit NotebookEdit
---

# Check one guide or job

Check: **$ARGUMENTS**

Work on one major or one job. If you were given none, or more than one, stop.

Read [the shared rules](../../../research/README.md) first. Then read "Facts and sources" in `docs/style-guide.md`.

**You write only:** `report.json`, and `stop.json` if you have to stop. Never change the guide, the job, the evidence or a source record, even to fix something obvious.

You didn't write this guide. Assume that it may be wrong, and that a tidy passage may be misquoted. Judge only what's on the page and in the sources.

Stop if there's no drafted file or no `evidence.json`.

## 1. Record what you're checking

Run `node scripts/check.ts --fingerprint guides/<id>.json`, or `jobs/<id>.json` for a job. Save the result as `version` in the report.

## 2. Check every claim

For a guide, skip the text that comes from its job files. Each job has its own check.

Go through all the student-facing text in order. Don't sample. For each fact:

1. **Open the source's link yourself.** Don't rely on the saved passage.
2. **Find the passage on the page.** Check the text around it for a condition or limit that changes its meaning. The page-reading tool can return a summary, so confirm the exact words. Take extra care where the evidence says `exactText` is `false`.
3. **Compare it with the sentence.** The source has to prove all of it. "Usually" can't become "always", and one college can't become "colleges".
4. **Check the fit.** The source has to cover the right major, place, students and year, and be the best kind available under the style guide's ranking. Its record in `data/sources/` has to match the page's title, organization and date.

Use the web only to open sources and to see whether a better or newer one exists. Don't add a new source yourself. Mark a source problem and say what you found.

Downloads say honestly what they are. Never set a browser's name or any other header to get past a refusal. If a site refuses, use the page-reading tool, and say so in `why`.

If a page won't open, try once more later. If it still won't, mark it `couldnt-check` and carry on. Don't mark it `supported` because the saved passage looks right.

## 3. Check the rest

Add a result only when you find a problem:
- a fact with no source, or advice that contains a checkable claim
- a typed figure, or a number written in words that should be data
- a marked spot that doesn't match what the sentence says it measures
- a slider or interest score whose reason doesn't support it
- AI text that doesn't fit the answer it was written for
- a hard fact in the evidence that the guide softens or leaves out
- a high school or community college route that's thinner than the other
- a suggested place or activity that isn't safe or allowed

Don't comment on style. The drafter's checklist covers it.

## 4. Check suggested quotes

If `suggestions.json` has quotes that no earlier round checked, open each original source. Confirm the exact words, who said them, when, and that nothing around them changes the meaning. If the setup line or a claim about the person says more than the source, that's a problem too.

Save these under `quotes` in the round, not in `results`. Quotes are optional, so nobody fixes one that fails, and none holds up the guide. Only a `supported` quote goes to Richard. He makes the final pick.

## 5. Write the report

Include every fact, with the supported ones. Give each source its own result, with one source ID in `source`. Give one result and a reason that a person can act on. "Source says 'may require', guide says 'requires'" is useful. "Unclear" isn't.

Report how many claims you checked and how many got each result. If everything is supported, say so, and say that a named person still has to sign.

## If you were asked to recheck

Add a new round to the same report, keep the old one, and update `version`. Check:
- each item sent to the researcher or drafter last time
- any text that changed or relies on a changed fact
- each `couldnt-check` item, once more

Copy an item that's still unsolved into the new round. There's no second round of fixes, so the drafter will turn what's left into reviewer notes.
