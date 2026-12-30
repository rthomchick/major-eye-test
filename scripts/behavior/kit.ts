// What the behavior checks share. Each page has its own file here, and scripts/check-behavior.ts runs them all.
import fs from 'node:fs';
import type { BrowserContextOptions, Page } from 'playwright';
import { engine } from '../browser.ts';

export const J = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'));
export const DESKTOP = { width: 1280, height: 800 };
export const PHONE = { width: 390, height: 664 };
/** Safari’s Tab key skips links unless the student changes a setting. Option and Tab always reaches them, so that’s what these checks press there. */
export const TAB = engine === 'webkit' ? 'Alt+Tab' : 'Tab';
export const history = (count: number) => J(`fixtures/histories/${count}-tests.json`).tests;
const fillIn = (words: string, fill: Record<string, string | number>) => words.replace(/\{(\w+)\}/g, (_, key) => String(fill[key]));
export const app = (id: string, fill: Record<string, string | number> = {}): string => fillIn(J('data/app-text.json').find((t: any) => t.id === id).text, fill);
/** A page's own words: const say = wordsOf('home') */
export const wordsOf =
  (page: string) =>
  (id: string, fill: Record<string, string | number> = {}): string =>
    fillIn(J(`data/pages/${page}.json`).text.find((t: any) => t.id === id).text, fill);

class Wrong extends Error {}
export const must = (ok: unknown, what: string) => {
  if (!ok) throw new Wrong(what);
};
export type Options = BrowserContextOptions & { tests?: any[]; before?: (tab: Page) => Promise<unknown> };
export type Check = { name: string; page: string; options?: Options; run: (tab: Page, seen: { requests: string[]; site: string }) => Promise<void> };
export const checks: Check[] = [];
export const check = (name: string, page: string, run: Check['run'], options: Options = {}) => checks.push({ name, page, run, options });

export const frames = (tab: Page) => tab.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
export const ready = (tab: Page) => tab.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
/** Makes the processor slower. Only Chromium can, so in another browser the check runs at normal speed. */
export const slowDown = async (tab: Page, times: number) => {
  if (engine === 'chromium') await (await tab.context().newCDPSession(tab)).send('Emulation.setCPUThrottlingRate', { rate: times });
};
export const scrollTo = async (tab: Page, y: number) => {
  await tab.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
  await frames(tab);
};
export const boxes = (tab: Page) =>
  tab.evaluate(() => {
    const box = (s: string) => {
      const b = document.querySelector(s)?.getBoundingClientRect();
      return b && { top: b.top, bottom: b.bottom, height: b.height };
    };
    return { y: scrollY, header: box('[data-header]')!, crumb: box('[data-crumb]')!, menu: box('[data-section-menu]')! };
  });
export const text = (tab: Page, selector: string) => tab.locator(selector).first().innerText();
/** The ten majors with the longest words in their names, and any that tie with the tenth */
export const longestNames = () => {
  const majors = (J('data/majors.json') as { id: string; name: string }[]).map(({ id, name }) => ({ id, letters: Math.max(...name.match(/\p{L}+/gu)!.map((w) => w.length)) }));
  const tenth = majors.map((m) => m.letters).sort((a, b) => b - a)[9];
  return majors.filter((m) => m.letters >= tenth).map((m) => `/majors/${m.id}`);
};
/** Runs in the page: every word in `inside` that goes past the edge of its own `box`, and how many words it looked at */
export const wordsPast = ({ box, inside = '' }: { box: string; inside?: string }) => {
  const past: string[] = [];
  let words = 0;
  for (const e of document.querySelectorAll<HTMLElement>(box)) {
    if (!e.getClientRects().length) continue;
    const edge = e.getBoundingClientRect();
    const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const node = walk.currentNode as Text;
      const from = node.parentElement!;
      if (from.closest('.ct-sr') || (inside && !from.closest(inside)) || !from.checkVisibility({ visibilityProperty: true })) continue;
      for (const { 0: word, index } of node.data.matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(node, index);
        range.setEnd(node, index + word.length);
        for (const r of range.getClientRects()) {
          if (!r.width) continue;
          words++;
          const by = Math.max(edge.left - r.left, r.right - edge.right, edge.top - r.top, r.bottom - edge.bottom);
          if (by > 0.5) past.push(`“${word}” is ${by.toFixed(1)}px past the edge`);
        }
      }
    }
  }
  return { words, past };
};
export const near = (a: number, b: number, by = 1.5) => Math.abs(a - b) <= by;

// ---------- Checks that every page needs ----------
/** Loading it asks no other site for anything, sets no cookies, saves nothing, and moves nothing */
export const loadsQuietly = (page: string) =>
  check(`Loading ${page}: asks no other site for anything, sets no cookies, and nothing jumps`, page, async (tab, { requests, site }) => {
    await tab.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
        window.scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 40));
      }
    });
    await tab.waitForLoadState('networkidle');
    const others = requests.filter((r) => !r.startsWith(site) && !r.startsWith('data:'));
    must(!others.length, `It asked for ${others[0]}`);
    must(!(await tab.context().cookies()).length, 'It set a cookie');
    must((await tab.evaluate(() => Object.keys(localStorage).length)) === 0, 'It saved something before the student did anything');
    const shift = await tab.evaluate(() => (window as any).shift as number);
    must(shift < 0.05, `The page jumps by ${shift.toFixed(3)}, over 0.05`);
  }, { before: (tab) => tab.addInitScript(() => {
    (window as any).shift = 0;
    new PerformanceObserver((l) => l.getEntries().forEach((e: any) => e.hadRecentInput || ((window as any).shift += e.value))).observe({ type: 'layout-shift', buffered: true });
  }) }); // prettier-ignore

/** The Tab key reaches everything, and every stop can be seen */
export const worksByKeyboard = (page: string) => {
  for (const [screen, viewport] of [['desktop', DESKTOP], ['phone', PHONE]] as const)
    check(`Keyboard alone, ${screen}, ${page}: Tab reaches everything, in order, and you can always see where you are`, page, async (tab) => {
      const seen = new Set<string>();
      let last = '';
      for (let i = 0; i < 400; i++) {
        await tab.keyboard.press(TAB);
        await tab.waitForTimeout(15);
        const at = await tab.evaluate(() => {
          const e = document.activeElement as HTMLElement;
          if (!e || e === document.body) return undefined;
          const own = (e.matches('input[type=radio], input[type=checkbox], .ct-toolbtn select') && e.closest('label')) || e;
          const box = own.getBoundingClientRect();
          (e as any).dataset.tabbed = 'yes';
          const pinned = e.closest('[data-header], [data-crumb], [data-section-menu], .site-feedback');
          // What's drawn at its middle. If that's a pinned bar, the bar covers it.
          // Something taller than the room between the bars can't all show, so its start has to.
          const room = document.querySelector('.site-feedback')!.getBoundingClientRect().top - Math.max(0, document.querySelector('[data-section-menu], [data-crumb], [data-header]')?.getBoundingClientRect().bottom ?? 0);
          const over = document.elementFromPoint(box.left + Math.min(box.width / 2, 40), box.height > room ? box.top + 12 : box.top + box.height / 2);
          const covered = box.bottom < 0 || box.top > innerHeight || !!over?.closest('[data-header], [data-crumb], [data-section-menu], .site-feedback');
          const style = [own, e, e.firstElementChild].filter(Boolean).map((x) => getComputedStyle(x as Element));
          const ring = style.some((s) => (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none') || !!e.closest('svg');
          return { id: `${e.tagName} ${e.className?.toString().slice(0, 30)} “${(e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 40)}”`, hidden: !pinned && covered, ring, bar: !!e.closest('.site-feedback') };
        });
        if (!at) break;
        last = at.id;
        seen.add(at.id);
        must(at.ring, `${at.id} has no outline when it’s focused`);
        must(!at.hidden, `${at.id} is hidden behind a pinned bar when it’s focused`);
        if (at.bar) break;
      }
      must(/feedback/i.test(last), `Tab stopped at ${last}, before Give feedback`);
      const missed = await tab.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('a[href], button, select, input')]
          .filter((e) => e.getClientRects().length && e.tabIndex >= 0 && !e.dataset.tabbed && !(e instanceof HTMLInputElement && e.type === 'radio') && !(e as any).disabled)
          .map((e) => (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 40)),
      );
      must(!missed.length, `Tab never reaches ${missed.join(', ')}`);
    }, { viewport }); // prettier-ignore
};

/** Text at 200% is the same as a screen half as wide */
export const fitsLargeText = (page: string) => {
  for (const [screen, viewport] of [['desktop', { width: 640, height: 400 }], ['phone', { width: 320, height: 568 }]] as const)
    check(`Text at 200%, ${screen}, ${page}: nothing scrolls sideways`, page, async (tab) => {
      const by = await tab.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      must(by <= 0, `It scrolls ${by}px sideways`);
      const cut = await tab.evaluate(() => {
        const off = [...document.querySelectorAll<HTMLElement>('h1, h2, h3, p, li, dt, dd')].find((e) => e.getClientRects().length && e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.ct-tabs, .ct-sectionnav, [class*="scroll"]'));
        return off?.textContent?.slice(0, 60);
      });
      must(!cut, `“${cut}” runs off the side`);
    }, { viewport, deviceScaleFactor: 2 }); // prettier-ignore
};
