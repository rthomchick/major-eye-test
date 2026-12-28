// The private states of Test result, My results and Page not found: /dev/states/test-result/<name>, /dev/states/my-results/<name> and
// /dev/states/not-found/<name>. Each one is the real page, with made-up tests.
import { app } from '../../app-words.ts';
import { say } from '../../results/words.ts';
import type { MadeUpTest } from '../made-up-tests.ts';
import type { Acts, Shown } from './steps.ts';

export type ResultsState = {
  /** How many tests the made-up student has, from fixtures/histories */
  tests?: number;
  /** Tests that no history has, after the first few from the 12-test history, if it says */
  plays?: MadeUpTest[];
  after?: number;
  /** Which test to open. The newest, unless it says. */
  number?: number;
  /** Three tests, with this one’s saved data broken */
  damaged?: number;
  /** Scrolls the test history on by one step */
  swiped?: true;
  /** Shows the page as it prints */
  printed?: true;
} & Acts;

const STEM = ['SCI', 'CMP', 'ENG'];
const note: Acts = { steps: [{ press: '.ct-infotip button' }], shows: [{ find: '.ct-infotip button[aria-expanded=true]' }] };
const card: Shown = { find: '.ct-rx' };
const printed = { printed: true, shows: [{ find: '.ct-handout__foot' }] } as const satisfies Partial<ResultsState>;
const few: Shown = { find: '.ct-msg', saying: app('results.fewFields') };
/** The same student three or four times over */
const again = (times: number, made: MadeUpTest) => Array.from({ length: times }, (_, i) => ({ ...made, seed: made.seed + (i + 1) * 100 }));

export const testResultStates: Record<string, ResultsState> = {
  'first-test': { tests: 1, shows: [card] },
  'two-tests': { tests: 2, shows: [card] },
  'third-test': { tests: 3, shows: [{ find: '.ct-unlocknote' }] },
  latest: { tests: 12, shows: [card] },
  older: { tests: 12, number: 6, shows: [card] },
  'short-first': { plays: [{ seed: 238, rounds: 25, picks: 9, likes: 'RIC', whims: 0.1 }], shows: [card] },
  'very-short': { plays: [{ seed: 1, rounds: 25, picks: 3, likes: 'the newest' }], shows: [card] },
  'came-back': { plays: [{ seed: 3, rounds: 40, fields: ['CMP'], likes: 'IRC', whims: 0.3 }], shows: [card] },
  'toss-up': { tests: 12, number: 4, shows: [card] },
  'few-majors': { plays: [{ seed: 3, rounds: 15, fields: ['SCI', 'ENG'], likes: 'IRC', whims: 0.1 }], shows: [few] },
  'some-fields': { after: 11, plays: [{ seed: 3, rounds: 25, fields: STEM, likes: 'IRC', whims: 0.1 }], shows: [few] },
  'one-field': { plays: [{ seed: 34, rounds: 25, fields: ['SCI'], likes: 'IRS', whims: 0.1 }], shows: [{ find: '.results-explore p', saying: say('exploreText') }] },
  'no-field-stands-out': { plays: [{ seed: 332, rounds: 15, likes: 'IRS', whims: 0.3 }], shows: [card] },
  'every-field-picked': { after: 11, plays: [{ seed: 601, rounds: 25, likes: 'AIS', whims: 0.25 }], shows: [card] },
  'no-guides': { tests: 12, number: 10, shows: [{ find: '.ct-guidecard', count: 3 }] },
  'one-top-major': { plays: [{ seed: 1, rounds: 25, picks: 4, likes: 'the first' }], shows: [{ find: '.ct-guidecard', count: 1 }] },
  'interest-code-note': { tests: 12, ...note },
  printed: { tests: 12, ...printed },
  missing: { tests: 1, number: 7, shows: [{ find: '.lost h1' }] },
  'no-scripts': { tests: 1 },
};

export const myResultsStates: Record<string, ResultsState> = {
  'one-test': { tests: 1, shows: [{ find: '.ct-testcard', count: 1 }] },
  'two-tests': { tests: 2, shows: [{ find: '.ct-testcard', count: 2 }] },
  'three-tests': { tests: 3, shows: [card] },
  '12-tests': { tests: 12, shows: [card] },
  'no-field-stands-out': { plays: again(3, { seed: 85, rounds: 25, likes: 'IRS', whims: 0.4 }), shows: [card] },
  'few-majors': { plays: again(3, { seed: 2, rounds: 15, fields: ['SCI', 'ENG'], likes: 'IRC', whims: 0.1 }), shows: [few] },
  'history-scrolled': { tests: 12, swiped: true, shows: [{ find: '.ct-recent__wrap.has-less' }] },
  'all-fields': { tests: 12, steps: [{ press: '.ct-heat .ct-linkbtn' }], shows: [{ find: '.ct-heat tbody tr', count: 10 }] },
  'five-fields': { plays: again(4, { seed: 2, rounds: 15, fields: [...STEM, 'HLTH', 'AGR'], likes: 'IRS', whims: 0.1 }), shows: [{ find: '.ct-heat tbody tr', count: 5 }] },
  'delete-pressed': { tests: 12, steps: [{ press: '.ct-confirm', stays: true }], shows: [{ find: '.ct-confirm[data-armed]' }] },
  'interest-code-note': { tests: 12, ...note },
  printed: { tests: 12, ...printed },
  '51-tests': { tests: 51, shows: [{ find: '.ct-testcard', count: 50 }] },
  'damaged-test': { damaged: 2, shows: [{ find: '.ct-testcard', count: 2 }] },
  'no-scripts': { tests: 1 },
};

export const notFoundStates: Record<string, ResultsState> = {
  'wrong-address': { shows: [{ find: '.lost h1' }] },
  'with-tests': { tests: 2, shows: [{ find: '.lost h1' }] },
};
