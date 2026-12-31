// The Major page
import type { Page } from 'playwright';
import { testRules } from '../../apps/web/src/test-rules/index.ts';
import { DESKTOP, J, PHONE, app, check, fitsLargeText, frames, history, loadsQuietly, must, readsWithScriptsOff, ready, text, wordsOf, wordsPast, worksByKeyboard } from './kit.ts';

const say = wordsOf('major');
const majors = J('.samples/majors.json');
const rules = testRules(majors);

for (const page of ['/majors/geology', '/majors/microbiology']) {
  loadsQuietly(page);
  worksByKeyboard(page);
}
for (const page of ['/majors/geology', '/majors/italian', '/majors/microbiology']) fitsLargeText(page);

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
/** Runs in the page: scrolls to the marker at `i`, and says its number and the middle of that number. Its own box has no height, so the browser tool can’t click it by itself. */
const markerAt = (i: number) => {
  const marker = [...document.querySelectorAll('.ct-cite a')].filter((e) => e.querySelector('span')!.checkVisibility({ visibilityProperty: true }))[i];
  if (!marker) return null;
  marker.scrollIntoView({ block: 'center', behavior: 'instant' });
  const box = marker.querySelector('span')!.getBoundingClientRect();
  return { number: Number(marker.textContent!.match(/\d+/)![0]), x: box.left + box.width / 2, y: box.top + box.height / 2 };
};
/** Runs in the page: what’s wrong with where a press on marker `n` ended up. Nothing, if source `n` can be read and is the nth in the list. */
const missedSource = (n: number) => {
  const item = document.querySelectorAll('ol.ct-sources__list > li')[n - 1];
  if (item?.id !== `source-${n}`) return 'isn’t in its place in the list';
  const link = item.querySelector('a')!.getClientRects()[0];
  if (!link) return 'is folded away';
  return item.contains(document.elementFromPoint(link.left + link.width / 2, link.top + link.height / 2)) ? '' : 'didn’t come into view, or a pinned bar covers it';
};
for (const page of ['/majors/geology', '/majors/italian'])
  for (const [screen, viewport] of [['desktop', DESKTOP], ['phone', PHONE]] as const) {
    check(`Source markers, JavaScript off, ${screen}, ${page}: every one goes to its own source`, page, async (tab, { site }) => {
      let count = 0;
      for (let at; (at = await tab.evaluate(markerAt, count)); count++) {
        await tab.mouse.click(at.x, at.y);
        let missed = 'didn’t open';
        for (let tries = 0; missed && tries < 40; tries++) {
          await tab.waitForTimeout(25); // with JavaScript off, the page can’t say when it’s done
          missed = tab.url() === `${site}${page}#source-${at.number}` ? await tab.evaluate(missedSource, at.number) : `isn’t where it went. The address is ${tab.url().replace(site, '')}`;
        }
        must(!missed, `Marker ${count + 1} is [${at.number}], and source ${at.number} ${missed}`);
        await tab.evaluate(() => history.replaceState(null, '', location.pathname)); // so the next one can’t pass on this one’s address
      }
      must(count > 5, `It found ${count} markers, so this proves nothing`);
    }, { viewport, javaScriptEnabled: false }); // prettier-ignore
    check(`Source markers, ${screen}, ${page}: every one opens the folded list, moves to its own source and puts the focus there`, page, async (tab, { site }) => {
      const heading = tab.locator('.ct-sources__acc');
      let count = 0;
      for (let at; ; count++) {
        await heading.evaluate((e) => e.getAttribute('aria-expanded') === 'true' && (e as HTMLElement).click());
        await tab.locator('#source-1').waitFor({ state: 'hidden' });
        if (!(at = await tab.evaluate(markerAt, count))) break;
        await tab.mouse.click(at.x, at.y);
        const n = at.number;
        await tab.waitForFunction((n) => document.activeElement === document.querySelector(`#source-${n} a`), n, { timeout: 4000 }).catch(() => must(false, `Marker ${count + 1} is [${n}], and the focus didn’t go to source ${n}`));
        const missed = await tab.evaluate(missedSource, n);
        must(!missed, `Marker ${count + 1} is [${n}], and source ${n} ${missed}`);
        must((await heading.getAttribute('aria-expanded')) === 'true', 'The list’s heading still says it’s folded');
        must(tab.url() === site + page, `The browser made its own jump too, to ${tab.url().replace(site, '')}`);
      }
      must(count > 5, `It found ${count} markers, so this proves nothing`);
    }, { viewport }); // prettier-ignore
  }
check('Source markers: Command, Control and Shift leave this page alone, and the source opens in a tab of its own', '/majors/geology', async (tab, { site }) => {
  await tab.locator('.ct-sources__acc').click();
  const at = (await tab.evaluate(markerAt, 0))!;
  // Whether the page stopped the browser from following the link, for each key. Then this stops it, so nothing opens yet.
  const stopped = await tab.evaluate(({ x, y }) => ['metaKey', 'ctrlKey', 'shiftKey'].filter((key) => {
    let was = false;
    window.addEventListener('click', (e) => ((was = e.defaultPrevented), e.preventDefault()), { once: true });
    document.elementFromPoint(x, y)!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, [key]: true }));
    return was;
  }), at);
  must(!stopped.length, `The page stops the browser with ${stopped.join(', ')}`);
  // A real press
  const opened = tab.context().waitForEvent('page', { timeout: 4000 });
  await tab.keyboard.down('ControlOrMeta');
  await tab.mouse.click(at.x, at.y);
  await tab.keyboard.up('ControlOrMeta');
  const other = await opened.catch(() => must(false, 'No tab opened') as never);
  await other.waitForLoadState('networkidle');
  await ready(other);
  must(other.url() === `${site}/majors/geology#source-${at.number}`, `The new tab is at ${other.url().replace(site, '')}`);
  const missed = await other.evaluate(missedSource, at.number);
  must(!missed, `In the new tab, source ${at.number} ${missed}`);
  await frames(tab);
  must(tab.url() === `${site}/majors/geology` && !(await tab.locator('#source-1').isVisible()), 'This page moved, or its list opened');
}); // prettier-ignore
check('Source markers: a press opens the list if it’s folded, and moves to that source', '/majors/geology', async (tab) => {
  await tab.locator('.ct-sources__acc').click();
  must(!(await tab.locator('#source-1').isVisible()), 'The list didn’t fold');
  const marker = tab.locator('#careers .ct-cite a').first();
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

// ---------- Small tablets and small laptops ----------
for (const page of ['/majors/geology', '/majors/microbiology', '/majors/italian'])
  check(`Small tablets, ${page}: the banner’s labels and figures stay inside their cards`, page, async (tab) => {
    await tab.evaluate(() => document.fonts.ready.then(() => undefined));
    for (const width of [601, 700, 768]) {
      await tab.setViewportSize({ width, height: 1000 });
      await frames(tab);
      const { words, past } = await tab.evaluate(wordsPast, { box: '.ct-banner .ct-stat' });
      must(words > 5, `It found ${words} words, so it isn’t looking at the cards`);
      must(!past.length, `At ${width}px wide, ${past.join('; ')}`);
    }
  });
for (const page of ['/majors/geology', '/majors/italian'])
  check(`Small laptops, ${page}: nothing in the AI table goes past its edge`, page, async (tab) => {
    await tab.evaluate(() => document.fonts.ready.then(() => undefined));
    for (const width of [861, 960, 1040, 1041]) {
      await tab.setViewportSize({ width, height: 800 });
      await frames(tab);
      const { words, past } = await tab.evaluate(wordsPast, { box: '.ct-aitable' });
      must(words > 5, `It found ${words} words, so it isn’t looking at the table`);
      must(!past.length, `At ${width}px wide, ${past.join('; ')}`);
      const out = await tab.evaluate(() => {
        const edge = document.querySelector('.ct-aitable')!.getBoundingClientRect();
        return [...document.querySelectorAll('.ct-aitable *')].filter((e) => e.getClientRects().length && !e.closest('.ct-sr, .ct-cite') && e.getBoundingClientRect().right > edge.right + 0.5).map((e) => `.${e.getAttribute('class') ?? e.tagName}`);
      });
      must(!out.length, `At ${width}px wide, ${out[0]} is past the table’s edge`);
    }
  });
for (const page of ['/majors/geology', '/majors/italian'])
  check(`Small laptops, ${page}: the Career outlook heading has room beside its figures`, page, async (tab) => {
    await tab.evaluate(() => document.fonts.ready.then(() => undefined));
    for (const width of [861, 900, 960, 1024, 1040, 1041, 1100, 1280]) {
      await tab.setViewportSize({ width, height: 800 });
      await frames(tab);
      const { room, past } = await tab.evaluate(() => {
        const parts = [...document.querySelectorAll('.major-outlook h2, .major-headline')];
        const past = parts.filter((e) => {
          const words = document.createRange();
          words.selectNodeContents(e);
          return [...words.getClientRects()].some((r) => r.right > e.getBoundingClientRect().right + 0.5);
        });
        return { room: Math.min(...parts.map((e) => e.getBoundingClientRect().width)), past: past.map((e) => e.textContent) };
      });
      must(Number.isFinite(room), 'It found no heading, so this proves nothing');
      must(!past.length, `At ${width}px wide, a word in “${past[0]}” is past its edge`);
      must(room >= 300, `At ${width}px wide, the heading has only ${Math.round(room)}px`);
    }
  });
check('AI table: its three headings show at every size, and both source markers go to their own source', '/majors/geology', async (tab) => {
  const heads = tab.locator('.ct-aitable__head > *');
  // The first job's facts, under Common career paths, have the same two sources
  const factSource = (words: string) => tab.locator('.ct-paths__panel').first().evaluate((e, words) => [...e.querySelectorAll('*')].find((x) => x.children.length === 0 && x.textContent === words)!.parentElement!.querySelector('.ct-cite')!.textContent!.match(/\d+/)![0], words);
  const [growth, ai] = [await factSource(say('growth')), await factSource(app('ai.exposure'))];
  must(growth !== ai, 'Both have the same source, so this proves nothing');
  await tab.evaluate(() => document.fonts.ready.then(() => undefined));
  for (const width of [390, 600, 601, 700, 860, 861, 960, 1040, 1041, 1280]) {
    await tab.setViewportSize({ width, height: 800 });
    await frames(tab);
    const shown = await heads.evaluateAll((all) => all.map((e) => {
      const own = document.createRange();
      own.selectNodeContents(e);
      const table = e.closest('.ct-aitable')!.getBoundingClientRect();
      const words = own.getBoundingClientRect(); // the words themselves, because a heading's box can be wider
      return { says: (e as HTMLElement).innerText.replace(/\s*\[\d+\]\s*/, '').trim(), shows: words.width > 0 && words.height > 0 && e.checkVisibility({ visibilityProperty: true }), inside: words.left >= table.left && words.right <= table.right && words.top >= table.top && words.bottom <= table.bottom, box: [words.left, words.top, words.right, words.bottom] };
    }));
    const says = shown.filter((h) => h.shows).map((h) => h.says);
    must(says.length === 3 && says[0] === app('ai.career') && /^Job growth by \d{4}$/.test(says[1]) && says[2] === app('ai.exposure'), `At ${width}px wide, the headings that show are “${says.join('”, “')}”`);
    must(shown.every((h) => h.inside), `At ${width}px wide, “${shown.find((h) => !h.inside)?.says}” goes past the table’s edge`);
    for (const [i, a] of shown.entries()) for (const b of shown.slice(i + 1)) must(a.box[2] <= b.box[0] || b.box[2] <= a.box[0] || a.box[3] <= b.box[1] + 1 || b.box[3] <= a.box[1] + 1, `At ${width}px wide, “${a.says}” and “${b.says}” overlap`);
    // Up to 1040px wide, “How much AI can do” has a line of its own under the other two. Anywhere wider, all three share one. (docs/spec.md)
    const [career, , exposure] = shown.map((h) => h.box);
    const ownLine = width <= 1040;
    must(ownLine ? exposure[1] >= career[3] - 1 && Math.abs(exposure[0] - career[0]) < 1 : exposure[1] < career[3], `At ${width}px wide, “${says[2]}” ${ownLine ? 'isn’t on a line of its own' : 'isn’t beside the others'}`);
    const firstJob = await tab.locator('.ct-aitable li').first().evaluate((e) => e.getBoundingClientRect().top);
    must(shown.every((h) => h.box[3] <= firstJob), `At ${width}px wide, a heading runs into the first job`);
    for (const [i, number] of [[1, growth], [2, ai]] as const) {
      const marks = await heads.nth(i).locator('.ct-cite').locator('visible=true').allInnerTexts();
      must(marks.join() === `[${number}]`, `At ${width}px wide, “${says[i]}” has the markers “${marks.join()}”, not “[${number}]”`);
      await heads.nth(i).locator('.ct-cite a').focus(); // as in “Source markers” above
      await tab.keyboard.press('Enter');
      await tab.waitForFunction((n) => {
        const box = document.getElementById(`source-${n}`)?.getBoundingClientRect();
        return box && box.height > 0 && box.top > 100 && box.bottom < innerHeight - 64 && document.activeElement?.closest(`#source-${n}`);
      }, number, { timeout: 4000 }).catch(() => must(false, `At ${width}px wide, the marker on “${says[i]}” doesn’t go to source ${number}`));
    }
  }
}); // prettier-ignore

// ---------- Long names and long words ----------
check(`All ${majors.length} majors: the name stays inside the banner’s text column`, '/majors/geology', async (tab) => {
  // Opening 290 pages at eight widths is slow. So this puts the banner from every major's own page on this one, and measures them together.
  const names = await tab.evaluate(async (ids) => {
    const banner = async (id: string) => new DOMParser().parseFromString(await (await fetch(`/majors/${id}`)).text(), 'text/html').querySelector('.ct-banner')!;
    document.querySelector('.ct-banner')!.replaceWith(...(await Promise.all(ids.map(banner))));
    await document.fonts.ready;
    return [...document.querySelectorAll('.ct-banner h1')].map((h) => h.textContent);
  }, majors.map((m: any) => m.id));
  must(names.join('|') === majors.map((m: any) => m.name).join('|'), `It found ${names.length} names, and they aren’t the ${majors.length} majors`);
  for (const width of [320, 360, 390, 601, 768, 861, 1024, 1280]) {
    await tab.setViewportSize({ width, height: 800 });
    await frames(tab);
    const { words, past } = await tab.evaluate(wordsPast, { box: '.ct-banner__text', inside: 'h1', across: true });
    must(words >= majors.length, `It found ${words} words, so it isn’t looking at every name`);
    must(!past.length, `At ${width}px wide, ${past.length} words in names don’t fit. ${past.slice(0, 3).join('; ')}`);
    // A long name can’t make room for itself by pushing the photo aside either
    const pushed = await tab.evaluate(() => {
      const columns = [...document.querySelectorAll('.ct-banner__text')].map((e) => ({ name: e.querySelector('h1')!.textContent, wide: e.getBoundingClientRect().width }));
      const usual = Math.min(...columns.map((c) => c.wide));
      return columns.filter((c) => c.wide > usual + 0.5).map((c) => `“${c.name}” makes its column ${Math.round(c.wide - usual)}px wider`);
    });
    must(!pushed.length, `At ${width}px wide, ${pushed.length} names don’t fit. ${pushed.slice(0, 3).join('; ')}`);
  }
}); // prettier-ignore

// Where a long word goes, the box each part has to stay in, and the whole component, which can't be stretched either
const LONG = 'recommendations';
const PLACES = {
  'a day in the life': { words: '.ct-day li b, .ct-day li div span', boxes: '.ct-day li div', whole: '.ct-day' },
  'a pathway step': { words: '.ct-path--track :is(.ct-path__h, .ct-path__items li)', boxes: '.ct-path--track :is(.ct-path__h, .ct-path__items li)', whole: '.ct-path--track' },
  'a first-job step': { words: '.ct-path--arrow :is(.ct-path__when, .ct-path__h, .ct-path__body)', boxes: '.ct-path--arrow :is(.ct-path__when, .ct-path__h, .ct-path__body)', whole: '.ct-path--arrow' },
  'the AI table': { words: '.ct-aitable__c, .ct-aitable__x > span:last-child', boxes: '.ct-aitable li > span', whole: '.ct-aitable' },
};
/** Runs in the page: starts every one of these with the long word, and says how many there are */
const lengthen = ({ words, long }: { words: string; long: string }) => {
  const all = [...document.querySelectorAll(words)].filter((e) => e.getClientRects().length);
  for (const e of all) {
    const first = document.createTreeWalker(e, NodeFilter.SHOW_TEXT).nextNode() as Text;
    first.data = `${long} ${first.data}`;
  }
  return document.fonts.ready.then(() => all.length);
};
for (const [place, { words, boxes, whole }] of Object.entries(PLACES)) {
  const withLongWord = async (tab: Page, widths: number[], screen: (width: number) => string) => {
    const count = await tab.evaluate(lengthen, { words, long: LONG });
    must(count > 2, `It’s in ${count} places, so this proves nothing`);
    for (const width of widths) {
      await tab.setViewportSize({ width, height: 1000 });
      await frames(tab);
      const by = await tab.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      must(by <= 0, `${screen(width)}, it scrolls ${by}px sideways`);
      for (const box of [boxes, whole]) {
        const seen = await tab.evaluate(wordsPast, { box, across: true });
        must(seen.words > count, `It found ${seen.words} words, so it isn’t looking at ${place}`);
        must(!seen.past.length, `${screen(width)}, ${seen.past.length} words stick out. ${seen.past.slice(0, 2).join('; ')}`);
      }
    }
  };
  check(`A long word in ${place}: nothing sticks out on small tablets and small laptops`, '/majors/geology', (tab) => withLongWord(tab, [601, 768, 861, 960], (width) => `At ${width}px wide`));
  // Text at 200% is the same as a screen half as wide
  check(`A long word in ${place}, text at 200%: nothing sticks out or scrolls sideways`, '/majors/geology', (tab) => withLongWord(tab, [390, 601, 768, 861, 960, 1280].map((width) => Math.floor(width / 2)), (width) => `On a screen ${width * 2}px wide`), { deviceScaleFactor: 2 }); // prettier-ignore
}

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
/** Where something is, and the room between the pinned bars and the feedback bar */
const inSight = (tab: Page, selector: string) =>
  tab.evaluate((s) => {
    const box = document.querySelector(s)!.getBoundingClientRect();
    const from = Math.max(0, ...['[data-header]', '[data-crumb]', '[data-section-menu]'].map((bar) => document.querySelector(bar)?.getBoundingClientRect().bottom ?? 0));
    const to = document.querySelector('.site-feedback')!.getBoundingClientRect().top;
    return { ok: box.top >= from && box.bottom <= to, where: `${Math.round(box.top)} to ${Math.round(box.bottom)}px, and the room is ${Math.round(from)} to ${Math.round(to)}px` };
  }, selector);
const MORE = '.ct-schools__more button';
const listEnd = (tab: Page) => tab.locator('.ct-schools__list li:not(.is-folded)').last().evaluate((e) => e.setAttribute('data-list-end', ''));
for (const [screen, viewport] of [['desktop', DESKTOP], ['phone', PHONE]] as const) {
  for (const how of ['at once', 'after a wait'] as const)
    check(`College list, ${screen}, it fails ${how}: the message is read aloud and in sight, and the keyboard is on Try again`, '/majors/geology', async (tab) => {
      const tryAgain = tab.getByRole('button', { name: app('common.tryAgain') });
      const told = async (when: string) => {
        await tab.getByRole('alert').getByText(say('loadFailed')).waitFor({ timeout: 6000 }).catch(() => must(false, `${when}, screen readers aren’t told`));
        await frames(tab);
        for (const part of ['.major-failed', '.major-failed + button']) {
          const at = await inSight(tab, part);
          must(at.ok, `${when}, ${part} is at ${at.where}`);
        }
        must(await tryAgain.evaluate((e) => e === document.activeElement), `${when}, the keyboard lost its place`);
      };
      await tab.locator(MORE).focus();
      await tab.keyboard.press('Enter');
      await told('After Show all');
      await tab.keyboard.press('Enter');
      await tab.waitForTimeout(how === 'at once' ? 100 : 900);
      await told('After Try again fails too');
      await tab.unroute('**/colleges.json');
      await tab.keyboard.press('Enter');
      await tab.waitForFunction((n) => document.querySelectorAll('.ct-schools__name').length === n, all, { timeout: 4000 });
      await frames(tab);
      must(await tab.evaluate(() => !!document.activeElement?.closest('.ct-schools__list li:nth-child(6)')), 'Once the list is there, the keyboard isn’t on the first college that’s new');
    }, { viewport, before: (tab) => tab.route('**/colleges.json', async (r) => {
      if (how === 'after a wait') await new Promise((done) => setTimeout(done, 700)); // long enough for “Loading…” to show first
      await r.abort();
    }) }); // prettier-ignore

  for (const how of ['mouse', 'keyboard'] as const)
    check(`College list, ${screen}, Show fewer by ${how}: it goes back to the end of the short list, and the keyboard stays there`, '/majors/geology', async (tab) => {
      await tab.locator(MORE).click();
      await tab.waitForFunction((n) => document.querySelectorAll('.ct-schools__list li:not(.is-folded)').length === n, all, { timeout: 4000 });
      const fewer = tab.getByRole('button', { name: say('showFewer') });
      await fewer.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
      const from = await tab.evaluate(() => scrollY);
      if (how === 'mouse') await fewer.click();
      else {
        await fewer.evaluate((e: HTMLElement) => e.focus({ preventScroll: true }));
        await tab.keyboard.press('Enter');
      }
      await tab.locator(MORE).getByText(`Show all ${all} colleges`).waitFor({ timeout: 2000 });
      await tab.waitForTimeout(300);
      must(from - (await tab.evaluate(() => scrollY)) > 1000, 'The list was too short to prove anything');
      await listEnd(tab);
      for (const part of [MORE, '[data-list-end]']) {
        const at = await inSight(tab, part);
        must(at.ok, `${part} is at ${at.where}`);
      }
      must(await tab.locator(MORE).evaluate((e) => e === document.activeElement), 'The keyboard lost its place');
    }, { viewport }); // prettier-ignore
}
check('The browser’s own Print: the college map prints only with the country on it, and the list always prints', '/majors/geology', async (tab) => {
  const printed = async () => {
    await tab.emulateMedia({ media: 'print' });
    const now = await tab.evaluate(() => {
      const prints = (s: string) => !!document.querySelector(s)?.getClientRects().length;
      const [list, card] = ['.ct-schools__col', '.ct-schools__body'].map((s) => document.querySelector(s)!.getBoundingClientRect().width);
      return { map: prints('.ct-schools__map'), country: !!document.querySelector('.ct-cmap__land')!.getAttribute('d'), list: prints('.ct-schools__list'), wide: list > card - 3 };
    });
    await tab.emulateMedia({ media: 'screen' });
    return now;
  };
  const early = await printed();
  must(!early.country, 'The country is there from the start, so this check isn’t looking at anything');
  must(!early.map && early.list && early.wide, `Before the country loads, ${early.map ? 'the map prints without it' : early.list ? 'the list leaves an empty column' : 'the list doesn’t print'}`);
  await atColleges(tab);
  await tab.waitForFunction(() => document.querySelector('.ct-cmap__land')!.getAttribute('d'));
  const later = await printed();
  must(later.map && later.list, 'With the country there, the map doesn’t print');
});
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

// ---------- The video, and JavaScript off ----------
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
readsWithScriptsOff('/majors/geology', J('fixtures/guides/geology.json').getReady.tips.map((t: any) => ({ question: t.question, answer: [t.answer] })), true);
