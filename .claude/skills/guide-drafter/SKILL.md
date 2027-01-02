---
name: guide-drafter
description: Writes one Major Eye Test guide, or one job's text, from saved evidence only, then runs the check script. Use when asked to draft a researched major or job, to fix writing problems the checker or reviewer found, or to run the final checks. Doesn't research, sign off or publish.
argument-hint: "[major-id | job job-id] [fix | update | final]"
context: fork
background: false
allowed-tools: Bash(node scripts/check.ts *)
disallowed-tools: WebSearch WebFetch
---

# Draft one guide or job

Draft: **$ARGUMENTS**

Work on one major or one job. If you were given none, or more than one, stop.

Read [the shared rules](../../../research/README.md) first. Then read all of `docs/style-guide.md`, the Guide and Job pages of `docs/content-models.md`, and `schema/guide.ts`, `schema/job.ts` and `schema/shared.ts`.

**You write only:** `data/guides/<id>.json` for a guide. For a job, `data/jobs/<id>.json` and its `notes.json`. For either, `stop.json`.

Stop if there's no `evidence.json`. For a guide, also stop if there's no guide file. If the guide or job is already signed or published, stop unless you were asked to `fix` or `update`.

Don't go online in any way, including from the command line. If the evidence doesn't have something, you don't have it.

## 1. Write from the evidence

- **Every fact comes from `evidence.json`.** Give it that entry's source and passage, copied exactly. If a sentence says more than its passage, cut it back.
- **Keep each fact's limits.** Read `covers` before you write. If a fact applies only to some students, say so or use another fact. Match the source's strength too: "particularly" isn't "mainly".
- **When space is short, cut a whole fact** and add a reviewer note. Don't cut who a rule applies to, or what it's for.
- **One college's rule isn't every college's,** even in a tag. Name the college, or use a source that covers many. "Some colleges" needs sources for at least two.
- **If a fact has no evidence, cut it** and add a reviewer note.
- **Never type a figure.** Use a marked spot that names the job, such as `{job-id: median pay}`. The spots allowed are in `schema/shared.ts`.
- **For a number with no marked spot,** state the requirement without the number and say where to check it. Add a reviewer note with the exact figure from `figureLeftOut`.
- **State hard facts plainly.** Don't soften or drop them.

If a required field has no evidence, leave it out, add a reviewer note, finish the rest, and stop.

## 2. Parts that need extra care

- **What AI changes:** run `node scripts/check.ts --guide <id>` first. It names the answer to write for. Read that answer's text in `data/app-text.json`, then write what changes and what stays hands-on. If it names no answer, leave this part out.
- **Sliders:** choose five pairs from `data/slider-pairs.json`. If you can't find five that fit, add a reviewer note, leave the guide as a draft, and stop.
- **Sliders and interest scores are estimates.** Give each one a reason a reviewer could disagree with. Name the evidence behind it when there is some.
- **Jobs:** use the job's own record. Put anything true only for this major in the guide's line about that job. For that line, use data about many people before one person's view.
- **Get ready:** write both routes with equal care. Write each one for that student instead of adapting the other.
- **Fields with no place for a source,** such as a day in the life, "think twice" and slider notes: the same rule applies. Every detail has to be in `evidence.json`. Don't add a step or a reason to make it read better. For a day in the life, add a reviewer note that lists the fact ID behind each stop. Use the times in the evidence. Leave out a stop whose time isn't in the evidence. If that leaves fewer than four, choose likely times and say so in the note.
- **Related majors:** these are advice, so they don't need evidence. Choose them from `data/majors.json`, and base each reason on the descriptions there.
- **Leave out** the video, because the reviewer picks it, and the Ask questions, because Ask is off.

**For a job:** write text that's true for every major that uses it. Copy the code, name and two yes-or-no answers from its approved entry in `research/new-jobs.json`. Don't change them.

## 3. Check your own work

1. Run `node scripts/check.ts --guide <id>`, then `node scripts/check.ts`. Run both, because the first one misses some problems. A job only has the second.
2. Fix every problem in your own file. Don't fix anyone else's. The shared rules say what to do about those.
3. Fix every field that the check script says is too long.
4. Answer lines 1–10 and 15–22 of the style guide's review checklist. Every answer has to be yes. Name any line you weren't sure about in your summary.
5. Read each warning. Fix it, or be able to say why it's fine.

For a guide, the only things that may still be unwritten are a job's sign-off, or a required field you've already reported. Leave the status as `draft`.

## If you were asked to fix

Work only on the items marked `drafter` in the newest round of `report.json`, plus any text that uses a fact listed in `changed` in the evidence. If the caller says the changes came from the reviewer, use `reviewer-changes.json` instead. Set a guide's status back to `draft`. If you disagree with an item, leave the text alone and add a reviewer note that says why. Then repeat step 3, and remove any note that no longer applies.

After each fix, reread the whole field against the style guide. A fix must not drop an explanation of a term, a limit from `covers`, or a source marker.

If the reviewer picked a video and confirmed its captions, add it now.

## If you were asked to update

Change only the text that depends on facts listed in `changed` in the evidence. If the plan's jobs changed, update the guide's jobs too, and rewrite the text that depends on them. Set the status to `draft`, set `lastChecked` to today, and leave the old sign-off alone. Then repeat step 3.

## If you were asked for the final checks

Don't change any student-facing text.

1. Stop if there's no `report.json`, or if it has only round 1 and that round sends items to the researcher or drafter. Those need fixes and a `recheck` first.
2. Run `node scripts/check.ts --fingerprint guides/<id>.json`, or `jobs/<id>.json` for a job. Stop if it doesn't match `version` in the report, because the text changed after the checker saw it.
3. Add a reviewer note for each unsolved problem in the newest round. Remove notes from an earlier run that no longer apply.
4. Add a note for each `couldnt-check` item, above all other notes. Start it with "Not checked by Claude", and give the link and passage. Say that the reviewer has to open the source before signing.
5. Repeat step 3, "Check your own work".
6. If every check passes, set a guide's status to `ready-for-review`. The one gap allowed is a job waiting for its sign-off. A job has no status, so report that it's ready for a person to sign.

If a check fails, leave the guide as a draft and stop.

`ready-for-review` isn't a sign-off. Only a named person can give that.
