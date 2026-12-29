// Small tablets, text at 200% on a phone, the feedback bar with JavaScript off, and how many pages a result prints on
import type { Page } from 'playwright';
import { testResultStates } from '../../apps/web/src/dev/states/results.ts';
import { realPages, staged } from '../browser.ts';
import { readPdf } from '../printed.ts';
import { DESKTOP, J, PHONE, check, frames, history, must } from './kit.ts';

// ---------- Small tablets ----------
const TABLETS = [601, 768, 799, 800, 820, 859];
/** Runs in the page: the first word that's outside the eye meter's box or its column. A letter of the interest code is a column too. */
const wordOutside = () => {
  const columns = [...document.querySelectorAll<HTMLElement>('.ct-rx :is(.ct-focus, .ct-cols > *, .ct-icode__item)')].filter((e) => e.getClientRects().length);
  let words = 0;
  for (const column of columns) {
    const box = column.getBoundingClientRect();
    const walk = document.createTreeWalker(column, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const node = walk.currentNode as Text;
      // The history and the chart scroll sideways by themselves, and .ct-sr is only for screen readers
      if (node.parentElement!.closest('.ct-recent__row, .ct-heat__scroll, .ct-sr')) continue;
      for (const { 0: word, index } of node.data.matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(node, index);
        range.setEnd(node, index + word.length);
        for (const r of range.getClientRects()) {
          if (!r.width) continue;
          words++;
          // Only the eye meter has a box, so only there can words go over the top or bottom
          const over = column.matches('.ct-focus') ? Math.max(box.top - r.top, r.bottom - box.bottom) : 0;
          const by = Math.max(box.left - r.left, r.right - box.right, over);
          if (by > 1) return { words, out: `“${word}” is ${Math.round(by)}px outside .${column.className.split(' ')[0] || column.parentElement!.className}` };
        }
      }
    }
  }
  return { words, meters: document.querySelectorAll('.ct-rx .ct-focus').length, out: '' };
};
for (const [name, address, count] of [
  ['Test result', '/my-results/test-1', 1],
  ['Test result', '/my-results/test-12', 12],
  ['My results', '/my-results', 3],
  ['My results', '/my-results', 12],
] as const)
  check(`Small tablets, ${name} with ${count} saved: no words outside the eye meter’s box or their column`, address, async (tab) => {
    await tab.locator('.ct-rx').waitFor();
    await tab.evaluate(() => document.fonts.ready.then(() => undefined));
    for (const width of TABLETS) {
      await tab.setViewportSize({ width, height: 1000 });
      await frames(tab);
      const { words, meters, out } = await tab.evaluate(wordOutside);
      must(!out, `At ${width}px wide, ${out}`);
      must(words > 50 && meters, `At ${width}px wide, it found ${words} words and ${meters} eye meters, so it didn’t check the card`);
    }
  }, { tests: history(count) }); // prettier-ignore

// ---------- Text at 200% on a phone ----------
// A 390px phone with everything twice as big has 195px of room
const LARGE_TEXT = { width: PHONE.width / 2, height: PHONE.height / 2 };
const sideways = async (tab: Page) => {
  await tab.evaluate(() => document.fonts.ready.then(() => undefined));
  await frames(tab);
  const by = await tab.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  must(by <= 0, `It scrolls ${by}px sideways`);
};
/** The ten majors with the longest words in their names, and any that tie with the tenth */
const longest = (() => {
  const majors = (J('data/majors.json') as { id: string; name: string }[]).map(({ id, name }) => ({ id, letters: Math.max(...name.match(/\p{L}+/gu)!.map((w) => w.length)) }));
  const tenth = majors.map((m) => m.letters).sort((a, b) => b - a)[9];
  return majors.filter((m) => m.letters >= tenth).map((m) => `/majors/${m.id}`);
})();
const kinds = [
  ...realPages,
  '/a-wrong-address',
  '/dev/states/home/options-open',
  '/dev/states/test/round-1',
  '/dev/states/test-result/third-test',
  '/dev/states/my-results/one-test',
  '/dev/states/my-results/12-tests',
];
for (const page of new Set([...longest, ...kinds]))
  check(`Text at 200% on a 390px phone, ${page}: nothing scrolls sideways`, page, async (tab) => {
    await staged(tab);
    await sideways(tab);
  }, { viewport: LARGE_TEXT, deviceScaleFactor: 2 }); // prettier-ignore

// ---------- JavaScript off ----------
for (const page of ['/', '/test', '/majors', '/majors/geology', '/majors/microbiology', '/how-it-works', '/my-results', '/my-results/test-1', '/a-wrong-address'])
  check(`${page} with JavaScript off: the Give feedback bar is hidden`, page, async (tab) => {
    const bar = tab.locator('.ct-fbbar');
    must(await bar.count(), 'The page has no bar at all, so this checks nothing');
    must(!(await bar.locator('visible=true').count()), 'It shows, and pressing it does nothing');
  }, { javaScriptEnabled: false }); // prettier-ignore

// ---------- Paper ----------
const printsOnTwo = async (tab: Page, what: string) => {
  await tab.locator('.ct-rx').waitFor();
  await tab.evaluate(() => document.fonts.ready.then(() => document.querySelector('[data-sample-content]')?.remove())); // only the sample site has it
  const pages = readPdf(await tab.pdf({ preferCSSPageSize: true, printBackground: true })).length;
  must(pages <= 2, `${what} takes ${pages} pages`);
};
// Every saved test in the samples, a few at a time
const PER_CHECK = 13;
for (const count of [1, 2, 3, 12, 51]) {
  const numbers: number[] = history(count).map((t: { number: number }) => t.number).slice(-50); // the newest 50 are kept
  for (let i = 0; i < numbers.length; i += PER_CHECK) {
    const some = numbers.slice(i, i + PER_CHECK);
    check(`Printing a test result, tests ${some[0]} to ${some.at(-1)} of ${count}: two pages at most`, `/my-results/test-${some[0]}`, async (tab, { site }) => {
      const long: string[] = [];
      for (const number of some) {
        await tab.goto(`${site}/my-results/test-${number}`, { waitUntil: 'networkidle' });
        await printsOnTwo(tab, `Test ${number}`).catch((e) => long.push(e.message));
      }
      must(!long.length, long.join('. '));
    }, { tests: history(count), viewport: DESKTOP }); // prettier-ignore
  }
}
for (const state of Object.keys(testResultStates).filter((s) => !['missing', 'no-scripts'].includes(s)))
  check(`Printing a test result, /dev/states/test-result/${state}: two pages at most`, `/dev/states/test-result/${state}`, async (tab) => {
    await staged(tab);
    await printsOnTwo(tab, 'It');
  }, { viewport: DESKTOP }); // prettier-ignore
