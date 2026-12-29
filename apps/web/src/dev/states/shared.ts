// The shared parts' private states: /dev/states/shared/<name>. Each one is a part on its own, as the drawings show it.
import madeUp from '../../../../../fixtures/feedback.json' with { type: 'json' };
import { app } from '../../app-words.ts';
import type { Answers } from '../../feedback/note.ts';
import type { Current } from '../../shell/SiteHeader.tsx';
import type { Acts, Shown, Step } from './steps.ts';

export type SharedState = {
  header?: { current?: Current };
  crumb?: { major: string; pinned?: boolean };
  menu?: { current?: string };
  bar?: true;
  /** A whole page with no breadcrumb or section menu, tall enough to scroll */
  plain?: true;
  /** Home, with the feedback sheet. `server` is what happens to a note. `scrolled` shows the last questions, or the part it names. */
  feedback?: { answers?: Answers & { testerCode?: string }; server?: 'takes it' | 'never answers' | 'fails'; scrolled?: true | string };
  /** A page with other ways to the sheet */
  feedbackLinks?: true;
  tests?: number;
  blocked?: boolean;
  arriving?: string;
} & Acts;
const open: Acts = { steps: [{ press: '.ct-header button', under: 800 }], shows: [{ find: '.ct-header button[aria-expanded=true]', under: 800 }] };
const give: Step = { press: '.site-feedback button' };
const sendIt: Step = { press: '.ct-sheet button[type=submit]' };
const { answers, testerCode, badTesterCode, longComment } = madeUp;
const filledIn = { ...answers, testerCode };
const status = (id: string): Shown => ({ find: '.ct-sheet__status--error', saying: app(id) });
const closing = (id: string): Shown => ({ find: '.ct-sheet__done h2', saying: app(id) });
const MAJORS = ['microbiology', 'geology', 'horticulture', 'music-education', 'studio-art', 'industrial-and-systems-engineering'];
const PAGES: [name: string, current?: Current][] = [['take-the-test', 'test'], ['my-results', 'results'], ['browse-majors', 'browse'], ['how-it-works', 'help'], ['no-page-marked']]; // prettier-ignore

export const sharedStates: Record<string, SharedState> = {
  'no-tests': { header: { current: 'test' } },
  'no-tests-menu': { header: { current: 'test' }, ...open },
  ...Object.fromEntries(
    PAGES.flatMap(([name, current]) => [
      [name, { header: { current }, tests: 1 }],
      [`${name}-12`, { header: { current }, tests: 12 }],
      [`${name}-menu`, { header: { current }, tests: 1, ...open }],
      [`${name}-12-menu`, { header: { current }, tests: 12, ...open }],
    ]),
  ),
  ...Object.fromEntries(MAJORS.flatMap((major) => [[`${major}-top`, { crumb: { major } }], [`${major}-pinned`, { crumb: { major, pinned: true } }]])),
  'menu-top': { menu: {} },
  ...Object.fromEntries(['what-its-like', 'who-it-fits', 'careers', 'get-ready'].map((current) => [`menu-${current}`, { menu: { current } }])),
  bar: { bar: true },
  'plain-page': { plain: true },
  'feedback-open': { feedback: {}, steps: [give], shows: [{ find: '.ct-sheet button[type=submit]:disabled' }] },
  'feedback-answered': {
    feedback: { answers: filledIn, scrolled: true },
    steps: [give, { press: '.ct-sheet .ct-chip', saying: app('route.highSchool') }],
    shows: [{ find: '.ct-sheet button[type=submit]:enabled' }, { find: '.ct-sheet .ct-chip[aria-checked=true]', saying: app('route.highSchool') }],
  },
  'feedback-tester-code': { feedback: {}, arriving: `/?t=${testerCode}`, steps: [give], shows: [{ find: `.ct-sheet input[value="${testerCode}"]` }] },
  'feedback-bad-code': { feedback: { answers: { ...answers, testerCode: badTesterCode }, scrolled: true }, steps: [give, sendIt], shows: [status('feedback.testerCodeError')] },
  'feedback-comment-full': {
    feedback: { answers: { comment: longComment.repeat(1500).slice(0, 1500) }, scrolled: '.ct-hint[role=status]' },
    steps: [give],
    shows: [{ find: '.ct-sheet .ct-hint[role=status]', saying: app('feedback.commentFull', { number: 1500 }) }],
  },
  'feedback-sending': { feedback: { answers: filledIn, server: 'never answers', scrolled: true }, steps: [give, sendIt], shows: [{ find: '.ct-sheet button[type=submit]', saying: app('feedback.sending') }] },
  'feedback-sent': { feedback: { answers: filledIn, server: 'takes it' }, steps: [give, sendIt], shows: [closing('feedback.sentTitle')] },
  'feedback-waiting': { feedback: { answers: filledIn, server: 'fails' }, steps: [give, sendIt], shows: [closing('feedback.waitingTitle')] },
  'feedback-failed': { feedback: { answers: filledIn, server: 'fails' }, blocked: true, steps: [give, sendIt], shows: [status('feedback.failed')] },
  'feedback-links': { feedbackLinks: true },
};
