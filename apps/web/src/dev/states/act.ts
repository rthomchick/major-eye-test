// Presses what a private state page needs, once the page can really take a press. The checks wait for data-staged="ready", which it says only
// when the page shows what the state is meant to show. If that never happens, it never says so, and the checks fail.
import type { Shown, Step } from './steps.ts';

const { steps, shows }: { steps: Step[]; shows: Shown[] } = JSON.parse(document.getElementById('staged-steps')!.textContent!);
const settle = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
const PATIENCE = 25_000; // ms, for a slow computer
const until = async <T>(what: string, look: () => T | undefined | null | false) => {
  for (const start = performance.now(); performance.now() - start < PATIENCE; ) {
    const found = look();
    if (found) return found;
    await new Promise((r) => setTimeout(r, 20));
  }
  throw new Error(`This state couldn’t finish: ${what}`);
};
const idle = () => new Promise<void>((done) => ('requestIdleCallback' in window ? requestIdleCallback(() => done(), { timeout: 1000 }) : setTimeout(done, 50)));
/** Waits until React has nothing left to do. A part can draw itself again as it starts, and a press on what it replaces is lost. */
const quiet = async () => {
  for (let seen = -1, tries = 0; seen !== window.reactDrew!.times && tries < 50; tries++) {
    seen = window.reactDrew!.times;
    await settle();
    await idle();
  }
};
const canBeSeen = (e: Element) => e.getClientRects().length > 0 && getComputedStyle(e).visibility === 'visible';
const wordsIn = (e: HTMLElement) => e.innerText.trim().replace(/\s+/g, ' ');
const forThisScreen = ({ under }: { under?: number }) => !under || window.innerWidth < under;

// A part loses its "ssr" mark before React has started it, so that alone isn't enough
await until('its parts never started', () => [...document.querySelectorAll('astro-island')].every((part) => !part.hasAttribute('ssr') && window.reactDrew!.parts.has(part)));
await quiet();
for (const step of steps) {
  if ('press' in step && !forThisScreen(step)) continue;
  const selector = 'press' in step ? step.press : step.pick;
  const words = 'press' in step ? step.saying : undefined;
  const target = await until(`nothing to press matches ${selector} ${words ?? ''}`, () =>
    [...document.querySelectorAll<HTMLElement>(selector)].find((e) => canBeSeen(e) && !e.matches(':disabled') && (!words || e.textContent!.trim().startsWith(words))),
  );
  if ('press' in step) {
    const timer = window.setTimeout;
    if (step.stays) window.setTimeout = (() => 0) as unknown as typeof timer;
    target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    window.setTimeout = timer;
  } else {
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')!.set!.call(target, step.value);
    target.dispatchEvent(new Event('change', { bubbles: true }));
  }
  await quiet();
}
// The college map loads when it's scrolled to, so a picture of the whole page needs it scrolled to first
const map = [...document.querySelectorAll('.ct-cmap')].find((e) => e.getClientRects().length);
if (map) {
  map.scrollIntoView({ behavior: 'instant' });
  await until('the college map never loaded', () => map.querySelector('path[d^="M"]'));
}
await new Promise((r) => setTimeout(r, steps.length ? 500 : 0)); // the college list waits a moment before it says it's loading
for (const { find, saying, count } of shows.filter(forThisScreen))
  await until(`its presses didn’t count, because ${find} ${saying ?? ''} isn’t there`, () => {
    const found = [...document.querySelectorAll<HTMLElement>(find)].filter((e) => canBeSeen(e) && (!saying || `${wordsIn(e)} `.startsWith(`${saying} `))).length;
    return count === undefined ? found > 0 : found === count;
  });
window.scrollTo(0, 0);
document.documentElement.dataset.staged = 'ready';
