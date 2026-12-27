// Presses “Print a one-page summary” on every finished guide, on both routes, and checks what would come out of the printer: one US Letter
// page, black on white, with no text under 11 point. Checks the sample guides, and the real ones in the live build once there are any.
//   node scripts/check-print.ts [--save <folder>]   also saves each PDF
import fs from 'node:fs';
import path from 'node:path';
import type { Page } from 'playwright';
import { TABS, each, withSite } from './browser.ts';

const at = process.argv.indexOf('--save');
const save = at > 0 ? process.argv[at + 1] : undefined;
if (save) fs.mkdirSync(save, { recursive: true });
const app = (id: string): string => JSON.parse(fs.readFileSync('data/app-text.json', 'utf8')).find((t: any) => t.id === id).text;
const ROUTES = ['high-school', 'community-college'] as const;
const finished = (folder: string) => {
  const guides = path.join(folder, 'guides');
  if (!fs.existsSync(guides)) return [];
  return fs.readdirSync(guides).filter((f) => f.endsWith('.json') && JSON.parse(fs.readFileSync(path.join(guides, f), 'utf8')).status === 'published').map((f) => f.slice(0, -5)); // prettier-ignore
};

const stops: string[] = [];
const seen: string[] = [];

/** Runs in the page, as it prints: anything too small, or not black */
const look = () => {
  const wrong: string[] = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const text: string[] = [];
  while (walk.nextNode()) {
    const el = walk.currentNode.parentElement!;
    const what = walk.currentNode.textContent!.trim();
    if (!what || !el.getClientRects().length || el.closest('script, style')) continue;
    text.push(what);
    if (el.closest('[data-sample-content]')) continue; // only on the sample site
    const style = getComputedStyle(el);
    if (parseFloat(style.fontSize) < (11 * 96) / 72 - 0.01) wrong.push(`“${what.slice(0, 40)}” is ${((parseFloat(style.fontSize) * 72) / 96).toFixed(1)} point`);
    if (style.color !== 'rgb(0, 0, 0)') wrong.push(`“${what.slice(0, 40)}” isn’t black: ${style.color}`);
  }
  return { wrong, text: text.join(' ') };
};
const pagesIn = (pdf: Buffer) => pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length ?? 0;
const sizeOf = (pdf: Buffer) => [...new Set([...pdf.toString('latin1').matchAll(/\/MediaBox\s*\[([^\]]+)\]/g)].map((m) => m[1].trim()))].join('; ');
/** Presses the button, and holds the page as it is when the print window opens */
const press = async (tab: Page) => {
  await tab.evaluate(() => (window.print = () => void ((window as any).printed = true)));
  await tab.getByRole('button', { name: app('share.print') }).click();
  if (!(await tab.evaluate(() => (window as any).printed))) throw new Error('the button didn’t open the print window');
};

const checkBuild = (kind: string, folder: string, entry: string) => {
  const guides = finished(folder);
  if (!guides.length) return Promise.resolve(console.log(`${kind}: no finished guides yet`));
  const jobs = guides.flatMap((id) => ROUTES.map((route) => ({ id, route })));
  return withSite(async (site, browser) => {
    await each(jobs, TABS, async ({ id, route }) => {
      const where = `${folder}/guides/${id}.json, ${route}`;
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', colorScheme: route === 'high-school' ? 'light' : 'dark' });
      try {
        const tab = await context.newPage();
        await tab.goto(`${site}/majors/${id}`, { waitUntil: 'networkidle' });
        await tab.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
        await tab.evaluate(() => document.fonts.ready.then(() => undefined));
        if (route === 'community-college') await tab.getByText(app('route.communityCollege'), { exact: true }).locator('visible=true').first().click();
        await press(tab);
        await tab.emulateMedia({ media: 'print' });
        const { wrong, text } = await tab.evaluate(look);
        wrong.forEach((w) => stops.push(`${where}: The printed summary is black, and 11 point or bigger. ${w}`));
        if (!text.includes(`${new URL(site).host}/majors/${id}`)) stops.push(`${where}: The printed summary ends with the page’s address, and it isn’t there`);
        const guide = JSON.parse(fs.readFileSync(path.join(folder, 'guides', `${id}.json`), 'utf8'));
        const plain = (o: any) => o.text.replace(/\[[a-z]\]/g, '');
        const [mine, other] = [guide.getReady.whatToDo.highSchool, guide.getReady.whatToDo.communityCollege].map(plain);
        const [want, not] = route === 'high-school' ? [mine, other] : [other, mine];
        if (!text.includes(want) || (want !== not && text.includes(not))) stops.push(`${where}: The printed summary has what to do on the chosen route only`);
        const pdf = await tab.pdf({ preferCSSPageSize: true, printBackground: true });
        if (save) fs.writeFileSync(path.join(save, `${id}-${route}.pdf`), pdf);
        const short = await tab.evaluate(() => document.querySelector('[data-summary]')!.classList.contains('is-short'));
        if (pagesIn(pdf) !== 1) stops.push(`${where}: The printed summary fits one page. It takes ${pagesIn(pdf)}, even with two lines in each list, so ask Richard what to cut`);
        if (sizeOf(pdf) !== '0 0 612 792') stops.push(`${where}: The printed summary is US Letter. Its page is ${sizeOf(pdf)}`);
        seen.push(`${where}: ${pagesIn(pdf)} page${short ? ', with two lines in each list' : ''}`);

        // The browser's own Print, after that window closes, prints the page again and not the summary
        await tab.evaluate(() => dispatchEvent(new Event('afterprint')));
        const page = await tab.evaluate(() => [...document.querySelectorAll('[data-summary], .site-header, .site-menu, .site-feedback, .major-section')].map((e) => [e.className, e.getClientRects().length > 0] as const));
        for (const [name, shows] of page) if (shows !== /major-section/.test(name)) stops.push(`${where}: The browser’s own Print prints the full page, without the pinned bars or the summary. ${name} ${shows ? 'prints' : 'doesn’t'}`);
      } catch (e) {
        stops.push(`${where}: ${(e as Error).message.split('\n')[0]}`);
      }
      await context.close();
    });
  }, [], entry);
};
await checkBuild('Samples', 'fixtures', 'apps/web/dist-samples/server/entry.mjs');
await checkBuild('Real guides', 'data', 'apps/web/dist/server/entry.mjs');
seen.sort().forEach((s) => console.log('  ok  ' + s));
stops.sort().forEach((s) => console.log('STOP  ' + s));
process.exitCode = stops.length ? 1 : 0;
