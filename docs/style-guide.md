<!-- Copied from “Major Eye Test: writing style guide” on Dec 25, 2026. “The canvases” are the images in design/, and links point to files in this repo. -->

# Major Eye Test: writing style guide

Dec 22, 2026 · @Richard Thomchick

We write for high school and community college students equally: plainly, honestly and without pressure. If you remember only six rules, use these.

1. **Write for both groups.** Each line should be true for a 16-year-old in high school and a 35-year-old at a community college.
2. **Say the point first,** in words an 8th grader can read.
3. **Give every fact a source.** Don’t soften it or drop it because it’s uncomfortable.
4. **Describe the group, not the reader’s future.** Never say which major is best or right for someone.
5. **Describe the work, not the kind of person who belongs.**
6. **Use one name for one thing,** from the word list in section 11.

## Find what you need

| Page | Use it to |
| --- | --- |
| 2. Our readers | Check who you’re writing for and what not to assume |
| 3. Voice and tone | Match the tone to the moment |
| 4. Plain language | Check reading level, length and college terms |
| 5. Honest writing | Write about pay, AI, jobs, getting in and test results |
| 6. Facts and sources | Choose a source, or settle a disagreement between two |
| 7. Inclusive language | Describe people without judging or ranking |
| 8. Interface wording | Write buttons, links, errors and screen reader text |
| 9. Guide wording | Write each part of a major guide |
| 10. Grammar and format | Check capitals, punctuation, numbers and dates |
| 11. Word list | Look up the right name or word |
| 12. Review checklist | Review a draft |

## 1. How to use this guide

This guide sets how we write everything in Major Eye Test: buttons, messages, results, How it works and every major guide.

**Status:** every rule here is decided. Where a rule names no source, Richard approved it on Dec 22, 2026. Rules decided earlier name their source.

### Who uses it

- **Writers and reviewers** use it to write and to check each other’s work.
- **Claude** uses it to draft guides. A named person reviews every guide before students see it. *Source: product spec, Dec 20*

### Only reviewed text reaches students

Students see only text that was written and reviewed ahead of time. If live AI features are turned on later, their text follows this guide too. *Live AI is off by default: product spec, Dec 22*

### Which document wins

| Question | Document |
| --- | --- |
| How should this be worded? | This guide |
| What exactly does this button or message say? | Page canvases for now, then the page models (not written yet). Text the canvases don’t show, such as error messages, is in the [product spec](spec.md). |
| What fields does it have, and how long can it be? | [Content models](content-models.md) |
| How does the build check those rules? | Schema (written from the finished content models) |
| Which content goes on each page? | Page models (not written yet) |
| What data do we use, and how does the app behave? | [Product spec](spec.md) |
| How does it look? | Page canvases and [Carotte](../packages/carotte/README.md) |

- **Shared lists:** the ten fields and six interest types are in the [content models](content-models.md).

### What it doesn’t cover

Content types, fields, character limits, where content appears and what shows when content is missing. Those are in the [content models](content-models.md).

### When an approved line breaks a rule

The line stays until Richard approves a replacement. If he already considered the same objection and kept the line, don’t raise it again.

### When no rule fits

1. Choose the wording that’s clearest to a student reading it for the first time.
2. Flag it, so we can add a rule.

### About the examples

Examples are made up unless marked “in the app”. They show wording, not facts. Never copy a fact, number or quote from an example into a guide. Curly brackets, such as {median pay}, mark figures filled in from data.

## Backlog

One idea is saved for later: a short note beside the AI answer that says “This is our answer, based on government job forecasts and AI ratings.” *Tabled by Richard, Dec 22*

# 2. Our readers

We write for two groups equally: high school students and community college students.

|  | High school students | Community college students |
| --- | --- | --- |
| **Who they are** | 14 and up, early in planning for college | Any age. They may be working, raising a family or coming back to college. |
| **What they may know** | Their classes and what they enjoy. They may not know college terms. | How college works day to day. Some have finished college courses and plan to transfer. |
| **What they may worry about** | Choosing wrong, getting in and whether AI will affect their job | Losing credits, time and cost, and whether the major leads to work |
| **What they need from us** | What a major is really like and how to prepare | How to get from where they are now to the degree |

The worry about AI comes from our research. The other worries, and what each group may know, are working assumptions to check in the tester round.

**Who else reads it:** parents and counselors read results and How it works. Write to the student anyway.

## What not to assume

Don’t assume the reader:

- is in high school or is a teenager
- lives with their parents, or has someone at home who can guide them
- is starting college for the first time
- has already decided to go to college
- has money for travel, test prep or unpaid work
- has a car, a quiet place to study or free time after class
- went to a high school that offers advanced classes

## One version or two?

Write one version that’s true for both groups. Split it only when the steps are different, such as applying from high school or transferring. If a line fits only one group, name that group or put it on that group’s route.

**The check:** would this be true for a 16-year-old in high school and a 35-year-old at a community college?

|  | Example |
| --- | --- |
| **Good** | “Ask your counselor which math class to take next.” |
| **Weak** | “Ask your parents to help you pick next year’s classes.” |
| **Why** | The weak line assumes parents can help and that the reader plans by school year. Both groups can have a counselor. |

**Words to check:** “after high school”, “your parents”, “when you get to college” and “your first job”. Use them only when they’re true for everyone reading that line.

# 3. Voice and tone

Our voice never changes: we talk to one student, as “you”, and we’re plain, brief and low-pressure. *Source: Carotte* Think of a friendly counselor who knows the facts, answers the question and doesn’t push.

## Tone changes with the moment

| Where | Tone | Good | Weak |
| --- | --- | --- | --- |
| **Game** | Light and quick | “Not sure? Go with the one you’d read about first.” | “Think carefully. Your answer affects your results.” |
| **Results** | Curious, never final | “You picked health majors most often. See what they’re like.” | “Your future is in health care!” |
| **Guides** | Clear and factual | “Nursing students spend part of the week with patients.” | “Get ready for an amazing journey in nursing.” |
| **Errors** | Calm: what happened, then what to do | “We couldn’t load this page. Check your connection and try again.” | “Oops! Something went wrong.” |
| **Serious topics** | Direct and steady | “Some programs turn away students who meet the minimum grades.” | “Don’t worry, you’ve got this!” |

## Serious topics

These are money, debt, not getting in, losing credits, jobs that may shrink and upsetting parts of the work.

1. Say the hard part first, in one plain sentence.
2. Add what the student can do about it, if there is something.
3. Don’t joke, cheer or use the eye-exam idea.

## The eye-exam idea

- Use it lightly, then say the real thing in ordinary words. *Source: Carotte*
- Use it on Home, in the test, on results and in How it works. Leave it out of guides, errors and serious topics.

|  | Example |
| --- | --- |
| **Good** | “An eye exam asks ‘Better with A, or B?’ This does the same with college majors.” |
| **Weak** | “Your prescription is 20/20! Time to frame your future.” |
| **Why** | The good line explains the game. The weak one is only a joke. |

## What we don’t do

- Use emoji. *Source: Carotte*
- Use exclamation points, except in a thank-you, such as “Thanks for the feedback!”
- Use slang or try to sound like a teenager.
- Use hype words, such as “amazing”, “exciting”, “dream job” and “passion”.
- Scare or rush people, such as “Don’t miss out”.

# 4. Plain language

Write so a tired reader on a phone gets it the first time.

## Reading level

| Text | Target |
| --- | --- |
| Interface, results and How it works | 6th grade or below |
| Guides, checked one section at a time | 8th grade or below |
| One-line major descriptions | 9th grade. *Source: Carotte* |

- **How to check:** use the Flesch-Kincaid grade level, a standard score that many writing tools include. Leave out major names, job titles and terms we’ve explained.
- **The score is a check, not the goal.** Don’t chop up a clear sentence just to lower it.

## Length

- **Sentences:** under 25 words, with one idea each. Aim for about 15. *Source for Careers: copy pass, Dec 18. It now applies everywhere.*
- **Paragraphs:** up to three sentences in guides and two in the interface.

## Word choice

- Start with the point, then explain.
- Use the everyday word: “use”, not “utilize”. “About”, not “approximately”.
- Say who does what: “Colleges check your grades”, not “Grades are reviewed”.
- Explain a term the first time it appears on a page, in the same sentence.
- Spell out acronyms. “AI” and “GPA” are fine alone.
- Keep agency names in the source list and in “Where the facts come from” on How it works. Spell them out in both.

## College, high school or school?

| Say | When |
| --- | --- |
| **college** | Any place that offers bachelor’s degrees, including universities |
| **community college** | Two-year colleges |
| **high school** | High schools. Don’t shorten it to “school”. |
| **university** | Only in a college’s name |
| **school** | Only in set phrases, such as “graduate school”, “pharmacy school” or “school computer” |

## Terms to explain

| Term | Plain explanation |
| --- | --- |
| associate degree | the degree you can finish at a community college |
| bachelor’s degree | the degree you finish at a four-year college |
| prerequisite | a class you have to take first |
| declare a major | tell your college what you’re majoring in |
| open major | a major you can choose after you enroll |
| credits transfer | your new college accepts the credits |
| credits count toward the major | they also replace classes the major requires |

**Never let “transfer” stand for both.** A credit can transfer and still not count toward the major. That can cost a student time and money.

|  | Example |
| --- | --- |
| **Good** | “Ask whether your chemistry credits will count toward the major, not only whether they’ll transfer.” |
| **Weak** | “Verify articulation of prerequisite coursework prior to matriculation.” |

# 5. Honest and careful writing

Three rules cover every topic:

1. **Say hard facts plainly, with a source.** Don’t drop or soften them because they might feel discouraging. We can use plainer words than the source, but we keep its meaning: “need to” can’t become “might like to”.
2. **Describe the group, never the reader’s own future.** *Source for job outlook: product spec, Dec 18*
3. **If a source gives other options, include them.** Don’t invent any.

Always say what a fact applies to: the job, the major or one college’s program.

## By topic

| Topic | Rule | Good | Weak |
| --- | --- | --- | --- |
| **Pay** | Say who the figure covers and that pay varies. If it covers employees only, say so. *Source: product spec* | “Half of people in this job earn more than {median pay}.” | “You’ll earn {median pay}.” |
| **AI and jobs** | Start with one of the four set answers below. | “Probably not. AI will change some of the work, but these jobs are expected to hold steady or grow.” | “This career is safe from AI.” |
| **Finding a job** | Describe recent graduates and name the group. *Source: product spec* | “Recent biology graduates find jobs about as easily as most.” (filled in from data) | “Your odds are good.” |
| **Getting in** | Say whether it’s the college or the major, and whom the rate covers. | “This college admits {rate} of first-year applicants. The major may have its own rules.” | “It’s easy to get in.” |
| **Transferring** | Say that rules vary by college, and what to ask. | “Ask which of your credits count toward the major before you apply.” | “Your credits will transfer.” |
| **Hard majors** | Name what’s hard and why. Don’t rank students by ability. | “Organic chemistry has a lot to memorize, so plan extra study time.” | “Only the smartest students make it.” |

**Words for figures:** words such as “nearly half” (45–49%) and “most” (60% or more) follow set cutoffs. The full list is in [App text](content-models.md).

## “Will AI take my job?”

Every guide answers with one of four set answers. The data chooses, not the writer.

| Answer | When it’s used | The next sentence |
| --- | --- | --- |
| **Probably not.** | All the jobs are expected to grow or hold steady | “AI will change some of the work, but these jobs are expected to hold steady or grow.” |
| **It depends on the job.** | Only some of the jobs are expected to shrink | “Some of these jobs are expected to hold steady or grow. Others may shrink.” |
| **It depends on the job.** | All the jobs are expected to shrink, but their AI ratings give different answers | “All of these jobs may shrink, but AI can do more of the work in some than in others.” |
| **Too soon to tell.** | Jobs are expected to shrink, and the AI rating is Low or Moderate | “There may be fewer of these jobs, but it’s not clear that AI is the reason.” |
| **It might.** | Jobs are expected to shrink, and the AI rating is High or Very high | “There may be fewer of these jobs, and AI can already do a lot of this work.” |

1. Grade each job from its expected growth by 2035 and its AI rating.
2. If every job gets the same grade, that’s the answer. If not, use “It depends on the job.”
3. “Hold steady” means a drop of 2% or less.

Never answer with “yes”, “no”, “definitely”, “safe”, “doomed” or “at risk”. The page also says the ratings compare jobs and don’t predict job loss. *Source: product spec, Dec 20*

## What a test result can and can’t say

| It can say | It can’t say |
| --- | --- |
| What the student picked, and how often | Which major is best or right for them |
| Which interests their picks lean toward | What they’d be good at |
| What they might want to explore next | Whether they’d get in, graduate or find a job |

- Don’t use “best”, “right”, “perfect”, “ideal” or “meant for you” about a major and a student.
- “Fit” is fine in questions and headings, such as “Is nursing a good fit for you?”
- “Personalized” is fine, because results come from the student’s own picks. *Source: copy pass, Dec 18*
- One test is a snapshot. Say so when it matters, and suggest another test instead of a conclusion.

## Words to use with care

Use “guarantee”, “safe”, “easy”, “always” and “never” only when a source supports them, or when the app makes them true. “The app never asks for your name” is fine.

# 6. Facts and sources

If we can’t source a fact, we cut it.

## What needs a source

- **Every number.** *Source: product spec*
- **Every claim we can check,** even without a number. *Source: product spec, Dec 20*
- **Claims about students in general,** such as “many students” or “most students”.
- **Claims about how well our own test works.** Use evidence, such as our simulation. Without it, write the line as advice.

General advice doesn’t need one, such as “Visit a class if you can.”

## Labels on numbers

*Source: product spec*

- Say exactly what the number measures and which group it covers.
- Label estimates, typical examples and rankings. A list ordered by size says it isn’t a quality ranking.
- Never type figures in guide text. They’re filled in from data.
- If the right data isn’t available, stop and ask. Don’t swap in something close.

|  | Example |
| --- | --- |
| **Good** | “Pay for biology graduates who received federal student aid” |
| **Weak** | “Average biology salary” |
| **Why** | The weak label hides who was counted. |

## Which sources to use

Use the highest one on this list that covers the claim. For guides, start with the official source list, data/official-sources.json in the app’s repo. It names the organizations to try first.

1. Government data, licensing boards and program accreditors
2. The college’s own pages, for that college only
3. Professional associations
4. Published research
5. News, only for something recent that the others don’t cover

Don’t use forums, rankings sites, AI answers, video searches or a company selling something.

## How to use a source

- **Go to the original.** If a news story reports someone else’s data, cite the data.
- **Match the exact claim.** A page about transferring to one state’s colleges can’t support advice about high school classes or other states.
- **List every source we use** in the source list.
- **Give a fact its source everywhere it appears,** including the overview.
- **An organization can be the source for its own program.** A robotics league can say how to join. It can’t say that joining helps you get into college.
- **One college isn’t every college.** Name it, or say that it varies. Use “many” or “most colleges” only if a source counted them.

## When sources disagree

1. Check that they measure the same thing. They may cover different groups or years.
2. If they do, use the one higher on the list.
3. If both are equally good, use the newer one.
4. If the difference would change a student’s decision, say so: “Colleges differ on this. Check with yours.”

Never average two sources or pick the friendlier one.

## Dates

- Show the year of the data, and the date we last checked anything that changes fast.
- Don’t write “currently”, “recently” or “now” about a fact without a date.

## Quotes

*Source: product spec, Dec 20*

- Use well-known people and original sources only.
- Say who said it and when.
- Any other claim about the person needs its own source.

## Safety

Don’t send students anywhere dangerous or off-limits. “Look at the stone in buildings near you” works. “Visit a quarry” doesn’t.

# 7. Inclusive language

Mention a personal trait only when it changes the facts or the advice. When it does, be specific and use the words people use for themselves.

| Topic | Do | Don’t |
| --- | --- | --- |
| **Age** | “students”, “people coming back to college”. Use “children” when a job involves them. | “kids”, “young people”, “older students”, “non-traditional” |
| **Gender** | “they”, and job titles like “firefighter” | “he or she”, “fireman”, or hints that a job suits men or women |
| **Disability** | Say what the task involves, and any options a source gives. “Students with disabilities” works in general. Some groups, such as many Deaf people, prefer their own term. | “suffers from”, “special needs”, “able-bodied”, “crazy” |
| **Race and ethnicity** | Name the specific group, only when the data is about it | “minorities”, or “diverse students” for one group |
| **Family** | “a family member, a counselor or someone else you trust” | “mom and dad”, “ask your parents” |
| **Money** | Say what costs money, and give a free option if there is one | “just”, “only” or “affordable” about a price. “Can’t afford it?” |
| **Immigration** | Say when a rule depends on citizenship or status, and where to check | “illegal”, or assuming everyone can get federal aid |
| **First in the family to go to college** | Explain college terms for everyone | “As you probably know…”, or treating it as a weakness |

## Don’t rank

- **Majors:** no “easy”, “useless”, “practical” or “soft” majors.
- **Careers:** no “real job”, “good job” or “just a technician”.
- **Colleges:** community college isn’t a backup. Don’t call colleges “top”, “elite” or “better”.

Comparing with sourced facts is fine. “This job pays more than most” can be filled in from data. “This is a better job” can’t.

## Hard facts still stand

This section changes how we describe people. It never removes a sourced fact because it’s uncomfortable.

|  | Example |
| --- | --- |
| **Good** | “Some lab jobs require standing for most of a shift. Ask employers what adjustments they offer.” |
| **Weak** | “You need to be able-bodied for lab work.” |
| **Why** | Both mention the demand. Only the good one describes the task instead of the person. |

# 8. Interface wording

Every button, link and message should make sense on its own, without the text around it.

| Part | Rule | Good | Weak |
| --- | --- | --- | --- |
| **Buttons** | Start with a verb and say what happens. Use up to four words if you can. | “Take the test” (in the app) | “OK”, “Submit” |
| **Links** | Say where the link goes. No arrows. *No arrows: product spec* | “Read the nursing guide” | “Click here”, “Learn more” |
| **Labels** | Name the thing. No period. | “Fields to include” | “Please choose your fields.” |
| **Headings** | Sentence case. Use the student’s own question when there is one. *Sentence case: Carotte* | “Will I get hired when I graduate?” (in the app) | “Employment Outcomes” |
| **Errors** | Say what happened, then what to do. Don’t blame the student or say “Oops”. *How to fix it: Carotte* | “We couldn’t send your answers. Check your connection and try again.” | “Invalid request.” |
| **Empty pages** | Say why it’s empty and what fills it. | “No majors match. Try a broader word, like ‘animals’.” | “No results.” |
| **Confirmations** | “Press again to…”, plus exactly what will be lost. *Source: Carotte, copy pass* | “Press again to delete all your tests” (in the app) | “Are you sure?” |
| **After an action** | Say what happened, in the past tense. | “Test canceled. Nothing was saved.” (in the app) | “Success!” |
| **Loading** | Say what’s loading, only if it takes more than a moment. No jokes. | “Loading the college list…” | “Hang tight!” |

- **Use one name for one thing.** If a page is called “My results”, every link to it says “My results”. A link can also name the part it opens, such as “See combined results”. The one exception is the breadcrumb on a major’s page, which says “Majors” for Browse majors to save space.
- **Pick, select, press.** Never “tap” or “click”. *Source: Carotte*

## Set text

| Where | Text |
| --- | --- |
| A major whose guide isn’t finished | “This guide is under construction.” |
| After “Your picks point to:” | Built from the set phrases for the six interest types, such as “figuring things out”. *Source: copy pass* |
| Talk it over, for every student | “Which of these majors would you want to try for a week, and why?” |
| Talk it over, for every student | “Which classes make time disappear for you, and which do you watch the clock in?” |

## Text for screen readers

- **Photos:** describe what matters in one sentence. Don’t start with “Image of”.
- **Decorative images:** leave the description empty. *Source: product spec*
- **Charts and maps:** say the main point, then where to find the same facts in text.
- **Icon buttons:** name the action, such as “Close”, not the icon.
- **Color:** never let color be the only clue. Say “stronger color”, not “darker”, because dark mode reverses it. *Source: Carotte*

|  | Example of a photo description |
| --- | --- |
| **Good** | “Two students test water samples beside a river.” |
| **Weak** | “Image of science.” |

# 9. Guide wording

Every guide is complete, and every part tells the student something they couldn’t guess. The examples use nursing. Facts in them would need a source in a real guide.

## Descriptions and banner

| Part | Rule | Good | Weak | Why |
| --- | --- | --- | --- | --- |
| **Test description** | Say what you’d do or study, in a phrase. Don’t repeat the name. | “Caring for patients and tracking their health” | “The exciting study of nursing” | The weak one says nothing new |
| **Description used elsewhere** | One sentence at 9th-grade level, with one concrete detail. *Reading level: Carotte* | “Learn to care for patients, give medicine safely and work with doctors.” | “A diverse, rewarding field.” | It could describe any major |
| **Banner tagline** | One line on what makes this major different | “Learn the science of the body, then use it to care for people.” | “Make a difference every day!” | It’s a slogan, not information |

## What it’s like

| Part | Rule | Good | Weak | Why |
| --- | --- | --- | --- | --- |
| **Quote** | Add one line saying who said it, when and why it matters. *Who and when: product spec* | “\[Name\], a nurse, in a \[year\] interview about night shifts” | “A famous nurse once said…” | A reader can’t check it |
| **Vibe scales** | Neutral words at both ends. *Source: copy pass, product spec* | “Same routine” to “New every day” | “Boring” to “Exciting” | It tells students what to like |
| **A day in the life** | Label it as an example day. Don’t assume the student lives on campus, is a teenager or has no job. *Label: product spec* | “Class, then a shift at the hospital” | “Roll out of your dorm bed” | It leaves out commuters and parents |

## Who it fits

| Part | Rule | Good | Weak | Why |
| --- | --- | --- | --- | --- |
| **You’ll probably love it if** | Start with “You”. Name something they’d enjoy doing. | “You like staying calm when others can’t.” | “You’re a caring person.” | Nobody says no to that |
| **Think twice if** | Be as specific and honest. Describe the work, not a flaw. | “You don’t want to work nights or weekends.” | “You’re squeamish or weak at science.” | It judges the reader |

## Careers

| Part | Rule | Good | Weak | Why |
| --- | --- | --- | --- | --- |
| **Career description** | Say what the person does all day. | “Checks on patients, gives medicine and updates the doctor.” | “Leverages clinical expertise.” | It hides the actual work |
| **Will AI take my job?** | Start with one of the four set answers in section 5. | “Probably not.” | “Experts disagree.” | It doesn’t answer |
| **Will I get hired when I graduate?** | Describe recent graduates, not the reader. *Source: product spec* | “{Share} of recent nursing graduates are unemployed.” | “You’ll have no trouble.” | It’s a promise |
| **What to do before your first job** | Steps that work from high school or community college. | “Now: talk to someone who does this job.” | “Now, in high school: …” | It leaves out one group |

Physical, emotional and schedule demands of a job belong here or in What it’s like, stated plainly with a source.

## Get ready

| Part | Rule | Good | Weak | Why |
| --- | --- | --- | --- | --- |
| **How you get in** | Say it in the first sentence: open, by application, or by audition or portfolio. | “Some colleges make you apply to nursing separately.” | “Admission requirements vary.” | It’s true but no help |
| **What colleges look for** | Only sourced admissions factors. | “Biology and chemistry with a lab” | “A caring personality” | It’s a trait, not an admissions factor |
| **High school route** | Steps by grade, starting with a verb. | “Take chemistry.” | “Chemistry is recommended.” | It isn’t clear who does what |
| **Community college route** | Steps by stage, not age or grade. Say what to ask about credits. | “Ask which classes count toward the nursing major.” | “After high school, start your prerequisites.” | They may have finished high school long ago |
| **First-year courses** | Say they’re typical and vary by college. *Source: product spec, Dec 20* | “Typical first-year courses. Yours may differ.” | “You will take…” | It sounds the same everywhere |
| **If your high school or college doesn’t offer it** | Give a free option first. | “Try a free online course.” | “Enroll in a summer program.” | It may cost money |
| **Where to apply** | Say what the order means. *Source: product spec* | “Sorted by graduates. This isn’t a quality ranking.” | “Top nursing schools” | It ranks colleges |

**What colleges look for**

- List only what colleges say they look for or require when they admit students. Give each item a source.
- For an open major, nobody applies to the major itself. Say so, and list what helps with getting into the college.
- Transfer students may be judged on different things, such as grades and required courses. Give them their own list when it differs.
- Interests belong in Who it fits. Demands of the job belong in Careers.

**Both routes get equal care.** The community college route isn’t a shorter copy of the high school one. The advice at the top of Get ready matches the route the student selected.

# 10. Grammar, punctuation and formatting

Consistent small choices keep the reader’s attention on the content.

## Capitals

| Rule | Example | Source |
| --- | --- | --- |
| Sentence case for headings, buttons, links and badges | “Browse majors” | Carotte |
| Major names are lowercase in sentences, except languages and proper nouns | “major in geology”, “major in Japanese” | Carotte, product spec |
| That includes sentences the app builds | “You kept coming back to screenwriting and forensic science.” | Dec 22 |
| Major names are capitalized when they stand alone, as in lists, cards and titles | “Forensic Science” | Dec 22 |
| Field names keep their capitals everywhere | “Arts, Design & Media” | Dec 22 |

## Punctuation

| Rule | Example | Source |
| --- | --- | --- |
| “&” in major and field names, “and” everywhere else | “Agronomy & Crop Science” | Carotte |
| No comma before the last “and” or “or” in a list | “counselor, teacher or family member” | Carotte |
| Semicolons between field names. In a sentence, introduce them with a colon. | “Your picks leaned toward two fields: Natural Sciences; Arts, Design & Media.” | Carotte, Dec 22 |
| Curly quotes and apostrophes | “ ” and ’ | Carotte |
| No arrows on links, middle dots or all-caps labels | “Read the guide” | Product spec |
| No long dashes in sentences. Use a period, comma or colon. | “It’s hard work, but the labs are fun.” | Dec 22 |
| Short dashes only in ranges | “2023–24” | Dec 22 |
| Full sentences end with a period. Labels, buttons and headings don’t. | “Test canceled. Nothing was saved.” | Dec 22 |
| Use contractions | “don’t”, “you’ll” | Dec 22 |

## Numbers in the interface

| Rule | Example | Source |
| --- | --- | --- |
| Numerals in labels, stats and short status lines | “3 tests in”, “Picked 5 times” | Carotte, Dec 22 |
| Numerals for time, percentages, ratios and anything 10 or higher | “about 3 minutes”, “65%”, “7 in 10” | Carotte, Dec 22 |
| Words for one to nine in full sentences | “Take two more tests to unlock your combined results.” | Dec 22 |
| Grades and course names keep their usual form | “9th grade”, “Calculus I” | Dec 22 |
| A true minus sign for negative numbers | “−31%” | Product spec |
| Counts of what’s in the app come from data | “290 majors” | Dec 22 |

## Numbers in guides

Writers never type a figure, in digits or words. It’s filled in from data and shows as a numeral. *Source: product spec, Dec 20*

| Case | Rule | Example |
| --- | --- | --- |
| Names with numbers | Allowed | “4-H” |
| Clock times in a day in the life | Allowed | “9:30 am” |
| “One” when it isn’t a count | Allowed | “One way to start is a campus club.” |
| Counting things on the page | Leave the number out, because it can change | “All of these careers”, not “all four careers” |
| Vague amounts that depend on a figure | Only when filled in from data | “most graduates”, “nearly half” |

## Dates and times

| Rule | Example |
| --- | --- |
| Short dates in labels, full months in sentences | “Dec 10, 2026”, “checked in December 2026” |
| Lowercase am and pm | “9:30 am” |
| “To” in sentences, a short dash in labels | “from 9 to 11 am”, “9–11 am” |

## Formatting

- Bold only a few key words, never whole sentences.
- Use a list for three or more items that would be hard to read in a sentence.
- Start each list item the same way, such as with a verb.

# 11. Word list

Use these words every time, even when repeating one feels dull.

## Names in the app

| Use | For | Don’t use | Source |
| --- | --- | --- | --- |
| **Major Eye Test** | The app | the Major Eye Test | Carotte |
| **test** | One run of the game | session, quiz | Carotte |
| **round** | One choice between two majors | turn, question | Dec 22 |
| **pick** | What a student does in the test | tap, click, vote | Carotte |
| **Test result** | Results for one test | Test results, results slip, Your results | Carotte |
| **My results** | The page with every test | My tests | Carotte |
| **Combined results** | Results from three or more tests | cumulative results | Carotte |
| **interest code** | The three letters. How it works also explains that it’s called the Holland code. | personality type | Dec 22 |
| **guide** | A major’s page | full guide, baseline page, detail page, shorter page | Dec 22 |
| **Where to apply** | The college list and map in a guide | school finder | Dec 22 |
| **field** | A group of majors | category, area | Carotte |
| **made way for a new major** | A major that leaves after five wins in a row | retired, eliminated | Dec 22 |
| **Beat N majors in a row** | A streak | Won N in a row, Kept N rounds | Carotte |
| **about 3 minutes** | How long a test takes | five minutes or less | Copy pass, Dec 18 |
| **saved only in this browser** | Where results are kept | saved on this device | Carotte |
| **Give feedback** | Opens the feedback form | Send feedback (only the form’s own button) | Carotte |

## College and career words

| Use | Meaning | Don’t use |
| --- | --- | --- |
| **college** | Any place that offers bachelor’s degrees | school, university, institution |
| **program** | One college’s version of a major | “program” to mean the major itself |
| **first-year student** | Someone in their first year of college | freshman |
| **graduate** | Someone who finished a degree | grad, alum |
| **transfer student** | Someone moving from one college to another | non-traditional student |
| **job** | A role someone is paid to do | occupation, position |
| **career** | The path of jobs over time | “career” to mean one job |
| **pay** | What a job earns | compensation, remuneration |
| **jobs that need a college degree** | *Source: product spec* | jobs that use their degree |
| **also have a graduate degree** | *Source: product spec* | go on to earn |
| **AI** | *Source: product spec* | Super Intelligence, SI (source list only) |

## Pick or choose?

Use “pick” for the test. Use “choose” for real decisions, such as a major or a college. That keeps the game from sounding like the decision.

## Set answers

- **AI ratings:** Low, Moderate, High, Very high. *Source: product spec, Dec 21*
- **AI answers:** Probably not. It depends on the job. Too soon to tell. It might.

# 12. Review checklist

Answer each question yes or no. Any “no” means the text needs a fix.

- **Point to the rule, not your taste.** “This breaks section 7” is useful. “I don’t love it” isn’t.
- **If two reviewers disagree,** the rule isn’t clear enough. Flag it so we can fix the rule.

## For everything

| # | Question | Section |
| --- | --- | --- |
| 1 | Is it true for a 16-year-old in high school and a 35-year-old at a community college, or split by route? | 2 |
| 2 | Does the first sentence make the point? | 4 |
| 3 | Is it at or below the right reading level? | 4 |
| 4 | Is every sentence under 25 words? | 4 |
| 5 | Is every college or career term explained the first time? | 4 |
| 6 | Is it free of hype, pressure, slang and jokes about serious topics? | 3 |
| 7 | Does it describe tasks and facts, not what kind of person belongs? | 7 |
| 8 | Is it free of words that rank majors, careers or colleges? | 7 |
| 9 | Does it use the names in the word list? | 11 |
| 10 | Do capitals, punctuation and numbers follow the rules? | 10 |

## For interface text, also ask

| # | Question | Section |
| --- | --- | --- |
| 11 | Does each button and link make sense on its own? | 8 |
| 12 | Does each error say what happened and what to do? | 8 |
| 13 | Does it work without seeing color or pictures? | 8 |

## For results, also ask

| # | Question | Section |
| --- | --- | --- |
| 14 | Does it say only what the student picked and could explore? | 5 |

## For guides, also ask

| # | Question | Section |
| --- | --- | --- |
| 15 | Does every checkable fact have a source that covers that exact claim? | 6 |
| 16 | Does every number say what it measures and who it covers? | 6 |
| 17 | Are all figures filled in from data, with none typed? | 6, 10 |
| 18 | Are hard facts stated plainly, not softened or dropped? | 5 |
| 19 | Does every line about jobs, pay or getting in avoid predicting the reader’s future? | 5 |
| 20 | Are estimates, example days, typical courses and rankings labeled? | 6 |
| 21 | Is the community college route as complete as the high school one? | 9 |
| 22 | Is every place or activity we suggest safe and allowed? | 6 |

**Before a guide goes live,** a named person signs off on the whole guide. Claude’s own check never counts as the sign-off. *Source: product spec, Dec 20*
