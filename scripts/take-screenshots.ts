// Takes screenshots of every built state, and of Carotte's components, in light, dark and high contrast.
// Saves them in screenshots/, with a page that shows each one beside its picture: screenshots/index.html
//   node scripts/take-screenshots.ts
import fs from 'node:fs';
import path from 'node:path';
import type { Page } from 'playwright';
import { TABS, built, each, scriptsOff, staged, statePages, withSite } from './browser.ts';
import { WHOLE, plan } from './plan-screenshots.ts';

const OUT = 'screenshots';
const THEMES = {
  light: { colorScheme: 'light', contrast: 'no-preference' },
  dark: { colorScheme: 'dark', contrast: 'no-preference' },
  'high-contrast': { colorScheme: 'light', contrast: 'more' },
} as const;
type Theme = keyof typeof THEMES;
const themes = Object.keys(THEMES) as Theme[];

const sizes = new Map<string, [number, number]>();
for (const folder of ['design', 'approved-screenshots'])
  for (const f of fs.existsSync(folder) ? fs.readdirSync(folder, { recursive: true }).map(String) : [])
    if (f.endsWith('.png')) {
      // A PNG says its size in its first bytes
      const start = fs.readFileSync(path.join(folder, f));
      sizes.set(`${folder}/${f.split(path.sep).join('/')}`, [start.readUInt32BE(16), start.readUInt32BE(20)]);
    }
const shots = plan(statePages, built, (f) => sizes.get(f));

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT);
const components: string[] = [];
const problems: string[] = [];
await withSite(async (site, browser) => {
  const follows = async (tab: Page, href: string, theme: Theme) => {
    // It changes a moment after the device's setting does
    await tab.waitForFunction((t) => document.documentElement.dataset.theme === t, theme, { timeout: 3000 }).catch(() => {});
    const is = await tab.evaluate(() => new Promise<string | undefined>((r) => requestAnimationFrame(() => r(document.documentElement.dataset.theme))));
    if (is !== theme) problems.push(`apps/web/src/layouts/Page.astro: Every page follows the device’s theme. ${href} is ${is}, not ${theme}`);
  };
  const open = async (href: string, width: number, height: number, theme: Theme, off = false) => {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', javaScriptEnabled: !off, ...THEMES[theme] });
    const tab = await context.newPage();
    const answer = await tab.goto(site + href, { waitUntil: 'networkidle' });
    if (!answer?.ok()) {
      problems.push(`apps/web/src/dev/built-states.js: Every built state opens. ${href} answers ${answer?.status()}`);
      return { context, tab };
    }
    if (off) return { context, tab };
    await staged(tab).catch(() => problems.push(`apps/web/src/dev/states: Every private state gets ready. ${href} never did`));
    // Images further down the page wait until someone scrolls to them, so load them all now
    await tab.evaluate(() =>
      Promise.all(
        [...document.images].map((img) => {
          img.loading = 'eager';
          img.decoding = 'sync';
          return img.decode().catch(() => {});
        }),
      ),
    );
    await tab.evaluate(() => document.fonts.ready.then(() => undefined));
    await follows(tab, href, theme);
    return { context, tab };
  };
  // Sometimes the browser gets stuck on a page and never finishes a picture. Then a fresh page gets one more try.
  type Opened = Awaited<ReturnType<typeof open>>;
  const take = async (what: string, opened: Opened, reopen: () => Promise<Opened>, picture: (tab: Page) => Promise<unknown>) => {
    try {
      await picture(opened.tab);
      return { opened, ok: true };
    } catch {
      await opened.context.close();
      const fresh = await reopen();
      try {
        await picture(fresh.tab);
        console.log(`LOOK  Needed a second try for a screenshot: ${what}`);
        return { opened: fresh, ok: true };
      } catch (error) {
        problems.push(`${what}: Every screenshot can be taken. It failed twice. ${(error as Error).message.split('\n')[0]}`);
        return { opened: fresh, ok: false };
      }
    }
  };
  const jobs: (() => Promise<void>)[] = [];
  // One page takes all three themes, by changing the device's setting, as a student might
  for (const shot of shots)
    jobs.push(async () => {
      // A picture taller than the screen shows the whole page. A shorter one is the size of the screen.
      const screen = shot.screen === 'desktop' ? 900 : 844;
      const tall = shot.height === WHOLE || shot.height > screen;
      const off = scriptsOff(shot.state);
      // The Test page's lenses grow with the screen, so its screen is as tall as its picture
      const asDrawn = shot.height !== WHOLE && shot.href.startsWith('/dev/states/test/');
      const start = async (theme: Theme) => {
        const opened = await open(shot.href, shot.width, tall && !asDrawn ? (shot.screen === 'desktop' ? 800 : 664) : shot.height, theme, off);
        // The designs have no "Sample content" bar, and with it nothing would line up
        await opened.tab.evaluate(() => document.querySelector<HTMLElement>('[data-sample-content]')?.remove());
        return opened;
      };
      let opened = await start(themes[0]);
      for (const theme of themes) {
        if (theme !== themes[0]) {
          await opened.tab.emulateMedia(THEMES[theme]);
          if (!off) await follows(opened.tab, shot.href, theme);
        }
        const file = path.join(OUT, `${shot.file}-${theme}.png`);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        const result = await take(`${shot.href} (${shot.page}: ${shot.state}), ${shot.screen}, ${theme}`, opened, () => start(theme), (tab) =>
          tab.screenshot({ path: file, fullPage: true, ...(shot.height !== WHOLE && { clip: { x: 0, y: 0, width: shot.width, height: shot.height } }) }),
        );
        opened = result.opened;
      }
      await opened.context.close();
    });
  for (const [screen, width, height] of [['desktop', 1280, 800], ['phone', 390, 664]] as const)
    for (const theme of themes)
      jobs.push(async () => {
        const start = () => open('/dev/components', width, height, theme);
        let opened = await start();
        fs.mkdirSync(path.join(OUT, 'components'), { recursive: true });
        const ids = await opened.tab.locator('.dev-comp').evaluateAll((parts) => parts.map((part) => part.id));
        if (screen === 'desktop' && theme === 'light') components.push(...ids);
        for (const id of ids) {
          const result = await take(`apps/web/src/dev/Components.jsx (${id}), ${screen}, ${theme}`, opened, start, async (tab) => {
            // Cut from a picture of the whole page, because a picture of one part first waits for the page to redraw
            const clip = await tab.locator(`[id="${id}"]`).evaluate((el) => {
              const box = el.getBoundingClientRect();
              const [x, y] = [Math.floor(box.left + scrollX), Math.floor(box.top + scrollY)];
              return { x, y, width: Math.ceil(box.right + scrollX) - x, height: Math.ceil(box.bottom + scrollY) - y };
            });
            await tab.screenshot({ path: path.join(OUT, 'components', `${id}-${screen}-${theme}.png`), fullPage: true, clip });
          });
          opened = result.opened;
          if (!result.ok) break; // The rest would fail the same way, 30 seconds at a time
        }
        await opened.context.close();
      });
  await each(jobs, TABS, (job) => job());
});

// The page that shows them side by side
const html = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const figure = (src: string, caption: string, width: number) =>
  `<figure style="width:${width}px"><figcaption>${html(caption)}</figcaption><a href="${html(src)}"><img src="${html(src)}" alt="" loading="lazy" width="${width}"></a></figure>`;
const label = { light: 'Light', dark: 'Dark', 'high-contrast': 'High contrast' };
const wide = { desktop: 620, phone: 300 };
const parts = [];
for (const { page } of statePages) {
  const mine = shots.filter((s) => s.page === page);
  if (!mine.length) continue;
  parts.push(`<h2>${html(page)}</h2>`);
  for (const s of mine) {
    const approve = s.check === 'First screenshots' && !s.beside ? ' Not drawn, and not approved yet.' : '';
    parts.push(
      `<h3>${html(s.state)}, ${s.screen}</h3><p>${html(s.check)}.${approve} ${s.width} × ${s.height === WHOLE ? 'the whole page' : s.height}</p><div>` +
        (s.beside ? figure('../' + s.beside, s.beside, wide[s.screen]) : '') +
        themes.map((t) => figure(`${s.file}-${t}.png`, label[t], wide[s.screen])).join('') +
        '</div>',
    );
  }
}
parts.push('<h2>Components</h2>');
for (const id of components)
  parts.push(`<h3 id="${id}">${id}</h3>` + (['desktop', 'phone'] as const).map((screen) => `<div>${themes.map((t) => figure(`components/${id}-${screen}-${t}.png`, `${label[t]}, ${screen}`, wide[screen])).join('')}</div>`).join(''));
const states = statePages.flatMap((p) => p.states).length;
const done = Object.values(built).flatMap(Object.keys).length;
fs.writeFileSync(
  path.join(OUT, 'index.html'),
  `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Screenshots</title>
<link rel="stylesheet" href="../packages/carotte/build/dist/carotte.css">
<style>
  body { margin: 0; padding: 32px; background: var(--surface-page); color: var(--text-primary); font: 16px/1.5 system-ui, sans-serif; }
  h2 { margin: 48px 0 0; } h3 { margin: 32px 0 0; } p { margin: 0; }
  div { display: flex; gap: 16px; overflow-x: auto; align-items: flex-start; margin-top: 12px; }
  figure { flex: none; margin: 0; } figcaption { margin-bottom: 4px; font-size: 14px; } img { display: block; height: auto; border: 1px solid var(--rule-default); }
  a { color: var(--text-link); }
</style>
<h1>Screenshots</h1>
<p>${done} of ${states} states are built. Each one is beside its picture from design/ or approved-screenshots/, if it has one. Press a picture to see it full size. The “Sample content” bar is left out of the states, because the designs don’t have it.</p>
${parts.join('\n')}
</html>
`,
);
const waiting = [...new Set(shots.filter((s) => s.check === 'First screenshots' && !s.beside).map((s) => `${s.page}: ${s.state}`))];
if (waiting.length) console.log(`LOOK  Not approved yet, so show Richard: ${waiting.join(', ')}`);
[...new Set(problems)].forEach((p) => console.log('STOP  ' + p));
console.log(`${done} of ${states} states and ${components.length} components, in light, dark and high contrast. Open screenshots/index.html`);
process.exit(problems.length ? 1 : 0);
