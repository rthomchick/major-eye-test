// Draws the related-majors map of all 290 majors at three widths. Fails if two names overlap, or one major's circle covers another's.
//   node scripts/check-map.ts [major ids]
// Opening 290 pages three times is slow. So this opens one real page at each width, for its fonts, styles and size, and swaps in each
// major's map, drawn by the same code the page uses: relatedMap() and Carotte's MajorMap.
import fs from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readCatalog } from '../apps/web/integrations/catalog.mjs';
import { relatedMap } from '../apps/web/src/major/related.ts';
import { MajorMap, setText } from '../packages/carotte/components/carotte.mjs';
import { withSite } from './browser.ts';

const WIDTHS = [390, 900, 1280];
// GitHub's Linux computer seems to round each letter to whole pixels, which phones and Macs don't, so long lines came out wider there. This
// turns the rounding off, and gives the phone's screen two dots per pixel, the fewest that phones usually have.
const LETTERS = ['--font-render-hinting=none'];
const dots = (width: number) => (width < 600 ? 2 : 1);
const PAGE = 'geology';
const RULES = {
  names: 'No two names on the map overlap',
  circles: 'No major’s circle, with the space around it that can be pressed, covers another’s',
};
const read = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'));
const byId = (list: { id: string; name: string }[]) => Object.fromEntries(list.map((x) => [x.id, x.name]));

setText(read('data/app-text.json'));
const names = { fields: byId(read('data/fields.json')), types: byId(read('data/interest-types.json')) };
const catalog = readCatalog('data');
const wanted = process.argv.slice(2);
const majors: { id: string; name: string }[] = wanted.length ? catalog.filter((m: { id: string }) => wanted.includes(m.id)) : catalog;
const drawer = (from: ReturnType<typeof readCatalog>, layout: string) => {
  const mapFor = relatedMap(from, names);
  return (id: string) => renderToStaticMarkup(createElement(MajorMap, { ...mapFor(id, id), level: 3, layout }));
};

// Runs inside the page: where everything on its own map is
function places() {
  return [...document.querySelectorAll('.ct-mmap__lab, .ct-mmap__node')].map((e) => {
    const r = e.getBoundingClientRect();
    return `${e.textContent}|${r.width.toFixed(1)}|${r.height.toFixed(1)}|${(r.left - e.closest('svg')!.getBoundingClientRect().left).toFixed(1)}|${(r.top - e.closest('svg')!.getBoundingClientRect().top).toFixed(1)}`;
  }).join('\n');
}

// Runs inside the page: swaps in each map and measures it, in the drawing's own units
function measure(maps: { name: string; html: string }[]) {
  const pen = document.createElement('canvas').getContext('2d')!;
  const inks = new Map<string, TextMetrics>();
  const place = document.querySelector('.ct-mmap')!.parentElement!;
  return maps.map(({ name, html }) => {
    place.innerHTML = html;
    // Each letter by itself, without the blank space around it. Whole lines have empty corners, such as under a word whose first
    // letters don't hang down, and two of those can meet when no letters do.
    const letters = (e: SVGTextContentElement) => {
      const style = getComputedStyle(e);
      const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      return [...e.textContent!].map((letter, i) => {
        const m = inks.get(font + letter) ?? ((pen.font = font), pen.measureText(letter));
        inks.set(font + letter, m);
        const start = e.getStartPositionOfChar(i);
        return { left: start.x - m.actualBoundingBoxLeft, right: start.x + m.actualBoundingBoxRight, top: start.y - m.actualBoundingBoxAscent, bottom: start.y + m.actualBoundingBoxDescent };
      });
    };
    const labels = [...place.querySelectorAll<SVGTextElement>('.ct-mmap__lab')].map((e) => {
      const lines = [...e.querySelectorAll('tspan')];
      return { says: lines.map((t) => t.textContent).join(' ') || e.textContent!, letters: (lines.length ? lines : [e]).flatMap(letters) };
    });
    const circles = [...place.querySelectorAll('.ct-mmap__node')].map((e) => {
      const [dot, press] = ['.ct-mmap__dot', '.ct-mmap__hit'].map((part) => e.querySelector(part)!.getBoundingClientRect());
      return { x: dot.left + dot.width / 2, y: dot.top + dot.height / 2, press: press.width / 2 };
    });
    const found: { rule: 'names' | 'circles'; pair: string; by: number }[] = [];
    labels.forEach((a, i) =>
      labels.slice(i + 1).forEach((b, k) => {
        const j = i + 1 + k;
        const pair = `“${a.says}” and “${b.says}”`;
        const shared = Math.max(
          ...a.letters.flatMap((p) => b.letters.map((q) => Math.min(p.right - q.left, q.right - p.left, p.bottom - q.top, q.bottom - p.top))),
        );
        // Computers draw letters up to a pixel apart, so sharing one is only a near miss
        if (shared > 1) found.push({ rule: 'names', pair, by: shared });
        const [c, d] = [circles[i], circles[j]];
        const covered = c.press + d.press - Math.hypot(c.x - d.x, c.y - d.y);
        if (covered > 0.5) found.push({ rule: 'circles', pair, by: covered });
      }),
    );
    return { name, drawn: circles.length > 1 && circles.length === labels.length, found };
  });
}

const started = Date.now();
const stops: string[] = [];
const failing = new Set<string>();
let measured = 0;
await withSite(async (site, browser) => {
  await Promise.all(
    WIDTHS.map(async (width) => {
      const tab = await browser.newPage({ viewport: { width, height: 800 }, deviceScaleFactor: dots(width), reducedMotion: 'reduce' });
      await tab.goto(`${site}/majors/${PAGE}`, { waitUntil: 'networkidle' });
      await tab.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
      await tab.evaluate(() => document.fonts.ready.then(() => undefined));
      const layout = (await tab.locator('.ct-mmap--phone').count()) ? 'phone' : 'desktop';
      const swap = (html: string) => tab.evaluate((h) => void (document.querySelector('.ct-mmap')!.parentElement!.innerHTML = h), html);

      // The page's own map and the one drawn here have to be the same, or the rest proves nothing
      const own = await tab.evaluate(places);
      await swap(drawer(readCatalog('.samples'), layout)(PAGE));
      if (own !== (await tab.evaluate(places))) stops.push(`STOP  scripts/check-map.ts: the map it draws isn’t the one on /majors/${PAGE} at ${width}px wide`);

      const draw = drawer(catalog, layout);
      const maps = await tab.evaluate(measure, majors.map((m) => ({ name: m.name, html: draw(m.id) })));
      measured += maps.filter((m) => m.drawn).length;
      for (const rule of ['names', 'circles'] as const) {
        const bad = maps.filter((m) => m.found.some((f) => f.rule === rule));
        if (!bad.length) continue;
        bad.forEach((m) => failing.add(m.name));
        const worst = bad.flatMap((m) => m.found.filter((f) => f.rule === rule).map((f) => ({ ...f, on: m.name }))).sort((a, b) => b.by - a.by)[0];
        stops.push(`STOP  packages/carotte/components/src/major.jsx (MajorMap): ${RULES[rule]}. ${bad.length} of ${maps.length} maps fail at ${width}px wide. The worst is ${worst.pair}, by ${worst.by.toFixed(1)}px, on the map for ${worst.on}`);
      }
    }),
  );
}, LETTERS);
const expected = majors.length * WIDTHS.length;
if (!expected || measured !== expected) stops.push(`STOP  scripts/check-map.ts: it measured ${measured} maps, not ${expected}`);
stops.sort().forEach((s) => console.log(s));
const time = `${((Date.now() - started) / 1000).toFixed(1)} seconds`;
console.log(stops.length ? `${failing.size} of ${majors.length} majors have a map to fix (${time})` : `The maps of all ${majors.length} majors pass at ${WIDTHS.join(', ')}px wide (${time})`);
process.exit(stops.length ? 1 : 0);
