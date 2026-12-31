// Opens the pages of the sample site in a browser and measures them. Names the file, the rule and the page.
//   node scripts/check-pages.ts [--page /some/address]
// The pages are /dev/components, and every state and real page in apps/web/src/dev/built-states.js.
import fs from 'node:fs';
import { share } from './check-steps.ts';
import { SIZES, TABS, addresses, built, each, realPages, scriptsOff, staged, withSite } from './browser.ts';

const only = process.argv.indexOf('--page');
const states = Object.values(built).flatMap((p) => Object.entries(p));
const off = new Set(states.flatMap(([name, a]) => (scriptsOff(name) ? addresses(a) : [])));
// The private previews of a printed page. Nobody taps paper, so the size of tap targets is the one rule they skip.
const onPaper = new Set(states.flatMap(([name, a]) => (name === 'Printed' ? addresses(a).filter((page) => page.startsWith('/dev/states/')) : [])));
// The private review page: a full guide, a draft that stopped, and a job
const REVIEW = ['/dev/review', '/dev/review/geology', '/dev/review/hydrology', '/dev/review/geological-technician'];
const pages = only > 0 ? [process.argv[only + 1]] : [...new Set(['/dev/components', ...REVIEW, ...realPages, ...states.flatMap(([, a]) => addresses(a))])];
// Real pages are measured at every width from 320 to 1366px. Private states reuse their parts, so those get every 40th width, and each side
// of the widths where Carotte's layout changes.
const everyWidth = new Set(only > 0 ? pages : ['/dev/components', ...realPages]);
// The narrowest screen a student can have. Students never see /dev/components, so that one starts at 360px.
const narrowest = (page: string) => (page === '/dev/components' ? 360 : 320);
const EDGES = [600, 601, 799, 800, 860, 861, 1366];
const RULES = {
  opens: 'Every page opens without errors',
  sideways: 'No sideways scrolling from 320px to 1366px wide',
  text: 'No text under 14px, except the lens description at 13px',
  tap: 'Tap targets of at least 44 by 44px, except links inside a sentence or in the Sources list. A source marker right beside another can be 30px wide, and one with another on the next line can be 24 by 24px',
};
type Rule = keyof typeof RULES;
type Found = { rule: Rule; classes: string[]; what: string; size: string };

// Which file draws something, from its class. Carotte's classes start with "ct-", and the app's don't.
const sources = [
  ...fs.readdirSync('apps/web/src', { recursive: true }).map((f) => 'apps/web/src/' + f).filter((f) => /\.(astro|jsx?|tsx?)$/.test(f)),
  ...fs.readdirSync('packages/carotte/components/src').map((f) => 'packages/carotte/components/src/' + f),
].map((file) => ({ file, text: fs.readFileSync(file, 'utf8') }));
const drawnBy = (classes: string[]) => {
  for (const c of classes)
    for (const { file, text } of sources.filter((s) => s.file.includes('carotte/components') === c.startsWith('ct-'))) {
      const i = text.search(new RegExp(`["'\`\\s]${c}(?![\\w-])`));
      if (i < 0) continue;
      const component = c.startsWith('ct-') ? [...text.slice(0, i).matchAll(/^(?:export )?(?:default )?(?:function|const) ([A-Z]\w*)/gm)].at(-1)?.[1] : undefined;
      return component ? `${file} (${component})` : file;
    }
};

// Runs inside the page
function measure() {
  const found: { rule: 'text' | 'tap'; classes: string[]; what: string; size: string }[] = [];
  const shown = (e: Element) => {
    const r = e.getBoundingClientRect();
    return r.width > 1 && r.height > 1 && e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  };
  const classes = (e: Element | null) => {
    const list: string[] = [];
    for (; e && e !== document.body; e = e.parentElement) list.push(...e.classList);
    return list;
  };
  const words = (s?: string | null) => (s ?? '').replace(/\s+/g, ' ').trim().slice(0, 40);

  // Text, at the size it's drawn. A drawing's text shrinks with the drawing.
  const text = (e: Element, says: string, style = getComputedStyle(e)) => {
    const scale = e instanceof SVGGraphicsElement ? Math.hypot(e.getScreenCTM()?.a ?? 1, e.getScreenCTM()?.b ?? 0) : 1;
    const px = parseFloat(style.fontSize) * scale;
    // The one exception in docs/spec.md: 13px, on lenses under 194px wide
    const lens = e.closest('.ct-lens__desc') && e.closest('.ct-lens');
    const least = lens && lens.getBoundingClientRect().width < 194 ? 13 : 14;
    if (px < least - 0.05) found.push({ rule: 'text', classes: classes(e), what: `“${says}”`, size: `${px.toFixed(1).replace('.0', '')}px` });
  };
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const e = walk.currentNode.parentElement!;
    if (words(walk.currentNode.textContent) && !e.closest('script, style, noscript, select') && shown(e)) text(e, words(walk.currentNode.textContent));
  }
  for (const e of document.querySelectorAll<HTMLInputElement>('input:not([type=checkbox], [type=radio], [type=hidden]), textarea, select'))
    if (shown(e)) text(e, words(e.value || e.placeholder || e.getAttribute('aria-label')));
  for (const e of document.querySelectorAll('body *'))
    for (const part of ['::before', '::after']) {
      const style = getComputedStyle(e, part);
      if (/^".*[a-z0-9].*"$/i.test(style.content) && shown(e)) text(e, words(style.content.slice(1, -1)), style);
    }

  // Tap targets, by asking the page what a tap at each point would press. That counts the invisible area around small links.
  const TARGETS = 'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=radio], [role=checkbox], [role=switch], [role=link]';
  // While a sheet covers the whole screen, nothing behind it can be pressed, so only its own targets count. A sample sheet that sits inside a
  // page, as on /dev/components, covers nothing, so everything there still counts.
  const covers = (sheet: Element) => {
    let layer: Element | null = sheet;
    while (layer && getComputedStyle(layer).position !== 'fixed') layer = layer.parentElement;
    const box = layer?.getBoundingClientRect();
    const { clientWidth, clientHeight } = document.documentElement;
    return !!box && box.left <= 0 && box.top <= 0 && box.right >= clientWidth && box.bottom >= clientHeight;
  };
  // Source markers, such as [5]. A marker's own box has no height, so it's measured from its number. Two with no words between them, on the
  // same line, share the space, so each can be as narrow as 30px. Two on neighboring lines share it too, so each can be as small as 24 by 24px.
  const markers = [...document.querySelectorAll('.ct-cite a')].filter((e) => shown(e.querySelector('span')!));
  const rightBeside = (a: Element, b?: Element) => {
    if (!b) return false;
    const [one, two] = [a, b].map((e) => e.querySelector('span')!.getBoundingClientRect());
    const between = document.createRange();
    between.setStartAfter(a);
    between.setEndBefore(b);
    return !between.toString().trim() && Math.abs(one.top + one.height / 2 - two.top - two.height / 2) < 4 && two.left - one.right < 44;
  };
  const nextLine = (a: Element, b: Element) => {
    const [one, two] = [a, b].map((e) => e.querySelector('span')!.getBoundingClientRect());
    const [across, down] = [one.left + one.width / 2 - two.left - two.width / 2, one.top + one.height / 2 - two.top - two.height / 2].map(Math.abs);
    return down >= 4 && down < 44 && across < 44;
  };
  const openSheet = [...document.querySelectorAll('[aria-modal=true]')].filter(covers).at(-1);
  for (const e of document.querySelectorAll<HTMLElement>(TARGETS)) {
    const label = e.matches('[type=checkbox], [type=radio]') ? (e.closest('label') ?? (e.id ? document.querySelector<HTMLElement>(`label[for="${CSS.escape(e.id)}"]`) : null)) : null;
    const marker = e.matches('.ct-cite a');
    const own = marker ? e.querySelector<HTMLElement>('span')! : (label ?? e);
    if (!shown(own)) continue;
    if (e.closest('.ct-sources__list')) continue;
    if (openSheet && !openSheet.contains(e)) continue;
    const beside = [...(e.parentElement?.childNodes ?? [])].some((n) => n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.textContent ?? ''));
    if (e.matches('a') && getComputedStyle(e).display === 'inline' && beside) continue;

    own.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    const presses = (x: number, y: number) => {
      // Usually it's the target itself on top. Asking for only the top one is much quicker than asking for everything under the point.
      const first = document.elementFromPoint(x, y);
      if (first && (own.contains(first) || e.contains(first))) return true;
      for (const top of document.elementsFromPoint(x, y)) {
        if (own.contains(top) || e.contains(top)) return true;
        if (top.closest(TARGETS)) return false;
        // Looks under an open panel, such as the map's legend, because it closes. A pinned bar doesn't, so what it covers can't be pressed.
        let panel: Element | null = top;
        while (panel && !panel.contains(own) && !/absolute|fixed/.test(getComputedStyle(panel).position)) panel = panel.parentElement;
        if (!panel || panel.contains(own)) return false;
      }
      return false;
    };
    // How far a tap can land from the middle, both ways together. It stops at 44px, which is enough to pass.
    const reach = (x: number, y: number, dx: number, dy: number, step = 0.5) => {
      let total = 0;
      for (const way of [-1, 1]) for (let i = step; total < 44 && presses(x + way * dx * i, y + way * dy * i); i += step) total += step;
      return total;
    };
    const at = markers.indexOf(e);
    const stacked = marker && markers.some((other) => other !== e && nextLine(e, other));
    const wide = stacked ? 24 : marker && ((at > 0 && rightBeside(markers[at - 1], e)) || rightBeside(e, markers[at + 1])) ? 30 : 44;
    const boxes = [...own.getClientRects(), own.getBoundingClientRect()];
    let best = [0, 0];
    for (const b of boxes) {
      const x = b.left + b.width / 2;
      const y = b.top + b.height / 2;
      if (!presses(x, y)) continue;
      const size = [reach(x, y, 1, 0, wide < 44 ? 0.1 : 0.5), reach(x, y, 0, 1)]; // the narrowest marker is 30.2px, too close for half steps
      if (Math.min(...size) > Math.min(...best)) best = size;
      if (Math.min(...best) >= 43.5) break;
    }
    if (best[0] < wide - 0.5 || best[1] < (stacked ? 24 : 44) - 0.5) {
      const full = own.getBoundingClientRect();
      const [w, h] = [full.width, full.height].map((whole, i) => (best[i] >= 43.5 ? Math.max(best[i], whole) : best[i]));
      found.push({ rule: 'tap', classes: classes(e), what: `“${words(e.getAttribute('aria-label') || e.textContent) || e.tagName.toLowerCase()}”`, size: `${Math.round(w)} × ${Math.round(h)}px` });
    }
  }
  return { found, targets: document.querySelectorAll(TARGETS).length, markers: markers.length };
}

// Finds what sticks out past the right edge
function tooWide() {
  const de = document.documentElement;
  if (de.scrollWidth <= de.clientWidth) return null;
  const clipped = (e: Element) => {
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible') return true;
    return false;
  };
  const e = [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > de.clientWidth + 0.5 && !clipped(e)).at(-1);
  const list: string[] = [];
  for (let p: Element | null = e ?? null; p && p !== document.body; p = p.parentElement) list.push(...p.classList);
  return { by: de.scrollWidth - de.clientWidth, classes: list };
}

// Runs inside the page: measures until two measurements in a row agree. A slow computer can still be starting the page's parts, or
// redrawing them for a new size, and would report problems that aren't real.
async function untilSteady(read: () => unknown) {
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const until = Date.now() + 60_000;
  while (document.querySelector('astro-island[ssr]')) {
    if (Date.now() > until) return { result: read(), trouble: 'Some of its parts never started' };
    await frames();
  }
  const again = async () => {
    window.scrollTo({ top: 0, behavior: 'instant' }); // measuring scrolls, which moves the header out
    await frames();
    return read();
  };
  // Counted in tries, not seconds, because one measurement can take a slow computer a long time
  let last = await again();
  for (let tries = 0; tries < 20; tries++) {
    const next = await again();
    if (JSON.stringify(next) === JSON.stringify(last)) return { result: next };
    last = next;
  }
  return { result: last, trouble: 'It never stopped changing' };
}

const problems = new Map<string, { file: string; rule: Rule; page: string; what: Set<string>; size: string; widths: Set<number> }>();
const add = (page: string, width: number, f: Found) => {
  const file = drawnBy(f.classes) ?? `the page at ${page}`;
  const key = [file, f.rule, page, f.rule === 'sideways' ? '' : f.classes[0]].join('|');
  const p = problems.get(key) ?? { file, rule: f.rule, page, what: new Set(), size: f.size, widths: new Set() };
  p.what.add(f.what);
  p.widths.add(width);
  problems.set(key, p);
};
const ranges = (widths: Set<number>) => {
  const all = [...widths].sort((a, b) => a - b);
  const out: [number, number][] = [];
  for (const w of all) out.length && out.at(-1)![1] === w - 1 ? (out.at(-1)![1] = w) : out.push([w, w]);
  return out.map(([a, b]) => (a === b ? `${a}` : `${a} to ${b}`)).join(', ');
};

let targets = 0;
let markers = 0;
await withSite(async (site, browser) => {
  // Each page opens as a phone and as a computer, then changes size. A page measured at every width shares its sizes out between more tabs,
  // because /dev/components alone would keep one busy for two minutes.
  type Size = (typeof SIZES)[number];
  const jobs = pages.flatMap((page) =>
    [
      { sizes: SIZES.filter(([w]) => w < 864), from: narrowest(page), to: 863 },
      { sizes: SIZES.filter(([w]) => w >= 864), from: 864, to: 1366 },
    ].flatMap(({ sizes, from, to }): { page: string; start: Size; sizes: Size[]; from: number; to: number }[] => {
      if (!everyWidth.has(page)) return [{ page, start: sizes[0], sizes, from, to }];
      const half = Math.floor((from + to) / 2);
      return [
        ...sizes.map((size) => ({ page, start: size, sizes: [size], from: 1, to: 0 })),
        { page, start: sizes[0], sizes: [], from, to: half },
        { page, start: sizes[0], sizes: [], from: half + 1, to },
      ];
    }),
  );
  // Slowest first, so no tab waits at the end
  const slow = (page: string) => Number(page === '/dev/components') * 2 + Number(everyWidth.has(page));
  jobs.sort((a, b) => slow(b.page) - slow(a.page));
  // Most of the time goes to waiting for the page to redraw, not to work, so more tabs than usual don't slow the computer down
  await each(share(jobs), TABS * 3, async ({ page, start, sizes, from, to }) => {
    const context = await browser.newContext({ viewport: { width: start[0], height: start[1] }, reducedMotion: 'reduce', javaScriptEnabled: !off.has(page) });
    const tab = await context.newPage();
    const errors: string[] = [];
    tab.on('pageerror', (e) => errors.push(e.message));
    tab.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    const answer = await tab.goto(site + page, { waitUntil: 'networkidle' });
    if (!off.has(page)) await staged(tab).catch(() => errors.push('Its state never got ready'));
    await tab.evaluate(() => document.fonts.ready.then(() => undefined));
    if (!answer?.ok()) errors.push(`The page answers ${answer?.status()}`);
    const steady = async <T>(width: number, read: () => T): Promise<T> => {
      // With JavaScript off, nothing changes later, and the page never answers, so once is enough
      if (off.has(page)) {
        await tab.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        return tab.evaluate(read);
      }
      const { result, trouble } = (await tab.evaluate(`(${untilSteady})(${read})`)) as { result: T; trouble?: string };
      if (trouble) errors.push(`${trouble} at ${width}px wide`);
      return result;
    };
    for (const [width, height] of sizes) {
      await tab.setViewportSize({ width, height });
      const m = await steady(width, measure);
      targets += m.targets;
      markers += m.markers;
      m.found.filter((f) => f.rule !== 'tap' || !onPaper.has(page)).forEach((f) => add(page, width, f));
    }
    for (let w = from; w <= to; w++) {
      if (!everyWidth.has(page) && w % 40 && !EDGES.includes(w)) continue;
      await tab.setViewportSize({ width: w, height: 800 });
      const wide = await steady(w, tooWide);
      if (wide) add(page, w, { rule: 'sideways', classes: wide.classes, what: 'It', size: `${wide.by}px` });
    }
    for (const e of errors) add(page, start[0], { rule: 'opens', classes: [], what: e.slice(0, 160), size: '' });
    await context.close();
  });
});

const list = [...problems.values()].sort((a, b) => a.rule.localeCompare(b.rule) || a.file.localeCompare(b.file));
for (const p of list) {
  const [first, ...more] = p.what;
  const which = first + (more.length ? ` and ${more.length} more` : '');
  const says = {
    opens: which,
    sideways: `It sticks out ${p.size} too far`,
    text: `${which} ${more.length ? 'are' : 'is'} ${p.size}`,
    tap: `${which} ${more.length ? 'are' : 'is'} ${p.size}`,
  }[p.rule];
  console.log(`STOP  ${p.file}: ${RULES[p.rule]}. ${says}, on ${p.page} at ${ranges(p.widths)}px wide`);
}
if (!targets) console.log('STOP  scripts/check-pages.ts: nothing was measured');
console.log(list.length ? `${list.length} to fix` : `${pages.length} ${pages.length === 1 ? 'page passes' : 'pages pass'} at ${SIZES.length} sizes${process.env.GROUP ? ` (this is share ${process.env.GROUP})` : ''}, and don’t scroll sideways from 320 to 1366px${pages.includes('/dev/components') ? ' (/dev/components: from 360px)' : ''}`);
process.exit(list.length || !targets ? 1 : 0);
