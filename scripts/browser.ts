// What the page checks and the screenshots share: the pages to open, their sizes, and the sample site to open them on.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import { chromium, firefox, webkit } from 'playwright';
import builtStates, { realPages as real } from '../apps/web/src/dev/built-states.js';
import { readStates } from '../apps/web/src/dev/states.js';

type Address = string | Record<string, string>;
export const built: Record<string, Record<string, Address>> = builtStates;
export const statePages = readStates(fs.readFileSync('docs/state-checks.md', 'utf8'), built);
export const addresses = (a: Address): string[] => (typeof a === 'string' ? [a] : Object.values(a));

// Pages that states don't cover in full: each real page, as a student sees it
export const realPages = real;

/** A state called “JavaScript off” opens with it off */
export const scriptsOff = (state: string) => state.startsWith('JavaScript off');
/** Private state pages press buttons to get ready, then say so. They give up after 25 seconds. */
export const staged = (tab: import('playwright').Page) => tab.waitForSelector('html:not([data-staged="getting ready"])', { state: 'attached', timeout: 30_000 });

// The page sizes in docs/spec.md, "Phones, tablets and Chromebooks"
export const SIZES = [
  [360, 676],
  [375, 629],
  [390, 664],
  [440, 763],
  [1280, 800],
  [1366, 641],
] as const;

// How many tabs to use at once. The page checks and the screenshots run side by side, and leave some of the computer free.
export const TABS = Math.max(2, Math.floor(os.availableParallelism() * 0.4));

// The checks use Chromium. BROWSER=webkit or BROWSER=firefox uses that one instead, to look for faults that only it has.
const engines = { chromium, firefox, webkit };
export const engine = (process.env.BROWSER ?? 'chromium') as keyof typeof engines;
if (!engines[engine]) throw new Error(`BROWSER is “${engine}”. It has to be ${Object.keys(engines).join(', ')}.`);

/** Starts a finished site, the sample one unless told otherwise, and a browser. Runs `work`, then stops both. `args` go to the browser. */
export async function withSite(work: (site: string, browser: import('playwright').Browser) => Promise<void>, args: string[] = [], entry = 'apps/web/dist-samples/server/entry.mjs') {
  if (!fs.existsSync(entry)) throw new Error(`There’s no build to open at ${entry}. Run “npm run build:samples” or “npm run build” first.`);
  if (!fs.existsSync(engines[engine].executablePath()) && !process.env.CI) {
    throw new Error(`The checks need their own copy of the browser. Run “npx playwright install ${engine}” once.`);
  }
  const port = await new Promise<number>((done) => {
    const s = net.createServer().listen(0, '127.0.0.1', () => {
      const { port } = s.address() as net.AddressInfo;
      s.close(() => done(port));
    });
  });
  const site = `http://127.0.0.1:${port}`;
  const server = spawn('node', [entry], { env: { ...process.env, HOST: '127.0.0.1', PORT: String(port) }, stdio: 'ignore' });
  const browser = await engines[engine].launch({ args });
  try {
    for (let i = 0; ; i++) {
      if (await fetch(site).then(() => true, () => false)) break;
      if (i > 60) throw new Error('The sample site didn’t start.');
      await new Promise((r) => setTimeout(r, 250));
    }
    await work(site, browser);
  } finally {
    await browser.close();
    server.kill();
  }
}

/** Runs `work` on every item, a few at a time. */
export async function each<T>(items: T[], atOnce: number, work: (item: T) => Promise<void>) {
  const left = [...items];
  await Promise.all(Array.from({ length: Math.min(atOnce, items.length) }, async () => {
    while (left.length) await work(left.shift()!);
  }));
}
