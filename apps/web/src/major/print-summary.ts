// Prints the summary instead of the page. The browser's own Print still prints the page, because only this button marks
// the page first. Summary.astro has the summary, and styles/summary.css says how it looks on paper.
import { student } from '../student.ts';

// A US Letter page with half-inch margins, less about a line, because a printer's fonts can come out a little taller. In CSS, an inch is 96px.
const WIDTH = '7.5in';
const ROOM = 9.8 * 96;

export function printSummary() {
  const root = document.documentElement;
  const summary = document.querySelector<HTMLElement>('[data-summary]');
  if (!summary) return;
  // The route that's chosen on the page
  const { route } = student().settings();
  for (const part of summary.querySelectorAll<HTMLElement>('[data-route]')) part.hidden = part.dataset.route !== route;
  summary.querySelector('[data-address]')!.textContent = location.host + location.pathname;

  // Measured where nobody sees it. If it runs over, each list drops its third line. If that isn't enough to fit it on one
  // page, the third lines come back and it goes on to a second.
  summary.classList.remove('is-short');
  summary.style.cssText = `display: block; visibility: hidden; position: absolute; inset: 0 auto auto 0; width: ${WIDTH}`;
  // Only the sample site has a bar above the header. It prints, with 10px under it.
  const above = document.querySelector('[data-header]')?.previousElementSibling as HTMLElement | null;
  const bar = above ? above.offsetHeight + 10 : 0;
  const over = () => summary.offsetHeight + bar > ROOM;
  if (over()) {
    summary.classList.add('is-short');
    if (over()) summary.classList.remove('is-short');
  }
  summary.style.cssText = '';

  root.dataset.print = 'summary';
  // Phones carry on while the print window is open, so this waits until it closes
  window.addEventListener('afterprint', () => delete root.dataset.print, { once: true });
  window.print();
}
