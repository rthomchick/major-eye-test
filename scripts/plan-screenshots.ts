// Decides which screenshots to take, at what size, and which picture each one goes beside.
import path from 'node:path';

export type Shot = { page: string; state: string; check: string; screen: 'desktop' | 'phone'; href: string; width: number; height: number; beside?: string; file: string };
type State = { name: string; check: string; image: string };
type Address = string | Record<string, string>;

export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// With no picture to match, the usual page sizes in docs/spec.md
const USUAL = { desktop: [1280, 800], phone: [390, 664] } as const;

/** "home/first-visit (desktop and phone), …" becomes [{ name, screen }] */
export const imagesIn = (cell: string) =>
  cell
    .split(/,\s*/)
    .filter(Boolean)
    .flatMap((part) => {
      const m = part.match(/^([\w-]+\/[\w-]+) \((desktop and phone|desktop|phone)\)$/);
      if (!m) throw new Error(`docs/state-checks.md: “${part}” isn’t an image name followed by its sizes`);
      return m[2].split(' and ').map((screen) => ({ name: m[1], screen: screen as 'desktop' | 'phone' }));
    });

/** `sizeOf` gives a picture's size, or nothing if there's no such file. */
export function plan(pages: { page: string; states: State[] }[], built: Record<string, Record<string, Address>>, sizeOf: (file: string) => [number, number] | undefined): Shot[] {
  const shots: Shot[] = [];
  for (const { page, states } of pages)
    for (const { name: state, check, image } of states) {
      const address = built[page]?.[state];
      if (!address) continue;
      const hrefFor = (name?: string) => (typeof address === 'string' ? address : (address[name ?? ''] ?? Object.values(address)[0]));
      for (const screen of ['desktop', 'phone'] as const) {
        const start = path.posix.join(slug(page), `${slug(state)}-${screen}`);
        const approved = `approved-screenshots/${start}.png`;
        const drawn = imagesIn(image).filter((i) => i.screen === screen);
        // An approved screenshot shows the state itself, so it beats the nearest drawing of another one
        const besides = sizeOf(approved) && check !== 'Matches its image' ? [{ file: approved, name: undefined }] : drawn.map((i) => ({ file: `design/${i.name}-${screen}.png`, name: i.name }));
        for (const b of besides) {
          const size = sizeOf(b.file);
          if (!size) throw new Error(`docs/state-checks.md: “${page}: ${state}” names ${b.file}, which doesn’t exist`);
          const file = besides.length > 1 ? `${start}-${path.posix.basename(b.file, `-${screen}.png`)}` : start;
          shots.push({ page, state, check, screen, href: hrefFor(b.name), width: size[0], height: size[1], beside: b.file, file });
        }
        if (!besides.length) shots.push({ page, state, check, screen, href: hrefFor(), width: USUAL[screen][0], height: USUAL[screen][1], file: start });
      }
    }
  return shots;
}
