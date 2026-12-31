// How it works: the address of each section and question, “On this page”, JavaScript off and printing
import type { Page } from 'playwright';
import { DESKTOP, J, PHONE, app, check, fitsLargeText, frames, loadsQuietly, must, near, readsWithScriptsOff, ready, scrollTo, text, wordsOf, worksByKeyboard } from './kit.ts';

const PAGE = '/how-it-works';
const say = wordsOf('how-it-works');
const how = J('data/how-it-works.json');
const SECTIONS = ['what', 'test', 'results', 'history', 'majors', 'privacy', 'adults', 'faq'];
const titleOf = (id: string): string => (id === 'faq' ? say('faqs') : how.sections.find((s: any) => s.id === id).title);
const FAQS: { id: string; title: string }[] = how.faqs;
const TALL = { width: 1440, height: 1500 };

const marked = (tab: Page) => tab.locator('.ct-toc [aria-current="true"]').allInnerTexts();
const marks = async (tab: Page, id: string, when: string) => {
  await frames(tab);
  must((await marked(tab)).join() === titleOf(id), `${when}, it marks “${await marked(tab)}”, not “${titleOf(id)}”`);
};
const open = (tab: Page) => tab.locator('.how-faq:has(button[aria-expanded="true"])').evaluateAll((all) => all.map((f) => f.id));
/** Where something starts, and the room between the header and the feedback bar */
const place = (tab: Page, selector: string) =>
  tab.evaluate((s) => {
    const box = (e: string) => document.querySelector(e)!.getBoundingClientRect();
    return { top: box(s).top, bottom: box(s).bottom, from: box('[data-header]').bottom, to: box('.site-feedback').top, atEnd: scrollY >= document.documentElement.scrollHeight - innerHeight - 1 };
  }, selector); // prettier-ignore
/** It's right under the header, or as near as the end of the page lets it be */
const wentTo = async (tab: Page, id: string) => {
  await frames(tab);
  const at = await place(tab, `#${id}`);
  must(at.top >= at.from - 1 && at.top < at.to - 40 && (at.top <= at.from + 40 || at.atEnd), `#${id} is at ${at.top.toFixed(0)}, and the room for it is ${at.from} to ${at.to}`);
};
/** Goes somewhere on the page that's already open, as the address bar does */
const goTo = (tab: Page, id: string) => tab.evaluate((id) => void (location.href = `#${id}`), id);

loadsQuietly(PAGE);
worksByKeyboard(PAGE);
fitsLargeText(PAGE);

// ---------- Addresses ----------
for (const [screen, viewport] of [['desktop', DESKTOP], ['phone', PHONE]] as const) {
  check(`How it works, ${screen}: every section’s address goes to it, on a new visit and with the page open`, PAGE, async (tab, { site }) => {
    for (const id of SECTIONS) {
      await goTo(tab, id);
      await wentTo(tab, id);
    }
    for (const id of SECTIONS) {
      await tab.goto('about:blank');
      await tab.goto(`${site}${PAGE}#${id}`, { waitUntil: 'networkidle' });
      await wentTo(tab, id);
    }
  }, { viewport }); // prettier-ignore

  check(`How it works, ${screen}: every question’s address goes to it and opens only it, with its answer on the screen`, PAGE, async (tab, { site }) => {
    for (const { id } of FAQS) {
      await tab.goto('about:blank');
      await tab.goto(`${site}${PAGE}#${id}`, { waitUntil: 'networkidle' });
      await wentTo(tab, id);
      must((await open(tab)).join() === id, `#${id} opened ${(await open(tab)).join() || 'nothing'}`);
      const answer = await place(tab, `#${id} .ct-question__a p`);
      must(answer.bottom <= answer.to, `The first lines of the answer to ${id} are behind the feedback bar`);
    }
  }, { viewport }); // prettier-ignore
}
check('How it works, already open: a question’s address opens it, also after the student closed it', PAGE, async (tab) => {
  const [first, , , , , , , last] = FAQS.map((f) => f.id);
  await goTo(tab, last);
  await wentTo(tab, last);
  await goTo(tab, first);
  await wentTo(tab, first);
  must((await open(tab)).join() === [first, last].join(), 'A second address closed the first question');
  await tab.locator(`#${first} button`).click();
  must((await open(tab)).join() === last, 'It didn’t close');
  await scrollTo(tab, 0);
  await goTo(tab, first);
  await wentTo(tab, first);
  must((await open(tab)).includes(first), 'The same address again didn’t open it');
});
check('How it works: an address that isn’t on the page changes nothing', `${PAGE}#%E0%A4%A`, async (tab) => {
  must((await tab.evaluate(() => scrollY)) === 0 && !(await open(tab)).length, 'It scrolled or opened something');
  await marks(tab, 'what', 'At the top');
});
check('How it works: Back from another page returns to where the student was, with the linked question open', `${PAGE}#${FAQS[0].id}`, async (tab) => {
  await scrollTo(tab, 700);
  await tab.locator('.how-buttons a').first().evaluate((a: HTMLElement) => a.click());
  await tab.waitForURL((u) => u.pathname === '/');
  await tab.goBack({ waitUntil: 'networkidle' });
  await tab.waitForFunction(() => document.querySelector('.how-faq button[aria-expanded="true"]'));
  await frames(tab);
  const y = await tab.evaluate(() => scrollY);
  must(near(y, 700, 5), `It came back to ${y}, not 700`);
  await marks(tab, 'what', 'Back on the page, near the top');
});
// Turning the wheel is how the page knows the student is scrolling by themselves
const wheelTo = async (tab: Page, y: number) => {
  await tab.mouse.move(200, 300);
  await tab.mouse.wheel(0, y - (await tab.evaluate(() => scrollY)));
  await tab.waitForFunction((y) => Math.abs(scrollY - y) < 3, y);
};
for (const [screen, viewport] of [['desktop', DESKTOP], ['a tall screen', TALL]] as const)
  check(`How it works, ${screen}, reloaded: the student stays where they were, and “On this page” marks what they’re reading, not the address`, PAGE, async (tab, { site }) => {
    for (const id of ['results', 'privacy', 'adults', FAQS[0].id]) {
      await tab.goto('about:blank');
      await tab.goto(`${site}${PAGE}#${id}`, { waitUntil: 'networkidle' });
      const linked = SECTIONS.includes(id) ? id : 'faq';
      await marks(tab, linked, `At #${id}`);
      await tab.reload({ waitUntil: 'networkidle' });
      await marks(tab, linked, `At #${id}, reloaded without scrolling`);
      for (const y of [0, 900, 3900]) {
        await wheelTo(tab, y);
        await frames(tab);
        const before = await marked(tab);
        must(before.join() !== titleOf(linked), `${y}px is no test for #${id}, because it’s the same section`);
        await tab.reload({ waitUntil: 'networkidle' });
        await frames(tab);
        const now = await tab.evaluate(() => scrollY);
        must(near(now, y, 5), `Reloaded at #${id}, it went from ${y} to ${now}`);
        must((await marked(tab)).join() === before.join(), `Reloaded at #${id}, ${y}px down, it marks “${await marked(tab)}”, not “${before}”`);
      }
    }
  }, { viewport }); // prettier-ignore
for (const reducedMotion of ['reduce', 'no-preference'] as const)
  check(`How it works, scripts that arrive late, motion ${reducedMotion}: it doesn’t pull back a student who has started scrolling, and still opens the question`, PAGE, async (tab, { site }) => {
    let arrive = () => {};
    const late = async (id: string) => {
      const wait = new Promise<void>((done) => (arrive = done));
      await tab.unroute(/\.js/);
      await tab.route(/\.js/, async (r) => (await wait, r.continue()));
      await tab.goto('about:blank');
      await tab.goto(`${site}${PAGE}#${id}`, { waitUntil: 'commit' });
      await tab.waitForFunction((id) => {
        const e = document.getElementById(id);
        return document.readyState !== 'loading' && !!e && scrollY > 1000 && e.getBoundingClientRect().top < innerHeight - 100;
      }, id); // prettier-ignore
      await tab.waitForTimeout(700); // the browser may still be moving there
    };
    const started = async () => {
      arrive();
      await tab.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
      await tab.waitForLoadState('networkidle');
      await tab.waitForTimeout(700);
      return tab.evaluate(() => scrollY);
    };
    await late(FAQS.at(-1)!.id);
    await wheelTo(tab, 2200);
    must(near(await started(), 2200, 5), `It pulled them from 2200 to ${await tab.evaluate(() => scrollY)}`);
    must((await open(tab)).join() === FAQS.at(-1)!.id, 'It didn’t open the question');
    await marks(tab, 'results', 'After they scrolled to “Read your results”');
    await late(FAQS.at(-1)!.id);
    await tab.mouse.click(700, 300); // a press that scrolls nothing
    await started();
    await wentTo(tab, FAQS.at(-1)!.id);
    const answer = await place(tab, `#${FAQS.at(-1)!.id} .ct-question__a p`);
    must(answer.bottom <= answer.to, 'After a press that scrolled nothing, the answer is behind the feedback bar');
    await marks(tab, 'faq', 'At the question');
  }, { reducedMotion }); // prettier-ignore
// The fonts can arrive just after the browser has gone to the address, and then the text above gets shorter. That's a matter of luck, so it takes several visits.
for (const [screen, viewport] of [['desktop', DESKTOP], ['a tall screen', TALL], ['phone', PHONE]] as const)
  check(`How it works, ${screen}, first visits: a section’s address ends up under the header, however the fonts arrive`, PAGE, async (first, { site }) => {
    const visit = async () => {
      const context = await first.context().browser()!.newContext({ viewport }); // nothing kept from before
      const tab = await context.newPage();
      await tab.goto(`${site}${PAGE}#adults`, { waitUntil: 'networkidle' });
      await tab.evaluate(() => document.fonts.ready);
      await tab.waitForTimeout(900); // the page glides there
      await wentTo(tab, 'adults');
      if (viewport !== PHONE) await marks(tab, 'adults', 'At #adults');
      await context.close();
    };
    for (let i = 0; i < 4; i++) await Promise.all(Array.from({ length: 5 }, visit));
  }, { viewport }); // prettier-ignore
check('How it works, fonts that arrive late: a student who has started scrolling isn’t pulled back', PAGE, async (tab, { site }) => {
  let arrive = () => {};
  const wait = new Promise<void>((done) => (arrive = done));
  await tab.goto('about:blank');
  await (await tab.context().newCDPSession(tab)).send('Network.setCacheDisabled', { cacheDisabled: true });
  await tab.route(/\.woff2/, async (r) => (await wait, r.continue()));
  await tab.goto(`${site}${PAGE}#adults`, { waitUntil: 'commit' });
  await tab.waitForFunction(() => scrollY > 1000);
  await ready(tab);
  await tab.waitForTimeout(300);
  must((await tab.evaluate(() => document.fonts.status)) === 'loading', 'The fonts were already there');
  await wheelTo(tab, 900);
  arrive();
  await tab.evaluate(() => document.fonts.ready);
  await tab.waitForTimeout(300);
  const y = await tab.evaluate(() => scrollY);
  must(near(y, 900, 40), `It pulled them from 900 to ${y}`);
});

// ---------- The questions ----------
check('How it works, FAQs: any number can be open, and each closes by itself, by mouse or keyboard', PAGE, async (tab) => {
  const button = (i: number) => tab.locator(`#${FAQS[i].id} button`);
  must(!(await open(tab)).length, 'One is open from the start');
  await button(2).click();
  await button(4).focus();
  await tab.keyboard.press('Enter');
  must((await open(tab)).join() === [FAQS[2].id, FAQS[4].id].join(), `Open: ${await open(tab)}`);
  must(await tab.locator(`#${FAQS[2].id} .ct-question__a`).isVisible(), 'The answer doesn’t show');
  await tab.keyboard.press('Space');
  must((await open(tab)).join() === FAQS[2].id, 'Closing one changed another');
  must(!(await tab.locator(`#${FAQS[4].id} .ct-question__a`).isVisible()), 'The closed answer still shows');
  must(!tab.url().includes('#'), 'Pressing a question changed the address');
});

// ---------- On this page ----------
for (const [screen, viewport] of [['1280px', DESKTOP], ['a tall screen', TALL], ['a tablet', { width: 768, height: 1024 }]] as const) {
  check(`“On this page”, ${screen}: it marks each section as the student reads down the page and back`, PAGE, async (tab) => {
    await marks(tab, 'what', 'At the top');
    const seen: string[] = [];
    const end = await tab.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let y = 0; y < end + 60; y += 60) {
      await scrollTo(tab, y);
      const [now, ...more] = await marked(tab);
      must(now && !more.length, `At ${y}px, it marks ${more.length + (now ? 1 : 0)} sections`);
      if (seen.at(-1) !== now) seen.push(now);
    }
    must(seen.join() === SECTIONS.map(titleOf).join(), `Going down, it marks ${seen.join(', ')}`);
    await scrollTo(tab, await tab.evaluate(() => document.querySelector('#privacy')!.getBoundingClientRect().top + scrollY - 120));
    await marks(tab, 'privacy', 'With “Your data” at the top');
  }, { viewport }); // prettier-ignore
  check(`“On this page”, ${screen}: a press goes to the section, marks it and changes the address, and scrolling takes over again`, PAGE, async (tab) => {
    for (const id of ['adults', 'faq', 'privacy', 'what', 'history']) {
      if (viewport.width < 861) await scrollTo(tab, 0);
      const at = (await tab.locator(`.ct-toc a[href="#${id}"]`).boundingBox())!;
      await tab.mouse.click(at.x + 30, at.y + at.height / 2);
      await wentTo(tab, id);
      await marks(tab, id, `After a press on “${titleOf(id)}”`);
      must(new URL(tab.url()).hash === `#${id}`, `The address didn’t change to #${id}`);
    }
    await tab.mouse.wheel(0, 20_000);
    await tab.waitForFunction(() => scrollY >= document.documentElement.scrollHeight - innerHeight - 1);
    await marks(tab, 'faq', 'At the end');
  }, { viewport }); // prettier-ignore
}
check('“On this page”, desktop: it stays beside the text, under the header, and never covers it', PAGE, async (tab) => {
  for (const y of [0, 900, 4000]) {
    await scrollTo(tab, y);
    const at = await place(tab, '.how-contents');
    must(at.top >= at.from + 15 && at.bottom < at.to, `At ${y}px, it runs from ${at.top} to ${at.bottom}, and the room is ${at.from} to ${at.to}`);
  }
}, { viewport: { width: 1366, height: 641 } }); // prettier-ignore
check('“On this page”, a wide but short screen: it scrolls away, because it wouldn’t all fit', PAGE, async (tab) => {
  await scrollTo(tab, 1500);
  must((await place(tab, '.how-contents')).bottom < 0, 'It’s still there');
}, { viewport: { width: 932, height: 430 } }); // prettier-ignore
check('“On this page”, phone: it’s between the introduction and the first section, and never marks anything', PAGE, async (tab) => {
  const [buttons, contents, first] = await Promise.all(['.how-buttons', '.how-contents', '#what'].map((s) => place(tab, s)));
  must(buttons.bottom < contents.top && contents.bottom < first.top, 'It’s somewhere else');
  for (const y of [0, 3000, 100_000]) {
    await scrollTo(tab, y);
    must(!(await marked(tab)).length, `At ${y}px, it tells screen readers “${await marked(tab)}”`);
  }
}, { viewport: PHONE }); // prettier-ignore

// ---------- What it says ----------
check('How it works, a section and a question set to hidden: they’re left out of the page and “On this page”, which still marks the right section', '/dev/states/how-it-works/hidden', async (tab) => {
  must(!(await tab.locator(`#majors, #${FAQS[0].id}, .ct-toc a[href="#majors"]`).count()), 'One of them is still there');
  must((await tab.locator('.ct-toc a').count()) === SECTIONS.length - 1 && (await tab.locator('.how-faq').count()) === FAQS.length - 1, 'Something else is missing too');
  await scrollTo(tab, await tab.evaluate(() => document.querySelector('#privacy')!.getBoundingClientRect().top + scrollY - 120));
  await marks(tab, 'privacy', 'With “Your data” at the top');
});
check('How it works: its title, link preview, headings and buttons', PAGE, async (tab) => {
  const { tabTitle, linkPreview } = J('data/pages/how-it-works.json');
  const meta = (name: string) => tab.locator(`meta[${name}]`).getAttribute('content');
  must((await tab.title()) === tabTitle, `Its title is “${await tab.title()}”`);
  must((await meta('property="og:title"')) === linkPreview.title && (await meta('property="og:description"')) === linkPreview.description, 'The link preview has other words');
  const headings = (level: number) => tab.locator(`main h${level}`).allInnerTexts();
  must((await headings(1)).join('|') === say('title'), `Its main heading is “${await headings(1)}”`);
  must((await headings(2)).join('|') === SECTIONS.map(titleOf).join('|'), `Its sections are ${await headings(2)}`);
  must((await headings(3)).join('|') === FAQS.map((f) => f.title).join('|'), `Its questions are ${await headings(3)}`);
  const links = await tab.locator('.how-buttons a').evaluateAll((all) => all.map((a) => `${a.textContent} ${a.getAttribute('href')}`));
  must(links.join() === `${app('common.takeTest')} /,${app('common.browseMajors')} /majors`, `Its buttons are ${links}`);
  must((await text(tab, '[data-header] [aria-current]')) === app('common.howItWorks'), 'The header doesn’t mark it');
});
for (const [screen, viewport] of [['desktop', DESKTOP], ['phone', PHONE]] as const)
  check(`How it works, ${screen}: each of the five pictures has its description, and only the one for this screen shows`, PAGE, async (tab) => {
    const pictures = await tab.locator('.ct-shot img').locator('visible=true').evaluateAll((all) => all.map((i) => `${i.closest('section')!.id} ${i.getAttribute('alt')} ${i.closest('.ct-shot--phone') ? 'phone' : 'desktop'}`));
    const want = how.sections.filter((s: any) => s.screenshot).map((s: any) => `${s.id} ${s.screenshot.description} ${screen}`);
    must(want.length === 5 && pictures.join('|') === want.join('|'), `It shows ${pictures.join(' | ')}`);
  }, { viewport }); // prettier-ignore

// ---------- JavaScript off, and on paper ----------
const everyAnswer = async (tab: Page) => {
  const shown = await tab.locator('.ct-question__a').locator('visible=true').count();
  must(shown === FAQS.length, `${shown} of ${FAQS.length} answers show`);
};
for (const [screen, viewport] of [['desktop', DESKTOP], ['phone', PHONE]] as const)
  check(`How it works, JavaScript off, ${screen}: every section and answer shows, the links work, and nothing is marked`, PAGE, async (tab) => {
    await everyAnswer(tab);
    must((await tab.locator('main h2').locator('visible=true').count()) === SECTIONS.length, 'A section is missing');
    must(!(await marked(tab)).length, 'It marks a section, and it can’t follow the reader');
    must(!(await tab.locator('.ct-question .ct-icon').locator('visible=true').count()), 'The questions still have their arrows');
    await tab.locator('.ct-toc a[href="#privacy"]').click();
    must(new URL(tab.url()).hash === '#privacy', 'The link in “On this page” doesn’t work');
  }, { viewport, javaScriptEnabled: false }); // prettier-ignore
// Everything an answer says: its paragraphs, bullets and highlighted boxes, without the marks for bold and italic, and cut where the page fills in a number
const wordsIn = (text: any[]): string[] => text.flatMap((t) => t.bullets ?? [t.highlight ?? t.paragraph]).flatMap((line: string) => line.replaceAll('*', '').split(/\{[^{}]+\}/)).map((words: string) => words.trim()).filter(Boolean); // prettier-ignore
readsWithScriptsOff(PAGE, how.faqs.filter((f: any) => f.shown).map((f: any) => ({ question: f.title, answer: wordsIn(f.text) })));
check('How it works, printed: every answer is open, and the header, “On this page” and the feedback bar are left out', PAGE, async (tab) => {
  await tab.locator(`#${FAQS[1].id} button`).click();
  await tab.emulateMedia({ media: 'print' });
  await tab.setViewportSize({ width: 740, height: 960 }); // US Letter, inside its margins
  await everyAnswer(tab);
  for (const s of ['[data-header]', '.ct-toc', '.site-feedback']) must(!(await tab.locator(s).isVisible()), `${s} would print`);
  must((await tab.locator('main h2').locator('visible=true').count()) === SECTIONS.length, 'A section is missing');
  const [first, column] = await Promise.all(['.how-intro', '.how'].map((s) => tab.locator(s).evaluate((e) => e.getBoundingClientRect().left)));
  must(first - column < 60, 'There’s an empty column where “On this page” was');
});
