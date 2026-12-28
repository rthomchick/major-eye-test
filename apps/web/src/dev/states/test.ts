// The Test page's private states: /dev/states/test/<name>. Each one is the real page, with the same majors every time.
import { app } from '../../app-words.ts';
import type { Acts, Shown, Step } from './steps.ts';

declare global {
  interface Window {
    pauseTest?: () => () => void;
  }
}
export type TestPageState = { tests?: number; blocked?: boolean; arriving?: string; seed?: number; holdBadge?: boolean } & Acts;

const lens = (side: string): Step => ({ press: `.ct-lens--${side}` });
/** One pick for each letter */
const picks = (sides: string) => [...sides].map(lens);
// Lens A, then B, and so on: each pick is the newest major, so nothing wins twice in a row
const newest = (count: number) => picks('ab'.repeat(count).slice(0, count));
/** Presses these, if any, then shows the round after the last pick */
const plays = (steps: Step[], ...more: Shown[]): Acts => ({ steps, shows: [{ find: '.ct-gamehead__count', saying: app('test.round', { round: steps.length + 1 }) }, ...more] });

export const testStates: Record<string, TestPageState> = {
  'round-1': plays([]),
  'after-a-pick': plays(newest(1)),
  'round-12': plays(newest(11)),
  'five-in-a-row': { ...plays(picks('aaaaa'), { find: '.ct-lens__pop' }), holdBadge: true },
  'second-test': { tests: 1, ...plays([], { find: '.ct-gamenote' }) },
  playoff: { tests: 12, ...plays(newest(22)) },
  'descriptions-off': { arriving: '#desc=0', ...plays(newest(4)) },
  'until-done': { arriving: '#rounds=0', ...plays(newest(12)) },
  'last-round': plays(newest(24)),
  cancel: { steps: [...newest(11), { press: '.ct-confirm', stays: true }], shows: [...plays(newest(11)).shows!, { find: '.ct-confirm[data-armed]' }] },
  paused: plays([]),
  'feedback-open': { steps: [{ press: '.site-feedback button' }], shows: [...plays([]).shows!, { find: '.ct-sheet button[type=submit]:disabled' }] },
  'one-field': { arriving: '#rounds=40&areas=CMP', ...plays(newest(30)) },
  'storage-blocked': { blocked: true, shows: [{ find: '.test-message [role=alert]' }] },
  'no-scripts': {},
};
