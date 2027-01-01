// The Major page's private states: /dev/states/major/<name>. Each one is the real page, with sample content changed as the state needs.
import type { Content } from '../../content.ts';
import long from '../../../../../fixtures/long-guide.json' with { type: 'json' };
import type { Acts, Step } from './steps.ts';

type Part = 'what-its-like' | 'who-it-fits' | 'careers' | 'get-ready' | 'keep-exploring';
export type MajorState = {
  major?: string;
  tests?: number;
  /** The drawing shows one part of the page, so the state does too */
  only?: Part;
  change?: (c: Content) => void;
  colleges?: 'waits' | 'fails';
  location?: 'fails';
} & Acts;
const fed = (c: Content) => c.outcomeFigures.newYorkFed.find((g: any) => g.id === c.majors.geology.outcomeGroups.newYorkFed);
const firstJob = (c: Content) => c.jobFigures[c.guides.geology.careers.jobs[0].job];
const again = (times: number) => (s: string) => Array(times).fill(s).join(' ');
/** Gives Geology the longer “love it” and “think twice” lines, repeated `times` over */
const longLists = (times: number) => (c: Content) => {
  const text = again(times);
  const g = c.guides.geology;
  g.whoItFits.loveIt = long.loveIt.map(text);
  g.whoItFits.thinkTwice = long.thinkTwice.map(text);
};
/** Gives Geology a fifth job and all the longer text, repeated `times` over */
const longer = (times: number) => (c: Content) => {
  const text = again(times);
  const g = c.guides.geology;
  longLists(times)(c);
  g.tagline.text = long.tagline;
  g.whatItsLike.overview = { text: text(long.overview) };
  g.careers.jobs.push({ job: 'geological-technician' });
  g.getReady.howYouGetIn = { text: text(long.howYouGetIn) };
  g.getReady.whereToCheck = long.whereToCheck;
  g.getReady.whatToDo = { highSchool: { text: text(long.whatToDo.highSchool) }, communityCollege: { text: text(long.whatToDo.communityCollege) } };
};
const showAll: Step = { press: '.ct-schools button', saying: 'Show all' };

export const majorStates: Record<string, MajorState> = {
  'no-test': { only: 'who-it-fits' },
  'one-test': { tests: 1, only: 'who-it-fits' },
  'three-tests': { tests: 3, only: 'who-it-fits' },
  video: { tests: 1, only: 'what-its-like' },
  'no-video': { tests: 1, only: 'what-its-like', change: (c) => delete c.guides.geology.whatItsLike.video },
  top: { tests: 1 },
  'no-quote-or-photo': { major: 'italian', tests: 1 },
  'no-quote': { major: 'italian', tests: 1, only: 'what-its-like' },
  'no-banner-figures': { tests: 1, change: (c) => delete c.majorFigures.geology },
  'outcome-missing': {
    tests: 1,
    only: 'careers',
    change: (c) => {
      delete fed(c).graduateDegree;
      delete fed(c).unemployment;
    },
  },
  'outcomes-missing': { tests: 1, only: 'careers', change: (c) => delete c.majors.geology.outcomeGroups },
  'no-pay-range': {
    tests: 1,
    only: 'careers',
    change: (c) => {
      delete firstJob(c).pay.low;
      delete firstJob(c).pay.high;
    },
  },
  'no-employers': { tests: 1, only: 'careers', change: (c) => delete firstJob(c).whoHires },
  // Tour guide takes the first job's place. Its figures are for a wider group
  'wider-group': {
    tests: 1,
    only: 'careers',
    change: (c) => (c.guides.geology.careers.jobs[0] = { job: 'tour-guide' }),
    shows: [
      { find: '.ct-paths [role=tab][aria-selected=true]', saying: 'Tour guide' },
      { find: '.ct-paths .ct-salary__s', saying: 'Range not published for this job', count: 1 },
      { find: '.ct-paths__paynote', saying: 'Pay, growth and the AI rating are for a wider group of jobs that includes this one. No pay range or employers are published for this job alone.', count: 1 },
      { find: '.ct-hires', count: 0 },
    ],
  },
  'some-not-rated': { tests: 1, only: 'careers', change: (c) => delete firstJob(c).aiRating },
  'none-rated': { tests: 1, only: 'careers', change: (c) => c.guides.geology.careers.jobs.forEach((j: any) => delete c.jobFigures[j.job].aiRating) },
  // Two jobs now shrink, so the set answer isn't the one the guide's text was written for
  'ai-text-old': {
    tests: 1,
    only: 'careers',
    change: (c) => c.guides.geology.careers.jobs.slice(0, 2).forEach((j: any) => (c.jobFigures[j.job].growth = -6)),
  },
  'high-school': { tests: 1, only: 'get-ready' },
  'community-college': { tests: 1, only: 'get-ready', steps: [{ press: '[role=radio], .ct-seg button, .ct-seg label', saying: 'Community college' }], shows: [{ find: '[aria-pressed=true]', saying: 'Community college' }] },
  'colleges-loading': { major: 'microbiology', colleges: 'waits', steps: [showAll], shows: [{ find: '.ct-schools p', saying: 'Loading' }] },
  'colleges-failed': { major: 'microbiology', colleges: 'fails', steps: [showAll], shows: [{ find: '.major-failed' }] },
  'colleges-no-match': {
    major: 'microbiology',
    steps: [{ pick: '.ct-schools select:has(option[value=AK])', value: 'AK' }, { press: '.ct-schools button', saying: 'More filters' }, { press: '.ct-schools button', saying: 'Public' }],
    shows: [{ find: '.ct-schools b', saying: 'AK' }, { find: '.ct-chip[aria-pressed=true]', saying: 'Public' }, { find: '.ct-schools__name', count: 0 }],
  },
  'colleges-location-refused': { major: 'microbiology', location: 'fails', steps: [{ press: '.ct-schools button', saying: 'Near me' }], shows: [{ find: '.major-near[role=alert]' }] },
  'colleges-all': { tests: 1, only: 'get-ready', steps: [showAll], shows: [{ find: '.ct-schools__num', saying: '49' }] },
  'few-colleges': { major: 'italian', tests: 1, only: 'get-ready' },
  'no-code': { major: 'motorsport-engineering' },
  'none-reported': { major: 'motorsport-engineering', change: (c) => (c.majors['motorsport-engineering'].federalCodes = { codes2020: ['99.9999'] }) },
  'map-major': { tests: 1, only: 'keep-exploring', steps: [{ press: '.ct-mmap__node[aria-label^=Hydrology]' }], shows: [{ find: '.ct-mmap__nm', saying: 'Hydrology' }] },
  'map-legend': { tests: 1, only: 'keep-exploring', steps: [{ press: '.ct-mmap button', saying: 'Legend' }], shows: [{ find: '.ct-mmap__legp' }] },
  'interest-types': { tests: 1, only: 'who-it-fits', steps: [{ press: '.major-more' }], shows: [{ find: '.major-more[aria-expanded=true]' }] },
  'first-job': { tests: 1, only: 'careers' },
  'second-job': { tests: 1, only: 'careers', steps: [{ press: '.ct-paths [role=tab]:nth-of-type(2)' }], shows: [{ find: '.ct-paths [role=tab]:nth-of-type(2)[aria-selected=true]' }] },
  sources: { tests: 1, only: 'keep-exploring' },
  'sources-folded': { tests: 1, only: 'keep-exploring', steps: [{ press: '.ct-sources__acc' }], shows: [{ find: '.ct-sources__acc[aria-expanded=false]' }] },
  'under-construction': { major: 'microbiology', tests: 1 },
  'no-scripts': { tests: 1 },
  // Opened by scripts/check-print.ts: one that fits on a page with two lines in each list, one that prints on two pages with all three, and one
  // that takes three and is refused
  'summary-one-page': {
    change: (c) => {
      longLists(2)(c);
      c.guides.geology.careers.jobs.pop(); // leaves enough room on the page for two lines, but not for three
    },
  },
  'summary-two-pages': { change: longer(1) },
  'summary-three-pages': { change: longer(4) },
};
