// Pressing a source marker, such as [5], opens the source list if it's folded and moves to that source.
// A marker is a real link, so without this it still goes to its source. Command, Control and Shift open a new tab or window, as on any link.
document.addEventListener('click', (e) => {
  const marker = (e.target as Element).closest?.('.ct-cite a');
  const number = marker?.textContent?.match(/\d+/)?.[0];
  if (!number || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault(); // the browser's own jump can't open a folded list
  const heading = document.querySelector<HTMLButtonElement>('.ct-sources__acc');
  if (heading?.getAttribute('aria-expanded') === 'false') heading.click();
  // Wait for the list to open
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const item = document.getElementById(`source-${number}`);
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      item?.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
      item?.querySelector('a')?.focus({ preventScroll: true });
    }),
  );
});
export {};
