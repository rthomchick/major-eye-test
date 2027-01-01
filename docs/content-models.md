<!-- Copied from “Major Eye Test: content models” on Dec 25, 2026. “The canvases” are the images in design/, and links point to files in this repo. -->

# Major Eye Test: content models

Dec 22, 2026 · @Richard Thomchick

Every kind of content in Major Eye Test has a model here: what it’s for, its fields, who fills them, where they appear and what shows when something is missing. The schema and the page models are written from these pages.

## How to read it

**Status:** every rule here is decided unless it’s marked **Open**. Richard approved them on Dec 22, 2026, and updated them on Dec 24 and 25 to match the page models, the guide skills and the build plan. Where a table has a Decided in column, “Spec” or “Style guide” means the rule came from that document first, and “Models” means it was decided here.

| Word in the tables | Meaning |
| --- | --- |
| **Script** | Filled from data files. Nobody types it. |
| **Skill** | Drafted or suggested by the four guide skills, then reviewed by a person |
| **Claude** | Drafted by Claude outside the guide skills, usually as one batch for the whole list |
| **Richard** | Written, picked or approved by Richard |
| **Sourced** | Every fact stores its source beside it |
| **Estimate** | Our own judgment, labeled as an estimate on the page |
| **Advice** | Needs no source unless it states a fact |

**When a required field is empty,** the build stops, so students never see a gap. A draft guide is the exception: it stays under construction until it’s finished. Some other details arrive in a later stage of the build. Until launch, the check lists them as missing and doesn’t stop.

**Desktop and phone** show the same content unless a page says otherwise.

## Which document decides

| Question | Document |
| --- | --- |
| What fields does it have, and who fills them? | This document |
| How is it stored and checked? | [Content schema](content-schema.md) |
| How should it be worded? | [Writing style guide](style-guide.md) |
| What data do we use, and how does the app behave? | [Product spec](spec.md) |
| How does it look? | Page canvases and [Carotte](../packages/carotte/README.md) |
| What goes on each page, and what does page-only text say? | [Page models](page-models/) |

## Find what you need

| Page | Use it to |
| --- | --- |
| 2. Relationships | See how the 16 types connect |
| 3. Major | Look up what every major needs before its guide exists |
| 4. Guide | Look up each part of a guide, and what “complete” means |
| 5. Job | Look up shared pay, outlook and license details |
| 6. Shared lists | Get the ten fields, six interest types and slider pairs |
| 7. College and Outcome group | Look up college data and graduate outcomes |
| 8. Photo, Quote and Source | Check how photos, quotes and sources are stored and shown |
| 9. App text and How it works | Find shared wording, set answers and help page rules |
| 10. Records the app keeps | See what the app remembers about a student |
| 11. Rules for the guide skill | See what the four guide skills do, and when they stop |
| 12. Confirming the list of majors | See the approved changes to the list, and why |
| 13. Character limits | Check how long text can be |

## Open items

**Richard decides**

1. The list that matches jobs to BLS codes. Majors were matched to outcome groups on Dec 31, 2026.

**Still to be written or checked**

1. A reliable national source for high school classes. The rest of the official source list was approved on Dec 25, 2026.
2. Which majors share a federal code.
3. Whether College Scorecard’s likely national pay figure separates bachelor’s degrees.

# 2. Relationships

There are 16 content types. Major sits at the center, and everything a page needs before its guide exists comes from Major and the types around it.

*Diagram: Every content type connects to a major or its guide (The main content types. Arrows point to what each type relies on.)*

Field · One per major\
Interest type · Two, in order\
College · None to many\
Outcome group · None to two\
Saved test · Points to many majors\
Major · Exists before any guide does\
Photo, quote · None or one each\
Guide · None or one per major\
Source · Many per guide\
Job · Two to five\
Slider pair · Five per guide

An under-construction page needs nothing from Guide. Its banner, Where to apply, related-majors map and sources all come from other types.

## The 16 types

| Group | Types |
| --- | --- |
| Core | Major, Guide |
| Shared lists | Field, Interest type, Slider pair |
| Data | Job, Outcome group, College |
| Media and proof | Photo, Quote, Source |
| App text | App text, How it works section |
| Records | Saved test, Settings, Feedback note |

The log of AI requests isn’t modeled. It’s in the backlog with the AI features.

## Links between types

| Link | Rule | Decided in |
| --- | --- | --- |
| Major to Field | Exactly one | Spec |
| Major to Interest type | Two, in order | Spec |
| Major to College | None to many, with the number of graduates for each | Spec |
| Major to other majors (“usually offered within”) | Only when it has no federal code | Spec |
| Major to Outcome group | Up to one each from College Scorecard and the New York Fed; hidden if none includes the major | Spec |
| Photo to Major, Field or Job | One subject per photo | Spec |
| Quote to Major or Field | One subject per quote | Spec |
| Guide to Major | One guide per major, at most | Spec |
| Guide to Job | Two to five, in order | Spec |
| Guide to Slider pair | Five | Spec |
| Guide to related majors | Optional, each with a short reason | Spec |
| Guide, Job, Quote, Outcome group and College to Source | Each stores its own sources; the page builds and numbers one list | Models |
| Saved test to Major | By an ID that never changes | Spec |

**Open:** two majors may share a federal code, which would give them the same colleges and figures. Check this when the codes are matched.

# 3. Major

One record for each major in the app, with everything a page needs before its guide exists. All of them must be ready before the test works, while guides arrive one at a time.

## Fields

| Field | Required | Filled by | Rules | Decided in |
| --- | --- | --- | --- | --- |
| **ID** | Yes | Script, once | Spells out “and”. Never changes, because saved tests and links use it. | Spec |
| **Name** | Yes | Richard approves the list | Uses “&”. Stays whole, whatever its length. | Spec |
| **Name in a sentence** | Yes | Script, then Richard checks the exceptions | Lowercase, except languages, proper nouns and initials | Style guide (rule), Models (field) |
| **Field** | Yes | Richard approves the list | One of ten | Spec |
| **Interest types** | Yes | Claude, approved as a batch | Two different types, strongest first. Estimates. | Spec |
| **Math level** | Yes | Claude, approved as a batch | 1 to 3, with the meanings below. Estimates. | Spec (levels), Models (meanings) |
| **Test description** | Yes | Claude, approved as one list | Up to 50 characters. Says what you’d do or study, and doesn’t repeat the name. | Spec, Style guide |
| **Longer description** | Yes | Claude, reviewed beside the test descriptions | Up to 85 characters. One sentence with a concrete detail. | Spec, Style guide |
| **Federal codes** | If any exist | Matched by hand, then checked | 2020 codes, plus the matching 2010 codes for growth | Spec |
| **Usually offered within** | When no colleges report the major, with or without a federal code | Claude, approved by Richard | One or more other majors | Models |
| **Banner figures** | If data exists | Script, yearly | Colleges, graduates in both years, growth and source. Never typed. | Spec |
| **Show growth** | For small majors | Richard | Yes or no, when a major had under 100 graduates in 2018–19. “No” can also hide growth for any other major, such as one with a federal code that was new in 2020. | Models |
| **Outcome groups** | No | Claude matches, Richard approves once | Up to one each from College Scorecard and the New York Fed | Spec |
| **In the test** | Yes | Richard | Yes or no. No keeps old results and links working, but hides the major from new tests, Browse and the map. | Models |

**Examples of a name in a sentence:** “geology”, “African American studies”, “geographic information science (GIS)”. About 26 names need checking by hand.

**Once testers start, a major is never deleted.** It’s switched off with “In the test” instead.

## What each math level means

- **1, Light:** usually no calculus.
- **2, Moderate:** usually statistics or one calculus course.
- **3, Heavy:** usually calculus plus more advanced math.

## Where each field appears

| Field | Desktop | Phone |
| --- | --- | --- |
| **Name** | Test, Test result, My results, Browse, page title, breadcrumb, map | Same, but the breadcrumb can cut it short and the map shows fewer majors |
| **Name in a sentence** | Result sentences, guide headings, Where to apply | Same |
| **Field** | Browse, breadcrumb, map panel; in the test only when descriptions are off | Same, but not in the breadcrumb |
| **Interest types** | Map panel, Who it fits | Who it fits |
| **Math level** | Map panel | Not shown |
| **Test description** | Test | Test, but the streak badge replaces it while showing |
| **Longer description** | Browse, search, map panel, under-construction banner | Same |
| **Banner figures** | Banner, Where to apply | Same |
| **Outcome groups** | Careers | Careers |

Interest types and math level also help choose related majors.

## Under-construction pages

A major without a published guide still has a page. It shows the banner, “This guide is under construction.”, Where to apply, the related-majors map and the source list.

Unfinished guides are marked wherever a student chooses one:

| Place | What a student sees |
| --- | --- |
| **Browse list** | A quiet “Under construction” label beside the name |
| **Test result cards** | “See this major” instead of “Read the guide” |
| **Related-majors map** | The same wording on the button; a dot marks finished guides |

On desktop, Browse shows nine majors per field before “Show all”, with finished guides first.

## When something is missing

- **No federal code:** the banner hides its figures. Where to apply points to the majors it’s usually offered within.
- **Codes, but no colleges reporting:** the banner hides its figures, and Where to apply shows a short message plus the majors it’s usually offered within.
- **No outcome group:** Careers hides that figure.

## What isn’t on Major

- **The finished guide’s tagline** is on Guide. Under-construction pages use the longer description instead.
- **Whether a guide is finished** is worked out from Guide, so the two can’t disagree.
- **Photos and quotes** point to the major, not the other way around.

## Audience and ownership

- **Audience:** no field needs separate high school and community college versions.
- **The guide skills** read Major and never change it. If one finds a mistake, it flags it for Richard.

# 4. Guide

The researched content for one major. The guide skills plan, research, draft and check it, and a named person signs it off.

## What “complete” means

**Everything we write is required. Everything we have to find is optional.** Photos, quotes, videos and outside data may not exist for every major, so they never hold up a guide. An empty required field does. If a published guide has one, the build stops and the live page stays as it was.

## Fields

**Banner**

| Field | Required | Backing | Rules | Decided in |
| --- | --- | --- | --- | --- |
| **Major** | Yes | n/a | Exactly one | Spec |
| **Tagline** | Yes | Sourced | What makes this major different. Not a slogan. | Style guide |

**What it’s like**

| Field | Required | Backing | Rules | Decided in |
| --- | --- | --- | --- | --- |
| **Overview** | Yes | Sourced | A short opening paragraph | Models |
| **Video** | No | n/a | Link, title and who made it. Must have captions. | Spec, Models (captions) |
| **First-year courses** | Yes | Sourced | Labeled as typical, and that they vary by college | Spec |
| **“In college” and “At work” tags** | Yes | Sourced | Two short lists | Spec |
| **Sliders** | Yes | Estimate | Five shared pairs, each with a step from 1 to 5, a note and a reason | Spec |
| **A day in the life** | Yes | Labeled example | A title, then times and activities. Doesn’t assume the student lives on campus, is a teenager or has no job. | Style guide, Models (required) |

**Who it fits**

| Field | Required | Backing | Rules | Decided in |
| --- | --- | --- | --- | --- |
| **Interest scores** | Yes | Estimate | Six scores from 1 to 5, each with a sentence and a reason. No other type may outrank the major’s two, and its first type is highest or tied. | Spec |
| **“You’ll probably love it if”** | Yes | Advice | Starts with “You” and names something they’d enjoy doing | Style guide |
| **“Think twice if”** | Yes | Advice | Describes the work, not a flaw in the reader | Style guide |

**Careers**

| Field | Required | Backing | Rules | Decided in |
| --- | --- | --- | --- | --- |
| **Jobs** | Yes | From Job | Two to five, in order, each with an optional line about how this major leads there | Spec, Models (line) |
| **What AI changes** | When at least one job has an AI rating | Sourced | Follows the set answer. Says what changes and what stays hands-on. Also stores which answer it was written for. | Models |
| **Steps before your first job** | Yes | Advice | Three steps that work for both groups, under “What to do before your first job” | Spec, Style guide |

**Get ready**

| Field | Required | Backing | Rules | Decided in |
| --- | --- | --- | --- | --- |
| **How you get in** | Yes | Sourced | Open, by application, or by audition or portfolio, plus where to check | Style guide |
| **What to do** | Yes | Advice | One version per route | Spec |
| **What colleges look for** | Yes | Sourced | Admissions factors only, with a separate transfer list when it differs | Spec, Style guide |
| **Pathway steps** | Yes | Advice | High school steps go by grade. Community college steps go by stage. | Spec, Style guide |
| **“If your high school or college doesn’t offer it” tips** | Yes | Sourced where they name a program | A short question and a short answer. Free option first. Each is marked high school, community college or both. | Spec, Models (marking) |

**Keep exploring**

| Field | Required | Backing | Rules | Decided in |
| --- | --- | --- | --- | --- |
| **Hand-picked related majors** | No | Advice | Each with a short reason | Spec |
| **Ask questions** | No | n/a | Skipped while Ask is off | Spec |

**Behind the scenes**

| Field | Required | Rules | Decided in |
| --- | --- | --- | --- |
| **Status** | Yes | Draft, ready for review or published | Models |
| **Sign-off** | To publish | Reviewer, date and approved version | Spec |
| **Last checked** | Yes | Fills in lines such as “Checked December 2026” | Models |
| **Reviewer notes** | No | Anything flagged. Students never see these, or the reasons beside each estimate. | Models |

**Decided:** how many tags, tips and list items each part holds. It’s in `character-limits.json`, with the character limits.

## Where it appears

Everything students see is on the major’s page, with the same content on desktop and phone.

- **Quick-fact cards** show when there’s no video. They reuse first-year courses, job names and the first “love it” line, so they need no fields of their own.
- **First-year courses** also show in the last high school step, because a video replaces the cards.

## When an optional field is empty

| Missing | What shows |
| --- | --- |
| Video | The three quick-fact cards |
| Quote for the major | The field’s quote, or nothing |
| Photo of the major | The field’s photo, with its credit |
| Hand-picked related majors | The map uses Major alone |
| A test result, in Who it fits | A prompt to take the test |
| Ask questions | Ask stays hidden |

## Audience

- **Always two versions:** What to do, and Pathway steps.
- **Two versions only when they differ:** What colleges look for, and tips.
- **One version for everything else.** Each line should be true for both groups.

## Ownership

- **Work order:** the planner, researcher, drafter and checker each do their part, then a named person signs off. The checker’s report never counts as the sign-off.
- **After an edit,** the reviewer approves only what changed. Typo fixes and data refreshes need no new sign-off.
- **Yearly:** scripts refresh the figures, and each guide’s sources are rechecked at the same time. If new data changes a guide’s AI answer, “What AI changes” is hidden until it’s rewritten.

# 5. Job

One shared record per job, used by every guide that lists it. Each record stands for one job in the Bureau of Labor Statistics (BLS) data. Scripts fill the numbers, and the guide drafter writes only a few lines.

## Fields

| Field | Required | Filled by | Rules | Decided in |
| --- | --- | --- | --- | --- |
| **ID** | Yes | Claude, approved with the code | Never changes, because guides and photos use it | Models |
| **BLS code** | Yes | Claude matches, Richard approves | One code per job, and no two jobs share a code | Spec, Models (no sharing) |
| **BLS name** | Yes | Script | Kept for checking. Students don’t see it. | Models |
| **Job name** | Yes | Claude, approved with the code | Plain and singular, such as “Hydrologist” | Models |
| **Description** | Yes | Skill | Sourced. What the person does all day. True for every major that uses it. | Style guide, Models (shared) |
| **Typical pay** | Yes | Script | Yearly, or hourly if that’s all BLS publishes. Never converted. | Spec |
| **Pay range** | If published | Script | Hidden if BLS only has the job as part of a wider group. Typical pay, growth and the AI rating then cover the whole group, and the page says so. | Spec |
| **Degree to start** | Yes | Script | BLS’s typical starting degree | Models |
| **How to start** | No | Skill | Sourced. Adds what the degree misses, such as “Some employers prefer a master’s”. | Models |
| **License** | Yes | Skill | Sourced. Says so when none is usually needed, and that rules vary by state. | Spec, Models (shared) |
| **Growth, openings, jobs today** | Yes | Script | Growth runs to 2035 | Spec |
| **AI rating** | If published | Script | Low, Moderate, High or Very high | Spec |
| **Who hires** | If published | Script | The three largest of 62 kinds of employer, with their shares, in plain names. An employer is left out if BLS hides a share that could be larger. Shares are of everyone in the job, the self-employed included, who aren’t listed. | Spec, Models (names) |
| **Mostly self-employed** | Yes | Claude suggests, Richard approves | Yes adds “Pay covers employees only” | Spec (rule), Models (field) |
| **Art or design job** | Yes | Claude suggests, Richard approves | Yes adds the note that ratings mostly leave out image and video tools | Spec (rule), Models (field) |
| **Data record** | Yes | Script | File names, data year and download date | Spec |
| **Sign-off** | Before a guide that uses it is published. Guides can be drafted while it’s pending. | A named person | Name, date and approved version | Models |

Anything true only for one major, such as “many geology graduates start here”, goes in the guide’s own line about that job.

## Supporting records

- **All jobs:** growth, yearly pay and hourly pay for all U.S. jobs, stored once a year. Job pages compare against it.
- **Plain employer names:** one approved list that turns BLS’s long names into plain ones, so “State government” reads the same everywhere.

## Where it appears

Everything shows in Careers, with the same content on desktop and phone.

- **Career panel:** every student-facing field. The two yes-or-no fields only add notes.
- **AI table:** job name, growth and AI rating.
- **Quick-fact card:** job names, when the guide has no video.
- **Photo:** points to the job, and waits until after the tester round.

## What the app works out

- **Growth in words:** above average, about average or below average, compared with all U.S. jobs. “About average” means the rounded numbers match.
- **The AI answer** for each guide, from its jobs’ growth and ratings. The answers and sentences are in App text.

## When something is missing

| Missing | What shows |
| --- | --- |
| Pay range | Typical pay alone, with “Range not published for this job” |
| Figures for this job alone | The wider group’s typical pay, growth and AI rating, with no range or employers, and a line that says so |
| Pay above BLS’s cap | “More than” and the cap from that year’s file |
| Who hires | That part is hidden |
| AI rating for one job | “Not rated” in the table. The answer uses the rated jobs. |
| AI rating for every job | “Will AI take my job?” is hidden |
| A required field | A guide that must have the job waits. Any other guide goes ahead without the job, as long as it has two. |

## Audience and ownership

- **Audience:** no separate versions.
- **Yearly:** scripts refresh the numbers, and a person rechecks licenses.
- **Changing the text:** it’s approved once, and every guide that uses the job updates.
- **The guide planner** uses an approved job if one fits. If not, it proposes a new one for Richard to approve, and marks it must-have or nice-to-have. A guide waits only for a must-have job.

# 6. Shared lists

Three short lists that other types rely on: Field, Interest type and Slider pair. Richard approves every change, and changes should be rare. The guide skills use these lists but can’t add to them.

## Field

The ten groups that majors belong to.

| Field | Required | Rules | Decided in |
| --- | --- | --- | --- |
| **Code** | Yes | Never changes, because links and saved tests use it | Spec, Models |
| **Name** | Yes | Keeps its capitals and “&” everywhere | Style guide |
| **Order** | Yes | As listed below | Models |
| **Counts as STEM** | Yes | Runs the STEM and Non-STEM shortcuts on Home | Models |

| Code | Name | STEM |
| --- | --- | --- |
| SCI | Natural Sciences | Yes |
| CMP | Math, Data & Computing | Yes |
| ENG | Engineering & Technology | Yes |
| HLTH | Health & Medicine | Yes |
| BUS | Business & Management | No |
| SOC | Social Sciences | No |
| HUM | Humanities & Languages | No |
| ARTS | Arts, Design & Media | No |
| EDU | Education & Public Service | No |
| AGR | Agriculture & Environment | Yes |

**Where it appears**

- **Home:** field choices and shortcuts
- **Test:** only when descriptions are off
- **Test result and My results:** summary sentences and field charts
- **Browse:** headings, menu and search
- **Major:** desktop breadcrumb and map panel

Counts such as “28 majors” are worked out, never typed.

## Interest type

The six types behind every interest code. All four fields are required.

| Letter | Name | Definition | Short phrase |
| --- | --- | --- | --- |
| R | Realistic | hands-on: building, fixing, working with tools, nature or machines | hands-on work |
| I | Investigative | curious: researching, solving puzzles, figuring out how things work | figuring things out |
| A | Artistic | creative: designing, performing, expressing ideas | creative work |
| S | Social | people-focused: helping, teaching, caring for others | helping people |
| E | Enterprising | take-charge: leading, persuading, starting things | taking charge |
| C | Conventional | organized: details, systems, data | organizing things |

- **Letters** stay in English if the app is translated.
- **Order:** as shown for the interest map. Everywhere else, the strongest type comes first.
- **Name and definition** appear on Test result, My results and Who it fits.
- **Short phrase** builds “Your picks point to” and the test history cards.

## Slider pair

The shared scales in The vibe. Each guide picks five, then stores its own step and note.

| Field | Required | Rules | Decided in |
| --- | --- | --- | --- |
| **ID** | Yes | Never changes | Models |
| **Left and right words** | Yes | Neutral at both ends | Spec, Style guide |
| **Don’t use with** | No | Pairs too similar to share a guide | Models |

**Rules for the list**

- **Two pairs in the same row below can’t share a guide,** because they tell a student nearly the same thing.
- **“Light math ↔ Math-heavy” has to agree with the major’s math level.** Light allows steps 1 or 2, Moderate only 3, and Heavy 4 or 5.

| Pair | Can’t share a guide with |
| --- | --- |
| Solo work ↔ Team work | On your own ↔ With people all day |
| Data and things ↔ People | On your own ↔ With people all day |
| Predictable days ↔ Surprises | Stays the same ↔ Keeps changing |
| Theory ↔ Practice | Reading and discussion ↔ Labs and hands-on work |

If fewer than five pairs fit a major, the guide drafter adds a reviewer note and stops.

**The 28 pairs,** approved by Richard on Dec 23, 2026:

| Left | Right |
| --- | --- |
| Solo work | Team work |
| Job after a bachelor’s | Graduate school |
| Light math | Math-heavy |
| Calm pace | Fast pace |
| Theory | Practice |
| Data and things | People |
| Following a process | Inventing your own |
| On your own | With people all day |
| Light writing | Writing-heavy |
| Indoors | Outdoors |
| Regular hours | Nights and weekends |
| Steady paycheck | Mix of gigs |
| At a desk | On your feet |
| One subject | Many subjects |
| Clear answers | Open questions |
| Stays the same | Keeps changing |
| Reading and discussion | Labs and hands-on work |
| Technical | Creative |
| Behind the scenes | Out front |
| Set path | Build your own path |
| Stay local | Travel |
| Light coding | Coding-heavy |
| Quick results | Long projects |
| Predictable days | Surprises |
| Light science | Science-heavy |
| Memorizing | Problem solving |
| Close-up detail | Big picture |
| Lighter emotional load | Heavier emotional load |

## Audience

One version of each list for both groups.

# 7. College and Outcome group

Both types are data only. Scripts fill them once a year, apart from two short items Richard approves, and the guide skills never write here.

## College

One record per college, plus a link to each major it awards.

| Field | Required | Rules | Decided in |
| --- | --- | --- | --- |
| **Federal ID and name** | Yes | Name shown as the government publishes it | Spec, Models (ID) |
| **City and state** | Yes | State also runs the filter and map zoom | Spec |
| **Map position** | Except territories | Puerto Rico and other territories are listed but not mapped | Spec |
| **Type** | Yes | Public, private nonprofit or private for-profit | Spec |
| **Size** | Yes | A range, such as “20,000+ students”, or not reported | Spec |
| **Admission rate** | If published | Labeled as first-year applicants to the whole college. With fewer than 20 applicants, the page says so and shows no rate. | Spec |
| **Open admission** | Yes | Yes, no or not reported | Models |
| **Website** | If published | Where the college’s name links. A list kept by hand corrects addresses that don’t work. | Models |
| **Still open** | Yes | Checked against the newest federal list and a list of closed colleges kept by hand. The hand-kept list wins, because the federal one can be a year or more behind. | Models |
| **Source and year** | Yes | One set for the whole file | Spec |

**Each college–major link** stores the number of graduates. A small count the government hides shows as “withheld”, never zero. That college still counts, but adds nothing to the graduate total.

**Where it appears:** Where to apply, on every major’s page, including those under construction. The banner’s college and graduate counts come from the same data, so they always match.

## Outcome group

Figures for a group of related majors, because these sources rarely cover one major alone. One group can serve many majors.

| Field | Required | Rules | Decided in |
| --- | --- | --- | --- |
| **Source** | Yes | College Scorecard or New York Fed | Spec |
| **Official group name** | Yes | Kept for checking | Models |
| **Name in a sentence** | Yes | Claude drafts, Richard approves. For example, “earth sciences”. | Models |
| **Pay after graduating** | College Scorecard only | Also stores how many years after graduating, taken from the file | Spec, Models (years) |
| **In jobs that need a college degree** | New York Fed only | A share | Spec |
| **Also have a graduate degree** | New York Fed only | A share. Shown in Careers only, never in the banner. | Spec |
| **Unemployment** | New York Fed only | Recent graduates | Spec |
| **Who was counted, data year, file details** | Yes | Shown in the label or source list. Who was counted is stored for each figure, because the age ranges differ. | Spec |

**All recent graduates** is one extra record, taken from the same New York Fed table as the majors. Unemployment is compared only with that record, never with a figure for all adults.

**Where it appears:** Career outlook and “Will I get hired when I graduate?”, both in Careers.

## When something is missing

| Missing | What shows |
| --- | --- |
| Admission rate, at a college with open admission | “Open admission” |
| Admission rate, with fewer than 20 first-year applicants | “Too few applicants to show a rate”, sorted last |
| Admission rate, at any other college | “Admission rate not published”, sorted last |
| A college that has closed | “No longer open”, with no link. It still counts, because it awarded those degrees. |
| No colleges reported | A short message, with no list or map |
| One outcome figure | That figure and any sentence about it are hidden |
| Every outcome figure | Career outlook keeps its heading and goes straight to Common career paths. “Will I get hired when I graduate?” is hidden. |

## Audience and ownership

- **Audience:** one version. The admission rate doesn’t cover transfer students, and its label says so.
- **Ownership:** scripts refresh both every year. Richard approves the match between majors and groups once.

**Open:** the likely national pay figure is College Scorecard’s EARN\_MDN\_4YR\_NAT, which covers four years after graduating. Confirm that it separates bachelor’s degrees.

# 8. Photo, Quote and Source

Claude picks photos, and Richard approves each one as part of its guide. Richard picks quotes. Both are optional for every major. Sources are how a reviewer checks a claim without redoing the research.

## Photo

One record per Unsplash photo. A major’s photo is approved when its guide is signed off. The ten field photos are approved once, as a set. Until a photo is approved, it stays off the live site. The guide researcher follows the photo rules in the spec. Job photos wait until after the tester round.

| Field | Required | Filled by | Decided in |
| --- | --- | --- | --- |
| **Subject:** one major, field or job | Yes | Skill, approved by Richard | Spec |
| **Unsplash ID and page** | Yes | Skill, approved by Richard | Spec |
| **Photographer and profile link** | Yes | Skill, approved by Richard | Spec |
| **Crop center** | Yes | Skill, approved by Richard | Spec |
| **Download date and license** | Yes | Claude, when it downloads the photo | Spec |
| **Approval date** | Field photos and the six chosen before the build | Claude, after Richard approves | Spec |
| **Description for screen readers** | Job photos only | Claude, approved by Richard, after the tester round | Spec, Models (who drafts) |

| Photo of | Where it appears | If missing |
| --- | --- | --- |
| **A major** | Its banner, and Recent picks on Browse | The banner uses the field photo. Recent picks shows a plain card. |
| **A field** | Banners only | All ten are required before launch, so no banner is ever empty |
| **A job** | Its career panel, after the tester round | The panel closes up |

## Quote

An opening quote from a well-known person, for one major or one field.

| Field | Required | Rules | Decided in |
| --- | --- | --- | --- |
| **Subject** | Yes | One major or field, with one quote each | Spec, Models (one each) |
| **Words** | Yes | Exact, up to 120 characters | Spec |
| **Who said it** | Yes | Name, and who they are | Spec |
| **When** | Yes | At least the year | Spec |
| **Setup line** | Yes | What they were talking about, and why it matters | Spec |
| **Extra claim,** such as where they studied | No | Needs its own source | Spec |
| **Source** | Yes | The original, never a quote site | Spec |

- **Where it appears:** at the top of What it’s like, in finished guides only.
- **If missing:** the field’s quote shows, or nothing.
- **Who does what:** the guide researcher suggests candidates with sources, the checker confirms them, and Richard picks.

## Source

One record per page or data file, reused by everything that relies on it.

| Field | Required | Rules | Decided in |
| --- | --- | --- | --- |
| **Title, organization, link** | Yes | What students see in the source list | Canvas |
| **Kind** | Yes | Uses the style guide’s ranking, from government data down to news. Two more kinds: where a quote was first said or written, and an organization describing its own program. | Models |
| **What it covers** | Except a quote’s original source | For example, one college, one state or the whole country | Models |
| **Data year or publication date** | Yes | Says so if the page has no date | Style guide |
| **Last checked** | Yes | When someone last opened it | Models |
| **File name and download date** | Data files only | Data from an API stores its address instead of a file name | Spec |
| **On the official list** | Not stored | The check looks it up in the official source list | Models |

**Each sourced fact stores two things:** which source backs it, and the short passage or table that proves it. The Claude check and the reviewer compare them side by side. Students see only the source.

### How sources appear on the page

- **One list, built automatically.** The page collects every source it uses and numbers them by first appearance. Nobody types a number.
- **Numbered markers** sit beside facts in the text, beside figures and beside each item in What colleges look for.
- **In the list only, with no marker:** the banner, the tagline and the short tags.
- **Photo credits** repeat at the end of the list, without numbers.
- **A broken link** doesn’t remove the fact. It’s flagged for a person to recheck.

## Audience and ownership

- **Audience:** no separate versions.
- **Checks:** a script tests every link before a guide is published, and again each year.
- **The guide researcher** uses the official list first. If nothing there covers a claim, it can use another source and flags that for the reviewer.

**Open:** the official source list has no national source for high school classes. Until it does, use individual colleges’ pages and name the college. Its sources for first-year courses each cover one state or university system, so say which one.

# 9. App text and How it works

App text is one list of every shared label, message and built sentence. How it works is the help page, stored as sections and FAQs. Claude drafts both, and Richard approves them.

## Where fixed text lives

- **Page models** hold text that appears on one page.
- **App text** holds anything used on more than one page, in a shared part, or in Carotte’s own words. Page models point to it and never keep their own copy.
- **Text inside Carotte components,** such as “Range not published for this job”, belongs in App text too.

## App text

| Field | Required | Rules |
| --- | --- | --- |
| **ID** | Yes | Never changes |
| **Kind** | Yes | Label, message, built sentence, set answer, guide note, feedback question or screen reader text |
| **Text** | Yes | Curly brackets mark what data fills in, such as {major} |
| **When it’s used** | Yes | The exact condition, such as “after the third test” |
| **Phone version** | No | Only where it differs, such as “3 in a row” on the streak badge |
| **One or many** | If it counts something | “Picked 1 time”, “Picked 5 times” |
| **Translator note** | No | Flags idioms, such as “go with your gut” |
| **Source** | If it states a fact | The source, plus the passage that proves it |

It appears on every page, on desktop and phone. A built sentence hides if its data is missing.

### “Will AI take my job?”

The data chooses the answer. “Hold steady” means a drop of 2% or less, using the rounded number students see.

| Answer | When | Next sentence |
| --- | --- | --- |
| **Probably not.** | Every job is expected to grow or hold steady | “AI will change some of the work, but these jobs are expected to hold steady or grow.” |
| **It depends on the job.** | Only some jobs are expected to shrink | “Some of these jobs are expected to hold steady or grow. Others may shrink.” |
| **It depends on the job.** | All are expected to shrink, with different AI answers | “All of these jobs may shrink, but AI can do more of the work in some than in others.” |
| **Too soon to tell.** | All are expected to shrink, rated Low or Moderate | “There may be fewer of these jobs, but it’s not clear that AI is the reason.” |
| **It might.** | All are expected to shrink, rated High or Very high | “There may be fewer of these jobs, and AI can already do a lot of this work.” |

### Words that depend on a figure

Round a share to a whole percent first, then choose the words. If the share is under 5%, the sentence is hidden.

| Data | Words |
| --- | --- |
| 5–44% | “about 3 in 10”, to the nearest ten |
| 45–49% | “nearly half” |
| 50% | “half” |
| 51–59% | “more than half” |
| 60% or more | “most” |
| Unemployment within half a point of all recent graduates | “about as easily as most” |
| Unemployment lower than that | “more easily than most” |
| Unemployment higher than that | “less easily than most” |

### Notes for translation

- Keep the six interest letters in English.
- Leave about 30% extra room in lens badges, two-step buttons and the phone footer.
- Let the app format numbers and dates for each language.
- “&” in major and field names is a style choice, not punctuation to translate.
- Idioms to flag or reword: “go with your gut”, “toss-up”, “playoff”, “test-drive”, “make time disappear”, “watch the clock”.

## How it works section

| Field | Required | Rules | Decided in |
| --- | --- | --- | --- |
| **ID** | Yes | Other pages link to it, so it never changes | Models |
| **Title** | Yes | Also used in “On this page” | Canvas |
| **Text** | Yes | Describes the page as a whole. Can use paragraphs, bullets, a highlighted box, bold and italics. | Spec |
| **Screenshot** | Only sections about a page | Desktop, phone and a description | Spec |
| **Order, shown or hidden** | Yes | n/a | Models |
| **Backing** | If it states a checkable fact | For the reviewer. Students don’t see it. | Models |

FAQs use the same fields, with a question as the title and no screenshot. Counts such as “290 majors” come from data.

The [page models](page-models/) have the new data statement and two FAQ changes. The interest types sentence has two sources: the O\*NET report on vocational interests and Nauta, 2010.

## Audience and ownership

- **Audience:** one version, except text that names a route.
- **Screenshots** are retaken when a page changes.
- **The guide drafter** reads App text and can’t change it. It needs the AI answer before writing what AI changes in a major’s jobs.

# 10. Records the app keeps

Saved test, Settings and Feedback note hold what the app remembers. The app writes all three. Only a feedback note ever leaves the browser, and only when the student sends it.

Saved tests and settings also store a format number, so later versions of the app can still read them.

## Saved test

One finished test, kept only in the student’s browser.

| Field | Required | Rules | Decided in |
| --- | --- | --- | --- |
| **Number** | Yes | The test’s only ID, used in the Test result address. “Test 12” stays Test 12 if older tests drop off. Numbering starts again at 1 after Delete all my tests. | Models |
| **Date finished** | Yes | Shown on results and history cards | Spec |
| **Setup** | Yes | Rounds, fields, and whether descriptions were on | Models |
| **Each round** | Yes | The two majors, the pick and how long it took. Undone picks aren’t kept. | Models |

- **Where it appears:** Test result, My results, Browse (Recent picks), Who it fits and the “My results (12)” link.
- **Results aren’t stored.** The app works them out from the picks each time. If a major’s interest types change later, old results update too.
- **Limit:** 50 tests, with the oldest dropped first.
- **Missing majors:** a major that’s switched off still shows in old results.

## Settings

Choices and small facts the browser remembers.

| Field | If missing | Decided in |
| --- | --- | --- |
| **Rounds and fields** | 25 rounds, all fields | Spec |
| **Show descriptions** | On | Models |
| **High school or community college route** | High school | Spec, Canvas (default) |
| **“Combined results unlocked” message seen** | Not seen | Models |
| **Tester code** | None | Spec |
| **Random browser ID** | A new one is made | Spec |
| **Feedback waiting to send** | None | Spec |

- **Counselor links** change the setup for that visit only. They don’t replace the student’s saved choices.
- **Delete all my tests** deletes the tests, feedback waiting to send, the tester code and the random browser ID, then resets the setup and the “Combined results unlocked” message. The high school or community college choice stays.

## Feedback note

One set of answers a student chooses to send.

| Field | Required | Decided in |
| --- | --- | --- |
| **Note ID** | Added automatically | Models |
| **Answers to the seven questions** | At least one | Spec |
| **Tester code** | No | Spec |
| **Page, plus the guide and section** | Page only | Spec |
| **Device type, tests taken, interest code, random ID** | Added automatically | Spec |
| **Date sent** | Added automatically | Models |

- **Why each note has an ID:** so the same note is never saved twice, and Richard can delete just one.
- **Never stored:** names, emails or IP addresses.
- **Deleted automatically:** notes move to Notion’s Trash after 25 days and are gone within 3 months.
- **Where it appears:** only in Richard’s Notion workspace, as one row in a database. There’s no review page in this version.
- **Question wording** is in App text. Each answer stores its question’s ID, so rewording a question doesn’t scramble older answers.
- **Personal details in a comment:** Richard deletes the note in Notion, then deletes it from Trash too. Otherwise it can stay in Trash for weeks.

## Audience

One version for both groups. Feedback question 6 asks where someone is in school.

# 11. Rules for the guide skill

Four skills produce the guides, working on one guide or one job at a time. The full rules for each field are on that type’s page. The order of work and the file formats are in `research/README.md` in the repo.

## The four skills

| Skill | What it does |
| --- | --- |
| **Planner** | Checks that a major is ready, picks its jobs, proposes new ones and lists the questions to research |
| **Researcher** | Finds a source and a passage for each fact. Picks a photo, and suggests quotes and videos. |
| **Drafter** | Writes the guide or the job’s text from that evidence only, then runs the checks |
| **Checker** | Opens every source, compares it with the text and writes a report. Never edits the guide. |

If the checker finds problems, there’s one round of fixes and a recheck. Anything left becomes a note for the reviewer. Then a named person signs off. No skill signs or publishes, and the checker’s report never counts as the sign-off.

**The check script** is `scripts/check.ts`. It tests the files automatically and isn’t the same as the checker skill.

## What they write, read and leave alone

| Type | The skills |
| --- | --- |
| **Guide** | The drafter writes every field we write. No skill fills in the sign-off. |
| **Job** | The planner uses an approved job if one fits. If not, it proposes one. Once Richard approves it, the drafter writes its description, license rule and how to start. |
| **Source** | The researcher adds the sources it uses. Each fact keeps the passage that proves it. |
| **Quote** | The researcher suggests candidates and the checker confirms them. Richard picks. |
| **Photo** | The researcher picks a photo and a crop center. The session running the skills downloads and crops it before the review. Richard approves it with the guide. Job photos wait until after the tester round. |
| **Slider pair** | The drafter picks five from the approved list, then adds a step, a note and a reason |
| **Major, Field, Interest type** | Read only. The skills flag mistakes. |
| **College, Outcome group** | Read only |
| **App text, How it works** | Read only |
| **Saved test, Settings, Feedback note** | Never touched |

## Before research starts

1. The major’s record is complete and approved.
2. The major’s federal codes and outcome groups are matched, or marked as having none.
3. The official source list, shared slider pairs and character limits exist.
4. Each must-have job has an approved code and its figures. Its sign-off can still be pending. A new job’s own text can be researched as soon as Richard approves the job, before its figures arrive.
5. Every employer in those jobs’ figures has a plain name.

## While they work

- **Write from scratch.** Never reuse text from earlier guides or from the page canvases.
- **Never type a figure.** Leave a marked spot that names the job, such as `{hydrologist: median pay}`, for the data.
- **Source every fact before writing it.** Store the source and the passage that proves it. Use the official list first.
- **Never fill a gap with a guess.** If a fact has no source, cut it and add a reviewer note.
- **Don’t swap in something close.** If the right data isn’t available, write the problem down and end. A skill can’t ask questions while it runs.
- **Give a reason for every estimate,** so the reviewer can judge it.
- **Read the AI answer first,** then write what AI changes in these jobs.
- **Write both routes with equal care** in Get ready.

## Before a guide goes to the reviewer

1. The check script passes on this one guide and on everything.
2. Every required field is filled.
3. Every sourced fact has a source and a passage.
4. Interest scores agree with the major’s two types, and the math slider agrees with its math level.
5. Two to five jobs, five sliders and three steps before your first job.
6. All text is within its character limit.
7. Lines 1–10 and 15–22 of the style guide’s [review checklist](style-guide.md) have a yes. The other lines don’t apply to guides.
8. The checker has opened every link. If one won’t open for it, a note tells the reviewer to open it before signing.

The guide stays a draft until all of this passes. The one gap allowed is a job waiting for its sign-off.

## When they have to stop

A skill that stops saves the problem and what would fix it, then ends. The guide stays a draft, and other guides carry on.

| Situation | What happens |
| --- | --- |
| A must-have job isn’t approved or has no figures | The guide waits |
| A nice-to-have job isn’t ready | No stop. The guide goes ahead without it, as long as it has two jobs. |
| Fewer than two jobs fit | The planner stops |
| A required field can’t be sourced, or its only source won’t open for the researcher | The guide stops, with the gap written down |
| The major looks wrong | Flagged for Richard. No skill works around it. |
| The guide already exists | The skill stops, unless it was asked to fix or update that guide |
| A file it needs is missing or broken | The skill stops and names the file |
| Fewer than five slider pairs fit | The drafter adds a reviewer note and stops |

# 12. Confirming the list of majors

**The approved list has 290 majors.** Richard approved it on Dec 23, 2026, after a one-time review of the first 283 against federal data. That review kept 279, dropped two, merged two into others and added 11.

## How the review works

1. **Check every major on the list.** Each needs a yes to all three:
   - **Real:** at least one U.S. college awards a bachelor’s degree in it.
   - **Different:** a student could tell it apart from its neighbors.
   - **Worth showing:** at least 100 graduates a year, or a written reason to include it, such as sparking curiosity.
2. **Check for missing majors.** Every federal code with at least 1,000 graduates or 100 colleges points to a major, or has a written reason for leaving it out. That’s 241 codes, covering 92% of all bachelor’s degrees.
3. **Richard decides.** One table recommends keep, rename, merge, drop or add for each. He approves it once, and the date and reasons are recorded.

Repeat the check each year when the data updates. After testers start, majors can be added or switched off, but never deleted.

## Approved changes

Counts are bachelor’s degrees for 2023–24.

| Change | Major | Why |
| --- | --- | --- |
| Drop | Pre-Pharmacy | 28 graduates nationwide. It’s usually a set of classes, not a degree. |
| Drop | Demography & Population Studies | No graduates reported, and no college found that offers it as a major. |
| Merge | Logistics into Supply Chain Management | Both use federal code 52.0203, so their pages would show the same colleges and figures. |
| Merge | Management into Business Administration | Both use federal code 52.0201. |
| Rename | Creative Advertising Copywriting to Creative Advertising | Colleges call the degree Creative Advertising or Advertising Creative. |

**Added:**

| Major | Federal codes | Graduates | Colleges |
| --- | --- | --- | --- |
| Interdisciplinary Studies | 30.0000, 30.9999 | 26,676 | Up to 448 per code |
| Education (General) | 13.0101 | 6,652 | 275 |
| Music (General) | 50.0901 | 6,597 | 770 |
| Digital Media | 09.0702 | 6,237 | 220 |
| Social Sciences (General) | 45.0101 | 5,280 | 200 |
| Parks & Recreation Management | 31.0101, 31.0301 | 3,290 | Up to 88 per code |
| Engineering (General) | 14.0101 | 2,674 | 155 |
| Middle School Education | 13.1203 | 1,934 | 220 |
| Occupational Safety & Health | 15.0701 | 1,440 | 24 |
| Homeland Security | 43.0301 | 1,168 | 38 |
| Aviation Management | 49.0104 | 1,016 | 43 |

**Details for the added majors,** approved by Richard on Dec 23, 2026. Interest types and math levels are estimates.

| Major | Field | Interest types | Math level |
| --- | --- | --- | --- |
| Interdisciplinary Studies | Humanities & Languages | IA | 1, Light |
| Education (General) | Education & Public Service | SI | 1, Light |
| Music (General) | Arts, Design & Media | AS | 1, Light |
| Digital Media | Arts, Design & Media | AE | 1, Light |
| Social Sciences (General) | Social Sciences | IS | 1, Light |
| Parks & Recreation Management | Business & Management | ES | 1, Light |
| Engineering (General) | Engineering & Technology | RI | 3, Heavy |
| Middle School Education | Education & Public Service | SI | 1, Light |
| Occupational Safety & Health | Engineering & Technology | IC | 2, Moderate |
| Homeland Security | Education & Public Service | EC | 1, Light |
| Aviation Management | Engineering & Technology | EC | 1, Light |

**Descriptions:** Richard approved the test description and the longer description for all 290 majors on Dec 23, 2026. They’re in the [major descriptions sheet](major-descriptions.csv).

## Small majors that stay

**30 majors had fewer than 100 graduates.** They stay because they can spark curiosity: African Studies, Asian American Studies, Cardiovascular Technology, Climate Science, Comedy Writing & Performance, Dairy Science, Digital Humanities, Disability Studies, Energy Engineering, Ethnomusicology, Fermentation Science, Geophysics, Hydrology, Italian, Jewelry & Metalsmithing, Korean, Marine & Coastal Management, Medieval Studies, Middle Eastern Studies, Museum Studies, Paleontology, Planetary Science, Plant Pathology, Portuguese, Professional Golf Management, Prosthetics & Orthotics, Rangeland Ecology, Toxicology, Turfgrass Management and Urban Agriculture.

**13 majors have no graduates in the federal data.** A college offers each one as a degree or a named track, checked Dec 23, 2026. Their pages show no banner figures, and each needs “Usually offered within” filled in.

| Major | One place that offers it |
| --- | --- |
| Sports Analytics | [Syracuse University](https://www.syracuse.edu/academics/programs/sport-analytics/) |
| Motorsport Engineering | [Purdue University in Indianapolis](https://engineering.purdue.edu/MSPE/About) |
| Theme Park & Attraction Management | [University of Central Florida](https://www.ucf.edu/degree/theme-park-and-attraction-management-bs/) |
| Esports Management | [Stockton University](https://www.stockton.edu/business/esports-management.html) |
| Behavioral Economics | [Carnegie Mellon University](https://www.cmu.edu/dietrich/sds/undergraduate/behavioral-economics/index.html) |
| Comics & Sequential Art | [Savannah College of Art and Design](https://www.topuniversities.com/node/3783953) |
| Visual Effects | [Savannah College of Art and Design](https://topuniversities.com/universities/savannah-college-art-design/undergrad/visual-effects-bfa) |
| Toy Design | [Otis College of Art and Design](https://otis.edu/toy-design) |
| Game Art | [Rocky Mountain College of Art + Design](https://www.rmcad.edu/academics/program/on-campus/game-art/) |
| Creative Advertising | [Michigan State University](https://comartsci.msu.edu/academics/academic-departments/advertising-public-relations/undergraduate/bachelor-arts-creative) |
| Child Life | [East Carolina University](https://chhs.ecu.edu/hdfs/bs-child-life/) |
| Bakery Science & Management | [Kansas State University](https://grains.ksu.edu/academics/bakesci/) |
| Wildland Fire Management | [Cal Poly Humboldt](https://humboldt.edu/academics/programs/applied-fire-science-management), as Applied Fire Science & Management |

## Large codes with no major of their own

Each of these 16 codes points to the closest major instead.

| Federal code | Closest major |
| --- | --- |
| 52.9999 Business, Other | Business Administration |
| 38.0207 Talmudic Studies | Jewish Studies |
| 13.0607 Learning Sciences | Education (General) |
| 13.9999 Education, Other | Education (General) |
| 50.0102 Digital Arts | Digital Media |
| 13.1206 Teacher Education, Multiple Levels | Secondary Education |
| 30.2701 Human Biology | Biology |
| 01.0000 Agriculture, General | Agronomy & Crop Science |
| 30.1701 Behavioral Sciences | Psychology |
| 19.0101 Family and Consumer Sciences, General | Human Development & Family Studies |
| 50.0101 Visual and Performing Arts, General | Studio Art |
| 16.0101 Foreign Languages, General | The language the student wants to study |
| 15.0000 Engineering Technologies, General | Mechanical Engineering Technology |
| 45.9999 Social Sciences, Other | Social Sciences (General) |
| 50.0499 Design and Applied Arts, Other | Graphic Design |
| 15.0612 Industrial Technology | Manufacturing Engineering |

**Athletic Training** stays off the list. Colleges still awarded 697 bachelor’s degrees in 2023–24, but those programs are being phased out.

## Interest type changes to apply

Richard approved these on Dec 23, 2026. Apply them when the final list is built.

| Major | Was | Now |
| --- | --- | --- |
| Computer Science | IR | IC |
| Software Engineering | IR | IC |
| Cybersecurity | IR | IC |
| Artificial Intelligence | IR | IC |
| Graphic Design | AE | AC |
| Health Care Administration | ES | EC |
| Human Resource Management | SE | EC |
| Human Services | SE | SC |
| Horticulture | RA | RI |

Management was also on this list, but it has merged into Business Administration, which is already EC.

**Cognitive Science stays IR.** Richard approved this on Dec 23, 2026. The major covers psychology, linguistics and philosophy as well as computing, and its closest neighbor, Neuroscience, is also IR.

## Data used

- **Source:** IPEDS bachelor’s completions for 2023–24, first majors only, from the [Urban Institute Education Data Portal](https://educationdata.urban.org), pulled Dec 22, 2026.
- **Size:** 1,974,834 degrees across 1,155 federal codes.
- **Check:** Geology comes out at 3,683 graduates and 352 colleges, matching the product spec.

* **Code names:** `CIPCode2020.csv` from nces.ed.gov, downloaded Dec 23, 2026.

**Still to do:**

1. Check every major’s federal codes. The first match was a judgment call.

The canvases still say “283 majors”. That’s sample content, so it stays as is.

# 13. Character limits

One list covers the whole app, with an entry for each field in each place. It’s saved in `data/character-limits.json`. Writers and the guide drafter follow one number per field: the tightest limit among its places. Claude Code measured the rest in the real app, and Richard approved them on Dec 30, 2026.

## Limits decided before the build

| Field | Place | Device | Limit | If it’s too long |
| --- | --- | --- | --- | --- |
| **Major name** | Test lens | Both | None. The design fits the longest name, 55 today. | Wraps |
| **Major name** | Breadcrumb | Phone | None | Cut off, the one exception |
| **Test description** | Test lens | Both | 50 | Fails the check |
| **Longer description** | Browse, map panel, under-construction banner | Both | 85 | Fails the check |
| **Quote** | What it’s like | Both | 120 | Fails the check |
| **Feedback comment** | Feedback form | Both | 1,500 | The box stops accepting text |
| **Tester code** | Feedback form | Both | 24 | The box stops accepting text |

**Fewest and most:** two to five jobs, five sliders, three steps before your first job.

## What the full list records

| Column | What it holds |
| --- | --- |
| **Type and field** | Such as “Major, longer description” |
| **Place** | Such as “Browse list” |
| **Device** | Desktop or phone |
| **Limit** | The most characters allowed, counting spaces |
| **Lines** | How many lines fit |
| **Fewest and most** | For fields that repeat |
| **Longest real example** | The text used to test the limit |
| **If it’s too long** | Fails the check, wraps or gets cut off |
| **What sets the limit** | Such as “the 170px phone lens” |
| **Status and source** | Decided, proposed or open |

## Rules for setting limits

1. **Names never get a limit.** The design has to fit the longest one.
2. **Measure, don’t guess.** Put long text into the real Carotte components at phone and desktop sizes, then record what fits.
3. **Test the hard cases:** the longest major name, text enlarged to 200%, and figures at their widest.
4. **Built sentences** are measured with the longest text that could fill them in.
5. **Leave 30% extra for translation** only in the tight spots: lens badges, two-step buttons and the phone footer.
6. **Too long means rewrite.** Text is never cut off automatically, apart from the phone breadcrumb.

## Who uses it

- **Richard** approves every limit.
- **The guide drafter** checks its own draft before anyone reviews it.
- **The build** stops if any text is over.
- **Carotte** links to the table and doesn’t repeat the numbers.

**Decided:** every limit, on Dec 30, 2026. The full list is only in `character-limits.json`, so no document repeats it. “Questions to ask” isn’t built yet, so its limit comes later.
