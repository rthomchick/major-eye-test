<!-- Copied from “Major Eye Test: page models” on Dec 25, 2026. “The canvases” are the images in design/, and links point to files in this repo. “Page N” means the file with that number in README.md. -->

# 12. App text to add and change

**Status:** approved Dec 23, 2026, with changes approved Dec 24. These entries are in the schema files.

App text holds anything used on two or more pages, in a shared part or in Carotte’s own words. The 163 entries that don’t change stay in the [schema files](../../schema/README.md) and aren’t repeated here.

## Changed entries

| ID | Now | New text |
| --- | --- | --- |
| **fit.loveTitle** | You’ll probably love it if… | You’ll probably love it if |
| **fit.twiceTitle** | Think twice if… | Think twice if |
| **interestMap.label** | {major}’s shape across the six interest types. | Shape of {major} across the six interest types. |
| **interestMap.labelWithYou** | {major}’s shape across the six interest types, with yours over it. | Shape of {major} across the six interest types, with yours over it. |
| **salary.median** | median annual salary | typical yearly pay |
| **salary.keyMedian** | Median | Typical pay |
| **salary.readMedian** | Median {median}. | Typical pay {median}. |
| **ai.readLevel** | {level} AI exposure, {number} of 4 | {level}, {number} of 4 |
| **map.code** | Interest code | Interest types |
| **browse.viewTestResults** | View Test {number} results | View results for Test {number} |
| **fit.outOf** | {value} out of 100 | {value} out of 5 |
| **schools.graduates** | graduates in this major | graduates in this major · **One:** graduate in this major |

## New entries

### Page names and common labels

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **common.takeTest** | Take the test | Header and buttons |  |
| **common.myResults** | My results | Page name and links |  |
| **common.browseMajors** | Browse majors | Page name and links |  |
| **common.howItWorks** | How it works | Page name and links |  |
| **common.tryAgain** | Try again | After a loading error | New |
| **common.clearFilters** | Clear filters | A filter is on (Major) | New |
| **common.fields** | {number} fields · **One:** 1 field | Home, Test result |  |
| **common.majors** | {number} majors · **One:** 1 major | Home, Browse majors |  |
| **common.storageBlocked** | This browser is blocking saved data, so the test can’t keep your picks. Allow it in your browser’s settings, or use another browser. | Home, Test | New |
| **common.needsScripts** | This page needs JavaScript. Turn it on in your browser’s settings, then reload the page. | Home, Test, both results pages | New |

### Header and breadcrumb

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **header.home** | Major Eye Test, home | Screen readers, on the site title | New |
| **header.resultsCount** | My results ({number}) | Header, after the first test |  |
| **breadcrumb.majors** | Majors | Breadcrumb |  |

### Labels shared by a major’s page and the feedback questions

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **sections.whoItFits** | Who it fits | Section menu, feedback question 4 |  |
| **sections.careers** | Careers | Section menu, feedback question 4 |  |
| **route.highSchool** | High school | Get ready, feedback question 6 |  |
| **route.communityCollege** | Community college | Get ready, feedback question 6 |  |

### Feedback questions

Answers with no entry of their own reuse one above: My results, Who it fits, Careers, High school and Community college.

| # | Question | Answers, in order |
| --- | --- | --- |
| 1 | closerLook | 1 to 5, low to high |
| 2 | newMajor | Yes, No, Not sure |
| 3 | easyToUse | 1 to 5, low to high |
| 4 | mostUseful | The test itself, My results, What a major is like, Who it fits, Careers, Get ready and where to apply, Not sure yet |
| 5 | recommend | 1 to 5, low to high |
| 6 | whereNow | High school, Community college, Four-year college, Working or taking a break, Something else |
| 7 | comment | Text, up to 1,500 characters |

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **feedback.closerLook** | Did it point you to majors worth a closer look? | Question 1 |  |
| **feedback.closerLookLow** | Not at all | Label at 1 |  |
| **feedback.closerLookHigh** | Definitely | Label at 5 |  |
| **feedback.newMajor** | Did it show you a major you hadn’t thought about before? | Question 2 |  |
| **feedback.newMajorYes** | Yes | Answer |  |
| **feedback.newMajorNo** | No | Answer |  |
| **feedback.newMajorNotSure** | Not sure | Answer |  |
| **feedback.easyToUse** | How easy was the test to use? | Question 3 |  |
| **feedback.easyToUseLow** | Very hard | Label at 1 |  |
| **feedback.easyToUseHigh** | Very easy | Label at 5 |  |
| **feedback.mostUseful** | Which part was most useful? | Question 4 |  |
| **feedback.mostUsefulTest** | The test itself | Answer |  |
| **feedback.mostUsefulLike** | What a major is like | Answer |  |
| **feedback.mostUsefulReady** | Get ready and where to apply | Answer |  |
| **feedback.mostUsefulNotSure** | Not sure yet | Answer |  |
| **feedback.recommend** | How likely are you to recommend it to a friend? | Question 5 |  |
| **feedback.recommendLow** | Not likely | Label at 1 |  |
| **feedback.recommendHigh** | Very likely | Label at 5 |  |
| **feedback.whereNow** | Where are you right now? | Question 6 |  |
| **feedback.whereNowFourYear** | Four-year college | Answer |  |
| **feedback.whereNowWorking** | Working or taking a break | Answer |  |
| **feedback.whereNowElse** | Something else | Answer |  |
| **feedback.comment** | Anything else? | Question 7 | Changed |
| **feedback.commentExample** | Anything confusing, missing or great? | Comment box is empty |  |

### The rest of the feedback sheet

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **feedback.title** | Help improve Major Eye Test | Always |  |
| **feedback.intro** | Seven quick questions, about a minute. Every question is optional. | Always |  |
| **feedback.commentFull** | That’s the limit: {number} characters. | Comment is full | New |
| **feedback.testerCode** | Tester code, if you were given one | Always |  |
| **feedback.testerCodeExample** | Like T07 | Code box is empty |  |
| **feedback.testerCodeError** | Tester codes can only use letters, numbers, hyphens and underscores. | Wrong character in the code |  |
| **feedback.privacy** | We don’t collect your name or email. Please don’t add anything personal. | Always |  |
| **feedback.alsoSent** | With your answers, we send the page and section you’re on, your device type, how many tests you’ve taken, your interest code, and random IDs for your note and this browser. | Always | New |
| **feedback.use** | We use your answers only to make Major Eye Test better, and we delete them within 3 months. | Always | New |
| **feedback.dataLink** | Your data | Always, a link to the data statement | New |
| **feedback.sentTitle** | Thanks for the feedback! | Sent |  |
| **feedback.sentText** | It helps make Major Eye Test better for the next student. | Sent |  |
| **feedback.backToPage** | Back to the page | Sent, or saved for later | Changed |
| **feedback.waitingTitle** | We couldn’t send your answers right now. | Saved to send later | New |
| **feedback.waitingText** | They’re saved in this browser and will send the next time you open Major Eye Test. | Saved to send later | New |
| **feedback.failed** | We couldn’t send your answers. Check your connection and try again. | Can’t send or save | New |

### Results pages

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **results.yourPicks** | Your picks | Section heading |  |
| **results.next** | What’s next | Section heading |  |
| **results.allFields** | All fields | Card heading |  |
| **results.picks** | {number} picks · **One:** 1 pick | Card heading |  |
| **results.seen** | {number} majors seen · **One:** 1 major seen | Card heading |  |
| **results.themes** | {first} and {second} | Joins two short phrases about interest types |  |
| **results.oneField** | Your picks leaned toward one field: {field}. | Test result, one field stands out | New |
| **results.twoFields** | Your picks leaned toward two fields: {fields}. | Test result, two stand out |  |
| **results.cameBack** | You kept coming back to {majors}. | Summary |  |
| **results.codeOrder** | The strongest comes first. A gray letter is a toss-up. | Interest code note | Changed |
| **results.moreCodes** | More about interest codes | Interest code note |  |
| **results.fewFields** | This code may say more about the fields you chose than about you. Take a test with all fields to compare. | In an info box between the interest code and the eye meter, when an interest type belongs to fewer than five majors in the chosen fields. My results checks the fields from all saved tests. | New |
| **results.leanTitle** | How your picks lean | Heading |  |
| **results.neutral** | The middle line is neutral: picked about as often as not. | Under the lean bars |  |
| **results.early** | Early read. | Eye meter, 1 test |  |
| **results.clearer** | Getting clearer. | Eye meter, 2 or 3 tests |  |
| **results.sharp** | Sharp read. | Eye meter, 4 or more |  |
| **results.testsIn** | {number} tests in. **One:** 1 test in. | Eye meter |  |
| **results.talkTitle** | Talk it over | Heading |  |
| **results.talkWeek** | Which of these majors would you want to try for a week, and why? | Talk it over |  |
| **results.talkClasses** | Which classes make time disappear for you, and which do you watch the clock in? | Talk it over |  |
| **results.handout** | Bring this to a counselor, teacher or family member | Counselor band |  |
| **results.printFoot** | From Major Eye Test: {address} | Printed pages only | New |
| **testCard.tossUp** | ({letter} is a toss-up) | Screen readers only, on a test card with a toss-up letter | New |
| **guideCard.label** | Read the {major} guide | Screen readers only, on a finished guide’s card | New |
| **recent.title** | Recent picks | My results, Browse majors |  |
| **recent.times** | {number}× | My results, Browse majors |  |
| **recent.beatIn** | Beat {number} majors in a row in Test {test}, {date}. | My results, Browse majors |  |

### Interest types and pay

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **interest.typesIntro** | Many career counselors sort interests into six types. Your interest code, also called a Holland code, is your top three. | A major’s page and the interest code note. Its sources are stored with How it works. | New |
| **salary.medianHourly** | typical hourly pay | Jobs with hourly pay only | New |

### Slider readings

| ID | Exact text | When | Mark |
| --- | --- | --- | --- |
| **spectrum.far** | Far toward {side} | Screen readers, slider at either end | New |
| **spectrum.some** | Somewhat toward {side} | Screen readers, slider one step from the middle | New |
| **spectrum.middle** | In the middle, between {left} and {right} | Screen readers, slider in the middle | New |

## Removed entries

| ID | Text | Why |
| --- | --- | --- |
| **spectrum.position** | {value}% toward {side} | Replaced by the three slider readings |
| **video.still** | \[Video still\] | Nothing uses it |
| **video.captions** | CC | Nothing uses it |
| **careers.photo** | Photo | Nothing uses it |
