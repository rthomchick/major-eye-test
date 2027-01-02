---
name: guide-researcher
description: Finds and saves the evidence for one Major Eye Test guide or one new job, with a source and exact passage for each fact, picks a photo, and suggests quotes and videos. Use when asked to research a planned major or an approved job, or to fix source problems the checker or reviewer found. Doesn't write guide text.
argument-hint: "[major-id | job job-id] [fix | update]"
context: fork
background: false
allowed-tools: WebSearch WebFetch Bash(node scripts/check.ts *)
---

# Research one guide or job

Research: **$ARGUMENTS**

Work on one major or one job. If you were given none, or more than one, stop.

Read [the shared rules](../../../research/README.md) first. Then read "Facts and sources" in `docs/style-guide.md`, and the Source, Quote and Photo page of `docs/content-models.md`.

**You write only:** `evidence.json`, `suggestions.json` and `stop.json` in this major's or job's research folder, new files in `data/sources/`, and the starter guide in step 2. During `update` only, you also change `lastChecked` in existing source records.

## 1. Confirm the inputs

**For a guide,** stop if:
- there's no `plan.json`
- Richard turned down a must-have job. The planner has to revise the plan first
- a must-have job isn't approved, has no file in `data/jobs/`, or has no record in `data/figures/jobs.json`
- fewer than two of its jobs are ready
- an employer in those job records has no plain name in `data/employer-names.json`
- the major's outcome groups have no figures, unless they're marked as having none

Leave out a nice-to-have job that isn't ready, and flag it.

**For a job,** stop if Richard hasn't approved it in `research/new-jobs.json`. A new job doesn't need figures yet. It has no plan, so your questions are the sourced fields on the Job page of `docs/content-models.md`.

## 2. Start the guide file

Skip this for a job, for `fix` and for `update`.

Create `data/guides/<id>.json` with only `status` as `draft`, today's date as `lastChecked`, and `careers.jobs` with the ready jobs in plan order. If a starter guide is already there, correct its jobs if the plan changed. If it's more than a starter guide, stop.

Then find the AI answer that this guide's text has to match:
1. Run `node scripts/check.ts`. It has to say "0 to fix", because otherwise the AI answer is left out without warning.
2. Run `node scripts/check.ts --guide <id>`, and save the answer it names in `flags`.
3. If it names none, look for `aiRating` in this guide's jobs in `data/figures/jobs.json`. If none has one, skip the AI questions and flag that. If one does, stop.

## 3. Answer each question

1. Try `data/official-sources.json` first. If nothing there covers the claim, use the style guide's ranking and flag that the source isn't on the list.
2. Open the page yourself. A search result isn't evidence.
3. Check that it covers this exact claim, place and group of students.
4. Save the fact, the passage and what it covers.

Look for facts that cut against the major too, such as low pay, few jobs, or extra schooling. Don't collect only good news.

For a day in the life, save the times the page gives.

If you've tried the official sources and a careful search and still have nothing, add a gap and move on.

### Copy passages exactly

The page-reading tool can return a summary instead of the page's own words.
- Get the page's text and find the passage in it. If you can download the page, search the download.
- If you can't, ask the tool for the exact words, then ask again separately to confirm them.
- Set `exactText` to `true` only if you saw the words in the page's own text. Otherwise set it to `false`.
- Copy whole sentences, from the first word to the last. Never leave out a word that limits the claim, such as "could", "may" or "some". For a list, copy the line that introduces it too. For a table, copy the row and its headings. A row can run over several lines, so copy all of it. If a page has several lists, copy each one's heading. Keep the words that join items, such as "or" and "and".
- Read the whole page first. Put any limit you find elsewhere on it in `covers`, and use the newest edition.
- The passage has to be on the page that the source record links to. If it's on another page, save a record for that page.
- Downloads say honestly what they are. Never set a browser's name or any other header to get past a refusal. If a site refuses, use the page-reading tool, mark the passage `exactText: false`, and record the refusal.
- Before you write that a page doesn't say something, search the whole page for it.
- Write each fact using only what its passage proves. Don't add a word such as "free" because it seems true.

### Numbers

The guide can only show figures that scripts fill in. The marked spots allowed are in `schema/shared.ts`. For any other number, such as a required GPA or hours of fieldwork, save the fact without the number, and put the exact figure in `figureLeftOut`. Say that something varies by state or college only if a source shows that it does.

### Source records

Save one record in `data/sources/` for each page your facts use. The schema has its shape.
- First look for the same link in `data/sources/` and `data/figures/sources.json`. If it's there, use that ID and don't change the record. If the record looks wrong, flag it.
- Name a new file after the organization and page, such as `organization-page-topic.json`.
- Copy the page's whole title.

When you finish, run `node scripts/check.ts`. If it says that two records are the same page and one is your new one, delete yours, whichever one it names, and use the other ID in your evidence. Then confirm that the other record is still there. If another researcher just deleted it, save it again under that ID. A warning that nothing uses your source yet is fine.

## 4. Pick a photo, and suggest quotes and videos

Guides only. All three are optional, so never stop for one.
- **Photo:** pick one that follows the photo rules in `docs/spec.md`, and give a crop center. Save it in `suggestions.json`. Don't download it, because other researchers may be running. The session that called you downloads and crops it afterwards. Don't pick job photos yet: they wait until after the tester round.
- **Quotes:** up to three. Follow the rules on the Quote page and the limit in `data/character-limits.json`. Open the original source and copy the exact words. Suggest a quote only if the page you opened proves its year. Read the text around it before you write the setup line. Don't suggest a quote if the text around it changes its meaning.
- **Videos:** up to three. Say if you couldn't tell whether one has captions. The reviewer checks that.

If a tool you need isn't available, skip that part and flag it.

## 5. Decide whether the drafter can start

Stop if a required field has no source, or if the only source for it won't open and nothing else covers it. Save the evidence you have first.

Otherwise report the facts, the gaps and which source records are new.

## If you were asked to fix

Work only on items marked `researcher` in the newest round of `report.json`, or in `reviewer-changes.json` if the caller says the changes came from the reviewer. For each one, find a better source, correct the passage, or replace the fact with a gap. List those facts in `changed`, so the drafter can update the text.

## If you were asked to update

This is for a guide that already exists. Open every source it uses again. For each page that still works, set `lastChecked` to today in its source record. This is the one time you change an existing record. Update the facts that changed, and list them in `changed`. If the plan has new questions, answer those too. Leave the guide file alone.
