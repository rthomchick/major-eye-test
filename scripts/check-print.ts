// Presses “Print a summary” on every finished guide, on both routes, and checks what would come out of the printer: US Letter paper, black
// on white, with no text under 11 point. One page is the aim. Two are fine, and get listed. Three or more fail.
// Checks the sample guides, a made-up long one, and the real guides in the live build once there are any.
//   node scripts/check-print.ts [--save <folder>]   also saves each PDF
import fs from 'node:fs';
import path from 'node:path';
import type { Page } from 'playwright';
import { TABS, each, staged, withSite } from './browser.ts';
import { problemsWith, readPdf } from './printed.ts';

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
  return { wrong, whole: text('[data-summary] [data-whole]'), foot: text('[data-summary] footer')[0], all: document.body.innerText };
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
        const short = await tab.evaluate(() => document.querySelector('[data-summary]')!.classList.contains('is-short'));
        const problems = problemsWith(pages, wanted);
        const result = `${pages.length} page${pages.length > 1 ? 's' : ''}${short ? ', with two lines in each list' : ''}`;
        if (want === undefined) {
          problems.forEach(stop);
          if (pages.length === 2) long.push(`${where}: The printed summary runs onto a second page`);
          seen.push(`${where}: ${result}`);
        } else {
          // Made-up long guides: two pages have to pass, and three have to be refused for that alone
          const refused = problems.length === 1 && /takes two pages at most\. It takes 3/.test(problems[0]);
          if (pages.length !== want || !short) stop(`This made-up guide should print on ${want} pages, with two lines in each list. It printed on ${result}`);
          else if (want === 2) problems.forEach(stop);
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

const J = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'));
/** Every finished guide in a folder, once for each route */
const finished = (folder: string): Job[] => {
  const guides = path.join(folder, 'guides');
  const files = fs.existsSync(guides) ? fs.readdirSync(guides).filter((f) => f.endsWith('.json')) : [];
  return files.flatMap((f) => {
    const [id, guide] = [f.slice(0, -5), J(path.join(guides, f))];
    if (guide.status !== 'published') return [];
    const plain = (o: any) => o.text.replace(/\[[a-z]\]/g, '');
    const { highSchool, communityCollege } = guide.getReady.whatToDo;
    const advice = { 'high-school': plain(highSchool), 'community-college': plain(communityCollege) };
    return ROUTES.map((route) => ({ name: id, where: `${folder}/guides/${f}`, address: `/majors/${id}`, route, advice }));
  });
};
const { highSchool, communityCollege } = J('fixtures/long-guide.json').whatToDo;
const madeUp: Job[] = ([['two', 2], ['three', 3]] as const).flatMap(([words, pages]) =>
  ROUTES.map((route) => ({ name: `made-up-${words}-pages`, where: `fixtures/long-guide.json, ${words} pages`, address: `/dev/states/major/summary-${words}-pages`, route, pages, advice: { 'high-school': highSchool, 'community-college': communityCollege } })),
); // prettier-ignore
await checkAll([...finished('fixtures'), ...madeUp], 'apps/web/dist-samples/server/entry.mjs');
const real = finished('data');
if (real.length) await checkAll(real, 'apps/web/dist/server/entry.mjs');
else console.log('Real guides: none are finished yet');
seen.sort().forEach((s) => console.log('  ok  ' + s));
long.sort().forEach((s) => console.log('LOOK  ' + s));
stops.sort().forEach((s) => console.log('STOP  ' + s));
process.exitCode = stops.length ? 1 : 0;
