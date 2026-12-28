// Home: its setup, the links that open it, and what it saves
import type { Page } from 'playwright';
import { J, PHONE, app, check, fitsLargeText, frames, history, loadsQuietly, must, text, wordsOf, worksByKeyboard } from './kit.ts';

const say = wordsOf('home');
const total = J('.samples/majors.json').filter((m: any) => m.inTheTest).length;
const inField = (...ids: string[]) => J('.samples/majors.json').filter((m: any) => m.inTheTest && ids.includes(m.field)).length;
const ALL: string[] = J('data/fields.json').sort((a: any, b: any) => a.order - b.order).map((f: any) => f.id);
const nameOf = (id: string): string => J('data/fields.json').find((f: any) => f.id === id).name;

const card = (tab: Page) => text(tab, '.ct-startcard__sum');
const says = async (tab: Page, label: string, summary: string) => must((await card(tab)) === `${say(label)}\n${summary}`, `The card says “${(await card(tab)).replace('\n', ' / ')}”, not “${say(label)} / ${summary}”`);
const start = (tab: Page) => tab.getByRole('button', { name: say('start') });
const adjust = (tab: Page) => tab.locator('.ct-startcard button');
const round = (tab: Page, name: string) => tab.locator('.ct-seg button').getByText(name, { exact: true });
const field = (tab: Page, id: string) => tab.locator('.ct-chips button').filter({ hasText: nameOf(id) });
const isOpen = (tab: Page) => tab.locator('.ct-options').isVisible();
const settings = (tab: Page) => tab.evaluate(() => JSON.parse(localStorage.getItem('met:settings') ?? 'null'));
/** The browser already has these settings */
const having = (saved: object) => (tab: Page) => tab.addInitScript((s) => localStorage.getItem('met:settings') ?? localStorage.setItem('met:settings', s), JSON.stringify({ format: 1, ...saved }));
/** Presses Start. The Test page isn't there yet, so an empty one stands in, and this gives back where it went. */
const begins = async (tab: Page) => {
  await tab.route('**/test', (r) => r.fulfill({ contentType: 'text/html', body: '<title>Stand-in</title>' }));
  await start(tab).click();
  await tab.waitForURL('**/test*');
  return tab.url().replace(/^https?:\/\/[^/]+/, '');
};

loadsQuietly('/');
loadsQuietly('/?rounds=20&areas=SCI,ENG,HLTH&desc=0');
worksByKeyboard('/');
fitsLargeText('/');
fitsLargeText('/?rounds=20&areas=SCI,ENG,HLTH&desc=0'); // the options open by themselves

// ---------- The setup ----------
check('Home, setup changed: the card, the count and the time follow at once, and nothing is saved until Start', '/', async (tab) => {
  await says(tab, 'yourTest', say('summaryAll', { number: 25, total }));
  await adjust(tab).click();
  must((await adjust(tab).innerText()) === app('start.done'), 'Adjust didn’t become Done');
  await round(tab, '15').click();
  await field(tab, 'BUS').click();
  await says(tab, 'yourTest', say('summaryFields', { number: 15, fields: app('common.fields', { number: 9 }), majors: app('common.majors', { number: total - inField('BUS') }) }));
  const scope = tab.locator('.ct-options__scope');
  must((await scope.innerText()) === say('included', { number: total - inField('BUS'), total }), `The count says “${await scope.innerText()}”`);
  must((await scope.getAttribute('aria-live')) === 'polite', 'Screen readers don’t hear the count change');
  must((await text(tab, '.home-start p')).startsWith(say('time', { number: 2 })), 'The time didn’t change');
  must((await settings(tab)) === null, 'It saved the setup before Start');
  await adjust(tab).click();
  must(!(await isOpen(tab)), 'Done didn’t close the options');
}); // prettier-ignore
check('Home: Start saves the setup, opens the test, and Home remembers it', '/', async (tab, { site }) => {
  await adjust(tab).click();
  await round(tab, say('untilDone')).click();
  await tab.getByRole('button', { name: app('options.stem'), exact: true }).click();
  await tab.getByLabel(app('options.descriptions')).uncheck();
  const went = await begins(tab);
  must(went === '/test', `It opened ${went}`);
  await tab.goto(site, { waitUntil: 'networkidle' });
  const stem = J('data/fields.json').filter((f: any) => f.stem).map((f: any) => f.id);
  await says(tab, 'yourTest', say('summaryFieldsOpen', { fields: app('common.fields', { number: 5 }), majors: app('common.majors', { number: inField(...stem) }) }));
  const { rounds, fields, showDescriptions } = await settings(tab);
  must(rounds === 'until-done' && fields.join() === ALL.filter((id) => stem.includes(id)).join() && showDescriptions === false, `It saved ${JSON.stringify({ rounds, fields, showDescriptions })}`);
}); // prettier-ignore
check('Home: “Same as last time” only when the setup matches the last finished test', '/', async (tab) => {
  await says(tab, 'yourTest', say('summaryAll', { number: 25, total })); // the last made-up test had 15 rounds
  await adjust(tab).click();
  await round(tab, '15').click();
  await says(tab, 'sameAsLast', say('summaryAll', { number: 15, total }));
  await field(tab, 'SCI').click();
  must((await card(tab)).startsWith(say('yourTest')), 'It still says “Same as last time” after a change');
}, { tests: history(3) }); // prettier-ignore
check('Home, no fields: Start is off until one is on', '/', async (tab) => {
  await adjust(tab).click();
  for (const id of ALL) await field(tab, id).click();
  must((await text(tab, '.ct-options__scope')) === say('noFields'), 'It doesn’t ask for a field');
  must(await start(tab).isDisabled(), 'Start is still on');
  await field(tab, 'ARTS').click();
  must(await start(tab).isEnabled(), 'Start didn’t come back');
});

// ---------- A press while the page is still starting, before it could have read the saved setup ----------
const own = { rounds: 40, fields: ['ARTS', 'HUM'], showDescriptions: true };
/** Presses a button at one of two moments: when React starts on the setup, or just after its first drawing. On a slow phone, both can last a while. */
const pressEarly = (selector: string, moment: 'starting' | 'drawn') => async (tab: Page) => {
  await having(own)(tab);
  await tab.route('**/test', (r) => r.fulfill({ contentType: 'text/html', body: '<title>Stand-in</title>' }));
  await tab.addInitScript(([s, when]) => {
    const press = () => {
      document.documentElement.dataset.pressed = '';
      document.querySelector<HTMLElement>(s)!.click();
    };
    const island = () => document.querySelector(s)?.closest('astro-island');
    if (when === 'starting') {
      const watch = new MutationObserver(() => {
        if (!island() || island()!.hasAttribute('ssr')) return;
        watch.disconnect();
        press();
      });
      watch.observe(document, { subtree: true, childList: true, attributeFilter: ['ssr'] });
      return;
    }
    // React tells its developer tools about each drawing. After one that took a while, it lets the browser handle presses before it goes on.
    const line = new MessageChannel();
    line.port1.onmessage = press;
    let pressed = false;
    const onCommitFiberRoot = (_: number, root: { containerInfo: Element }) => {
      if (pressed || root.containerInfo !== island()) return;
      pressed = true;
      line.port2.postMessage('');
      for (const start = performance.now(); performance.now() - start < 20; );
    };
    Object.assign(window, { __REACT_DEVTOOLS_GLOBAL_HOOK__: { supportsFiber: true, inject: () => 1, onCommitFiberRoot, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {} } });
  }, [selector, moment] as const); // prettier-ignore
};
for (const moment of ['starting', 'drawn'] as const) {
  check(`Home, pressed early (${moment}): Adjust opens the options, and they stay open`, '/', async (tab) => {
    must(await tab.evaluate(() => 'pressed' in document.documentElement.dataset), 'It never pressed, so this check isn’t looking at anything');
    await tab.waitForTimeout(200);
    must(await isOpen(tab), 'The options closed again');
  }, { before: pressEarly('.ct-startcard button', moment) }); // prettier-ignore
  check(`Home, pressed early (${moment}): Start keeps the student’s own setup`, '/', async (tab) => {
    await tab.waitForURL('**/test', { timeout: 5000 });
    const s = await settings(tab);
    must(s.rounds === 40 && s.fields.join() === 'ARTS,HUM', `The student’s own setup became ${s.rounds} rounds and ${s.fields.length} fields`);
  }, { before: pressEarly('.home-start button', moment) }); // prettier-ignore
}

// ---------- Links ----------
const link = '/?rounds=20&areas=SCI,ENG,HLTH&desc=0';
const keptOwn = async (tab: Page) => {
  const s = await settings(tab);
  must(s.rounds === 40 && s.fields.join() === 'ARTS,HUM' && s.showDescriptions === true, `The student’s own setup is now ${JSON.stringify(s)}`);
};
check('Counselor link: its setup, with the options open, for this visit only', link, async (tab, { requests, site }) => {
  await says(tab, 'yourTest', say('summaryFields', { number: 20, fields: app('common.fields', { number: 3 }), majors: app('common.majors', { number: inField('SCI', 'ENG', 'HLTH') }) }));
  must(await isOpen(tab), 'The options aren’t open');
  must((await tab.locator('.ct-seg button').allInnerTexts()).join() === `15,20,25,40,${say('untilDone')}`, 'The number 20 didn’t join the rounds buttons');
  must(!(await tab.getByLabel(app('options.descriptions')).isChecked()), 'Descriptions are still on');
  // The student can change it, and that isn't saved either
  await field(tab, 'HLTH').click();
  const went = await begins(tab);
  must(went === '/test#rounds=20&areas=SCI,ENG&desc=0', `It opened ${went}`);
  must(!requests.some((r) => r.includes('/test?')), 'The setup went to the server with the test’s address');
  await keptOwn(tab);
  await tab.goto(site, { waitUntil: 'networkidle' });
  await says(tab, 'yourTest', say('summaryFields', { number: 40, fields: app('common.fields', { number: 2 }), majors: app('common.majors', { number: inField('ARTS', 'HUM') }) }));
}, { before: having(own), tests: history(1) }); // prettier-ignore
check('Counselor link: 0 rounds means until done', '/?rounds=0', async (tab) => {
  await says(tab, 'yourTest', say('summaryAllOpen', { total }));
  must((await text(tab, '.home-start p')) === `${say('noTime')} ${say('saved')}`, 'It still says how many minutes');
  must((await round(tab, say('untilDone')).getAttribute('aria-pressed')) === 'true', 'Until done isn’t pressed');
});
check('Bad counselor link: a wrong part is ignored, and the student’s own setup is used for it', '/?rounds=2&areas=SCI,LAW&desc=0', async (tab) => {
  await says(tab, 'yourTest', say('summaryFields', { number: 40, fields: app('common.fields', { number: 2 }), majors: app('common.majors', { number: inField('ARTS', 'HUM') }) }));
  must(await isOpen(tab), 'The options aren’t open, and one part of the link is right');
  must(!(await tab.getByLabel(app('options.descriptions')).isChecked()), 'It ignored desc=0 too');
}, { before: having(own) }); // prettier-ignore
check('Bad counselor link: with nothing right in it, Home is as usual', '/?rounds=101&areas=&desc=maybe', async (tab) => {
  await says(tab, 'yourTest', say('summaryAll', { number: 25, total }));
  must(!(await isOpen(tab)), 'The options are open');
  must((await begins(tab)) === '/test', 'It treats the setup as a counselor’s');
});
check('Tester link: it looks the same, and the code is saved', '/?t=T07', async (tab) => {
  await says(tab, 'yourTest', say('summaryAll', { number: 25, total }));
  must(!(await isOpen(tab)), 'The options are open');
  must((await settings(tab))?.testerCode === 'T07', 'The code wasn’t saved');
  must(!(await tab.locator('body').innerText()).includes('T07'), 'The page shows the code');
});
check('Tester link: a code with a wrong character isn’t saved', '/?t=T%2007!', async (tab) => must((await settings(tab)) === null, `It saved ${JSON.stringify(await settings(tab))}`));

// ---------- Messages ----------
for (const message of ['canceled', 'deleted'])
  check(`Home, “${message}” message: shows once, is read aloud, and goes by itself`, `/#${message}`, async (tab) => {
    const toast = tab.locator('.ct-toast');
    must((await toast.innerText()) === say(message), `It says “${await toast.innerText()}”`);
    must((await toast.getAttribute('role')) === 'status', 'Screen readers don’t hear it');
    must(!tab.url().includes('#'), 'The address still has the message');
    must((await settings(tab)) === null, 'It saved something');
    await tab.waitForFunction(() => !document.querySelector('.ct-toast')!.textContent, undefined, { timeout: 6000 }).catch(() => must(false, 'It’s still there after 6 seconds'));
    await tab.reload({ waitUntil: 'networkidle' });
    must(!(await toast.innerText()), 'It came back after a reload');
  }); // prettier-ignore

// ---------- When something's blocked ----------
const refuse = (tab: Page) => tab.addInitScript(() => Object.defineProperty(window, 'localStorage', { get: () => { throw new DOMException('Refused', 'SecurityError'); } })); // prettier-ignore
check('Home, saved data blocked: it says so, and Start is off', '/', async (tab) => {
  await tab.getByRole('alert').getByText(app('common.storageBlocked')).waitFor({ timeout: 3000 });
  must(await start(tab).isDisabled(), 'Start is still on');
}, { before: refuse }); // prettier-ignore
check('Home, saved data blocked after it opened: Start says so and stays', '/', async (tab) => {
  await tab.evaluate(() => (Storage.prototype.setItem = () => { throw new DOMException('Full', 'QuotaExceededError'); })); // prettier-ignore
  await start(tab).click();
  await tab.getByRole('alert').getByText(app('common.storageBlocked')).waitFor({ timeout: 3000 });
  must(new URL(tab.url()).pathname === '/', 'It left Home');
});
check('Home, JavaScript off: it asks for it in place of the setup', '/', async (tab) => {
  must(await tab.getByText(app('common.needsScripts')).isVisible(), 'The message is missing');
  must(await tab.getByText(say('intro')).isVisible(), 'The introduction is missing');
  for (const s of ['.ct-startcard', '.home-start']) must(!(await tab.locator(s).locator('visible=true').count()), `${s} still shows, and it can’t work`);
}, { javaScriptEnabled: false }); // prettier-ignore
check('Home, JavaScript on: the message for JavaScript off doesn’t show', '/', async (tab) => must(!(await tab.getByText(app('common.needsScripts')).isVisible()), 'It shows'));

// ---------- Every size, and the keyboard ----------
check('Home at every width from 360 to 1366px: the eye chart’s words stay inside it, and a counselor’s five rounds buttons stay on one line', '/?rounds=100', async (tab) => {
  for (let width = 360; width <= 1366; width += 2) {
    await tab.setViewportSize({ width, height: 800 });
    const past = await tab.evaluate(() => {
      const chart = document.querySelector('.ct-eyechart')!;
      const box = chart.getBoundingClientRect();
      const range = document.createRange();
      return Math.max(...[...chart.children].map((line) => (range.selectNodeContents(line), Math.max(box.left - range.getBoundingClientRect().left, range.getBoundingClientRect().right - box.right))));
    });
    must(past <= 0, `At ${width}px, a word runs ${past.toFixed(0)}px past the edge`);
    const lines = await tab.evaluate(() => new Set([...document.querySelectorAll<HTMLElement>('.ct-options .ct-seg button')].map((b) => b.offsetTop)).size);
    must(lines === 1, `At ${width}px, the rounds buttons take ${lines} lines`);
  }
});
for (const [width, height] of [[375, 548], [360, 676], [375, 629], [390, 664], [440, 763], [1366, 641], [1280, 800], [1024, 700]] as const)
  check(`Home at ${width}x${height}: Start and its note are above the feedback bar`, '/', async (tab) => {
    await tab.evaluate(() => document.querySelector('[data-sample-content]')?.remove()); // only the sample site has it
    await frames(tab);
    const [end, bar] = await tab.evaluate(() => ['.home-start', '.site-feedback'].map((s, i) => document.querySelector(s)!.getBoundingClientRect()[i ? 'top' : 'bottom']));
    must(end <= bar, `They end at ${end}, and the bar starts at ${bar}`);
  }, { viewport: { width, height } }); // prettier-ignore
for (const [screen, viewport, first] of [['desktop', { width: 1280, height: 800 }, 'Adjust'], ['phone', PHONE, 'Start']] as const)
  check(`Home by keyboard, ${screen}: Tab goes to ${first} first, as drawn, and the whole setup works without a mouse`, '/', async (tab) => {
    const focused = () => tab.evaluate(() => (document.activeElement as HTMLElement).innerText);
    await tab.locator('[data-header] :is(a, button)').locator('visible=true').last().focus();
    await tab.keyboard.press('Tab');
    const [one, two] = first === 'Adjust' ? [app('start.adjust'), say('start')] : [say('start'), app('start.adjust')];
    must((await focused()) === one, `Tab went to “${await focused()}” first`);
    await tab.keyboard.press('Tab');
    must((await focused()) === two, `Then Tab went to “${await focused()}”`);
    await adjust(tab).focus();
    await tab.keyboard.press('Enter');
    for (let i = 0; i < 20 && (await focused()) !== '40'; i++) await tab.keyboard.press('Tab');
    await tab.keyboard.press('Space');
    for (let i = 0; i < 20 && !(await focused()).startsWith(nameOf('SCI')); i++) await tab.keyboard.press('Tab');
    await tab.keyboard.press('Enter');
    await says(tab, 'yourTest', say('summaryFields', { number: 40, fields: app('common.fields', { number: 9 }), majors: app('common.majors', { number: total - inField('SCI') }) }));
    await tab.route('**/test', (r) => r.fulfill({ contentType: 'text/html', body: '<title>Stand-in</title>' }));
    await start(tab).focus();
    await tab.keyboard.press('Enter');
    await tab.waitForURL('**/test');
  }, { viewport }); // prettier-ignore

// ---------- The link preview ----------
check('Home: its title, and the words of its link preview', '/', async (tab) => {
  const home = J('data/pages/home.json');
  const meta = (name: string) => tab.locator(`meta[${name}]`).getAttribute('content');
  must((await tab.title()) === home.tabTitle, `Its title is “${await tab.title()}”`);
  must((await meta('property="og:title"')) === home.linkPreview.title && (await meta('property="og:description"')) === home.linkPreview.description, 'The link preview has other words');
  must((await tab.getByRole('heading', { level: 1 }).getAttribute('aria-label')) === say('chartLabel'), 'The eye chart isn’t the page’s heading');
});
