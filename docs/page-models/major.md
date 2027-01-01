<!-- Copied from “Major Eye Test: page models” on Dec 25, 2026. “The canvases” are the images in design/, and links point to files in this repo. “Page N” means the file with that number in README.md. -->

# 8. Major

**Status:** approved Dec 23, 2026 · **Canvas:** [Major](../../design/major/)

## 1. Purpose, address and ways in

- **Purpose:** help a student explore one major, careers included.
- **Address:** `/majors/<id>`. The ID is readable, such as `/majors/geology`. A major under construction uses the same page and address.
- **Ways in:** Browse majors, Test result, My results, another major’s map, “usually offered within” links, a shared link or a search engine.
- **Switched-off majors** (“In the test: No”) keep their page, so old links work.

## 2. Parts, in order

### Finished guide

| # | Part | Carotte component | Where the content comes from | When it shows |
| --- | --- | --- | --- | --- |
| 1 | Header, breadcrumb | GlobalHeader, Breadcrumb | Shared parts | Always |
| 2 | Banner | MajorBanner | Major: name, banner figures. Guide: tagline. Photo: major’s, or its field’s | Always. A missing figure closes up. |
| 3 | Section menu | SectionNav | Page text | Always |
|  | **What it’s like** |  |  |  |
| 4 | Overview | Text | Guide: overview | Always |
| 5 | Quote | PullQuote | Quote: major’s, or its field’s | If there is one |
| 6 | Video | VideoFrame | Guide: video | If there is one. It loads only when the student presses Play. |
| 7 | Quick facts | QuickFacts | Guide: first-year courses, first “love it” line. Job: names | Only without a video |
| 8 | The vibe | TagCard, Spectrum | Guide: tags, sliders. Slider pair: end labels | Always |
| 9 | A day in the life | DayTimeline | Guide: day in the life | Always |
|  | **Who it fits** |  |  |  |
| 10 | Answer line | Text, Button | Worked out from saved tests and Major: interest types | Always |
| 11 | Interest bars | FitBars | Guide: interest scores. Interest type: names, definitions | Always |
| 12 | Interest map | InterestMap | Guide: interest scores. Saved tests | Always. The student’s shape needs a test. |
| 13 | Love it, think twice | FitList | Guide: both lists | Always |
|  | **Careers** |  |  |  |
| 14 | Career outlook | KeyFigures | Outcome group | Heading always. Each figure if published. Without any, it goes straight to Common career paths. |
| 15 | Common career paths | CareerPaths, SalaryRange | Job: every student-facing field. Guide: line about the job. All jobs: comparison | Always |
| 16 | Will AI take my job? | AIExposureTable | App text: set answer. Guide: what AI changes. Job: growth, AI rating | If at least one job has a rating |
| 17 | Will I get hired? | StatCallout | Outcome group: unemployment. All recent graduates | If there’s a figure |
| 18 | Before your first job | Pathway | Guide: three steps | Always |
| 19 | Share band | ShareBand | Page text, App text | Always |
|  | **Get ready** |  |  |  |
| 20 | How you get in | GetReadyHero | Guide: how you get in, where to check, what to do, what colleges look for | Always |
| 21 | Pathway and tips | SegmentedControl, Pathway | Guide: pathway steps, tips, first-year courses | Always |
| 22 | Where to apply | SchoolList, college map | College, college-major links | Always |
|  | **Keep exploring** |  |  |  |
| 23 | More majors to explore | MajorMap | Major, plus Guide: hand-picked majors | Always |
| 24 | Sources | SourceList | Every source used on the page, then photo credits | Always, and open |
| 25 | Feedback bar, footer | FeedbackBar | Shared parts | Always |

### Under construction

Header and breadcrumb, banner, the under-construction message (InlineMessage), Where to apply, More majors to explore, Sources, feedback bar and footer. There’s no section menu. The banner uses Major: longer description as its tagline.

## 3. Text only on this page

Page 1 explains the Mark column. Curly brackets are filled from data.

### Banner, menu and message

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **factColleges** | Colleges offering it | Figure exists |  |
| **factGraduates** | Graduates per year | Figure exists |  |
| **factGrowth** | Growth since {year} | Figure exists |  |
| **steady** | Steady | Growth within 2% either way |  |
| **underConstruction** | This guide is under construction. | No published guide |  |
| **menuLike** | What it’s like | Always |  |
| **menuReady** | Get ready | Always |  |
| **menuExplore** | Keep exploring | Screen readers only |  |

### What it’s like

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **likeTitle** | What it’s like to major in {major} | Always |  |
| **studyFirst** | What you’ll study first | No video |  |
| **typicalCourses** | Typical first-year courses: {courses}. Yours may differ. | Quick fact, and last high school step | Changed |
| **jobsCard** | Jobs it can lead to | No video | Changed |
| **vibeTitle** | The vibe | Always |  |
| **vibeIntro** | What it feels like to study it, and to do it for a living. | Always |  |
| **inCollege** | In college | Always |  |
| **atWork** | At work | Always |  |
| **sliderNote** | These positions are our estimates, not survey data. | Always | Changed |
| **dayTitle** | A day in the life | Always |  |
| **dayNote** | An example day, not one student’s real schedule. | Always | Changed |

### Who it fits

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **fitTitle** | Is {major} a good fit for you? | Always |  |
| **shareTwo** | You share two of your top types with {major}: {types}. Worth a closer look. | Both types match | Changed |
| **shareOne** | You share one of your top types with {major}: {types}. | One matches | New |
| **shareNone** | You don’t share a top type with {major}. That doesn’t rule it out. | None match | New |
| **noTest** | Take the test to see how your interests line up. | No saved test |  |
| **fitIntro** | How this major lines up with the six interest types that many career counselors use. These scores are our estimates. | Always |  |
| **typesQuestion** | What are interest types? | Always |  |
| **alignTitle** | Alignment with your interests | Always |  |
| **yourCode** | Your current interest code is {code}: {types}. This major leans {majorTypes}. | Has a test | Changed |
| **shapeNoTest** | This is the shape for {major}. Take the test to find yours. | No saved test | Changed |
| **seeCode** | See your interest code in My results | Has a test |  |

### Careers: outlook

Figure cards show the percent, such as 72%. Sentences use the amount words.

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **careersTitle** | Career outlook | Always |  |
| **headlineJobs** | {amount} recent {group} graduates have jobs that need a college degree. | Figure is 5% or more |  |
| **headlineDegree** | {amount} adults with a degree in {group} also have a graduate degree. | Figure is 5% or more | Changed |
| **amountTen** | about {number} in 10 | 5–44% |  |
| **amountNearlyHalf** | nearly half of | 45–49% |  |
| **amountHalf** | half of | 50% |  |
| **amountMoreThanHalf** | more than half of | 51–59% |  |
| **amountMost** | most | 60% or more |  |
| **figurePay** | typical pay for {group} graduates, {number} years after graduating · **One:** typical pay for {group} graduates, 1 year after graduating | Figure exists | Changed |
| **figureJobs** | of recent {group} graduates have a job that needs a college degree | Figure exists | Changed |
| **figureDegree** | of adults with a degree in {group} also have a graduate degree | Figure exists | Changed |
| **figureNote** | Pay covers working graduates who received federal student aid. It’s what they earned, not what you’ll earn. | Pay figure exists | Changed |
| **agesRecent** | Recent graduates are ages {recent}. | The figure for jobs that need a college degree exists | New |
| **agesAdults** | Adults are ages {adults}. | The figure for graduate degrees exists | New |

### Careers: career paths

Growth is a whole percent everywhere on the page.

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **pathsTitle** | Common career paths | Always |  |
| **pathsIntro** | Common paths after a degree in {major}. Select one to see pay, how to get started and who hires. | Always | Changed |
| **toStart** | To start | Always |  |
| **license** | License | Always |  |
| **growth** | Growth | Always |  |
| **growthValue** | {growth}, {compared} | Always |  |
| **growthAbove** | above average | Above all U.S. jobs |  |
| **growthAbout** | about average | Same rounded number |  |
| **growthBelow** | below average | Below all U.S. jobs |  |
| **openings** | Openings | Always |  |
| **openingsValue** | {number} a year | Always |  |
| **jobsToday** | Jobs today | Always |  |
| **aiValue** | {level}, compared with other jobs | Job has a rating |  |
| **notRated** | Not rated | No rating |  |
| **payOver** | More than {pay} | Above the government’s cap |  |
| **employeesOnly** | Pay covers employees only, not people who work for themselves. | Mostly self-employed job | New |
| **groupNote** | Pay, growth and the AI rating are for a wider group of jobs that includes this one. No pay range or employers are published for this job alone. | Job has figures only as part of a wider group | New |
| **otherJobs** | A degree in {major} can lead to other jobs too. | Always | Changed |
| **payNote** | Pay is from {year} and covers everyone in each job, at all ages and experience levels. Growth and openings are for {years}. | Always | Changed |
| **photoCredits** | Photos on Unsplash: {names} | Job photos exist (after testers) |  |

### Careers: AI, getting hired and sharing

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **aiTitle** | Will AI take my job? | A job has a rating |  |
| **ratingNote** | The AI rating compares jobs with each other. It isn’t a forecast that jobs will disappear. | With the table |  |
| **artNote** | These ratings mostly leave out tools that make images and video. | An art or design job is listed | New |
| **aiLow** | AI can help with a little of this work | Low | New |
| **aiModerate** | AI can help with some of this work | Moderate | New |
| **aiHigh** | AI can help with a lot of this work | High |  |
| **aiVeryHigh** | AI can help with more of this work than with most jobs | Very high |  |
| **hiredTitle** | Will I get hired when I graduate? | Unemployment figure exists |  |
| **hiredAnswer** | Recent {group} graduates find jobs {ease}. | Same |  |
| **easeSame** | about as easily as most | Within half a point |  |
| **easeMore** | more easily than most | Lower unemployment |  |
| **easeLess** | less easily than most | Higher unemployment |  |
| **hiredStat** | of recent {group} graduates are unemployed, compared with {all} of all recent graduates. | Same |  |
| **earlySignal** | In jobs where AI can do more of the work, fewer young workers are being hired. Researchers call this an early signal, not proof. | Same |  |
| **stepsTitle** | What to do before your first job | Always |  |
| **shareText** | Talk it over with a family member, a counselor or someone else you trust. | Always |  |
| **linkCopied** | Link copied. | After copying | New |
| **linkFailed** | We couldn’t copy the link. Copy it from your browser’s address bar. | Copy fails | New |
| **checked** | Checked {date}. This is changing fast. | Always |  |

### Get ready

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **pathTitle** | Pathway into {major} | Always |  |
| **pathHighSchool** | Steps from 9th grade into your first year of college. | High school route |  |
| **pathTransfer** | Steps from community college through transfer. | Community college route |  |
| **routeLabel** | Choose your route | Screen readers only | New |
| **grades9And10** | 9th–10th grade | High school route |  |
| **grade11** | 11th grade | High school route |  |
| **grade12** | 12th grade | High school route |  |
| **firstYear** | First year of college | High school route |  |
| **collegeStarts** | College starts | High school route |  |
| **atCollege** | At community college | Community college route |  |
| **beforeTransfer** | Before you transfer | Community college route |  |
| **afterTransfer** | After you transfer | Community college route |  |
| **youTransfer** | You transfer | Community college route |  |
| **tipsTitle** | If your high school or college doesn’t offer it | Always |  |

### Where to apply

**Sort order:** highest admission rate puts open admission at the top and unpublished rates and colleges with too few applicants last.

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **applyTitle** | Where to apply | Always |  |
| **applyIntro** | {number} colleges awarded bachelor’s degrees in {major} in {year}. **One:** 1 college awarded bachelor’s degrees in {major} in {year}. | Has colleges |  |
| **sorted** | Sorted by {sort}. This isn’t a quality ranking. | Has colleges |  |
| **sortGraduates** | Most graduates in this major | Default sort |  |
| **byGraduates** | graduates | Default sort |  |
| **sortRate** | Highest admission rate | Sort menu | New |
| **byRate** | admission rate | Sort menu | New |
| **sortName** | A to Z | Sort menu | New |
| **byName** | name | Sort menu | New |
| **sortNear** | Nearest to you | Near me is on | New |
| **byNear** | distance from you | Near me is on | New |
| **nearNote** | Your location never leaves your device. | Near me is on | New |
| **allStates** | All states | Default |  |
| **filterType** | Type of college | More filters | New |
| **filterSize** | Size | More filters | New |
| **showAll** | Show all {number} colleges | More than five |  |
| **showFewer** | Show fewer colleges | List is open | New |
| **matchCount** | {number} colleges match. **One:** 1 college matches. | Screen readers, after filtering | New |
| **noMatch** | No colleges match. Try another state or clear the filters. | Nothing matches | New |
| **withheld** | Withheld | Count is hidden | New |
| **withheldNote** | “Withheld” means the count is too small for the government to publish. | One is in the list | New |
| **openAdmission** | Open admission | No rate, open admission |  |
| **noRate** | Admission rate not published | No rate, any other college |  |
| **tooFewApplicants** | Too few applicants to show a rate | Fewer than 20 first-year applicants, no open admission | New |
| **closed** | No longer open | College has closed |  |
| **public** | Public | College type |  |
| **nonprofit** | Private nonprofit | College type |  |
| **forProfit** | Private for-profit | College type |  |
| **sizeUnder1000** | under 1,000 students | Size | New |
| **size1000** | 1,000–4,999 students | Size |  |
| **size5000** | 5,000–9,999 students | Size | New |
| **size10000** | 10,000–19,999 students | Size |  |
| **size20000** | 20,000+ students | Size |  |
| **mapLabel** | Map of colleges offering {major}, with the top five numbered. The list has the same colleges. | Screen readers only | Changed |
| **mapKey** | Bigger dot, more graduates | Has a map |  |
| **offMap** | Not on the map: {number} colleges in Puerto Rico or other territories. They’re in the full list. **One:** Not on the map: 1 college in Puerto Rico or other territories. It’s in the full list. | Territory colleges exist |  |
| **noCode** | The government doesn’t count {major} separately, so we can’t list colleges. It’s usually offered within: | No federal code | New |
| **noReports** | No colleges reported bachelor’s degrees in {major} in {year}. It’s usually offered within: | Has a code, no colleges | New |
| **loading** | Loading the college list… | Takes more than a moment | New |
| **loadFailed** | We couldn’t load the college list. Check your connection and try again. | Loading fails | New |
| **nearFailed** | We couldn’t get your location. Check your browser’s location setting or sort another way. | Location refused or fails | New |

### Keep exploring

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **exploreTitle** | More majors to explore | Always |  |
| **exploreIntro** | Select any major to see how it relates to {major}, and center the map on it to keep exploring. | Always |  |
| **exploreRings** | Closest relatives sit on the inner ring; the outer ring is one step further out. | Desktop only |  |
| **sameField** | Same field: {field} | Reason in panel |  |
| **sameTypes** | Same interest types: {types} · **One:** Same interest type: {types} | Reason in panel |  |
| **sameSubjects** | Similar subjects | Reason in panel | Changed |
| **sameMath** | Both heavy on math | Reason in panel |  |
| **mathLight** | Light | Desktop panel |  |
| **mathModerate** | Moderate | Desktop panel |  |
| **mathHeavy** | Heavy | Desktop panel |  |
| **noDate** | no date | Source has no date | New |

### Printed summary only

| ID | Exact text | Mark |
| --- | --- | --- |
| **printJob** | Job | New |
| **printGrowth** | Growth by {year} | New |
| **printHourly** | {pay} an hour | New |
| **printSources** | Job figures come from {jobs}. College figures come from {colleges}. | New |
| **printFoot** | Checked {date}. Full guide and all sources: {address} | New |

## 4. App text

**Already there:** the banner, video, fit, interest map, salary, careers, AI, share, Get ready, schools, map and sources groups, the set AI answers and the degree names.

**To add or change (page 12):** Take the test, Try again, Clear filters, Who it fits, Careers, High school, Community college, `interest.typesIntro`, and the pay, fit, interest map, AI and related-majors labels.

## 5. States

| State | What causes it | What changes | On the canvas? |
| --- | --- | --- | --- |
| **No test yet** | No saved tests | `noTest` with a button, `shapeNoTest`, no “you” badges and no student shape | Yes |
| **One or two tests** | Saved tests | Uses the latest test. My results shows that code on its test card, so the link works. | One test |
| **Three or more tests** | Saved tests | Uses the combined code | No |
| **Toss-up third letter** | One more pick for the next type would have caught the third letter | Counts as one of the student’s top types | No |
| **With a video** | The guide has one | The video shows in place of the quick-fact cards | Yes |
| **No video** | Optional field empty | Three quick-fact cards | Yes |
| **No quote or photo for the major** | Optional field empty | The field’s quote, or nothing. The field’s photo. | No |
| **No banner figures** | No code, or no colleges | Figures hidden | No |
| **An outcome figure is missing** | Not published | Its card and sentence are hidden, and the remaining parts fill the space. If only “Will I get hired?” is hidden, the card beside it takes the full width. | No |
| **Every outcome figure is missing** | No outcome groups | Career outlook keeps its heading and goes straight to Common career paths. Will I get hired? is hidden, and the card beside it takes the full width. | No |
| **Job: no pay range** | Not published | App text: `salary.noRange` | In Carotte |
| **Job: no employers listed** | Not published | Who hires is hidden | No |
| **Job: only in a wider group** | BLS has no figures for this job alone | The group’s typical pay, growth and AI rating, with `salary.noRange`, no Who hires, and `groupNote` | No |
| **Some jobs not rated** | No AI rating | “Not rated”. The answer uses the rated jobs. | No |
| **No jobs rated** | No AI ratings | Will AI take my job? is hidden | No |
| **AI text out of date** | New data changed the set answer | Guide: what AI changes is hidden until it’s rewritten | No |
| **Route** | High school or Community college | Changes what to do, the pathway and the tips. Colleges look for changes only if there’s a transfer list. High school is the default, and the browser remembers. | Yes |
| **College list** | Loading, failed, no matches, location refused | The messages in part 3 | No |
| **Five or fewer colleges** | Small major | No Show all button | No |
| **No colleges** | No code, or none reported | `noCode` or `noReports`, with links. No list or map. | No |
| **Major selected on the map** | Student selects one | The panel shows how it relates, with two buttons | Prototype |
| **Map legend open** | The map’s legend button | The legend opens over a corner of the map | Yes |
| **Interest types explained** | What are interest types? | The six descriptions open under the intro. Another press closes them. | Yes |
| **Another career path opened** | Choosing another job’s tab | The panel changes to that job | Yes |
| **Sources collapsed** | Pressing the Sources heading | The list folds away, and the count stays beside the heading | Yes |
| **Under construction** | No published guide | See part 2 | Yes |
| **Switched-off major** | “In the test: No” | Nothing changes, so old links work | No |
| **JavaScript off** | Browser setting | Everything that can be read shows: the whole guide, every job one after another, both routes and the full college list. Both maps, sorting and filters, Copy link, Print and the lines about the student’s own code are hidden. No message. | No |

## 6. Phones

- The breadcrumb drops the field and can cut the major’s name short.
- The section menu and career tabs scroll sideways.
- Pathways and the day turn vertical. The AI table stacks each row.
- The map shows only the inner ring, and its panel drops interest types and math. `exploreRings` is hidden.
- The banner photo is inset with rounded corners, as on the canvas.

## 7. Links and buttons

All links open in the same tab. Header, breadcrumb and feedback links are on page 2.

| Label | What it does |
| --- | --- |
| Section menu | Jumps to `#what-its-like`, `#who-it-fits`, `#careers` or `#get-ready` |
| Photographer, and Unsplash | The photographer’s profile, and the photo’s Unsplash page |
| Quote source, source titles | The source’s own page |
| Numbered source markers | That entry in Sources, which opens if it’s folded |
| Take the test | Home, `/` |
| What are interest types? | Opens the explanation in place |
| See your interest code in My results | /my-results |
| Career tabs | Switch the panel in place |
| Copy link | Copies this page’s address, without a section |
| Print a summary | Opens the print window (part 9) |
| High school, Community college | Switches the route in place |
| College name | The college’s website. Plain text if it’s closed or has no website. |
| Near me, Sort by, State, More filters | Update the list and map in place |
| Show all, Show fewer | Opens or closes the full list. Show fewer scrolls back to the end of the short list. |
| Usually offered within | That major’s page |
| Center the map here, Reset | Redraws the map in place |
| Read the guide, See this major | The selected major’s page |

## 8. Title, link preview, headings and screen readers

- **Page title:** {major} | Major Eye Test
- **Link preview title:** the same
- **Link preview description:** the tagline, or the longer description while under construction
- **Link preview picture:** the eye chart, as on every page

**Headings**

- **H1:** the major’s name
- **H2:** What it’s like to major in…, Is … a good fit for you?, Career outlook, Get ready for…, More majors to explore, Sources
- **H3:** the parts inside each section, including Where to apply
- **Under construction:** Where to apply becomes an H2, because Get ready isn’t there

**Screen readers**

- Each section is named after its menu label. The last one is “Keep exploring”.
- The banner photo has an empty description, because it’s decorative.
- “Link copied”, filter results and errors are read aloud when they appear.

## 9. Print

**The Print button** prints a summary, in this order. “Typical pay” in its table is `salary.keyMedian`. Hourly pay uses `printHourly`.

1. Name, tagline and banner figures
2. Overview
3. The first three “love it” and “think twice” lines
4. A table of jobs with typical pay, growth and how much AI can do
5. The AI answer and its next sentence
6. How you get in, where to check, and what to do on the chosen route
7. Sources line, checked date and address

It leaves out the student’s interest code, so it’s safe to hand to anyone. It’s on US Letter paper, black on white, in the style of the printed Test result, with text no smaller than 11 point. If it runs over, show two “love it” and two “think twice” lines. If it still runs over, show all three of each and continue on a second page, with sections kept whole.

**The browser’s own Print** prints the full page, without the pinned bars. It leaves out the college map until the country has loaded. Pages under construction have no Print button.

## 10. Gaps

**Carotte needs**

Fixed in Carotte, Dec 24, 2026.

- **Pay bar:** hourly pay and “More than”.
- **Career panel:** source markers, a place for the guide’s own line about a job, and no gray box without a photo.
- **Video:** it shows “\[Video still\]” and “\[length\]”, which we don’t store. It has to load only on Play.
- **College list:** working sort and filter menus, room for “Open admission”, “Too few applicants to show a rate”, “Withheld” and “No longer open”, and a version of “graduates in this major” for one.
- **Related-majors map:** the lowercase name inside sentences, and a smaller heading level.
- **Banner credit:** a link on “Unsplash”.
- **Get ready answer:** a source marker.
- **AI table:** a “Not rated” row.
- **Sources:** room for photo credits without numbers.
- **Bars and sliders:** screen readers hear percentages, but the estimates have only five steps.

**Tight spots to measure**

- “How much AI can do” as a label in the career panel
- The three outcome labels with a long group name
- TESOL in the main headings on a phone

**Sources on file (Dec 31):** `earlySignal` and `artNote`. `fitIntro` shows a source number for the [O\*NET report on vocational interests](https://www.onetcenter.org/dl_files/Voc_Interests.pdf).

**Settled Dec 24:** the scoring rules are in the [product spec](../spec.md), under Test rules.
