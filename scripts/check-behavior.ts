// Uses the sample site the way a student would, and checks what happens. How things look is checked by the screenshots.
// Each page has its own file in scripts/behavior/. A new file there runs by itself.
//   node scripts/check-behavior.ts [words from a check's name]
import fs from 'node:fs';
import { DESKTOP, checks, ready } from './behavior/kit.ts';
import { share } from './check-steps.ts';
import { TABS, each, withSite } from './browser.ts';

for (const file of fs.readdirSync('scripts/behavior').sort()) if (file !== 'kit.ts') await import(`./behavior/${file}`);

const only = process.argv.slice(2).join(' ').toLowerCase();
const wanted = share(checks.filter((c) => c.name.toLowerCase().includes(only)));
const wrong: string[] = [];
await withSite(async (site, browser) => {
  await each(wanted, TABS, async ({ name, page, options = {}, run }) => {
    const { tests, before, ...more } = options;
    const context = await browser.newContext({ viewport: DESKTOP, reducedMotion: 'reduce', ...more });
    const tab = await context.newPage();
    tab.setDefaultTimeout(8000);
    const requests: string[] = [];
    tab.on('request', (r) => requests.push(r.url()));
    if (tests) await tab.addInitScript((saved) => localStorage.setItem('met:sessions', saved), JSON.stringify({ format: 1, tests }));
    await before?.(tab);
    try {
      await tab.goto(site + page, { waitUntil: 'networkidle' });
      if (more.javaScriptEnabled !== false) await ready(tab);
      await run(tab, { requests, site });
    } catch (e) {
      wrong.push(`STOP  ${name}. ${(e as Error).message.split('\n')[0]}`);
    }
    await context.close();
  });
});
wrong.sort().forEach((w) => console.log(w));
console.log(`${wanted.length - wrong.length} of ${wanted.length} behaviors came out right`);
process.exit(wrong.length || !wanted.length ? 1 : 0);
