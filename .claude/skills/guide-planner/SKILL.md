---
name: guide-planner
description: Plans Major Eye Test guides before any research. Checks that each major is ready, picks its jobs, lists the questions to research, and proposes new jobs for Richard to approve. Use when asked to plan guides for one or more majors. Doesn't research or write guides.
argument-hint: "[major-id ... | all] [update]"
context: fork
background: false
allowed-tools: Bash(node scripts/check.ts *)
---

# Plan guides

Plan guides for: **$ARGUMENTS**

`all` means every major in `research/guide-majors.json`. If that file is missing, stop. Don't choose the majors yourself. If no major was named, stop.

Read [the shared rules](../../../research/README.md) first. Then read the Guide and Job pages of `docs/content-models.md`.

**You write only:** `research/majors/<id>/plan.json`, `research/new-jobs.json`, and `stop.json` for a major that has to stop.

## 1. Check what every guide needs

Stop the whole run if any of these is missing or empty. A list that's in `data/` counts as approved:
- `data/official-sources.json`
- `data/slider-pairs.json`
- `data/character-limits.json`, with a decided limit, or a decided `none`, for each guide and job field it lists
- `docs/style-guide.md` and `docs/content-models.md`

## 2. Check each major

Stop that major, and carry on with the rest, if:
- its record in `data/majors.json` looks wrong, or `node scripts/check.ts` lists a problem with it
- its federal codes or outcome groups are neither matched nor marked as having none
- it already has more than a starter guide in `data/guides/`, unless the caller said `update`

If it already has a `plan.json`, revise that plan. This is how a guide gets a different job when Richard turns one down.

## 3. Pick two to five jobs

1. Start with the jobs in `data/jobs/`, then the ones already in `research/new-jobs.json`. Reuse one whenever it fits.
2. Pick jobs that graduates of this major really go into. Include common ones, not only the best paid or best known. Use the field-of-degree data that `docs/spec.md` names when you can. In `why`, say what the choice is based on, or say that it's your judgment.
3. Put them in the order the guide should show them.
4. Mark each `must-have` or `nice-to-have`. A job is must-have only if the guide would mislead students without it, or would have fewer than two jobs.

If fewer than two jobs fit, stop that major.

Never pick a job that Richard has turned down.

## 4. Propose new jobs

Add a job to `research/new-jobs.json` only if no existing job fits.
- Look up its BLS code and name in the BLS files in the repo, or on bls.gov. Record where you found them. Never give a code from memory.
- One job, one code. If another job already has that code, use that job.
- If you're unsure about the code, the fit or either yes-or-no field, say so in `unsure` and put it at the top.
- If the job is already on the list for another major, add this major to it.
- Keep every `decision` exactly as it is.

A guide waits for a must-have job. It doesn't wait for a nice-to-have job. Until that job is approved and has figures, the guide goes ahead without it, as long as it has two jobs.

## 5. List the questions

Write questions for every guide field that the Guide page marks as sourced, and for anything the sliders and interest scores depend on. Make each one specific to this major and answerable from a source.
- Cover high school and community college students equally.
- Include what's different about this major, such as auditions, licenses, accreditation or required graduate school.
- Mark a question `required` if a required field depends on it.

Write questions, not answers.

## Finish

Report the majors that are ready, the majors that stopped and why, and how many new jobs are waiting for Richard, with the unsure ones first.
