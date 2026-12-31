// The checks that "npm run check" runs, and how GitHub shares them out between computers so they finish sooner.
export type Step = { name: string; run: string[]; needs?: Step; sharedOut?: true };
const node = (file: string, ...args: string[]) => ['node', file, ...args];
const npm = (script: string) => ['npm', 'run', '--silent', script];

export const data: Step = { name: 'Real content in data/: the schema, and no samples', run: npm('validate') };
/** Only on a pull request, where check-all.ts adds what to compare */
export const main: Step = { name: 'Real content in data/, compared with main', run: node('scripts/check.ts') };
export const samples: Step = { name: 'Samples in fixtures/: the schema', run: npm('validate:samples') };
export const tokens: Step = { name: 'Colors in apps/web/: only Carotte’s role and meaning tokens', run: node('scripts/check-tokens.ts') };
export const tests: Step = { name: 'Tests', run: npm('test') };
export const live: Step = { name: 'Live build, with no samples or private pages', run: npm('build') };
export const types: Step = { name: 'Types', run: npm('types') };
export const sample: Step = { name: 'Sample build', run: npm('build:samples') };
export const pages: Step = { name: 'Pages: scrolling, text size and tap targets', run: node('scripts/check-pages.ts'), needs: sample, sharedOut: true };
export const behavior: Step = { name: 'Behavior: scrolling, pressing, keyboard, large text, JavaScript off', run: node('scripts/check-behavior.ts'), needs: sample, sharedOut: true };
export const map: Step = { name: 'Related-majors map: all 290 majors, with no names or circles overlapping', run: node('scripts/check-map.ts'), needs: sample };
export const print: Step = { name: 'Printing: the summary takes two pages at most, and the whole page keeps its sources', run: node('scripts/check-print.ts'), needs: sample };
export const lenses: Step = { name: 'Lenses: all 290 majors fit, and “5 in a row” shows only after a fifth win', run: node('scripts/check-lenses.ts'), needs: sample };
export const simulation: Step = { name: 'Simulation: 6,000 made-up students, compared with the baseline', run: npm('simulate') };
export const shots: Step = { name: 'Screenshots', run: node('scripts/take-screenshots.ts'), needs: sample };

export const everything = [data, main, samples, tokens, tests, live, types, sample, pages, behavior, map, print, lenses, simulation, shots];

/** GitHub's computers, and what each one runs. .github/workflows/check.yml has to list the same names, and tests/check-steps.mjs makes sure. */
export const computers: Record<string, { steps: Step[]; group?: string }> = {
  'Content, builds, tests and majors': { steps: [data, main, samples, tokens, live, types, sample, tests, map, lenses, print, simulation] },
  Screenshots: { steps: [sample, shots] },
  'Pages, half 1': { steps: [sample, pages], group: '1/2' },
  'Pages, half 2': { steps: [sample, pages], group: '2/2' },
  // Some behavior checks open the live site too
  'Behavior, half 1': { steps: [live, sample, behavior], group: '1/2' },
  'Behavior, half 2': { steps: [live, sample, behavior], group: '2/2' },
};

/** One computer’s share of a long check. GROUP=1/2 takes every second one, starting with the first. Without it, everything. */
export function share<T>(all: T[], group = process.env.GROUP): T[] {
  if (!group) return all;
  const [mine, of] = group.match(/^(\d+)\/(\d+)$/)?.slice(1).map(Number) ?? [];
  if (!mine || mine > of) throw new Error(`GROUP is “${group}”. It has to be like 1/2.`);
  return all.filter((_, i) => i % of === mine - 1);
}
