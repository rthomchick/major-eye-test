// Test result and My results: what they say, what the buttons do, what prints, and that a test this browser doesn't have is only ever Page not found
import fs from 'node:fs';
import type { Page } from 'playwright';
import { myResultsStates, testResultStates } from '../../apps/web/src/dev/states/results.ts';
import { readPdf, bare } from '../printed.ts';
import { showsTheScores } from '../read-result.ts';
import { DESKTOP, J, PHONE, app, check, fitsLargeText, frames, history, loadsQuietly, must, text, wordsOf, worksByKeyboard } from './kit.ts';

const say = wordsOf('test-result');
const mine = wordsOf('my-results');
const lost = wordsOf('not-found');
const home = wordsOf('home');
const titleOf = (page: string): string => J(`data/pages/${page}.json`).tabTitle;
const SITE = J('data/pages/home.json').linkPreview.title;
const settings = (tab: Page) => tab.evaluate(() => JSON.parse(localStorage.getItem('met:settings') ?? '{}'));
const saved = (tab: Page) => tab.evaluate(() => JSON.parse(localStorage.getItem('met:sessions') ?? 'null')?.tests?.length ?? 0);
const slowed = (times: number) => async (tab: Page) => {
  tab.setDefaultTimeout(60_000);
  await (await tab.context().newCDPSession(tab)).send('Emulation.setCPUThrottlingRate', { rate: times });
};

loadsQuietly('/my-results/test-1');
for (const page of ['/my-results/test-1', '/dev/states/test-result/third-test', '/dev/states/my-results/three-tests', '/dev/states/my-results/one-test']) worksByKeyboard(page);
for (const page of ['/my-results/test-1', '/dev/states/test-result/third-test', '/dev/states/test-result/some-fields', '/dev/states/my-results/one-test']) fitsLargeText(page);

for (const [screen, viewport] of [['desktop', { width: 640, height: 400 }], ['phone', { width: 320, height: 568 }]] as const)
  check(`Text at 200%, ${screen}, My results with every part: only the test history and the fields chart scroll sideways`, '/my-results', async (tab) => {
    await tab.locator('.ct-heat .ct-linkbtn').click();
    must((await tab.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 0, 'The page scrolls sideways');
    const off = await tab.evaluate(() => [...document.querySelectorAll<HTMLElement>('main *')].filter((e) => e.getClientRects().length && !e.closest('.ct-recent__row, .ct-heat__scroll, .ct-sr') && e.getBoundingClientRect().right > innerWidth + 1).map((e) => e.className || e.tagName));
    must(!off.length, `${off[0]} runs off the side`);
  }, { viewport, deviceScaleFactor: 2, tests: history(12) }); // prettier-ignore
for (const page of ['/my-results', '/my-results/test-12'])
  check(`Loading ${page} with twelve tests: nothing jumps, and no other site is asked for anything`, page, async (tab, { requests, site }) => {
    await tab.locator('.ct-rx').waitFor();
    await tab.waitForTimeout(500);
    const shift = await tab.evaluate(() => (window as any).shift as number);
    must(shift < 0.05, `The page jumps by ${shift.toFixed(3)}, over 0.05`);
    const other = requests.find((r) => !r.startsWith(site) && !r.startsWith('data:'));
    must(!other, `It asked for ${other}`);
    must(!(await tab.context().cookies()).length, 'It set a cookie');
  }, { tests: history(12), before: (tab) => tab.addInitScript(() => {
    (window as any).shift = 0;
    new PerformanceObserver((l) => l.getEntries().forEach((e: any) => ((window as any).shift += e.value))).observe({ type: 'layout-shift', buffered: true });
  }) }); // prettier-ignore

check('On a tablet, nothing in a result sticks out of its card', '/my-results/test-12', async (tab, { site }) => {
  for (const page of ['/my-results/test-12', '/my-results']) {
    await tab.goto(site + page, { waitUntil: 'networkidle' });
    for (const width of [601, 700, 744, 768, 800, 801, 820, 900, 1024]) {
      await tab.setViewportSize({ width, height: 1000 });
      await frames(tab);
      const out = await tab.evaluate(() => {
        const edge = document.querySelector('.ct-rx')!.getBoundingClientRect().right;
        return [...document.querySelectorAll<HTMLElement>('.ct-rx *')].find((e) => e.getClientRects().length && !e.closest('.ct-heat__scroll, .ct-sr') && e.getBoundingClientRect().right > edge + 1)?.innerText.slice(0, 50);
      });
      must(!out, `At ${width}px wide, “${out}” sticks out`);
    }
  }
}, { tests: history(12) }); // prettier-ignore

for (const [what, address, tests] of [['one test', '/my-results/test-1', 1], ['twelve tests', '/my-results/test-12', 12]] as const)
  check(`Test result, ${what}: up to 600px wide, the details sit under the title and the guide cards are a list, and from 601px they don’t`, address, async (tab) => {
    await tab.locator('.ct-rx').waitFor();
    await tab.evaluate(() => document.fonts.ready.then(() => undefined));
    for (const width of [360, 390, 440, 479, 480, 520, 600, 601]) {
      await tab.setViewportSize({ width, height: 900 });
      await frames(tab);
      const at = await tab.evaluate(() => {
        const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
        const cards = [...document.querySelectorAll('.ct-guidecard')].map((e) => e.getBoundingClientRect().left);
        return { under: box('.ct-rx__meta').top >= box('.ct-rx__title').bottom - 1, left: Math.abs(box('.ct-rx__meta').left - box('.ct-rx__title').left) < 2, cards: cards.length, columns: new Set(cards).size };
      });
      must(at.cards > 1, `It has ${at.cards} guide cards, so this check isn’t looking at anything`);
      const phone = width <= 600;
      must((at.under && at.left) === phone, `At ${width}px wide, the details ${phone ? 'aren’t under' : 'are under'} the title`);
      must((at.columns === 1) === phone, `At ${width}px wide, the guide cards are in ${at.columns} ${at.columns === 1 ? 'column' : 'columns'}`);
    }
  }, { tests: history(tests) }); // prettier-ignore

for (const count of [3, 12])
  check(`My results, ${count} tests: up to 600px wide, the combined card’s details sit under its title, and from 601px they’re beside it`, '/my-results', async (tab) => {
    await tab.locator('.ct-rx').waitFor();
    await tab.evaluate(() => document.fonts.ready.then(() => undefined));
    for (const width of [360, 390, 440, 480, 520, 600, 601, 768]) {
      await tab.setViewportSize({ width, height: 900 });
      await frames(tab);
      const at = await tab.evaluate(() => {
        const [title, details] = ['.ct-rx__title', '.ct-rx__meta'].map((s) => document.querySelector(s)!.getBoundingClientRect());
        return { under: details.top >= title.bottom - 1 && Math.abs(details.left - title.left) < 2, beside: details.top < title.bottom && details.left >= title.right };
      });
      const phone = width <= 600;
      must(phone ? at.under : at.beside, `At ${width}px wide, the details aren’t ${phone ? 'under' : 'beside'} the title`);
    }
  }, { tests: history(count) }); // prettier-ignore

check('Interest code, 320px wide: no two names touch, in any of twelve results or in My results', '/my-results', async (tab, { site }) => {
  let looked = 0;
  for (const page of ['/my-results', ...Array.from({ length: 12 }, (_, i) => `/my-results/test-${i + 1}`)]) {
    await tab.goto(site + page, { waitUntil: 'networkidle' });
    await tab.locator('.ct-icode').first().waitFor();
    await tab.evaluate(() => document.fonts.ready.then(() => undefined));
    const { names, touching } = await tab.evaluate(() => {
      const names = [...document.querySelectorAll<HTMLElement>('.ct-icode__n')].map((e) => {
        const range = document.createRange();
        range.selectNodeContents(e);
        return { says: e.innerText.replace(/\s+/g, ' '), boxes: [...range.getClientRects()].filter((r) => r.width) };
      });
      const touching: string[] = [];
      for (const [i, a] of names.entries())
        for (const b of names.slice(i + 1))
          for (const p of a.boxes) for (const q of b.boxes) if (p.top < q.bottom && q.top < p.bottom && p.left < q.right + 2 && q.left < p.right + 2) touching.push(`${a.says} and ${b.says}`);
      return { names: names.map((n) => n.says), touching };
    });
    must(names.length === 3, `${page} has ${names.length} names`);
    must(!touching.length, `On ${page}, these touch: ${[...new Set(touching)].join('; ')}`);
    if (names.filter((n) => /Investigative|Enterprising|Conventional/.test(n)).length > 1) looked++;
  }
  must(looked > 3, `Only ${looked} pages have two long names, so this proves little`);
}, { viewport: { width: 320, height: 568 }, tests: history(12) }); // prettier-ignore

// ---------- What a screen reader gets ----------
check('Screen readers, a test card: each letter, and which one is a toss-up', '/my-results', async (tab) => {
  const cards = await tab.locator('.ct-testcard').evaluateAll((l) => l.map((c) => ({ id: [...c.querySelectorAll('[class*="toss"]')].map((e) => e.textContent), code: c.querySelector('[class*="toss"]')?.closest('b')?.textContent ?? '' })));
  const at = cards.findIndex((c) => c.id.length);
  const plain = cards.findIndex((c) => !c.id.length);
  must(at >= 0 && plain >= 0, 'No card has a toss-up, or every one does, so this isn’t looking at anything');
  const words = app('testCard.tossUp', { letter: cards[at].id[0]! });
  must(words.includes('is a toss-up'), `The words are “${words}”`);
  const hears = (i: number) => tab.locator('.ct-testcard').nth(i).ariaSnapshot();
  must((await hears(at)).includes(`${cards[at].code.split('').join(' ')} ${words}`), `It hears ${(await hears(at)).replace(/\s+/g, ' ')}`);
  must(!(await hears(at)).includes(cards[at].code), 'It hears the letters as one word too');
  must(!(await hears(plain)).includes('toss-up'), `A card with no toss-up says there is one: ${(await hears(plain)).replace(/\s+/g, ' ')}`);
  must(await tab.locator('.ct-testcard .ct-sr').evaluateAll((l) => l.length > 0 && l.every((e) => e.getBoundingClientRect().width <= 1)), 'The words show on the card');
}, { tests: history(12) }); // prettier-ignore
check('Screen readers, a guide card: “Read the Geology guide”, or the major’s name if it has no guide yet', '/dev/states/test-result/one-field', async (tab) => {
  const names = await tab.locator('.ct-guidecard').evaluateAll((l) => l.map((e) => e.firstElementChild!.textContent!));
  const words = app('guideCard.label', { major: 'Geology' });
  must(words === 'Read the Geology guide', `The words are “${words}”`);
  must((await tab.getByRole('link', { name: words, exact: true }).count()) === 1, `It hears ${await tab.locator('.ct-guidegrid').ariaSnapshot()}`);
  must(names.length > 1, 'There’s only one card');
  must((await tab.getByRole('link', { name: `${app('guideCard.label', { major: '' })}` }).count()) === 0, 'A card has no major in its name');
});

// ---------- Nothing wrong flashes up ----------
type Look = { shows: string; title: string; marked: string };
/** From before the first paint, notes what can be seen in the page after every single change to it, and in every frame */
const watch = (tab: Page) =>
  tab.addInitScript(() => {
    const seen: Look[] = ((window as any).seen = []);
    const look = () => {
      const now = {
        shows: (document.querySelector('main') as HTMLElement | null)?.innerText.trim().replace(/\s+/g, ' ') ?? '',
        title: document.title,
        marked: [...document.querySelectorAll('.ct-header [aria-current]')].map((e) => e.textContent).join(),
      };
      if (JSON.stringify(now) !== JSON.stringify(seen.at(-1))) seen.push(now);
    };
    new MutationObserver(look).observe(document, { subtree: true, childList: true, characterData: true, attributes: true });
    const everyFrame = () => (look(), requestAnimationFrame(everyFrame));
    everyFrame();
  });
const looks = (tab: Page): Promise<Look[]> => tab.evaluate(() => (window as any).seen);
const NOT_FOUND = ['title', 'text', 'home'].map((id) => lost(id)).join(' ');

for (const [computer, times] of [['a fast computer', 1], ['a computer 20 times slower', 20]] as const) {
  const before = async (tab: Page) => {
    await slowed(times)(tab);
    await watch(tab);
  };
  for (const [who, tests] of [['no tests', undefined], ['other tests', history(2)]] as const)
    check(`A test that isn’t in this browser, with ${who}, on ${computer}: Page not found, and never anything else`, '/my-results/test-7', async (tab) => {
      await tab.locator('.lost').waitFor();
      await frames(tab);
      const all = await looks(tab);
      const at = `It went ${all.map((l) => `“${l.title}: ${l.shows.slice(0, 60)}”`).join(', then ')}`;
      must(all.every((l) => l.shows === '' || l.shows === NOT_FOUND), at);
      must(all.every((l) => ['', SITE, titleOf('not-found')].includes(l.title)), at);
      must(all.every((l) => l.marked === ''), `The header marked ${all.map((l) => l.marked).filter(Boolean)[0]}`);
      // It really was looking: before the page showed anything, and at the end
      must(all.some((l) => l.shows === '' && l.title === SITE) && all.at(-1)!.shows === NOT_FOUND && all.at(-1)!.title === titleOf('not-found'), at);
      must((await tab.locator('main').count()) === 1 && (await tab.locator('main').getAttribute('data-feedback-page')) === 'page-not-found', 'Feedback can’t tell that this is Page not found');
    }, { before, tests: tests as any }); // prettier-ignore
  check(`A test that is in this browser, on ${computer}: never Page not found first`, '/my-results/test-2', async (tab) => {
    await tab.locator('.ct-rx').waitFor();
    await frames(tab);
    const all = await looks(tab);
    must(all.length > 1 && all.at(-1)!.title === titleOf('test-result') && all.at(-1)!.marked.startsWith(app('common.myResults')), `It ended on ${JSON.stringify(all.at(-1)).slice(0, 200)}`);
    must(all.every((l) => !l.shows.includes(lost('title')) && l.title !== titleOf('not-found')), 'Page not found flashed up');
    must(!(await tab.locator('main').getAttribute('data-feedback-page')), 'A note would be filed under Page not found');
  }, { before, tests: history(3) }); // prettier-ignore
  check(`My results with no tests, on ${computer}: Home, with no message, and nothing on the way`, '/my-results', async (tab) => {
    await tab.waitForURL((u) => u.pathname === '/');
    await tab.waitForLoadState('networkidle');
    must((await tab.evaluate(() => localStorage.getItem('looked'))) === '', `It showed “${await tab.evaluate(() => localStorage.getItem('looked'))}” first`);
    must(!(await text(tab, '.ct-toast')) && !new URL(tab.url()).hash, 'Home has a message');
    must((await tab.evaluate(() => window.history.length)) <= 2, 'Back would come here again');
  }, { before: async (tab) => {
    await slowed(times)(tab);
    await tab.addInitScript(() => {
      if (location.pathname !== '/my-results') return;
      localStorage.setItem('looked', '');
      new MutationObserver(() => {
        const shows = (document.querySelector('main') as HTMLElement | null)?.innerText.trim();
        if (shows) localStorage.setItem('looked', shows);
      }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true });
    });
  } }); // prettier-ignore
}
check('A test deleted in another tab: going back to its result shows Page not found', '/my-results/test-1', async (tab) => {
  await tab.locator('.ct-rx').waitFor();
  await tab.evaluate(() => {
    localStorage.removeItem('met:sessions');
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  await tab.locator('.lost').waitFor();
  must((await tab.title()) === titleOf('not-found'), `Its title is “${await tab.title()}”`);
}, { tests: history(1) }); // prettier-ignore

// ---------- What the server gets ----------
check('Opening a result sends the server its number, and nothing else', '/my-results/test-3', async (tab, { requests, site }) => {
  await tab.locator('.ct-rx').waitFor();
  const [first, ...rest] = requests;
  must(first === `${site}/my-results/test-3`, `It asked for ${first}`);
  const other = rest.find((r) => !/^\/(_astro\/|[\w-]+\.(svg|ico|png|webmanifest)$)/.test(new URL(r).pathname) || new URL(r).search);
  must(!other, `It also asked for ${other}`);
  must(!(await tab.context().cookies()).length, 'It set a cookie, which goes with every request');
  const page = await (await fetch(first)).text();
  const picks = ['Medical Humanities', 'Nutrition', 'data-feedback-page', lost('title')].filter((w) => page.includes(`>${w}`));
  must(!picks.length, `The server’s page already says ${picks[0]}`);
}, { tests: history(3) }); // prettier-ignore

// ---------- Test result ----------
check('Every one of twelve results says what the scoring module gives', '/my-results/test-1', async (tab, { site }) => {
  for (const { number, rounds } of history(12)) {
    await tab.goto(`${site}/my-results/test-${number}`, { waitUntil: 'networkidle' });
    await tab.locator('.ct-rx').waitFor();
    await showsTheScores(tab, rounds);
    must((await tab.locator('.ct-focus').innerText()).includes(app('results.testsIn', { number: 12 })), 'An older result doesn’t use today’s number of tests');
  }
}, { tests: history(12) }); // prettier-ignore
check('Test result’s links: back, the guides, another test and Give feedback', '/my-results/test-2', async (tab) => {
  const back = tab.locator('.results-back');
  must((await back.innerText()) === say('allResults', { number: 2 }) && (await back.getAttribute('href')) === '/my-results', 'The link back is wrong');
  must((await tab.getByRole('link', { name: app('common.takeAnother') }).getAttribute('href')) === '/', 'Take another test doesn’t go Home');
  const give = tab.locator('.ct-rx a[data-open-feedback]');
  must((await give.innerText()) === app('feedbackBar.give') && (await give.getAttribute('href')) === '/feedback', 'Give feedback can’t open the sheet');
  must((await tab.getByRole('heading', { level: 1 }).allInnerTexts()).join() === say('title'), 'Its heading is wrong');
  const h2 = await tab.getByRole('heading', { level: 2 }).allInnerTexts();
  must(h2.join() === [app('code.title'), app('results.leanTitle'), app('results.yourPicks'), app('results.next')].join(), `Its second-level headings are ${h2}`);
  must((await tab.locator('meta[name=robots]').getAttribute('content'))!.includes('noindex'), 'Search engines could list it');
}, { tests: history(2) }); // prettier-ignore
check('“Combined results unlocked” shows once: not on a reload, after Back, or on any other result', '/my-results/test-3', async (tab, { site }) => {
  const note = tab.locator('.ct-unlocknote');
  must((await note.innerText()).includes(say('unlockTitle')), 'The third test doesn’t say so');
  must(JSON.stringify(await settings(tab)) === JSON.stringify({ format: 1, rounds: 15, fields: (await settings(tab)).fields, showDescriptions: true, route: 'community-college', unlockSeen: true }), `The settings are now ${JSON.stringify(await settings(tab))}`);
  await note.getByRole('link').click();
  await tab.waitForURL('**/my-results#combined');
  await tab.locator('#combined').waitFor();
  await frames(tab);
  const top = await tab.locator('#combined').evaluate((e) => e.getBoundingClientRect().top);
  const header = await tab.locator('[data-header]').evaluate((e) => e.getBoundingClientRect().bottom);
  must(top >= header - 1 && top < 200, `The combined card is ${Math.round(top)}px down, and the header ends at ${Math.round(header)}px`);
  await tab.goBack();
  await tab.locator('.ct-rx').waitFor();
  await frames(tab);
  must(!(await note.count()), 'It shows again after Back');
  for (const number of [3, 2, 1]) {
    await tab.goto(`${site}/my-results/test-${number}`, { waitUntil: 'networkidle' });
    await tab.locator('.ct-rx').waitFor();
    must(!(await note.count()), `It shows on test ${number}, after it’s been seen`);
  }
}, { tests: history(3), before: (tab) => tab.addInitScript(() => localStorage.getItem('met:settings') ?? localStorage.setItem('met:settings', JSON.stringify({ format: 1, rounds: 15, route: 'community-college' }))) }); // prettier-ignore
check('/my-results#combined opens at the combined card: on arriving, after a reload and after Back', '/my-results#combined', async (tab) => {
  const atCard = async (when: string) => {
    await tab.locator('#combined').waitFor();
    await tab.waitForTimeout(500);
    const [top, header] = await tab.evaluate(() => ['#combined', '[data-header]'].map((s) => document.querySelector(s)!.getBoundingClientRect()).map((r, i) => (i ? r.bottom : r.top)));
    must(top >= header - 1 && top < 200, `${when}, the combined card is ${Math.round(top)}px down, and the header ends at ${Math.round(header)}px`);
  };
  await atCard('On arriving');
  await tab.reload();
  await atCard('After a reload');
  await tab.locator('#combined .ct-picks a').first().click();
  await tab.waitForURL('**/majors/**');
  await tab.goBack();
  await atCard('After Back');
}, { tests: history(12) }); // prettier-ignore
for (const [number, count] of [[2, 3], [12, 12]])
  check(`No unlock note on test ${number} of ${count}, and nothing is saved`, `/my-results/test-${number}`, async (tab) => {
    await tab.locator('.ct-rx').waitFor();
    must(!(await tab.locator('.ct-unlocknote').count()), 'It shows');
    must(!Object.keys(await settings(tab)).length, 'It saved a setting');
  }, { tests: history(count) }); // prettier-ignore
check('The interest code note: opens, links to How it works, and closes with Esc', '/my-results/test-1', async (tab) => {
  const button = tab.locator('.ct-infotip button');
  await button.click();
  must((await tab.locator('.ct-infotip').getByRole('link').getAttribute('href')) === '/how-it-works#results', 'Its link is wrong');
  await tab.keyboard.press('Escape');
  must((await button.getAttribute('aria-expanded')) === 'false', 'Esc doesn’t close it');
}, { tests: history(1) }); // prettier-ignore

// ---------- My results ----------
check('My results: one card for each test, newest first, and each opens its own result', '/my-results', async (tab) => {
  const cards = tab.locator('.ct-testcard');
  must((await cards.locator('.ct-testcard__top b').allInnerTexts()).join() === [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((number) => app('testCard.number', { number })).join(), 'The cards are out of order');
  must((await tab.getByRole('heading', { level: 1 }).innerText()) === app('common.myResults'), 'Its heading is wrong');
  must((await tab.title()) === titleOf('my-results'), 'Its title is wrong');
  await cards.nth(3).getByRole('link', { name: app('common.viewResults') }).click();
  await tab.waitForURL(/\/my-results\/test-9$/);
  await tab.locator('.ct-rx').waitFor();
}, { tests: history(12) }); // prettier-ignore
check('Test history scrolls by its arrows, and both work in the middle', '/my-results', async (tab) => {
  const [prev, next] = ['prev', 'next'].map((way) => tab.locator(`.ct-recent__arrow--${way}`));
  must((await prev.isDisabled()) && (await next.isEnabled()), 'It doesn’t start at the newest test');
  await next.click();
  await frames(tab);
  must((await prev.isEnabled()) && (await next.isEnabled()), 'An arrow is off in the middle');
}, { tests: history(12) }); // prettier-ignore
check('The fields chart: five fields, then all, then five again', '/my-results', async (tab) => {
  const rows = () => tab.locator('.ct-heat tbody tr').count();
  const button = tab.locator('.ct-heat .ct-linkbtn');
  must((await rows()) === 5 && (await button.innerText()) === mine('showAll', { number: 10 }), `It starts with ${await rows()} fields`);
  await button.click();
  must((await rows()) === 10 && (await button.innerText()) === mine('showFewer'), `Show all shows ${await rows()}`);
  await button.click();
  must((await rows()) === 5, 'Show fewer fields doesn’t');
}, { tests: history(12) }); // prettier-ignore
for (const [screen, viewport] of [['phone', PHONE], ['computer', DESKTOP]] as const)
  check(`The fields chart with 50 saved tests, on a ${screen}: every box is at least 44px wide`, '/my-results', async (tab) => {
    await tab.locator('.ct-heat .ct-linkbtn').click();
    const widths = await tab.locator('.ct-heat [data-cell]').evaluateAll((boxes) => boxes.map((b) => b.getBoundingClientRect().width));
    must(widths.length === 10 * 50, `It has ${widths.length} boxes, not one for each of 10 fields in 50 tests`);
    const narrow = widths.filter((w) => w < 44);
    must(!narrow.length, `${narrow.length} of ${widths.length} boxes are too narrow. The narrowest is ${Math.min(...widths).toFixed(1)}px`);
  }, { tests: history(51).slice(-50), viewport }); // prettier-ignore
check('More than 50 tests: the newest is 51, and it counts 50', '/my-results', async (tab) => {
  must((await tab.locator('.ct-testcard').count()) === 50, 'It doesn’t show 50 cards');
  must((await text(tab, '.ct-testcard__top b')) === app('testCard.number', { number: 51 }), 'The newest isn’t test 51');
  must((await tab.locator('.ct-header [aria-current]').innerText()).includes('50'), 'The header doesn’t say 50');
}, { tests: history(51) }); // prettier-ignore
check('A damaged test is skipped, and the rest show', '/my-results', async (tab) => {
  must((await tab.locator('.ct-testcard__top b').allInnerTexts()).join() === [3, 1].map((number) => app('testCard.number', { number })).join(), 'The wrong tests show');
  must((await tab.locator('.ct-unlock').count()) > 0 && !(await tab.locator('#combined').count()), 'Two good tests unlocked combined results');
}, { tests: history(3).map((t: any) => (t.number === 2 ? { ...t, rounds: 'oops' } : t)) }); // prettier-ignore
check('Delete all my tests: asks for 3.5 seconds, then the second press goes Home with the message', '/my-results', async (tab) => {
  const button = tab.locator('.results-delete button');
  await button.click();
  must((await button.innerText()) === mine('deleteConfirm'), `It says “${await button.innerText()}”`);
  await tab.waitForTimeout(3000);
  must((await button.innerText()) === mine('deleteConfirm'), 'It stopped asking too soon');
  await tab.waitForTimeout(900);
  must((await button.innerText()) === mine('delete') && (await saved(tab)) === 12, 'It still asks after 3.5 seconds, or deleted something');
  await button.click();
  await button.click();
  await tab.waitForURL((u) => u.pathname === '/');
  await tab.getByText(home('deleted')).waitFor();
  must((await saved(tab)) === 0, 'The tests are still there');
  must(!(await tab.locator('.ct-header').getByText(app('common.myResults')).count()), 'The header still shows My results');
  const { rounds, unlockSeen, route } = await settings(tab);
  must(rounds === 25 && unlockSeen === false && route === 'community-college', 'The setup wasn’t reset, or the route was');
  const left = await tab.evaluate(() => JSON.stringify(Object.entries(localStorage)));
  must(!/met:feedback|T07|0f8fad5b/.test(left), `Feedback, the tester code or the browser’s ID is left: ${left}`);
  await tab.goBack();
  await tab.waitForURL((u) => u.pathname === '/');
}, { before: async (tab) => {
  await tab.route('**/api/feedback', (r) => r.fulfill({ status: 503, json: { saved: false } })); // so the note keeps waiting
  await tab.addInitScript(([tests, browserId]) => {
    if (localStorage.getItem('met:settings')) return;
    localStorage.setItem('met:sessions', tests);
    localStorage.setItem('met:settings', JSON.stringify({ format: 1, rounds: 40, route: 'community-college', unlockSeen: true, testerCode: 'T07', browserId }));
    // A note that couldn't send, and one that's damaged
    localStorage.setItem(`met:feedback:${browserId}`, JSON.stringify({ id: browserId, answers: { comment: 'Hi' }, testerCode: 'T07', page: 'home', device: 'computer', testsTaken: 0, browserId }));
    localStorage.setItem('met:feedback:broken', '{oops');
  }, [JSON.stringify({ format: 1, tests: history(12) }), '0f8fad5b-d9cb-469f-a165-70867728950e']); } }); // prettier-ignore

// ---------- JavaScript off ----------
for (const page of ['/my-results', '/my-results/test-1'])
  check(`${page} with JavaScript off says it needs it`, page, async (tab) => {
    must((await tab.locator('main').innerText()).includes(app('common.needsScripts')), 'It doesn’t');
    must((await tab.getByRole('heading', { level: 1 }).count()) === 1, 'It has no heading');
  }, { javaScriptEnabled: false }); // prettier-ignore

// ---------- Printing ----------
const SAVE = process.env.SAVE_RESULTS;
for (const colorScheme of ['light', 'dark'] as const)
  for (const [name, page, label, parts] of [
    ['test-result', '/my-results/test-3', say('print'), ['.ct-rx__head', '.ct-rxsum', '.ct-icode', '.ct-focus', '.ct-lean', '.ct-picks', '.ct-fdots', '.results-talk', '.ct-handout']],
    ['my-results', '/my-results', mine('print'), ['.ct-rx__head', '.ct-rxsum', '.ct-icode', '.ct-focus', '.ct-lean', '.ct-picks', '.ct-explored', '.ct-heat', '.results-talk', '.ct-handout']],
  ] as const)
    for (const count of name === 'my-results' ? [12, 51] : [3])
      check(`Printing ${name} with ${count} tests, ${colorScheme}: the card alone, on white, with no part split`, page, async (tab, { site }) => {
        await tab.locator('.ct-rx').waitFor();
        await tab.evaluate(() => (window.print = () => void ((window as any).printed = ((window as any).printed ?? 0) + 1)));
        const buttons = tab.getByRole('button', { name: label });
        must((await buttons.count()) === 2, `It has ${await buttons.count()} Print buttons`);
        for (const n of [0, 1]) await buttons.nth(n).click();
        must((await tab.evaluate(() => (window as any).printed)) === 2, 'A Print button doesn’t open the print window');
        await tab.evaluate(() => document.fonts.ready.then(() => undefined));
        await tab.evaluate(() => document.querySelector('[data-sample-content]')?.remove()); // only the sample site has it
        await tab.evaluate(() => document.querySelectorAll('.ct-sr').forEach((e) => e.remove())); // words for screen readers don't print
        await tab.emulateMedia({ media: 'print', colorScheme });
        const { shown, whole, back } = await tab.evaluate((parts) => {
          const show = (e: Element) => e.getClientRects().length > 0 && getComputedStyle(e).visibility === 'visible';
          return {
            shown: ['[data-header]', '.site-feedback', '.results-bar', '.ct-guidecard', '.ct-infotip', '.ct-printlink', '.ct-unlocknote', '.results-delete', '.ct-recent', '.results-title', 'button:not(.ct-heat__c)'].filter((s) => [...document.querySelectorAll(s)].some(show)),
            // Each part's pieces of text. A PDF can hold a part's links apart from the rest, so they're looked for one at a time.
            whole: parts.flatMap((s) => [...document.querySelectorAll<HTMLElement>(s)].map((e) => e.innerText.split(/[\n\t]/).filter((line) => line.trim()))),
            back: [document.documentElement, document.body, document.querySelector('.ct-rx')!].map((e) => getComputedStyle(e).backgroundColor),
          };
        }, parts as unknown as string[]);
        must(!shown.length, `${shown.join(', ')} prints`);
        must(back.at(1) === 'rgb(255, 255, 255)' && back.at(2) !== 'rgb(0, 0, 0)' && back.every((b) => ['rgb(255, 255, 255)', 'rgba(0, 0, 0, 0)'].includes(b)), `The paper is ${back.join(', ')}`);
        const pdf = await tab.pdf({ preferCSSPageSize: true, printBackground: true });
        if (SAVE) fs.writeFileSync(`${SAVE}/${name}-${count}-${colorScheme}.pdf`, pdf);
        const pages = readPdf(pdf);
        must(pages.every((p) => p.size === '0 0 612 792'), `The paper is ${pages[0].size}`);
        must(pages.length <= 3, `It takes ${pages.length} pages`);
        must(whole.length >= parts.length, 'A part is missing');
        const all = pages.map((p) => p.text).join('');
        for (const part of whole) {
          const pieces = part.map(bare);
          const lost = pieces.find((piece) => !all.includes(piece));
          must(!lost, `“${lost}” is missing`);
          must(pages.some((p) => pieces.every((piece) => p.text.includes(piece))), `The part that starts “${part[0]}” is split between pages`);
        }
        must(pages.at(-1)!.text.includes(bare(app('results.printFoot', { address: new URL(site).host }))), 'It doesn’t end with the site’s address');
      }, { tests: history(count), viewport: DESKTOP, colorScheme }); // prettier-ignore

check('Printing every one of twelve results, and My results with all ten fields: the counselor band is on the same page as Talk it over', '/my-results/test-1', async (tab, { site }) => {
  const prints = async (what: string, most: number) => {
    await tab.evaluate(() => document.fonts.ready.then(() => document.querySelector('[data-sample-content]')?.remove()));
    const pages = readPdf(await tab.pdf({ preferCSSPageSize: true, printBackground: true })).map((p) => p.text);
    const [talk, band] = ['results.talkTitle', 'results.handout'].map((id) => pages.findIndex((p) => p.includes(bare(app(id)))));
    must(talk >= 0 && talk === band && band === pages.length - 1, `${what}: Talk it over is on page ${talk + 1}, and the band on page ${band + 1} of ${pages.length}`);
    must(pages.length <= most, `${what} takes ${pages.length} pages`);
  };
  for (const { number } of history(12)) {
    await tab.goto(`${site}/my-results/test-${number}`, { waitUntil: 'networkidle' });
    await tab.locator('.ct-rx').waitFor();
    await prints(`Test ${number}`, 3);
  }
  await tab.goto(`${site}/my-results`, { waitUntil: 'networkidle' });
  await prints('My results with five fields', 3);
  await tab.locator('.ct-heat .ct-linkbtn').click();
  await prints('My results with ten fields', 4);
}, { tests: history(12) }); // prettier-ignore

// ---------- The private state pages ----------
// The same check as in states.ts, on a slow computer: each state has to show what it should before it says it's ready
for (const [page, states] of [['test-result', testResultStates], ['my-results', myResultsStates]] as const)
  for (const [state, { shows }] of Object.entries(states)) {
    if (!shows) continue;
    const address = `/dev/states/${page}/${state}`;
    check(`${address}, on a computer 20 times slower: it shows what it should`, address, async (tab) => {
      await tab.waitForSelector('html[data-staged="ready"]', { state: 'attached' });
      for (const { find, saying, count } of shows) {
        const texts = await tab.locator(find).locator('visible=true').allInnerTexts();
        const found = texts.map((t) => t.trim().replace(/\s+/g, ' ')).filter((t) => !saying || `${t} `.startsWith(`${saying} `));
        must(count === undefined ? found.length : found.length === count, `It wasn’t ready, or a press was lost. ${find} shows “${texts.join(' | ').slice(0, 80)}”`);
      }
    }, { viewport: PHONE, before: slowed(20) }); // prettier-ignore
  }
