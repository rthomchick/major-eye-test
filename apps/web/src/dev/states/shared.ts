// The shared parts' private states: /dev/states/shared/<name>. Each one is a part on its own, as the drawings show it.
import type { Current } from '../../shell/SiteHeader.tsx';
import type { Acts } from './steps.ts';

export type SharedState = {
  header?: { current?: Current };
  crumb?: { major: string; pinned?: boolean };
  menu?: { current?: string };
  bar?: true;
  /** A whole page with no breadcrumb or section menu, tall enough to scroll */
  plain?: true;
  tests?: number;
} & Acts;
const open: Acts = { steps: [{ press: '.ct-header button', under: 800 }], shows: [{ find: '.ct-header button[aria-expanded=true]', under: 800 }] };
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
};
