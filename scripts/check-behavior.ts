// Uses the sample site the way a student would, and checks what happens. How things look is checked by the screenshots.
//   node scripts/check-behavior.ts [words from a check's name]
import fs from 'node:fs';
import type { BrowserContextOptions, Page } from 'playwright';
import { testRules } from '../apps/web/src/test-rules/index.ts';
import { TABS, each, withSite } from './browser.ts';

const J = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'));
const DESKTOP = { width: 1280, height: 800 };
const PHONE = { width: 390, height: 664 };
const majors = J('.samples/majors.json');
const rules = testRules(majors);
const history = (count: number) => J(`fixtures/histories/${count}-tests.json`).tests;
const app = (id: string): string => J('data/app-text.json').find((t: any) => t.id === id).text;
const say = (id: string, fill: Record<string, string> = {}): string => J('data/pages/major.json').text.find((t: any) => t.id === id).text.replace(/\{(\w+)\}/g, (_: string, k: string) => fill[k]);

class Wrong extends Error {}
const must = (ok: unknown, what: string) => {
  if (!ok) throw new Wrong(what);
};
type Options = BrowserContextOptions & { tests?: any[]; before?: (tab: Page) => Promise<unknown> };
type Check = { name: string; page: string; options?: Options; run: (tab: Page, seen: { requests: string[]; site: string }) => Promise<void> };
const checks: Check[] = [];
const check = (name: string, page: string, run: Check['run'], options: Options = {}) => checks.push({ name, page, run, options });

const frames = (tab: Page) => tab.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const ready = (tab: Page) => tab.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
const scrollTo = async (tab: Page, y: number) => {
  await tab.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
  await frames(tab);
};
const boxes = (tab: Page) =>
  tab.evaluate(() => {
    const box = (s: string) => {
      const b = document.querySelector(s)?.getBoundingClientRect();
      return b && { top: b.top, bottom: b.bottom, height: b.height };
    };
    return { y: scrollY, header: box('[data-header]')!, crumb: box('[data-crumb]')!, menu: box('[data-section-menu]')! };
  });
const text = (tab: Page, selector: string) => tab.locator(selector).first().innerText();
const near = (a: number, b: number, by = 1.5) => Math.abs(a - b) <= by;

// ---------- Header, breadcrumb and section menu ----------
for (const [screen, viewport, most] of [['desktop', DESKTOP, 165], ['phone', PHONE, 142]] as const) {
  check(`Scrolling a Major page, ${screen}: the breadcrumb pushes the header out, and scrolling up brings it back`, '/majors/geology', async (tab) => {
    await scrollTo(tab, 0);
    const start = await boxes(tab);
    must(near(start.crumb.top, start.header.bottom), `The breadcrumb starts at ${start.crumb.top}, not right under the header at ${start.header.bottom}`);
    await scrollTo(tab, start.header.top + 30);
    let b = await boxes(tab);
    must(b.header.top < -20 && b.header.bottom > 10, `After 30px, the header should be partly out, but its top is ${b.header.top}`);
    must(near(b.crumb.top, b.header.bottom), 'The breadcrumb came away from the header');
    await scrollTo(tab, 2500);
    b = await boxes(tab);
    must(b.header.bottom <= 0.5 && near(b.crumb.top, 0), `Further down, the breadcrumb should be at the top, but it’s at ${b.crumb.top}`);
    must(near(b.menu.top, b.crumb.bottom, 1.6), `The section menu starts at ${b.menu.top}, not right under the breadcrumb at ${b.crumb.bottom}`);
    await scrollTo(tab, 2490);
    b = await boxes(tab);
    must(near(b.header.top, 0) && near(b.crumb.top, b.header.bottom) && near(b.menu.top, b.crumb.bottom, 1.6), `After scrolling up, the bars should stack again: ${JSON.stringify(b)}`);
    must(b.menu.bottom <= most + 1.5, `The three bars are ${b.menu.bottom}px tall, over ${most}px`);
  }, { viewport }); // prettier-ignore

  check(`Section menu, ${screen}: a jump lands the heading below the bars, marks the section, and leaves the header out`, '/majors/geology', async (tab) => {
    for (const id of ['get-ready', 'who-it-fits', 'careers', 'what-its-like']) {
      await scrollTo(tab, 0); // from the top, so the header is out of view before the jump, not brought back by scrolling up
      await scrollTo(tab, 2600);
      // Pressed where it is on screen, because the browser tool's own click can scroll the page first
      const at = (await tab.locator(`[data-section-menu] a[href="#${id}"]`).boundingBox())!;
      await tab.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
      await tab.waitForFunction((id) => document.querySelector('[data-section-menu] [aria-current="true"]')?.getAttribute('href') === '#' + id, id, { timeout: 4000 }).catch(() => must(false, `The menu doesn’t mark ${id}`));
      await frames(tab);
      const b = await boxes(tab);
      const heading = await tab.locator(`#${id} h2`).first().evaluate((h) => h.getBoundingClientRect().top);
      must(b.header.bottom <= 0.5, `Jumping to ${id} brought the header back`);
      must(heading >= b.menu.bottom && heading < viewport.height * 0.6, `The heading of ${id} is at ${heading}, and the bars end at ${b.menu.bottom}`);
      must(new URL(tab.url()).hash === '#' + id, `The address didn’t change to #${id}`);
    }
  }, { viewport }); // prettier-ignore

  check(`Scrolling any other page, ${screen}: the header stays`, '/dev/states/shared/plain-page', async (tab) => {
    for (const y of [200, 1200, 900]) {
      await scrollTo(tab, y);
      must(near((await boxes(tab)).header.top, 0), `At ${y}px, the header isn’t at the top`);
    }
  }, { viewport }); // prettier-ignore
}
check('Menu, phone: it opens and closes with a press, Esc and a press outside, and holds the header while it’s open', '/majors/geology', async (tab) => {
  const button = tab.locator('[data-header] button').first();
  const open = () => button.getAttribute('aria-expanded');
  await button.click();
  must((await open()) === 'true', 'It didn’t open');
  await scrollTo(tab, 300);
  must(near((await boxes(tab)).header.top, 0), 'The header moved while the menu was open');
  await tab.keyboard.press('Escape');
  must((await open()) === 'false', 'Esc didn’t close it');
  await scrollTo(tab, 0);
  await button.click();
  await tab.mouse.click(200, 600);
  must((await open()) === 'false', 'A press outside didn’t close it');
}, { viewport: PHONE }); // prettier-ignore

// ---------- The student's own results ----------
const typeName = Object.fromEntries(J('data/interest-types.json').map((t: any) => [t.id, t.name]));
const list = (words: string[]) => new Intl.ListFormat('en-GB', { type: 'conjunction' }).format(words);
const matches = (what: string, tests: any[]) =>
  check(`${what}: the page shows the code from the scoring module`, '/majors/geology', async (tab) => {
    const used = tests.length < 3 ? tests.slice(-1) : tests;
    const { letters } = rules.interestCode(used.flatMap((t) => t.rounds));
    const shared = majors.find((m: any) => m.id === 'geology').interestTypes.filter((t: string) => letters.includes(t));
    const want = say(['shareNone', 'shareOne', 'shareTwo'][shared.length], { major: 'geology', types: list(shared.map((t: string) => typeName[t])) });
    await tab.locator('#who-it-fits .major-code').waitFor({ timeout: 4000 });
    const saw = await text(tab, '#who-it-fits .major-answer');
    must(saw === want, `It says “${saw}”, not “${want}”`);
    must((await text(tab, '#who-it-fits .major-fit b')) === letters.join(''), `The code isn’t ${letters.join('')}`);
    const you = await tab.locator('#who-it-fits .ct-fitbars li:has(.ct-badge)').count();
    must(you === letters.length, `${you} types say “you”, not ${letters.length}`);
    if (tests.length) must((await text(tab, '[data-header]')).includes(`(${tests.length})`), `The header doesn’t count ${tests.length} tests`);
  }, { tests }); // prettier-ignore
matches('One test', history(1));
matches('Two tests', history(2));
matches('Three or more tests', history(3));
matches('Twelve tests', history(12));
// One of the made-up tests, cut short where its third letter is a toss-up
const tossUp = [1, 2, 3, 12].flatMap(history).flatMap((t: any) => t.rounds.slice(4).map((_: any, i: number) => ({ ...t, number: 1, rounds: t.rounds.slice(0, i + 5) }))).find((t: any) => rules.interestCode(t.rounds).tossUp); // prettier-ignore
if (tossUp) matches('Toss-up third letter', [tossUp]);
else check('Toss-up third letter', '/majors/geology', async () => must(false, 'No made-up test has one, so it wasn’t checked'));
// A switched-off major is tested in tests/major.mjs, because no sample major is switched off

// ---------- Sources, sharing and route ----------
check('Source markers: a press opens the list if it’s folded, and moves to that source', '/majors/geology', async (tab) => {
  await tab.locator('.ct-sources__acc').click();
  must(!(await tab.locator('#source-1').isVisible()), 'The list didn’t fold');
  const marker = tab.locator('#careers .ct-cite button').first();
  const number = (await marker.innerText()).match(/\d+/)![0];
  await marker.focus(); // the browser tool can’t click it, because its line has no height
  await tab.keyboard.press('Enter');
  await tab.waitForFunction((n) => {
    const box = document.getElementById(`source-${n}`)?.getBoundingClientRect();
    return box && box.height > 0 && box.top > 100 && box.bottom < innerHeight - 64 && document.activeElement?.closest(`#source-${n}`);
  }, number, { timeout: 4000 }).catch(() => must(false, `Source ${number} didn’t come into view`));
}); // prettier-ignore
check('Copy link: copies the address with no section, and says so', '/majors/geology#careers', async (tab, { site }) => {
  await tab.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (s: string) => void ((window as any).copied = s) } }));
  await tab.getByRole('button', { name: app('share.copy') }).click();
  await tab.getByText(say('linkCopied')).waitFor({ timeout: 3000 });
  must((await tab.evaluate(() => (window as any).copied)) === `${site}/majors/geology`, `It copied ${await tab.evaluate(() => (window as any).copied)}`);
});
check('Copy link: says what to do if copying fails', '/majors/geology', async (tab) => {
  await tab.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error()) } }));
  await tab.getByRole('button', { name: app('share.copy') }).click();
  await tab.getByText(say('linkFailed')).waitFor({ timeout: 3000 });
});
// scripts/check-print.ts checks how the summary prints. These check when it needs to be shorter.
for (const [screen, viewport] of [['desktop', DESKTOP], ['phone', PHONE]] as const)
  check(`Printed summary, ${screen}: it drops the third line of each list only when it runs over`, '/majors/geology', async (tab) => {
    await tab.evaluate(() => (window.print = () => {}));
    const lines = async () => {
      await tab.getByRole('button', { name: app('share.print') }).click();
      await tab.emulateMedia({ media: 'print' });
      const shown = await tab.locator('[data-summary] li').locator('visible=true').count();
      const pages = (await tab.pdf({ preferCSSPageSize: true })).toString('latin1').match(/\/Type\s*\/Page\b/g)!.length;
      await tab.emulateMedia({ media: 'screen' });
      return `${shown} lines, ${pages} page`;
    };
    const first = await lines();
    must(first === '6 lines, 1 page', `With room to spare, it has ${first}`);
    // Longer, a line at a time, until three lines no longer fit
    const grow = (rows: number) => tab.evaluate((rows) => ((document.querySelector('[data-summary] dl + p') as HTMLElement).innerHTML = Array(rows).fill('Made-up line').join('<br>')), rows);
    let rows = 3;
    let now = first;
    while (now === '6 lines, 1 page' && rows < 60) (await grow(++rows), (now = await lines()));
    must(now === '4 lines, 1 page', `Once it runs over, it has ${now}`);
    await grow(3);
    must((await lines()) === first, 'It stayed short after the text fit again');
    must(!(await tab.locator('[data-summary]').locator('visible=true').count()), 'The summary shows on the screen');
  }, { viewport }); // prettier-ignore
check('Route: Community college changes the steps, and the browser remembers it', '/majors/geology', async (tab) => {
  await tab.getByText(app('route.communityCollege'), { exact: true }).first().click();
  await tab.getByText(say('pathTransfer')).waitFor({ timeout: 3000 });
  must((await tab.getByText(say('grade11')).count()) === 0, 'The high school steps are still there');
  await tab.reload({ waitUntil: 'networkidle' });
  await tab.getByText(say('pathTransfer')).waitFor({ timeout: 3000 });
  must((await text(tab, '.major-pathhead')).includes(say('pathTransfer')), 'It forgot the route');
});

// ---------- Where to apply ----------
const names = (tab: Page) => tab.locator('.ct-schools__name').allInnerTexts();
const all = J('.samples/figures/major-colleges/geology.json').colleges.length;
const atColleges = (tab: Page) => tab.locator('.ct-schools').first().scrollIntoViewIfNeeded();
check('College list: Show all, sorting and filters', '/majors/geology', async (tab) => {
  await atColleges(tab);
  must((await names(tab)).length === 5, 'It doesn’t start with five');
  await tab.getByRole('button', { name: `Show all ${all} colleges` }).click();
  await tab.waitForFunction((n) => document.querySelectorAll('.ct-schools__name').length === n, all, { timeout: 4000 }).catch(() => must(false, 'Show all didn’t show them all'));
  await tab.locator('.ct-schools select').first().selectOption('name');
  const sorted = await names(tab);
  must(sorted.join() === [...sorted].sort((a, b) => a.localeCompare(b, 'en')).join(), 'A to Z isn’t in order');
  must((await text(tab, '.major-apply')).includes(say('sorted', { sort: say('byName') })), 'The sentence doesn’t say how it’s sorted');
  await tab.locator('.ct-schools select').nth(1).selectOption('CA');
  must((await names(tab)).length === 1, 'The state filter didn’t work');
  await tab.getByRole('button', { name: say('showFewer') }).count().then((n) => must(n === 0, 'Show fewer is still there with one college'));
  must((await tab.getByText('1 college matches.').count()) > 0, 'Screen readers aren’t told how many match');
}); // prettier-ignore
check('College list: while it loads, the first five stay after Show all, but not after sorting or filtering', '/majors/geology', async (tab) => {
  const waiting = () => tab.getByText(say('loading')).waitFor({ timeout: 4000 });
  const five = await names(tab);
  await tab.getByRole('button', { name: `Show all ${all} colleges` }).click();
  await waiting();
  must(five.length === 5 && (await names(tab)).join() === five.join(), 'The first five didn’t stay after Show all');
  must((await tab.locator('.ct-schools__map').first().isVisible()), 'The map went away');
  await tab.locator('.ct-schools select').first().selectOption('name');
  must((await names(tab)).length === 0, 'After sorting, it shows colleges that could be the wrong ones');
  await tab.locator('.ct-schools select').first().selectOption('graduates');
  await tab.locator('.ct-schools select').nth(1).selectOption('CA');
  must((await names(tab)).length === 0, 'After filtering, it shows colleges that could be the wrong ones');
}, { before: (tab) => tab.route('**/colleges.json', () => new Promise(() => {})) }); // prettier-ignore
check('College list: Try again works after a failure', '/majors/geology', async (tab) => {
  await tab.getByRole('button', { name: `Show all ${all} colleges` }).click();
  await tab.getByText(say('loadFailed')).waitFor({ timeout: 4000 });
  must((await names(tab)).length === 5, 'The first five didn’t stay after Show all failed');
  await tab.unroute('**/colleges.json');
  await tab.getByRole('button', { name: app('common.tryAgain') }).click();
  await tab.waitForFunction((n) => document.querySelectorAll('.ct-schools__name').length === n, all, { timeout: 4000 }).catch(() => must(false, 'Trying again didn’t load the list'));
}, { before: (tab) => tab.route('**/colleges.json', (r) => r.abort()) }); // prettier-ignore
check('Near me: sorts by distance, says the location stays here, and sends it nowhere', '/majors/geology', async (tab, { requests }) => {
  await atColleges(tab);
  await tab.getByRole('button', { name: app('schools.nearMe') }).click();
  await tab.getByText(say('nearNote')).waitFor({ timeout: 4000 });
  const place = await tab.locator('.ct-schools__name').first().evaluate((e) => e.closest('li')!.textContent!);
  must(/, HI\./.test(place), `From Honolulu, the nearest should be in Hawaii, not “${place}”`);
  must(!requests.some((r) => /21\.3|157\.8/.test(r)), 'The location was sent somewhere');
  must(!(await tab.evaluate(() => JSON.stringify(localStorage))).includes('157.8'), 'The location was saved');
}, { geolocation: { latitude: 21.31, longitude: -157.86 }, permissions: ['geolocation'] }); // prettier-ignore

// ---------- The map of related majors ----------
check('Map of majors: center it on another major, then Reset', '/majors/geology', async (tab) => {
  const title = () => text(tab, '.ct-mmap__bar');
  const first = await title();
  await tab.locator('.ct-mmap__node[role=button]').nth(1).focus();
  await tab.keyboard.press('Enter');
  await tab.getByRole('button', { name: app('map.center') }).click();
  await frames(tab);
  must((await title()) !== first, 'The map didn’t move');
  await tab.locator('.ct-mmap__reset').click();
  await frames(tab);
  must((await title()) === first, 'Reset didn’t bring it back');
});

// ---------- Privacy, loading and JavaScript off ----------
for (const page of ['/majors/geology', '/majors/microbiology'])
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
check('Video: nothing loads from its site until the student presses Play', '/majors/geology', async (tab, { requests, site }) => {
  must(!(await tab.locator('.ct-video iframe').count()), 'The player is there before Play');
  must(!(await tab.locator('.major-watch').locator('visible=true').count()), 'The link for JavaScript off shows with it on');
  await tab.route((u) => !u.href.startsWith(site), (r) => r.abort());
  await tab.locator('.ct-video button').first().click();
  must((await tab.locator('.ct-video iframe').getAttribute('src'))!.startsWith(J('fixtures/guides/geology.json').whatItsLike.video.link), 'Play doesn’t open the player');
}); // prettier-ignore
check('JavaScript off: everything that can be read shows, and the rest hides', '/majors/geology', async (tab) => {
  const shows = async (words: string) => must(await tab.getByText(words, { exact: false }).locator('visible=true').count(), `“${words}” is missing`);
  const hides = async (selector: string) => must(!(await tab.locator(selector).locator('visible=true').count()), `${selector} still shows`);
  const guide = J('fixtures/guides/geology.json');
  for (const j of guide.careers.jobs) await shows(J(`fixtures/jobs/${j.job}.json`).name);
  must((await tab.locator('.ct-paths__panel').locator('visible=true').count()) === guide.careers.jobs.length, 'Not every job is open');
  for (const id of ['grade11', 'beforeTransfer', 'pathHighSchool', 'pathTransfer']) await shows(say(id));
  for (const t of guide.getReady.tips) await shows(t.question);
  must((await tab.locator('.ct-schools__name').locator('visible=true').count()) === all, 'The full college list isn’t there');
  must((await tab.locator('.ct-sources__list li').locator('visible=true').count()) > 5, 'Sources are folded');
  for (const s of ['.ct-mmap', '.ct-imap svg.nothing', '.ct-schools select', '.ct-schools__map', '.major-answer', '.major-more', '.ct-share button', '.major-explores', '.ct-segmented', '.ct-video__frame']) await hides(s);
  const { link, title } = guide.whatItsLike.video;
  must((await tab.getByRole('link', { name: title }).getAttribute('href', { timeout: 2000 }).catch(() => '')) === link, 'The video’s title isn’t a link to it');
}, { javaScriptEnabled: false }); // prettier-ignore

// ---------- Keyboard and large text ----------
for (const [screen, viewport] of [['desktop', DESKTOP], ['phone', PHONE]] as const)
  for (const page of ['/majors/geology', '/majors/microbiology'])
    check(`Keyboard alone, ${screen}, ${page}: Tab reaches everything, in order, and you can always see where you are`, page, async (tab) => {
      const seen = new Set<string>();
      let last = '';
      for (let i = 0; i < 400; i++) {
        await tab.keyboard.press('Tab');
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
          const room = document.querySelector('.site-feedback')!.getBoundingClientRect().top - Math.max(0, document.querySelector('[data-section-menu], [data-crumb]')!.getBoundingClientRect().bottom);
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
for (const page of ['/majors/geology', '/majors/italian', '/majors/microbiology'])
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

const only = process.argv.slice(2).join(' ').toLowerCase();
const wanted = checks.filter((c) => c.name.toLowerCase().includes(only));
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
