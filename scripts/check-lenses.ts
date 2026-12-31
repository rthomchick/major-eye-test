// Checks the Test page's lenses on the private /dev/lenses page: every major fits, "5 in a row" shows only after a real fifth win and
// stays inside the glass, and a note on a phone makes the lenses smaller.
//   node scripts/check-lenses.ts
import fs from 'node:fs';
import type { Page } from 'playwright';
import type { Lab } from '../apps/web/src/dev/LensLab.tsx';
import type { TestState } from '../apps/web/src/test-rules/index.ts';
import { TABS, each, withSite } from './browser.ts';

const J = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'));
const majors: { id: string; name: string; testDescription: string }[] = J('data/majors.json');
const appWords = (id: string, fill: Record<string, string | number> = {}): string => J('data/app-text.json').find((t: any) => t.id === id).text.replace(/\{(\w+)\}/g, (_: string, k: string) => fill[k]);
const testWords = (id: string, fill: Record<string, string | number> = {}): string => J('data/pages/test.json').text.find((t: any) => t.id === id).text.replace(/\{(\w+)\}/g, (_: string, k: string) => fill[k]);
const nameOf = (id: string) => majors.find((m) => m.id === id)!.name;
const saved = J('fixtures/histories/3-tests.json').tests.map((t: any) => t.rounds);
const lab = <T>(tab: Page, work: (lab: Lab) => T) => tab.evaluate(`(${work})(window.lab)`) as Promise<T>;

class Wrong extends Error {}
const must = (ok: unknown, what: string) => {
  if (!ok) throw new Wrong(what);
};
type Check = { name: string; size: [number, number]; motion?: boolean; run: (tab: Page) => Promise<void> };
const checks: Check[] = [];

// ---------- Every major fits ----------
type Mode = 'plain' | 'badge' | 'field';
const MODES: Record<Mode, string> = { plain: 'with descriptions', badge: 'with the streak badge', field: 'with descriptions off' };
/** Runs in the page. Measures the letters themselves, not the empty space above and below them. */
const fits = async ({ ids, mode, wanted }: { ids: string[]; mode: Mode; wanted: Record<string, { name: string; testDescription: string }> }) => {
  const pen = document.createElement('canvas').getContext('2d')!;
  const wrong: string[] = [];
  const sizes = new Set<number>();
  let hidden = 0;
  for (let i = 0; i < ids.length; i += 2) {
    const [a, b] = [ids[i], ids[i + 1] ?? ids[0]];
    window.lab!.show({ a, b, kept: mode === 'badge' ? 4 : undefined, showDescriptions: mode !== 'field' });
    for (let tries = 0; !document.querySelector('.ct-lens--a')?.getAttribute('aria-label')?.startsWith(`A: ${wanted[a].name}.`) && tries < 100; tries++) await new Promise((r) => requestAnimationFrame(r));
    for (const [id, side] of [[a, 'a'], [b, 'b']]) {
      const lens = document.querySelector<HTMLElement>(`.ct-lens--${side}`)!;
      const { name, testDescription } = wanted[id];
      const box = lens.getBoundingClientRect();
      const [x, y, glass] = [box.left + box.width / 2, box.top + box.height / 2, lens.clientWidth / 2];
      sizes.add(Math.round(box.width));
      const say = (what: string) => wrong.push(`${name}: ${what}`);
      if (lens.querySelector('.ct-lens__name')!.textContent !== name) say('the wrong name shows');
      const about = lens.querySelector<HTMLElement>('.ct-lens__desc');
      if (mode !== 'field' && about?.textContent !== testDescription) say('the wrong description shows');
      if (about && !about.getClientRects().length) hidden++;
      for (const part of lens.querySelectorAll<HTMLElement>('.ct-lens__content > span')) {
        if (!part.getClientRects().length) continue;
        const what = part.className.replace('ct-lens__', '').replace('desc', 'description').replace('kept', 'badge');
        if (part.scrollHeight > part.clientHeight + 1 && getComputedStyle(part).overflow === 'hidden') say(`its ${what} is cut off`);
        const style = getComputedStyle(part);
        pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const walk = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
        let past = 0;
        while (walk.nextNode()) {
          const text = walk.currentNode as Text;
          for (const word of text.data.matchAll(/\S+/g)) {
            const range = document.createRange();
            range.setStart(text, word.index);
            range.setEnd(text, word.index + word[0].length);
            const ink = pen.measureText(word[0]);
            for (const r of range.getClientRects()) {
              if (!r.width) continue;
              const line = r.top + (r.height - ink.fontBoundingBoxAscent - ink.fontBoundingBoxDescent) / 2 + ink.fontBoundingBoxAscent;
              for (const px of [r.left, r.right]) for (const py of [line - ink.actualBoundingBoxAscent, line + ink.actualBoundingBoxDescent]) past = Math.max(past, Math.hypot(px - x, py - y) - glass);
            }
          }
        }
        if (past > 0) say(`its ${what} runs ${past.toFixed(1)}px past the lens`);
      }
    }
  }
  return { wrong, sizes: [...sizes], hidden };
};
const seen: string[] = [];
for (const [w, h] of [[1366, 641], [1280, 640], [1024, 600], [640, 400], [360, 676], [601, 962], [700, 1000], [768, 1024]] as const)
  for (const mode of Object.keys(MODES) as Mode[])
    checks.push({
      name: `All ${majors.length} majors at ${w}x${h}, ${MODES[mode]}`,
      size: [w, h],
      run: async (tab) => {
        const { wrong, sizes, hidden } = await tab.evaluate(fits, { ids: majors.map((m) => m.id), mode, wanted: Object.fromEntries(majors.map((m) => [m.id, m])) });
        // On a phone lens, the badge takes the description's place (Richard, Dec 19). Anywhere else, the description always shows.
        const phone = w <= 600 || (w > h && h <= 520 && w <= 960);
        const want = phone && mode === 'badge' ? majors.length : 0;
        must(hidden === want, `${hidden} descriptions are hidden, not ${want}`);
        must(!wrong.length, `${wrong.length} problems in a ${sizes}px lens. ${wrong.slice(0, 8).join('; ')}`);
        seen.push(`${w}x${h}, ${MODES[mode]}: all ${majors.length} fit a ${sizes}px lens`);
      },
    });

// ---------- "5 in a row" ----------
type Side = 'a' | 'b';
type How = 'click' | 'key';
const frames = (tab: Page) => tab.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const now = (tab: Page) => lab(tab, (l) => l.state());
const pick = async (tab: Page, side: Side, how: How) => {
  const { rounds } = await now(tab);
  if (how === 'key') await tab.keyboard.press(side === 'a' ? 'a' : 'ArrowRight');
  else await tab.locator(`.ct-lens--${side}`).click({ force: true }); // a lens can be pressed while its majors are still turning
  await tab.waitForFunction((n) => window.lab!.state().rounds.length === n, rounds.length + 1, { timeout: 3000 });
  await frames(tab);
};
const play = async (tab: Page, start: Parameters<Lab['play']>[0]) => {
  await tab.evaluate((s) => window.lab!.play(s), start);
  await frames(tab);
};
const sideOf = (s: TestState, major: string): Side => (s.a === major ? 'a' : 'b');
const other = (side: Side): Side => (side === 'a' ? 'b' : 'a');
/** Picks the newest major until `rounds` picks are made, so nothing wins twice in a row */
const pickNew = async (tab: Page, rounds: number, how: How) => {
  for (;;) {
    const s = await now(tab);
    if (s.rounds.length >= rounds) return;
    const last = s.rounds.at(-1);
    await pick(tab, last && s.streak ? other(sideOf(s, last[last.pick])) : 'a', how);
  }
};
/** One major wins `times` in a row, starting from a round where nothing has a streak worth keeping. Gives back the major. */
const winRow = async (tab: Page, times: number, how: How) => {
  const s = await now(tab);
  const last = s.rounds.at(-1);
  const major = s[last && s.streak ? other(sideOf(s, last[last.pick])) : 'a']!;
  for (let i = 0; i < times; i++) await pick(tab, sideOf(await now(tab), major), how);
  return major;
};
/** The message, without the major's name */
const retiredWords = appWords('lens.retired', { major: '', number: 5 }).trim();
const spoken = (tab: Page) => tab.locator('.ct-phoropter [role=status]').innerText();
const pops = (tab: Page) => tab.locator('.ct-lens__pop').allInnerTexts();
const saysNothing = async (tab: Page) => {
  const s = await now(tab);
  must(!(await pops(tab)).length, `A lens says “${(await pops(tab)).join(' ').replace(/\n/g, '. ')}”`);
  const words = await spoken(tab);
  must(!words.includes(retiredWords), `Screen readers hear “${words}”`);
  // It still reads out the new majors, so the message isn't missing just because nothing is read
  must([s.a!, s.b!].some((id) => words.includes(nameOf(id))), `Screen readers aren’t told the new major. They hear “${words}”`);
};
const saysFive = async (tab: Page, major: string) => {
  const s = await now(tab);
  must(s.out.at(-1) === major, 'The rules didn’t retire it, so this check is wrong');
  const [pop, ...more] = await pops(tab);
  must(pop?.replace(/\n/g, ' ') === `${appWords('lens.inARow', { number: 5 })} ${appWords('lens.newMajor')}` && !more.length, `The lenses say “${[pop, ...more].join(' | ')}”`);
  const [round, words] = [s.rounds.length + 1, await spoken(tab)];
  const want = [appWords('lens.retired', { major: nameOf(major), number: 5 }), ...(['a', 'b'] as const).map((x) => testWords('newMajor', { number: round, side: x.toUpperCase(), major: nameOf(s[x]!) }))].join(' ');
  must(words === want, `Screen readers hear “${words}”, not “${want}”`);
};
const five = (name: string, run: Check['run']) => checks.push({ name: `“5 in a row”: ${name}`, size: [1280, 800], motion: true, run });

for (const how of ['click', 'key'] as const) {
  five(`shows after a fifth win by ${how}, once`, async (tab) => {
    await play(tab, { rounds: 25 });
    await pickNew(tab, 2, how);
    const major = await winRow(tab, 4, how);
    await saysNothing(tab);
    await pick(tab, sideOf(await now(tab), major), how);
    await saysFive(tab, major);
    await pick(tab, 'a', how);
    must(!(await spoken(tab)).includes(retiredWords), `On the next pick, screen readers hear it again: “${await spoken(tab)}”`);
  });
  five(`shows when the fifth win by ${how} is also the last pick before a playoff`, async (tab) => {
    await play(tab, { saved, rounds: 15 });
    await pickNew(tab, 7, how);
    await saysFive(tab, await winRow(tab, 5, how));
    must((await now(tab)).arrivals.at(-1)!.kind === 'playoff', 'No playoff started, so this check is wrong');
  });
  five(`stays away when a playoff starts after a ${how}`, async (tab) => {
    await play(tab, { saved, rounds: 15 });
    await pickNew(tab, 12, how);
    must((await now(tab)).arrivals.at(-1)!.kind === 'playoff', 'No playoff started, so this check is wrong');
    await saysNothing(tab);
  });
  five(`stays away when a major on 4 wins loses just before a playoff, by ${how}`, async (tab) => {
    await play(tab, { saved, rounds: 15 });
    await pickNew(tab, 7, how);
    const major = await winRow(tab, 4, how);
    must((await now(tab)).streak === 4, 'It doesn’t have 4 wins, so this check is wrong');
    await pick(tab, other(sideOf(await now(tab), major)), how);
    must((await now(tab)).arrivals.at(-1)!.kind === 'playoff', 'No playoff started, so this check is wrong');
    await saysNothing(tab);
  });
}
five('stays away after Undo, right after a click', async (tab) => {
  for (const before of ['a pick', 'a fifth win', 'the start of a playoff']) {
    await play(tab, { saved, rounds: 15 });
    if (before === 'a pick') await pickNew(tab, 3, 'click');
    else if (before === 'a fifth win') await winRow(tab, 5, 'click');
    else await pickNew(tab, 12, 'click');
    const { rounds } = await now(tab);
    const since = Date.now();
    await lab(tab, (l) => l.undo());
    await frames(tab);
    must((await now(tab)).rounds.length === rounds.length - 1, 'Undo did nothing, so this check is wrong');
    must(Date.now() - since < 1000, 'It took over a second, so this check proves nothing');
    // The real message may still be fading from the lens that won. Undo must not add one, or say it again.
    const words = await spoken(tab);
    must(!words.includes(retiredWords), `After Undo of ${before}, screen readers hear “${words}”`);
    must(!(await pops(tab)).length, `After Undo of ${before}, a lens says “${(await pops(tab)).join(' ').replace(/\n/g, '. ')}”`);
  }
});
five('stays away when a key picks the other lens right after a click', async (tab) => {
  for (const side of ['a', 'b'] as const) {
    await play(tab, { rounds: 25 });
    const since = await tab.evaluate(() => performance.now());
    await pick(tab, side, 'click');
    await pick(tab, other(side), 'key');
    must((await tab.evaluate(() => performance.now())) - since < 1000, 'It took over a second, so this check proves nothing');
    await saysNothing(tab);
  }
});

// ---------- The gold badge stays inside the glass ----------
const FAINT = 1 / 3; // skip the end of its fade, once less than a third of it shows
const ROUNDING = 0.5; // px
/** Runs in the page. How far the badge's rounded corners reach past the glass, every 10ms of its animation. */
const badgeEdge = () => {
  const badge = document.querySelector<HTMLElement>('.ct-lens__pop')!;
  const lens = badge.closest<HTMLElement>('.ct-lens')!;
  const box = lens.getBoundingClientRect();
  const [cx, cy, glass] = [box.left + box.width / 2, box.top + box.height / 2, lens.clientWidth / 2];
  const motion = badge.getAnimations()[0];
  motion.pause();
  const moments: { ms: number; past: number; shows: number }[] = [];
  for (let ms = 0; ms < Number(motion.effect!.getComputedTiming().endTime); ms += 10) {
    motion.currentTime = ms;
    const style = getComputedStyle(badge);
    const b = badge.getBoundingClientRect();
    const r = parseFloat(style.borderTopLeftRadius) * new DOMMatrix(style.transform).a;
    let past = -Infinity;
    for (const [x, toX] of [[b.left + r, -1], [b.right - r, 1]])
      for (const [y, toY] of [[b.top + r, -1], [b.bottom - r, 1]])
        for (let turn = 0; turn <= 90; turn += 5) {
          const angle = (turn * Math.PI) / 180;
          past = Math.max(past, Math.hypot(x + toX * r * Math.cos(angle) - cx, y + toY * r * Math.sin(angle) - cy) - glass);
        }
    moments.push({ ms, past, shows: Number(style.opacity) });
  }
  return { size: Math.round(box.width), moments };
};
for (const [w, h] of [[390, 664], [390, 844], [844, 390], [1024, 600], [1366, 641], [1280, 800]] as const)
  checks.push({
    name: `The gold badge at ${w}x${h} never crosses the edge of the lens`,
    size: [w, h],
    motion: true,
    run: async (tab) => {
      await play(tab, { rounds: 25 });
      await winRow(tab, 5, 'key');
      const { size, moments } = await tab.evaluate(badgeEdge);
      const clear = moments.filter((m) => m.shows >= FAINT);
      must(clear.length > 80, `It only shows for ${clear.length * 10}ms, so this check is wrong`);
      const worst = clear.reduce((a, b) => (b.past > a.past ? b : a));
      must(worst.past <= ROUNDING, `In a ${size}px lens, its corners reach ${worst.past.toFixed(1)}px past the edge, ${worst.ms}ms in`);
      seen.push(`The gold badge at ${w}x${h}: inside a ${size}px lens for its whole animation, up to the last of its fade`);
    },
  });

// The smallest lenses on a tablet. Here it never even touches the ring, at any moment, as it grows, rests and fades.
for (const [w, h] of [[601, 962], [610, 1000], [640, 1000]] as const)
  checks.push({
    name: `The gold badge at ${w}x${h} never touches the lens’s ring, from its first moment to its last`,
    size: [w, h],
    motion: true,
    run: async (tab) => {
      await play(tab, { rounds: 25 });
      await winRow(tab, 5, 'key');
      const { size, moments } = await tab.evaluate(badgeEdge);
      must(moments.length > 80 && new Set(moments.map((m) => m.past.toFixed(1))).size > 5, 'It doesn’t move, so this check is wrong');
      const worst = moments.reduce((a, b) => (b.past > a.past ? b : a));
      must(worst.past < 0, `In a ${size}px lens, its corners reach ${worst.past.toFixed(1)}px past the ring’s inside edge, ${worst.ms}ms in`);
      seen.push(`The gold badge at ${w}x${h}: at least ${(-worst.past).toFixed(1)}px from the ring of a ${size}px lens, the whole time`);
    },
  });

// ---------- Notes on a phone ----------
const lensWidth = async (tab: Page, note?: 'playoff' | 'familiar') => {
  await tab.evaluate((n) => window.lab!.note(n), note);
  await frames(tab);
  const widths = await tab.locator('.ct-lens').evaluateAll((l) => l.map((x) => x.getBoundingClientRect().width));
  must(Math.abs(widths[0] - widths[1]) < 0.1, `The lenses are ${widths.join(' and ')}px`);
  return widths[0];
};
for (const [w, h] of [[390, 844], [440, 763], [390, 720], [390, 664], [360, 676], [320, 568]] as const)
  checks.push({
    name: `Notes at ${w}x${h}: 15px and 27px off each lens, and never under 170px`,
    size: [w, h],
    run: async (tab) => {
      const full = await lensWidth(tab);
      const free = Math.min(h / 2 - 176, w * 0.76, 300); // what the lens would be with no 170px floor
      const [one, two] = [await lensWidth(tab, 'playoff'), await lensWidth(tab, 'familiar')];
      const want = [0, 15, 27].map((off) => Math.max(170, Math.min(h / 2 - 176 - off, w * 0.76, 300)));
      must([full, one, two].every((x, i) => Math.abs(x - want[i]) < 0.6), `They’re ${[full, one, two].map((x) => x.toFixed(1)).join(', ')}px, not ${want.join(', ')}px`);
      seen.push(`Notes at ${w}x${h}: ${[full, one, two].map((x) => Math.round(x)).join(', ')}px with no note, the playoff note and the familiar note${free < 170 ? ' (already at the smallest)' : ''}`);
    },
  });
for (const [w, h, what] of [[1280, 800, 'a computer'], [844, 390, 'a phone turned sideways']] as const)
  checks.push({
    name: `Notes on ${what}: the lenses keep their size`,
    size: [w, h],
    run: async (tab) => {
      const all = [await lensWidth(tab), await lensWidth(tab, 'playoff'), await lensWidth(tab, 'familiar')];
      must(new Set(all.map((x) => x.toFixed(1))).size === 1, `They’re ${all.join(', ')}px`);
    },
  });

// ---------- The playable one on /dev/components ----------
const PLAYABLE = 'The playable Phoropter on /dev/components still shows “5 in a row”';
checks.push({
  name: PLAYABLE,
  size: [1280, 800],
  motion: true,
  run: async (tab) => {
    const own = tab.locator('.ct-phoropter').first();
    const name = await own.locator('.ct-lens--a .ct-lens__name').first().innerText();
    for (let i = 1; i <= 5; i++) {
      must(!(await own.locator('.ct-lens__pop').count()), `It shows after ${i - 1}`);
      await own.locator('.ct-lens--a').click({ force: true });
      await frames(tab);
    }
    must((await own.locator('.ct-lens__pop').allInnerTexts()).join().startsWith(appWords('lens.inARow', { number: 5 })), 'It doesn’t show after 5');
    must((await own.locator('[role=status]').innerText()).startsWith(appWords('lens.retired', { major: name.replace(/\s+/g, ' '), number: 5 })), 'Screen readers don’t hear it');
  },
});

const only = process.argv.slice(2).join(' ').toLowerCase();
const wanted = checks.filter((c) => c.name.toLowerCase().includes(only));
const wrong: string[] = [];
await withSite(async (site, browser) => {
  await each(wanted, TABS, async ({ name, size: [width, height], motion, run }) => {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: motion ? 'no-preference' : 'reduce' });
    const tab = await context.newPage();
    tab.setDefaultTimeout(8000);
    try {
      await tab.goto(site + (name === PLAYABLE ? '/dev/components' : '/dev/lenses'), { waitUntil: 'networkidle' });
      await tab.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
      await tab.evaluate(() => document.fonts.ready.then(() => undefined));
      await run(tab);
    } catch (e) {
      wrong.push(`STOP  Lenses. ${name}. ${(e as Error).message.split('\n')[0]}`);
    }
    await context.close();
  });
});
seen.sort().forEach((s) => console.log('  ok  ' + s));
wrong.sort().forEach((w) => console.log(w));
console.log(`${wanted.length - wrong.length} of ${wanted.length} lens checks came out right`);
process.exit(wrong.length || !wanted.length ? 1 : 0);
