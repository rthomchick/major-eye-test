// Presses “Print a summary” on every finished guide, on both routes, and checks what would come out of the printer: US Letter paper, black
// on white, with no text under 11 point. One page is the aim, with two lines in each list if that makes it fit. Two pages are fine, with all three
// lines, and get listed. Three or more fail.
// Checks the sample guides, three made-up long ones, and the real guides in the live build once there are any.
// Then it prints whole pages, as the browser's own Print does from a computer, on two papers at many scales. The sources and photo credits come
// last, so they're what goes missing if the page gets longer after the browser has counted its sheets. It prints every sample guide from three
// widths. Of the real guides, it prints only the three with the longest pages, from one width, so it stays quick when there are many.
//   node scripts/check-print.ts [--save <folder>]   also saves each PDF
import fs from 'node:fs';
import path from 'node:path';
import type { Page } from 'playwright';
import { TABS, each, staged, withSite } from './browser.ts';
import { bare, problemsWith, readPdf } from './printed.ts';

const at = process.argv.indexOf('--save');
const save = at > 0 ? process.argv[at + 1] : undefined;
if (save) fs.mkdirSync(save, { recursive: true });
const app = (id: string): string => JSON.parse(fs.readFileSync('data/app-text.json', 'utf8')).find((t: any) => t.id === id).text;
const ROUTES = ['high-school', 'community-college'] as const;
type Route = (typeof ROUTES)[number];
type Job = { name: string; where: string; address: string; route: Route; advice: Record<Route, string>; pages?: number };

const stops: string[] = [];
const seen: string[] = [];
const long: string[] = [];

/** Runs in the page, as it prints: its text, and anything too small or not black */
const look = () => {
  const wrong: string[] = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const el = walk.currentNode.parentElement!;
    const what = walk.currentNode.textContent!.trim();
    if (!what || !el.getClientRects().length || el.closest('script, style, [data-sample-content]')) continue; // the bar is only on the sample site
    const style = getComputedStyle(el);
    if (parseFloat(style.fontSize) < (11 * 96) / 72 - 0.01) wrong.push(`“${what.slice(0, 40)}” is ${((parseFloat(style.fontSize) * 72) / 96).toFixed(1)} point`);
    if (style.color !== 'rgb(0, 0, 0)') wrong.push(`“${what.slice(0, 40)}” isn’t black: ${style.color}`);
  }
  const text = (s: string) => [...document.querySelectorAll<HTMLElement>(s)].filter((e) => e.getClientRects().length).map((e) => e.innerText);
  const short = document.querySelector('[data-summary]')!.classList.contains('is-short');
  return { wrong, short, whole: text('[data-summary] [data-whole]'), foot: text('[data-summary] footer')[0], all: document.body.innerText };
};
/** Presses the button, and holds the page as it is when the print window opens */
const press = async (tab: Page) => {
  await tab.evaluate(() => (window.print = () => void ((window as any).printed = true)));
  await tab.getByRole('button', { name: app('share.print') }).click();
  if (!(await tab.evaluate(() => (window as any).printed))) throw new Error('the button didn’t open the print window');
};

const checkAll = (jobs: Job[], entry: string) =>
  withSite(async (site, browser) => {
    await each(jobs, TABS, async ({ name, where: file, address, route, advice, pages: want }) => {
      const where = `${file}, ${route}`;
      const stop = (what: string) => stops.push(`${where}: ${what}`);
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', colorScheme: route === 'high-school' ? 'light' : 'dark' });
      try {
        const tab = await context.newPage();
        await tab.goto(site + address, { waitUntil: 'networkidle' });
        await tab.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
        await staged(tab);
        await tab.evaluate(() => document.fonts.ready.then(() => undefined));
        if (route === 'community-college') await tab.getByText(app('route.communityCollege'), { exact: true }).locator('visible=true').first().click();
        await press(tab);
        await tab.emulateMedia({ media: 'print' });
        const { wrong, ...wanted } = await tab.evaluate(look);
        wrong.forEach((w) => stop(`The printed summary is black, and 11 point or bigger. ${w}`));
        if (!wanted.foot.includes(new URL(site).host + address)) stop('The printed summary ends with the page’s address, and it isn’t there');
        const [mine, other] = [advice[route], advice[ROUTES.find((r) => r !== route)!]];
        if (!wanted.all.includes(mine) || (mine !== other && wanted.all.includes(other))) stop('The printed summary has what to do on the chosen route only');
        const pdf = await tab.pdf({ preferCSSPageSize: true, printBackground: true });
        if (save) fs.writeFileSync(path.join(save, `${name}-${route}.pdf`), pdf);
        const pages = readPdf(pdf);
        const problems = problemsWith(pages, wanted);
        const result = `${pages.length} page${pages.length > 1 ? 's' : ''}${wanted.short ? ', with two lines in each list' : ''}`;
        if (want === undefined) {
          problems.forEach(stop);
          if (pages.length === 2) long.push(`${where}: The printed summary runs onto a second page`);
          seen.push(`${where}: ${result}`);
        } else {
          // Made-up long guides: one page passes with two lines in each list, two pass with all three, and three are refused for that alone
          const refused = problems.length === 1 && /takes two pages at most\. It takes 3/.test(problems[0]);
          if (pages.length !== want || wanted.short !== (want === 1)) stop(`This made-up guide should print on ${want === 1 ? '1 page, with two lines in each list' : `${want} pages, with all three lines`}. It printed on ${result}`);
          else if (want < 3) problems.forEach(stop);
          else if (!refused) stop(`Three pages should be refused, and nothing else. It said: ${problems.join('; ') || 'nothing'}`);
          seen.push(`${where}: ${result}${want > 2 && refused ? ', and refused, as it should be' : ''}`);
        }

        // The browser's own Print, after that window closes, prints the page again and not the summary
        await tab.evaluate(() => dispatchEvent(new Event('afterprint')));
        const parts = await tab.evaluate(() => [...document.querySelectorAll('[data-summary], .site-header, .site-menu, .site-feedback, .major-section')].map((e) => [e.className, e.getClientRects().length > 0] as const));
        for (const [part, shows] of parts) if (shows !== /major-section/.test(part)) stop(`The browser’s own Print prints the full page, without the pinned bars or the summary. ${part} ${shows ? 'prints' : 'doesn’t'}`);
      } catch (e) {
        stop((e as Error).message.split('\n')[0]);
      }
      await context.close();
    });
  }, [], entry);

// The fault this looks for only shows when the last sheet is nearly full. Which scale does that depends on the guide's length, so it tries many.
const COMPUTERS = [1024, 1366, 1920];
const ONE_COMPUTER = 1366; // a common Chromebook, for the real guides
const LONGEST = 3;
const SCALES = Array.from({ length: 21 }, (_, i) => 50 + i * 5); // percent
const checkWhole = (folder: string, ids: string[], widths: number[], entry: string) =>
  withSite(async (site, browser) => {
    const jobs = ids.flatMap((id) => widths.flatMap((width) => (['Letter', 'A4'] as const).map((paper) => ({ id, width, paper }))));
    await each(jobs, TABS, async ({ id, width, paper }) => {
      const where = `${folder}/guides/${id}.json, the whole page on ${paper} from a ${width}px window`;
      const context = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: 'reduce' });
      try {
        const tab = await context.newPage();
        await tab.goto(`${site}/majors/${id}`, { waitUntil: 'networkidle' });
        await tab.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
        await tab.evaluate(() => document.fonts.ready.then(() => undefined));
        const sources = (await tab.locator('.major-sources li').allTextContents()).map(bare).filter(Boolean);
        if (!sources.length) throw new Error('The page has no sources, so this proves nothing');
        const short: string[] = [];
        for (const percent of SCALES) {
          const margin = '0.4in'; // what Chrome starts with
          const pdf = await tab.pdf({ format: paper, scale: percent / 100, margin: { top: margin, right: margin, bottom: margin, left: margin }, printBackground: true });
          if (save) fs.writeFileSync(path.join(save, `${id}-whole-${width}-${paper}-${percent}.pdf`), pdf);
          const printed = readPdf(pdf).map((sheet) => sheet.text).join('');
          const there = sources.filter((s) => printed.includes(s)).length;
          if (there < sources.length) short.push(`${there} of ${sources.length} at ${percent}%`);
        }
        if (short.length) stops.push(`${where}: The browser’s own Print has every source and photo credit. It has ${short.join(', ')}`);
        else seen.push(`${where}: all ${sources.length} sources and photo credits, at ${SCALES.length} scales`);
      } catch (e) {
        stops.push(`${where}: ${(e as Error).message.split('\n')[0]}`);
      }
      await context.close();
    });
  }, [], entry);

/** The guides with the longest pages, longest first. A page that won't open is a fault, not a short page. */
async function longest(ids: string[], entry: string): Promise<string[]> {
  const pages: { id: string; height: number }[] = [];
  await withSite(async (site, browser) => {
    await each(ids, TABS, async (id) => {
      const context = await browser.newContext({ viewport: { width: ONE_COMPUTER, height: 800 }, reducedMotion: 'reduce' });
      try {
        const tab = await context.newPage();
        const answer = await tab.goto(`${site}/majors/${id}`);
        if (!answer?.ok()) throw new Error(`The page didn’t open: ${answer?.status()}`);
        await tab.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
        await tab.evaluate(() => document.fonts.ready.then(() => undefined));
        pages.push({ id, height: await tab.evaluate(() => document.documentElement.scrollHeight) });
      } catch (e) {
        stops.push(`data/guides/${id}.json, measuring the page: ${(e as Error).message.split('\n')[0]}`);
      }
      await context.close();
    });
  }, [], entry);
  const picked = pages.sort((a, b) => b.height - a.height || a.id.localeCompare(b.id)).slice(0, LONGEST);
  const names = picked.map((p) => `${p.id} (${p.height.toLocaleString('en-US')}px)`).join(', ');
  console.log(`NOTE  Real guides, the whole page: checked the ${picked.length} longest of ${ids.length} finished, from a ${ONE_COMPUTER}px window: ${names}`);
  return picked.map((p) => p.id);
}

/** The private review page, which a reviewer may read only on paper: everything prints, with each source's address, at 11 point or bigger */
const checkReview = (ids: string[], entry: string) =>
  withSite(async (site, browser) => {
    await each(ids.flatMap((id) => (['Letter', 'A4'] as const).map((paper) => ({ id, paper }))), TABS, async ({ id, paper }) => {
      const where = `/dev/review/${id} on ${paper}`;
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', colorScheme: 'dark' });
      try {
        const tab = await context.newPage();
        await tab.goto(`${site}/dev/review/${id}`, { waitUntil: 'networkidle' });
        await tab.evaluate(() => document.fonts.ready.then(() => undefined));
        // Read on screen, so anything that paper leaves out counts as missing
        const parts = await tab.evaluate(() => [...document.querySelectorAll<HTMLElement>('.review-row > *, .review-todo, h2, h3')].map((e) => e.innerText).filter((t) => t.trim()));
        await tab.emulateMedia({ media: 'print' });
        const page = await tab.evaluate(() => {
          const small: string[] = [];
          const walk = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT);
          while (walk.nextNode()) {
            const e = walk.currentNode.parentElement!;
            const size = (parseFloat(getComputedStyle(e).fontSize) * 72) / 96;
            // The banner is Carotte's, as the major's page prints it
            if (walk.currentNode.textContent!.trim() && e.getClientRects().length && !e.closest('.ct-banner, script, style') && size < 10.99) small.push(`“${e.textContent!.trim().slice(0, 40)}” is ${size.toFixed(1)} point`);
          }
          const links = [...document.querySelectorAll<HTMLAnchorElement>('.review-proof a, #first .review-todo p a')];
          return {
            small,
            silent: links.filter((a) => !a.parentElement!.innerText.includes(a.href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))).map((a) => a.innerText),
            links: links.length,
          };
        });
        const pdf = await tab.pdf({ format: paper, margin: { top: '0.4in', right: '0.4in', bottom: '0.4in', left: '0.4in' } });
        if (save) fs.writeFileSync(path.join(save, `review-${id}-${paper}.pdf`), pdf);
        const sheets = readPdf(pdf);
        const printed = sheets.map((s) => s.text).join('');
        const lost = parts.filter((t) => t.split('\n').some((line) => !printed.includes(bare(line))));
        if (!page.links) stops.push(`${where}: The page has no sources, so this proves nothing`);
        lost.forEach((t) => stops.push(`${where}: Everything prints. This is missing, all or part: “${t.slice(0, 60)}”`));
        page.small.forEach((t) => stops.push(`${where}: Printed text is 11 point or bigger. ${t}`));
        page.silent.forEach((t) => stops.push(`${where}: Each source prints with its address. “${t}” doesn’t`));
        seen.push(`${where}: ${parts.length} parts and ${page.links} addresses, on ${sheets.length} pages`);
      } catch (e) {
        stops.push(`${where}: ${(e as Error).message.split('\n')[0]}`);
      }
      await context.close();
    });
  }, [], entry);

const J = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'));
const guidesIn = (folder: string): string[] => {
  const guides = path.join(folder, 'guides');
  return fs.existsSync(guides) ? fs.readdirSync(guides).filter((f) => f.endsWith('.json')) : [];
};
/** Every finished guide in a folder, once for each route */
const finished = (folder: string): Job[] => {
  const guides = path.join(folder, 'guides');
  return guidesIn(folder).flatMap((f) => {
    const [id, guide] = [f.slice(0, -5), J(path.join(guides, f))];
    if (guide.status !== 'published') return [];
    const plain = (o: any) => o.text.replace(/\[[a-z]\]/g, '');
    const { highSchool, communityCollege } = guide.getReady.whatToDo;
    const advice = { 'high-school': plain(highSchool), 'community-college': plain(communityCollege) };
    return ROUTES.map((route) => ({ name: id, where: `${folder}/guides/${f}`, address: `/majors/${id}`, route, advice }));
  });
};
const { highSchool, communityCollege } = J('fixtures/long-guide.json').whatToDo;
const samples = finished('fixtures');
const madeUp: Job[] = ([['one-page', 1], ['two-pages', 2], ['three-pages', 3]] as const).flatMap(([length, pages]) =>
  ROUTES.map((route) => ({
    name: `made-up-${length}`,
    where: `fixtures/long-guide.json, ${length.replace('-', ' ')}`,
    address: `/dev/states/major/summary-${length}`,
    route,
    pages,
    // Only the longer two have the made-up advice. The shortest keeps Geology's own.
    advice: pages === 1 ? samples.find((s) => s.name === 'geology')!.advice : { 'high-school': highSchool, 'community-college': communityCollege },
  })),
);
await checkAll([...samples, ...madeUp], 'apps/web/dist-samples/server/entry.mjs');
// Samples under construction too: they have sources, and the map of related majors
await checkWhole('fixtures', guidesIn('fixtures').map((f) => f.slice(0, -5)), COMPUTERS, 'apps/web/dist-samples/server/entry.mjs');
await checkReview(['geology', 'hydrology', 'geological-technician'], 'apps/web/dist-samples/server/entry.mjs');
const real = finished('data');
if (real.length) {
  await checkAll(real, 'apps/web/dist/server/entry.mjs');
  const ids = [...new Set(real.map((job) => job.name))];
  await checkWhole('data', await longest(ids, 'apps/web/dist/server/entry.mjs'), [ONE_COMPUTER], 'apps/web/dist/server/entry.mjs');
} else console.log('NOTE  Real guides, printing: none are finished yet');
seen.sort().forEach((s) => console.log('  ok  ' + s));
long.sort().forEach((s) => console.log('LOOK  ' + s));
stops.sort().forEach((s) => console.log('STOP  ' + s));
process.exitCode = stops.length ? 1 : 0;
