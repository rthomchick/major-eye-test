# Major Eye Test: schema files

The rules every content file has to follow, and the check script that enforces them. Approved by Richard on Dec 23, 2026, updated on Dec 24 to match the [page models](../docs/page-models/), and updated on Dec 25 for the build plan.

The [content schema doc](../docs/content-schema.md) explains every field and rule in plain tables. If the two disagree, these files decide, because the build runs them.

## What's here

| Path | What it is |
| --- | --- |
| `schema/` | The rules, one file per group of content types. TypeScript with Zod. |
| `schema/astro-content-config.txt` | How Astro reads the content. The app's version is `apps/web/src/content.config.ts`, which can also read the samples. |
| `scripts/check.ts` | The check script. Reads all of `data/` and lists what to fix and what's still missing. |
| `scripts/check-copies.ts` | Refuses samples, example sources and unlisted reviewers in `data/`. `npm run validate` runs it first. |
| `tests/broken.mjs` | Breaks the samples 105 ways, warns 10 ways and leaves things out 12 ways. Each has to give the right message. |
| `tests/records.mjs` | Tests saved tests, settings and feedback notes |
| `fixtures/` | One complete set of samples, with 11 majors, two published guides and one draft. [Its README](../fixtures/README.md) says what each one shows. |
| `data/reviewers.json` | The real list of people who can sign off guides and jobs |
| `packages/carotte/components/src/text.jsx` | A copy of Carotte's texts, so the check script can run here. In the repo, it reads Carotte's own file. |

**The samples aren't real content.** The majors' names, fields and descriptions are real, and so are the shared lists, the page text, App text, How it works text, the two sources on Holland's interest types, and the six chosen photo IDs with their photographers. Everything else is made up, including every guide, job, college, figure, source and photo link.

## Commands

Needs Node 22.23.4 or newer, because Astro does.

```sh
npm install
npm run validate:samples                          # the samples should pass
npm test                                          # every broken version should fail for the right reason
npm run validate                                  # checks data/
node scripts/check.ts --guide geology             # reports on one guide; the guide skills run this
node scripts/check.ts --fingerprint guides/geology.json   # the version a reviewer signs
node scripts/check.ts --photo-fingerprint geology          # the code for the guide's own photo, which goes in the sign-off as "photo"
```

The options are listed at the top of `scripts/check.ts`.

Each row in `character-limits.json` names a field by its place in the file, such as `guide.whoItFits.loveIt`. A `*` stands for any name. The check reads the rows as they are, so a new limit needs no code. Source markers don't count, and the samples' “Made-up …” openings don't either. A guide with that mark may have fewer than the fewest, because one sample shows a guide with little in it.

## What's missing, and what has to be fixed

The check script sorts what it finds into three lists:

- **To fix:** something is wrong. The build stops.
- **To look at:** something might be wrong.
- **Missing until a later stage:** nobody has supplied it yet. The build carries on, and pages show their normal "missing" states.

These can be missing until launch:

- **Files:** `majors.json`, `photos.json`, `quotes.json`, `employer-names.json`, `outcome-groups.json`, `official-sources.json` and everything in `figures/`
- **Details of a major:** `nameInSentence`, `federalCodes`, `outcomeGroups` and `usuallyOfferedWithin`
- **Pictures:** the screenshots on How it works

Two options stop the build for them:

- `--base <folder>` compares with main's data. A file or detail that main already has can't be lost.
- `--launch` refuses everything that's still missing.

A long list of majors is shortened. Add `--missing` to see every name.

## In the repo

1. Make `npm run build` run `npm run validate` first. Astro by itself doesn't stop on a missing record or a repeated ID. It also prints "File not found" for files that aren't there yet, which is expected until launch.
2. The pull request check, `.github/workflows/check.yml`, passes `--base` with a copy of main's `data/` folder and `--changed` with the changed files.
3. Add `--testers` there once testers start. From then on, removing a major stops the build.
4. Run with `--launch` before launch.
5. Majors have two rules. `major` is the complete one. `majorFile` lets a major through without its later details, and it's what Astro and the check script use.

## Not written yet

- The script that opens every web link before a guide is published, and once a year
- The scripts that fill in `data/figures/`, crop photos and draw the map
- The real content
