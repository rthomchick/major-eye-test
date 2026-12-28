// Home's private states: /dev/states/home/<name>. Each one is the real page, with made-up tests.
import type { Setup } from '../../history.ts';
import type { Step } from './steps.ts';

export type HomeState = { tests?: number; lastSetup?: Partial<Setup>; blocked?: boolean; arriving?: string; steps?: Step[] };

// Twelve tests, the last with the usual setup, so Home says “Same as last time”
const returning = { tests: 12, lastSetup: { rounds: 25 } } as const;
const adjust: Step = { press: '.ct-startcard button' };
const preset = (saying: string): Step => ({ press: '.ct-options__presets button', saying });
const chip = (saying: string): Step => ({ press: '.ct-chips button', saying });
const rounds = (saying: string): Step => ({ press: '.ct-options .ct-seg button', saying });
// Every STEM field but Natural Sciences
const STEM = ['Math, Data', 'Engineering', 'Health', 'Agriculture'];

export const homeStates: Record<string, HomeState> = {
  'first-visit': {},
  returning,
  menu: { ...returning, steps: [{ press: '.ct-header button', under: 800 }] },
  'setup-changed': { ...returning, steps: [adjust, rounds('15'), chip('Business')] },
  'options-open': { ...returning, steps: [adjust] },
  'until-done': { ...returning, steps: [adjust, rounds('Until done')] },
  'stem-preset': { ...returning, steps: [adjust, preset('STEM')] },
  // Of the made-up student's fields, Social Sciences has four new majors, and Natural Sciences has none
  'few-new': { ...returning, steps: [adjust, preset('Non-STEM'), ...['Business', 'Humanities', 'Arts', 'Education'].map(chip)] },
  'none-new': { ...returning, steps: [adjust, preset('STEM'), ...STEM.map(chip)] },
  'no-fields': { ...returning, steps: [adjust, preset('STEM'), ...['Natural', ...STEM].map(chip)] },
  'counselor-link': { arriving: '?rounds=20&areas=SCI,ENG,HLTH&desc=0' },
  'bad-counselor-link': { arriving: '?rounds=2&areas=SCI,LAW&desc=0' },
  'tester-link': { arriving: '?t=T07' },
  'test-canceled': { ...returning, arriving: '#canceled' },
  'tests-deleted': { arriving: '#deleted' },
  'storage-blocked': { blocked: true },
  'no-scripts': {},
};
