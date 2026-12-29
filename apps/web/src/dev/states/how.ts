// How it works' private states: /dev/states/how-it-works/<name>. Each one is the real page.
import type { HowItWorks } from '../../how/view.ts';
import type { Acts } from './steps.ts';

export type HowState = { tests?: number; arriving?: string; /** The section “On this page” marks */ reading?: string; change?: (how: HowItWorks) => void } & Acts;

const retired = 'Why did a major disappear';
export const howStates: Record<string, HowState> = {
  'no-tests': {},
  'saved-tests': { tests: 12 },
  'reading-your-data': { tests: 12, reading: 'privacy' },
  'question-opened': { tests: 12, steps: [{ press: '.ct-question button', saying: retired }], shows: [{ find: '.ct-question button[aria-expanded=true]', saying: retired, count: 1 }] },
  'question-link': { arriving: '#where-did-my-tests-go', shows: [{ find: '.ct-question button[aria-expanded=true]', saying: 'Where did my tests go?', count: 1 }] },
  hidden: {
    change: ({ sections, faqs }) => {
      sections.find((s) => s.id === 'majors')!.shown = false;
      faqs.find((f) => f.id === 'is-this-a-career-test')!.shown = false;
    },
  },
  'no-scripts': {},
};
