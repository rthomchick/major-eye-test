// Presses what a private state page needs, once the page's own scripts are running. The checks wait for data-staged="ready".
import type { Step } from './steps.ts';

const steps: Step[] = JSON.parse(document.getElementById('staged-steps')!.textContent!);
const settle = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
const until = async <T>(what: string, look: () => T | undefined | null | false) => {
  for (let i = 0; i < 300; i++) {
    const found = look();
    if (found) return found;
    await new Promise((r) => setTimeout(r, 20));
  }
  throw new Error(`This state couldn’t finish: ${what}`);
};

await until('its scripts never started', () => !document.querySelector('astro-island[ssr]'));
await settle();
for (const step of steps) {
  if ('press' in step && step.under && window.innerWidth >= step.under) continue;
  const selector = 'press' in step ? step.press : step.pick;
  const words = 'press' in step ? step.saying : undefined;
  const target = await until(`nothing matches ${selector} ${words ?? ''}`, () =>
    [...document.querySelectorAll<HTMLElement>(selector)].find((e) => e.getClientRects().length && (!words || e.textContent!.trim().startsWith(words))),
  );
  if ('press' in step) target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  else {
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')!.set!.call(target, step.value);
    target.dispatchEvent(new Event('change', { bubbles: true }));
  }
  await settle();
}
// The college map loads when it's scrolled to, so a picture of the whole page needs it scrolled to first
const map = [...document.querySelectorAll('.ct-cmap')].find((e) => e.getClientRects().length);
if (map) {
  map.scrollIntoView({ behavior: 'instant' });
  await until('the college map never loaded', () => map.querySelector('path[d^="M"]'));
}
await new Promise((r) => setTimeout(r, steps.length ? 500 : 0)); // the college list waits a moment before it says it's loading
window.scrollTo(0, 0);
document.documentElement.dataset.staged = 'ready';
