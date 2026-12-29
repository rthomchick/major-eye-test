// Calls `went` with what's after the # each time a link or the address bar goes somewhere on this page. Gives back how to stop.
// "hashchange" alone misses going to the same place twice, which "popstate" tells.
const WAYS = ['popstate', 'hashchange'] as const;
export const place = () => location.hash.slice(1);
/** Whether the page opened at its address. After a reload or Back, the browser puts the student where they were. On a slow connection, they may
    have scrolled away before the scripts arrived, which HowPage.astro notes. */
export const openedThere = () => {
  const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  return !['reload', 'back_forward'].includes(visit?.type) && !('scrolled' in document.documentElement.dataset);
};
export function onArrive(went: (id: string) => void) {
  const tell = () => went(place());
  for (const way of WAYS) window.addEventListener(way, tell);
  return () => {
    for (const way of WAYS) window.removeEventListener(way, tell);
  };
}
