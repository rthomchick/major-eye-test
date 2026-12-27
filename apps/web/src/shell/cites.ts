// Pressing a source marker, such as [5], opens the source list if it's folded and moves to that source.
document.addEventListener('click', (e) => {
  const marker = (e.target as Element).closest?.('.ct-cite button');
  const number = marker?.textContent?.match(/\d+/)?.[0];
  if (!number) return;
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
