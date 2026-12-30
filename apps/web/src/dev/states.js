// Reads the list of states from docs/state-checks.md, so /dev/states can't fall out of step with it.
const cells = (line) =>
  line
    .split('|')
    .slice(1, -1)
    .map((c) => c.trim().replaceAll('`', ''));

// A state with several images can have an address for each one. The list opens the first.
const first = (address) => (address && typeof address === 'object' ? Object.values(address)[0] : address);

/**
 * [{ page, states: [{ name, check, image, href, says }] }], in the document's order. `built` says which states open, and where. `testedOnly` names
 * the test of each state that has no page to open. A state with no address says why.
 */
export function readStates(markdown, built = {}, testedOnly = {}) {
  const pages = markdown
    .split(/^## /m)
    .slice(1)
    .filter((part) => part.includes('| State | How to check | Image |'))
    .map((part) => {
      const page = part.split('\n')[0].trim();
      const lines = part.split('\n').filter((l) => l.startsWith('| '));
      const states = lines
        .slice(lines.findIndex((l) => l.startsWith('| State |')) + 2)
        .map(cells)
        .map(([name, check, image]) => {
          const href = first(built[page]?.[name]);
          return { name, check, image, href, says: href ? undefined : testedOnly[page]?.[name] ? 'Automatic test only' : 'Not built yet' };
        });
      return { page, states };
    });

  const total = pages.reduce((n, p) => n + p.states.length, 0);
  const says = Number(markdown.match(/There are (\d+) states/)?.[1]);
  if (total !== says) throw new Error(`docs/state-checks.md says there are ${says} states, but its tables have ${total}.`);
  for (const [page, states] of [built, testedOnly].flatMap(Object.entries))
    for (const name of Object.keys(states))
      if (!pages.find((p) => p.page === page)?.states.some((s) => s.name === name))
        throw new Error(`built-states.js has “${page}: ${name}”, which isn’t in docs/state-checks.md.`);
  for (const [page, states] of Object.entries(testedOnly))
    for (const name of Object.keys(states)) if (built[page]?.[name]) throw new Error(`built-states.js says “${page}: ${name}” has a page and also that it has only a test.`);
  return pages;
}
