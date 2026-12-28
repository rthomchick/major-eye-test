// The Test page's private states: /dev/states/test/<name>. Each one is the real page, with the same majors every time.
import type { Step } from './steps.ts';

declare global {
  interface Window {
    pauseTest?: () => () => void;
  }
}
export type TestPageState = { tests?: number; blocked?: boolean; arriving?: string; seed?: number; holdBadge?: boolean; steps?: Step[] };

const lens = (side: string): Step => ({ press: `.ct-lens--${side}` });
/** One pick for each letter */
const picks = (sides: string) => [...sides].map(lens);
// Lens A, then B, and so on: each pick is the newest major, so nothing wins twice in a row
const newest = (count: number) => picks('ab'.repeat(count).slice(0, count));

export const testStates: Record<string, TestPageState> = {
  'round-1': {},
  'after-a-pick': { steps: newest(1) },
  'round-12': { steps: newest(11) },
  'five-in-a-row': { steps: picks('aaaaa'), holdBadge: true },
  'second-test': { tests: 1 },
  playoff: { tests: 12, steps: newest(22) },
  'descriptions-off': { arriving: '#desc=0', steps: newest(4) },
  'until-done': { arriving: '#rounds=0', steps: newest(12) },
  'last-round': { steps: newest(24) },
  cancel: { steps: [...newest(11), { press: '.ct-confirm' }] },
  paused: {},
  'one-field': { arriving: '#rounds=40&areas=CMP', steps: newest(30) },
  'storage-blocked': { blocked: true },
  'no-scripts': {},
};
