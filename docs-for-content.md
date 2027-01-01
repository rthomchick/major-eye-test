# Looking after the college data and photos

Jobs that come up now and then. To build a page, read `docs-for-builders.md`.

**College data, once a year:** `npm run colleges -- --tables <folder outside the project>`. The folder keeps each table, so a second try doesn't ask for it again. The script stops, and leaves last time's files alone, if anything is missing or the six majors in the spec don't match.

- As of Dec 27, 2026, the Urban Institute's service blocks this script. The current data was built from tables downloaded that day. Don't disguise the script. Ask them to allow it.
- `scripts/college-data.ts` has the rules, the two school years and the six majors' figures. New years need new figures, checked by hand.
- `showGrowth` in `data/majors.json` is Richard's decision. A major with under 100 graduates in the first year has to have it. `false` hides growth for any major, such as one with a federal code that was new in 2020.

**Career and outcome files, once a year:** put the seven files in `downloads/`, then run `npm run downloads`. Git ignores that folder. Next, run `npm run figures`. It fills in the outcome figures, and each job’s figures once `data/jobs/` has approved jobs. It lists anything that isn’t published, and any employer or degree that still needs an approved plain name. Each year, also check the ages and group codes that `scripts/figures.ts` says to check, because the files don’t give them.

| File | Page | Used for |
|---|---|---|
| `oesm25nat.zip` | [BLS pay tables](https://www.bls.gov/oes/tables.htm): May 2025, National, XLSX | Pay |
| `occupation.xlsx` | [BLS outlook tables](https://www.bls.gov/emp/tables.htm): all occupational tables in a single file | Growth, openings, jobs today, degree to start |
| `ai-exposure-categories.xlsx` | [BLS AI ratings](https://www.bls.gov/emp/publications/ai-exposure-categories.htm): data file for download | AI rating |
| `matrix.xlsx` | [BLS occupational data](https://www.bls.gov/emp/data/occupational-data.htm): National Employment Matrix | Who hires |
| `College-labor-data.xlsx` | [New York Fed](https://www.newyorkfed.org/research/college-labor-market): Download data | College-level jobs, graduate degrees, unemployment |
| `Most-Recent-Cohorts-Field-of-Study_10152026.zip` | [College Scorecard](https://collegescorecard.ed.gov/data/): Most Recent Data by Field of Study | Pay after graduating |
| `CollegeScorecardDataDictionary.xlsx` | [College Scorecard documents](https://collegescorecard.ed.gov/data/data-documentation/): Data Dictionary | Which graduates the pay covers |

- The Bureau of Labor Statistics (BLS) turns scripts away, so a person saves its four files with a browser. Don't disguise a script to get in.
- Keep each file's own name, and leave zip files zipped. Safari unzips them unless "Open safe files after downloading" is off.
- The command records every file in `data/figures/sources.json`, but only if all seven are right. The download date is the day the file was last saved, so don't edit the files.
- The New York Fed's file doesn't say its data year. Its page does, under Outcomes by major.
- **For a new year,** change the names, years and words to look for in `scripts/download-list.ts`. Until then, the command says that the new files are missing or from another year.

**Closed colleges:** the government's list can be a year or more behind. When a college closes, add it to `data/closed-colleges.json` with its federal ID, its name as the government has it, its closing date and a source. Use a year and month if no source gives the day. The site follows the list on the next build, without running `npm run colleges`. Add a college only in its last month or later, because its pages say "No longer open" right away.

**College addresses that don't work:** add the college to `data/college-websites.json` with its federal ID, its name as the government has it, the right address and a source. If there's no right address, use `"none"`, and its name shows without a link. The site follows the list on the next build. `npm run colleges` never changes it. `npm run check` warns when the government's list has the same address, or when the college has closed or left the list. Then take it off this one.

**Photos:** Claude picks, downloads and crops every photo. Richard approves a major's photo when he signs off its guide, and the ten field photos once, as a set.

1. Download the photo with the free download on its own Unsplash page. If the page blocks it, stop and say so. Don't work around it, and don't ask Richard to download it.
2. Keep the original outside the project, with the Unsplash ID in its name.
3. Add it to `data/photos.json`. Copy the photographer and links from Unsplash. Leave out `approved`, unless Richard has already approved the photo. Field photos can't go in without it.
4. Run `npm run photos -- --from <folder>`.

A major's photo shows only once it has an `approved` date or its guide is published. Until then, the banner has the field's photo, and the build leaves the waiting picture out of the site. That rule is in `src/photos.ts`, and no page should repeat it:

- `bannerPhoto(id, content)` is for a guide's banner. It falls back to the field's photo.
- `ownPhoto(id, content)` is for Browse majors and My results. It's undefined if there's no approved photo, and then the card is plain.

**Reviewing a guide or job:** run `npm run review`. It opens a private page on this computer, with every guide and job in `data/`. Pick one. What needs the reviewer comes first, then each claim beside its source, the saved passage and the checker's result.

- The page reads the files again on every visit, so reload it after a change.
- Someone without the project can review a PDF: press "Print or save as a PDF". It has each source's address, and boxes to tick.
- Review a guide's jobs first. The page never signs or saves anything.
- One broken file doesn't stop the others from opening. Its own page names it.
- In this mode, a major's real page shows as under construction, even with a finished guide. The review page has the top of it, with the photo.

**Signing a guide or job:** only Richard runs this. Claude never does, and the project's settings block it.

```sh
npm run sign-off -- job hydrologist "Richard"
npm run sign-off -- guide geology "Richard"
```

- It saves the reviewer, the date and the approved version in the guide or job. If the major has its own photo, it saves the photo's code too. It also marks the guide published. A job has no published status.
- Sign a guide's jobs first.
- It tries the sign-off on a temporary copy of `data/`. If anything fails, it says `NOT SIGNED`, lists what to fix and changes nothing.
- It refuses if the reviewer isn't in `data/reviewers.json`, the checker hasn't reported on the text as it is now, the guide is still a draft, one of its jobs isn't signed, its photo's picture is missing, or a content check fails.
- One kind of problem in another file doesn't block it: a guide or job that changed after its own sign-off. Otherwise, two that changed in the same week could never be signed. It names them, and the build still stops until they're signed.
- Only the file on this computer changes. Students see the guide after its pull request is merged.

**After the sign-off:** if the text, the photo, its crop center or the picture itself changes, the build stops until Richard signs off again. Run the same command. A typo fix can renew the text's sign-off, but not the photo's.

**Checking links:** run it before a guide is published, and once a year. It needs the internet.

```sh
npm run check-links -- --guide geology   # one guide: its sources, jobs, photo, quote and video
npm run check-links                      # every link in data/, which takes several minutes
```

- It opens one page at a time on each site, with a pause between them. It tries a link with no answer once more at the end.
- **Broken:** the page or site is gone, a browser would show a security warning, or a source's page now goes to the site's front page. Open it to be sure, then find a better link.
- **Open these yourself:** the site turns scripts away, so the check can't tell. Don't disguise the script to get in.
- **No answer:** run it again another day before changing anything.
- It only warns. It never changes a file or stops a build, and it isn't part of `npm run check`.
- For a college's broken address, follow "College addresses that don't work" above. The check leaves out college addresses that the site doesn't use.
- A link that opens can still show the wrong page. The check can't tell, so a person still reads each source.

Get a picture's address from `virtual:photo-files`, by its Unsplash ID.
