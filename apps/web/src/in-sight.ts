/** The room a student sees a page in: under the pinned bars, and above the feedback bar */
const room = () => {
  const [from = 0] = [...document.querySelectorAll('[data-header], [data-crumb], [data-section-menu]')].map((bar) => bar.getBoundingClientRect().bottom).sort((a, b) => b - a);
  return { from: Math.max(0, from), to: document.querySelector('.site-feedback')?.getBoundingClientRect().top ?? innerHeight };
};
const isInSight = (part: Element) => {
  const { top, bottom } = part.getBoundingClientRect();
  const { from, to } = room();
  return top >= from && bottom <= to;
};
/** Moves the page, at once, if any of these can't be seen. The last one ends up in the middle, so what's just above it shows too. */
export const bringInSight = (...parts: Element[]) => {
  if (!parts.every(isInSight)) parts.at(-1)?.scrollIntoView({ block: 'center', behavior: 'instant' });
};
