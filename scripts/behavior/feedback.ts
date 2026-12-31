// The feedback bar and its sheet: opening, answering, closing, sending, and notes that wait. The server's side is in feedback-server.ts.
import type { Page } from 'playwright';
import { feedbackSent } from '../../schema/records.ts';
import { testRules } from '../../apps/web/src/test-rules/index.ts';
import { J, PHONE, TAB, app, check, fitsLargeText, frames, history, loadsQuietly, must, scrollTo } from './kit.ts';
import { standIn } from './notion.ts';

// The sample site that these checks open sends its notes to a stand-in for Notion. check-behavior.ts starts it after this file is read.
const notion = await standIn();
process.env.FEEDBACK_STAND_IN = JSON.stringify({ port: notion.port, times: { wait: 1500, look: 50 } });

const give = (tab: Page) => tab.locator('.site-feedback button');
const sheet = (tab: Page) => tab.getByRole('dialog');
const button = (tab: Page, id: string) => sheet(tab).getByRole('button', { name: app(id), exact: true });
const sendIt = (tab: Page) => sheet(tab).locator('button[type=submit]');
const box = (tab: Page) => sheet(tab).locator('textarea');
const code = (tab: Page) => sheet(tab).locator('input');
const group = (tab: Page, id: string) => sheet(tab).getByRole('radiogroup', { name: app(`feedback.${id}`) });
const pick = (tab: Page, id: string, answer: string) => group(tab, id).getByRole('radio', { name: answer, exact: true });
const picked = (tab: Page) => sheet(tab).locator('[aria-checked=true]').count();
const gone = (tab: Page) => sheet(tab).waitFor({ state: 'detached', timeout: 2000 }).catch(() => must(false, 'The sheet didn’t close'));
const says = (tab: Page, id: string) => sheet(tab).getByRole('heading', { name: app(id) }).waitFor({ timeout: 4000 }).catch(() => must(false, `It doesn’t say “${app(id)}”`)); // prettier-ignore
const settings = (tab: Page) => tab.evaluate(() => JSON.parse(localStorage.getItem('met:settings') ?? 'null'));
const waiting = (tab: Page) => tab.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('met:feedback:')).map((k) => JSON.parse(localStorage.getItem(k)!))); // prettier-ignore
/** Every note the page sends. `answer` stands in for the server. */
const watch = async (tab: Page, answer?: (n: number) => number | 'no answer' | 'sign-in page' | 'real') => {
  const notes: any[] = [];
  await tab.context().route('**/api/feedback', async (r) => {
    notes.push(r.request().postDataJSON());
    const what = answer?.(notes.length) ?? 'real';
    if (what === 'real') return r.continue();
    if (what === 'no answer') return r.abort();
    if (what === 'sign-in page') return r.fulfill({ contentType: 'text/html', body: '<h1>Sign in to the Wi-Fi</h1>' });
    return r.fulfill({ status: what, json: { saved: what === 200 } });
  });
  return notes;
};
const rowOf = (id: string) => notion.kept().map(notion.read).filter((r) => r.id === id);
const wrote = (what: string) => `${what} ${Math.random().toString(36).slice(2)}`; // finds its own note among the others
const DIRECT = '/feedback?t=T07';
const refuse = (tab: Page) => tab.addInitScript(() => Object.defineProperty(window, 'localStorage', { get: () => { throw new DOMException('Refused', 'SecurityError'); } })); // prettier-ignore

loadsQuietly('/feedback');
fitsLargeText('/feedback');

// ---------- Opening ----------
check('Feedback, open: focus moves into the sheet, stays there, and comes back to Give feedback', '/majors/geology', async (tab) => {
  must((await give(tab).getAttribute('aria-expanded')) === 'false', 'Give feedback says it’s open');
  await give(tab).focus();
  await tab.keyboard.press('Enter');
  await sheet(tab).waitFor();
  must((await sheet(tab).getAttribute('aria-modal')) === 'true', 'It isn’t announced as a dialog');
  must((await give(tab).getAttribute('aria-expanded')) === 'true', 'Give feedback doesn’t say it’s open');
  must(await sheet(tab).evaluate((s) => s.contains(document.activeElement)), 'Focus isn’t in the sheet');
  must(await sendIt(tab).isDisabled(), 'Send feedback is on with nothing answered');
  // In Safari, a plain Tab skips links and most buttons, and used to go past the last one and out. Now every press is one step, in order, and the end joins the start.
  const wrong: string[] = [];
  for (const key of ['Tab', 'Shift+Tab', 'Alt+Tab', 'Shift+Alt+Tab']) {
    const all = await sheet(tab).evaluate((s) => {
      const stops = [...s.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, [tabindex]')].filter((e) => e.tabIndex >= 0 && !(e as HTMLButtonElement).disabled && e.getClientRects().length);
      stops.forEach((e, i) => (e.dataset.stop = String(i)));
      s.focus();
      return stops.length;
    });
    must(all > 8, `The sheet has ${all} places to stop, so this proves nothing`);
    const stops: (number | undefined)[] = [];
    for (let i = 0; i < 25; i++) {
      await tab.keyboard.press(key);
      stops.push(await sheet(tab).evaluate((s) => (s.contains(document.activeElement) ? Number((document.activeElement as HTMLElement).dataset.stop ?? NaN) : undefined)));
    }
    const out = stops.filter((n) => n === undefined).length;
    const back = key.includes('Shift');
    const want = stops.map((_, i) => (back ? (all * 25 - 1 - i) % all : i % all));
    if (out) wrong.push(`${key} left the sheet on press ${stops.indexOf(undefined) + 1}, and ${out} of 25 presses were outside it`);
    else if (stops.join() !== want.join()) wrong.push(`${key} stops at ${stops.join(' ')}, not ${want.join(' ')}`);
  }
  must(!wrong.length, wrong.join('. '));
  await tab.keyboard.press('Escape');
  await gone(tab);
  must(await give(tab).evaluate((b) => b === document.activeElement), 'Focus didn’t come back');
});
// The sheet moves the focus itself, so it has to do what the browser's own Tab did
/** Where the focus is: “question 3”, or the words on the button, link or box */
const focusOn = (tab: Page) =>
  tab.evaluate(() => {
    const e = document.activeElement as HTMLElement;
    const all = [...document.querySelectorAll('[role=dialog] [role=radiogroup]')];
    const at = all.findIndex((g) => g.contains(e));
    return at < 0 ? (e.getAttribute('aria-label') || e.innerText || e.tagName).trim().split('\n')[0].slice(0, 40) : `question ${at + 1}`;
  });
for (const key of ['Tab', 'Shift+Tab'])
  check(`Feedback, sending: ${key} still goes round everything that isn’t locked`, '/', async (tab) => {
    let go = () => {};
    const held = new Promise<void>((r) => (go = r));
    await tab.route('**/api/feedback', async (r) => {
      await held;
      await r.abort();
    });
    await give(tab).click();
    await box(tab).fill('Hi');
    await code(tab).press('Enter');
    const around = [app('feedback.sending'), app('feedback.close'), app('feedback.questions'), app('feedback.dataLink'), app('feedback.cancel')];
    must((await focusOn(tab)) === around[0], `It isn’t sending. Focus is on ${await focusOn(tab)}`);
    const seen: string[] = [];
    for (let i = 0; i < 10; i++) {
      await tab.keyboard.press(key);
      seen.push(await focusOn(tab));
    }
    go();
    const want = seen.map((_, i) => around[key === 'Tab' ? (i + 1) % 5 : (9 - i) % 5]);
    must(seen.join('|') === want.join('|'), `It goes to ${seen.join(', ')}`);
  });
for (const [key, want] of [['Tab', 'question 3'], ['Shift+Tab', 'question 2']] as const)
  check(`Feedback, an answer cleared: ${key} carries on from there`, '/', async (tab) => {
    await give(tab).click();
    const last = group(tab, 'newMajor').getByRole('radio').last(); // the first one is a stop of its own, so it proves nothing
    await last.click();
    must((await picked(tab)) === 1, 'It didn’t pick');
    await last.click();
    must((await picked(tab)) === 0, 'It didn’t clear');
    await tab.keyboard.press(key);
    must((await focusOn(tab)) === want, `It goes to ${await focusOn(tab)}, not ${want}`);
  });
check('Feedback, a filled-in tester code: Tab selects it, so typing replaces it', '/?t=T07', async (tab) => {
  await give(tab).click();
  must((await code(tab).inputValue()) === 'T07', 'The code isn’t filled in');
  await box(tab).click();
  await tab.keyboard.press('Tab');
  await tab.keyboard.type('X');
  must((await code(tab).inputValue()) === 'X', `The box says ${await code(tab).inputValue()}`);
});
for (const key of ['Tab', 'Alt+Tab'])
  check(`Feedback, opened with the mouse: every stop with ${key} has an outline`, '/', async (tab) => {
    await give(tab).click();
    const bare = new Set<string>();
    const seen = new Set<string>();
    for (let i = 0; i < 12; i++) {
      await tab.keyboard.press(key);
      seen.add(await focusOn(tab));
      const ring = await tab.evaluate(() => {
        const style = getComputedStyle(document.activeElement!);
        return (style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0) || style.boxShadow !== 'none';
      });
      if (!ring) bare.add(await focusOn(tab));
    }
    must(seen.size === 12, `It stops at ${seen.size} places, not 12: ${[...seen].join(', ')}`);
    must(!bare.size, `${bare.size} have none: ${[...bare].slice(0, 4).join(', ')}`);
  });
check('Feedback, open: it’s over the page and its header, and the questions are numbered 1 to 7', '/majors/geology', async (tab) => {
  await give(tab).click();
  await scrollTo(tab, 0); // the browser tool can scroll the page before it presses
  const top = await tab.evaluate(() => ['.ct-header a', '.site-crumb a'].map((s) => { const b = document.querySelector(s)!.getBoundingClientRect(); return document.elementFromPoint(b.left + 5, b.top + b.height / 2)?.className; })); // prettier-ignore
  must(top.every((c) => c === 'ct-sheet__scrim'), `The header isn’t dimmed: ${top}, ${JSON.stringify(await tab.evaluate(() => [scrollY, document.querySelector('.ct-header a')!.getBoundingClientRect().toJSON(), document.querySelector('.site-crumb a')!.getBoundingClientRect().toJSON()]))}`);
  const labels = await sheet(tab).locator('.ct-label').allInnerTexts();
  const ids = ['closerLook', 'newMajor', 'easyToUse', 'mostUseful', 'recommend', 'whereNow', 'comment'];
  must(labels.join('|') === [...ids.map((id, i) => `${i + 1}. ${app(`feedback.${id}`)}`), app('feedback.testerCode')].join('|'), `They are ${labels.join('|')}`);
  const link = sheet(tab).getByRole('link', { name: app('feedback.dataLink') });
  must((await link.getAttribute('href')) === '/how-it-works#privacy', 'Your data goes somewhere else');
  for (const id of ['privacy', 'alsoSent', 'use']) must((await sheet(tab).innerText()).includes(app(`feedback.${id}`)), `${id} is missing`);
}); // prettier-ignore
for (const [address, what] of [[DIRECT, 'T07'], ['/feedback', '']])
  check(`Feedback, direct link ${address}: Home with the sheet up, focus in it, and the tester code filled in`, address, async (tab) => {
    await sheet(tab).waitFor();
    must((await tab.locator('.home').count()) === 1, 'Home isn’t under it');
    must(await sheet(tab).evaluate((s) => s.contains(document.activeElement)), 'Focus isn’t in the sheet');
    must((await code(tab).inputValue()) === what, `The code is “${await code(tab).inputValue()}”`);
    must(await sendIt(tab).isDisabled(), 'A tester code alone turned on Send feedback');
  });
for (const how of ['cancel', 'close', 'Escape'])
  check(`Feedback, direct link, then ${how}: the student is on Home, and a reload doesn’t bring the sheet back`, DIRECT, async (tab) => {
    await (how === 'Escape' ? tab.keyboard.press(how) : button(tab, `feedback.${how}`).click());
    await gone(tab);
    must(new URL(tab.url()).pathname === '/' && !tab.url().includes('T07'), `The address is ${tab.url()}`);
    await tab.reload({ waitUntil: 'networkidle' });
    must(!(await sheet(tab).count()), 'It came back');
    await give(tab).click();
    must((await code(tab).inputValue()) === 'T07', 'The code wasn’t remembered');
  });
check('Feedback, a link on the page: a plain press opens the sheet, and focus comes back to the link', '/dev/states/shared/feedback-links', async (tab) => {
  const link = tab.locator('[data-open-feedback]');
  await link.click();
  await sheet(tab).waitFor();
  must(new URL(tab.url()).pathname === '/dev/states/shared/feedback-links', 'It left the page');
  await button(tab, 'feedback.close').click();
  await gone(tab);
  must(await link.evaluate((l) => l === document.activeElement), 'Focus didn’t come back to the link');
  await tab.keyboard.press('Enter');
  await sheet(tab).waitFor();
  await tab.keyboard.press('Escape');
  await gone(tab);
  // A press with Ctrl or Command opens /feedback in a new tab, as with any link
  const [other] = await Promise.all([tab.context().waitForEvent('page'), link.click({ modifiers: ['ControlOrMeta'] })]);
  must(new URL(other.url()).pathname === '/feedback' && !(await sheet(tab).count()), 'It didn’t act like a link');
});
check('Feedback, a link on the page, JavaScript off: it goes to /feedback', '/dev/states/shared/feedback-links', async (tab, { site }) => {
  await tab.locator('[data-open-feedback]').click();
  must(tab.url() === `${site}/feedback`, `It went to ${tab.url()}`);
}, { javaScriptEnabled: false }); // prettier-ignore
check('Feedback, Your data on the page that has it: the sheet closes, so the section shows', '/dev/states/shared/feedback-links', async (tab) => {
  await tab.evaluate(() => window.history.replaceState(null, '', '/how-it-works'));
  await give(tab).click();
  await sheet(tab).getByRole('link', { name: app('feedback.dataLink') }).click();
  await gone(tab);
  must(tab.url().endsWith('/how-it-works#privacy'), `The address is ${tab.url()}`);
  const top = await tab.locator('#privacy').evaluate((h) => h.getBoundingClientRect().top);
  must(top > 0 && top < 700, `The section is at ${top}`);
});

// ---------- Answering, and closing ----------
check('Feedback, changing an answer: pressing the chosen one again clears it, for chips and scales, by mouse and keyboard', '/', async (tab) => {
  await give(tab).click();
  for (const [id, answer] of [['closerLook', '3'], ['newMajor', app('feedback.newMajorNo')], ['mostUseful', app('sections.careers')]]) {
    const it = pick(tab, id, answer);
    await it.click();
    must((await picked(tab)) === 1 && (await sendIt(tab).isEnabled()), `${id}: picking ${answer} didn’t count`);
    await it.click();
    must((await picked(tab)) === 0 && (await sendIt(tab).isDisabled()), `${id}: pressing ${answer} again didn’t clear it`);
    await it.focus();
    await tab.keyboard.press('Space');
    must((await picked(tab)) === 1, `${id}: Space didn’t pick it`);
    await tab.keyboard.press('Enter');
    must((await picked(tab)) === 0, `${id}: Enter didn’t clear it`);
  }
  await pick(tab, 'recommend', '2').click();
  await tab.keyboard.press('ArrowRight');
  must((await picked(tab)) === 1 && (await pick(tab, 'recommend', '3').getAttribute('aria-checked')) === 'true', 'The arrow keys don’t change it');
}); // prettier-ignore
check('Feedback, Send feedback: a comment turns it on, and spaces or a tester code alone don’t', '/', async (tab) => {
  await give(tab).click();
  await code(tab).fill('T07');
  await box(tab).fill('   ');
  must(await sendIt(tab).isDisabled(), 'It’s on with nothing answered');
  await box(tab).fill('Hi');
  must(await sendIt(tab).isEnabled(), 'A comment didn’t turn it on');
});
check('Feedback, closed without sending: the answers stay until the page reloads. Cancel clears them.', '/?t=T07', async (tab) => {
  const answerAll = async () => {
    await pick(tab, 'easyToUse', '4').click();
    await box(tab).fill('Still here');
    await code(tab).fill('T08');
  };
  await give(tab).click();
  must((await code(tab).inputValue()) === 'T07', 'The code from the tester link isn’t filled in');
  await answerAll();
  for (const [how, close] of [
    ['the close button', () => button(tab, 'feedback.close').click()],
    ['Esc', () => tab.keyboard.press('Escape')],
    ['the dimmed page', () => tab.mouse.click(300, 60)],
  ] as const) {
    await close();
    await gone(tab);
    await give(tab).click();
    must((await picked(tab)) === 1 && (await box(tab).inputValue()) === 'Still here' && (await code(tab).inputValue()) === 'T08', `After ${how}, the answers are gone`);
  }
  await button(tab, 'feedback.cancel').click();
  await gone(tab);
  await give(tab).click();
  must((await picked(tab)) === 0 && !(await box(tab).inputValue()) && (await code(tab).inputValue()) === 'T07', 'After Cancel, the answers are still there');
  await answerAll();
  await tab.reload({ waitUntil: 'networkidle' });
  await give(tab).click();
  must((await picked(tab)) === 0 && !(await box(tab).inputValue()), 'They came back after a reload');
  must(!(await waiting(tab)).length, 'Something was saved without pressing Send feedback');
});
check('Feedback, comment full: it stops at 1,500 characters, says so out loud, and loses only what’s over', '/', async (tab) => {
  await give(tab).click();
  const status = sheet(tab).locator('.ct-field [role=status]').first();
  const full = app('feedback.commentFull', { number: '1,500' });
  await box(tab).fill('a'.repeat(1499));
  must(!(await status.innerText()), 'It says so too soon');
  await box(tab).press('End');
  await tab.keyboard.type('bc');
  must((await box(tab).inputValue()) === 'a'.repeat(1499) + 'b', 'It took more than 1,500 characters');
  must((await status.innerText()) === full, `It says “${await status.innerText()}”`);
  // Typing in the middle changes nothing, and the cursor stays where it was
  await box(tab).evaluate((b: HTMLTextAreaElement) => b.setSelectionRange(10, 10));
  await tab.keyboard.type('z');
  must((await box(tab).inputValue()) === 'a'.repeat(1499) + 'b', 'Typing in the middle pushed the end out');
  must((await box(tab).evaluate((b: HTMLTextAreaElement) => b.selectionStart)) === 10, 'The cursor jumped');
  await tab.keyboard.press('Backspace');
  must(!(await status.innerText()), 'It still says so with room left');
  // An emoji is one character, as the server counts
  await box(tab).fill('👍'.repeat(1501));
  must([...(await box(tab).inputValue())].length === 1500, 'Emoji count differently');
}); // prettier-ignore

// ---------- Sending ----------
check('Feedback, sent from a major’s page: the note has the right parts and nothing else, and Notion gets one row', '/majors/geology?t=T07', async (tab, { requests, site }) => {
  const tests = history(12);
  await tab.locator('[data-section-menu] a[href="#careers"]').click();
  await tab.waitForFunction(() => document.querySelector('[data-section-menu] [aria-current="true"]')?.getAttribute('href') === '#careers');
  const notes = await watch(tab);
  await give(tab).click();
  await pick(tab, 'closerLook', '5, ' + app('feedback.closerLookHigh')).click();
  await pick(tab, 'whereNow', app('feedback.whereNowElse')).click();
  const comment = wrote('From Careers :} {');
  await box(tab).fill(`  ${comment}\n`);
  await sendIt(tab).click();
  await says(tab, 'feedback.sentTitle');
  must(notes.length === 1, `It sent ${notes.length} notes`);
  const [{ id, browserId, interestCode, ...rest }] = notes;
  must(feedbackSent.safeParse(notes[0]).success, 'The schema refuses it');
  const rules = testRules(J('.samples/majors.json'));
  must(interestCode === rules.interestCode(tests.flatMap((t: any) => t.rounds)).letters.join(''), `The interest code is ${interestCode}`);
  const want = { answers: { closerLook: 5, whereNow: 'something-else', comment }, testerCode: 'T07', page: 'major', guide: 'geology', section: 'careers', device: 'computer', testsTaken: 12 };
  const sorted = (o: object) => JSON.stringify(Object.entries(o).sort());
  must(sorted(rest) === sorted(want), `It sent ${JSON.stringify(rest)}`);
  must((await settings(tab)).browserId === browserId, 'The browser didn’t keep its random ID');
  must(rowOf(id).length === 1 && rowOf(id)[0].comment === comment && Math.abs(Date.parse(rowOf(id)[0].sent) - Date.now()) < 60_000, 'Notion doesn’t have it');
  must(!(await waiting(tab)).length, 'It still waits in the browser');
  must(requests.every((r) => r.startsWith(site) || r.startsWith('data:')), 'The page asked another site for something');
  // The thank-you has focus, so it's read aloud. Then the form is clear.
  must((await tab.evaluate(() => document.activeElement?.tagName)) === 'H2', 'Focus isn’t on the message');
  await button(tab, 'feedback.backToPage').click();
  await gone(tab);
  must(await give(tab).evaluate((b) => b === document.activeElement), 'Focus didn’t come back');
  await give(tab).click();
  must((await picked(tab)) === 0 && !(await box(tab).inputValue()), 'The form isn’t clear');
}, { tests: history(12) }); // prettier-ignore
for (const [address, at, page, more] of [
  ['/', '/', 'home', {}],
  ['/feedback', '/feedback', 'feedback', {}],
  ['/test', '/test', 'test', {}],
  ['/majors/microbiology', '/majors/microbiology', 'major', { guide: 'microbiology' }],
  ['/dev/states/shared/feedback-links', '/an/old/address', 'page-not-found', {}],
  // The page says what it is, and that beats its address
  ['/dev/states/shared/feedback-links', '/my-results/test-7', 'page-not-found', {}],
  ['/dev/states/shared/plain-page', '/my-results/test-7', 'test-result', {}],
  ['/dev/states/shared/plain-page', '/my-results', 'my-results', {}],
  ['/dev/states/shared/plain-page', '/majors', 'browse-majors', {}],
  ['/dev/states/shared/plain-page', '/how-it-works', 'how-it-works', {}],
] as const)
  check(`Feedback, the page a note records: ${at} is “${page}”${address === at ? '' : ` (on ${address})`}`, address, async (tab) => {
    const notes = await watch(tab, () => 200);
    if (address !== at) await tab.evaluate((at) => window.history.replaceState(null, '', at), at);
    if (page !== 'feedback') await give(tab).click();
    await pick(tab, 'newMajor', app('feedback.newMajorYes')).click();
    await sendIt(tab).click();
    await says(tab, 'feedback.sentTitle');
    const { page: saw, guide, section, testsTaken, interestCode, testerCode } = notes[0];
    must(JSON.stringify({ page: saw, guide, section }) === JSON.stringify({ page, ...more }), `It records ${JSON.stringify({ page: saw, guide, section })}`);
    must(testsTaken === 0 && interestCode === undefined && testerCode === undefined, 'It has details that this student doesn’t have');
  }); // prettier-ignore
for (const [name, address, page, press] of [
  ['Test result', '/my-results/test-12', 'test-result', '.site-feedback button'],
  ['the link in Test result', '/my-results/test-12', 'test-result', '.ct-rx a[data-open-feedback]'],
  ['My results', '/my-results', 'my-results', '.site-feedback button'],
  ['Browse majors', '/majors', 'browse-majors', '.site-feedback button'],
  ['How it works', '/how-it-works', 'how-it-works', '.site-feedback button'],
  ['Page not found', '/no/such/page', 'page-not-found', '.site-feedback button'],
  ['Page not found, for a test this browser doesn’t have', '/my-results/test-99', 'page-not-found', '.site-feedback button'],
] as const)
  check(`Give feedback from ${name}: the sheet opens over the page, and Notion gets “${page}”`, address, async (tab) => {
    const heading = tab.locator('main h1');
    const title = await heading.innerText();
    const samePage = async (when: string) => must(new URL(tab.url()).pathname === address && (await heading.innerText()) === title, `${when}, the student is on another page`);
    const notes = await watch(tab);
    await tab.locator(press).click();
    await sheet(tab).waitFor();
    await samePage('With the sheet open');
    must(await sheet(tab).evaluate((s) => { const b = s.getBoundingClientRect(); return s.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)); }), 'Something covers the sheet');
    await pick(tab, 'newMajor', app('feedback.newMajorYes')).click();
    await sendIt(tab).click();
    await says(tab, 'feedback.sentTitle');
    must(notes.length === 1 && notes[0].page === page, `It sent ${JSON.stringify(notes.map((n) => n.page))}`);
    must(rowOf(notes[0].id).length === 1 && rowOf(notes[0].id)[0].page === page, `Notion has ${JSON.stringify(rowOf(notes[0].id).map((r) => r.page))}`);
    await button(tab, 'feedback.backToPage').click();
    await gone(tab);
    await samePage('After Back to page');
  }, { tests: history(12) }); // prettier-ignore
for (const [device, options] of [
  ['phone', { viewport: PHONE, screen: { width: 390, height: 844 }, hasTouch: true, isMobile: true }],
  ['tablet', { viewport: { width: 768, height: 950 }, screen: { width: 768, height: 1024 }, hasTouch: true, isMobile: true }],
  ['computer', {}],
] as const)
  check(`Feedback, device: ${device}`, '/', async (tab) => {
    const notes = await watch(tab, () => 200);
    await give(tab).click();
    await box(tab).fill('Hi');
    await sendIt(tab).click();
    await says(tab, 'feedback.sentTitle');
    must(notes[0].device === device, `It says ${notes[0].device}`);
  }, options); // prettier-ignore
check('Feedback, bad tester code: Send feedback says what to fix, sends nothing, and the message goes once it’s changed', '/', async (tab) => {
  const notes = await watch(tab);
  await give(tab).click();
  await box(tab).fill('Hi');
  await code(tab).fill('T 07!');
  await sendIt(tab).click();
  const status = sheet(tab).locator('.ct-sheet__status');
  must((await status.innerText()) === app('feedback.testerCodeError') && (await status.getAttribute('role')) === 'status', 'The message isn’t beside the button');
  must(!notes.length && !(await waiting(tab)).length, 'It went anyway');
  await code(tab).fill('T-07_b');
  must(!(await status.innerText()), 'The message stayed');
  await code(tab).pressSequentially('0123456789012345678901234567');
  must((await code(tab).inputValue()).length === 24, 'The box takes more than 24 characters');
  must((await settings(tab)) === null, 'A code typed on the sheet was saved');
}); // prettier-ignore
/** What the line beside Send feedback starts with */
const startsWith = (tab: Page) =>
  sheet(tab).locator('.ct-sheet__status').evaluate((e) => {
    const [first, next] = e.childNodes;
    const icon = first instanceof SVGElement ? first : undefined;
    return { icon: !!icon && icon.getBoundingClientRect().width >= 14 && icon.querySelectorAll('path').length === 1, quiet: icon?.getAttribute('aria-hidden') === 'true', words: (icon ? next : first)?.textContent ?? '' };
  }); // prettier-ignore
check('Feedback, an error: it starts with the × icon, which screen readers skip, and nothing else does', DIRECT, async (tab) => {
  await watch(tab, () => 'no answer');
  await box(tab).fill('Hi');
  const none = await startsWith(tab);
  must(!none.icon && !none.words, 'It has an icon or words before anything went wrong');
  const wrong = async (words: string) => {
    await sheet(tab).locator('.ct-sheet__status').getByText(words).waitFor({ timeout: 3000 });
    const at = await startsWith(tab);
    must(at.icon && at.words === words, `“${words}” ${at.icon ? `starts with “${at.words}”` : 'has no × icon'}`);
    must(at.quiet, 'Screen readers hear the icon');
  };
  await code(tab).fill('T 07!');
  await sendIt(tab).click();
  await wrong(app('feedback.testerCodeError'));
  await code(tab).fill('T07');
  await sendIt(tab).click();
  await wrong(app('feedback.failed'));
}, { before: refuse }); // prettier-ignore
check('Feedback, sending: the button says so and a second press does nothing', '/', async (tab) => {
  let go = () => {};
  const held = new Promise<void>((r) => (go = r));
  let count = 0;
  await tab.route('**/api/feedback', async (r) => {
    count++;
    await held;
    await r.fulfill({ json: { saved: true } });
  });
  await give(tab).click();
  await box(tab).fill('Hi');
  await sendIt(tab).click();
  must((await sendIt(tab).innerText()) === app('feedback.sending') && (await sendIt(tab).getAttribute('aria-disabled')) === 'true', 'The button doesn’t say it’s sending');
  await sendIt(tab).click({ force: true });
  await tab.keyboard.press(TAB);
  // Closing doesn't stop it, and it says what happened the next time
  await tab.keyboard.press('Escape');
  await gone(tab);
  go();
  await tab.waitForFunction(() => !Object.keys(localStorage).some((k) => k.startsWith('met:feedback:')));
  must(count === 1, `It sent ${count} notes`);
  await give(tab).click();
  await says(tab, 'feedback.sentTitle');
});
check('Feedback, sending: every question is locked, the keyboard keeps its place, and the answers can be changed again if it fails', '/', async (tab) => {
  let go = () => {};
  const held = new Promise<void>((r) => (go = r));
  await tab.route('**/api/feedback', async (r) => {
    await held;
    await r.abort();
  });
  await give(tab).click();
  await pick(tab, 'closerLook', '3').click();
  await box(tab).fill('Hi');
  const all = sheet(tab).locator('.feedback-questions :is(button, input, textarea)');
  const count = await all.count();
  const locked = () => all.evaluateAll((them) => them.filter((e) => e.matches(':disabled')).length);
  must(count > 20 && (await locked()) === 0, `${await locked()} of ${count} are locked before it sends`);
  // Enter in the tester code box sends too, and that box is one of those that lock
  await code(tab).press('Enter');
  must((await sendIt(tab).innerText()) === app('feedback.sending'), 'It isn’t sending');
  must((await locked()) === count, `Only ${await locked()} of ${count} are locked`);
  must(await sendIt(tab).evaluate((b) => b === document.activeElement), 'The keyboard lost its place');
  await pick(tab, 'closerLook', '5, ' + app('feedback.closerLookHigh')).click({ force: true });
  must((await pick(tab, 'closerLook', '3').getAttribute('aria-checked')) === 'true' && (await picked(tab)) === 1, 'An answer changed while it was sending');
  for (const id of ['feedback.cancel', 'feedback.close']) must(await button(tab, id).isEnabled(), `${id} is locked too`);
  go();
  await sheet(tab).locator('.ct-sheet__status').getByText(app('feedback.failed')).waitFor({ timeout: 3000 });
  must((await locked()) === 0, 'The questions stayed locked');
  await pick(tab, 'newMajor', app('feedback.newMajorYes')).click();
  must((await picked(tab)) === 2 && (await box(tab).inputValue()) === 'Hi', 'The answers can’t be changed, or are gone');
}, { before: refuse }); // prettier-ignore
check('Feedback, sending, in high contrast: locked questions have dashed edges, and locked text boxes are gray', '/', async (tab) => {
  await tab.route('**/api/feedback', () => {}); // never answers, so it stays locked
  await give(tab).click();
  await pick(tab, 'closerLook', '3').click();
  await box(tab).fill('Hi');
  must((await tab.locator('html').getAttribute('data-theme')) === 'high-contrast', 'It isn’t in high contrast');
  const looks = () => sheet(tab).locator('.feedback-questions :is([role=radio], input, textarea)').evaluateAll((all) => all.map((e) => ({ typed: !e.matches('button'), edge: getComputedStyle(e).borderTopStyle, fill: getComputedStyle(e).backgroundColor }))); // prettier-ignore
  const before = await looks();
  must(before.length > 20 && before.every((l) => l.edge === 'solid'), 'The edges are dashed before it sends');
  await sendIt(tab).click();
  must((await sendIt(tab).innerText()) === app('feedback.sending'), 'It isn’t sending');
  const locked = await looks();
  must(locked.every((l) => l.edge === 'dashed'), `${locked.filter((l) => l.edge !== 'dashed').length} of ${locked.length} have no dashed edge`);
  must(locked.every((l, i) => !l.typed || l.fill !== before[i].fill), 'A locked text box looks like an open one');
}, { contrast: 'more' }); // prettier-ignore
check('Feedback, canceled while sending: nothing is left to send later', '/', async (tab) => {
  await tab.route('**/api/feedback', () => {}); // never answers
  await give(tab).click();
  await box(tab).fill('Hi');
  await sendIt(tab).click();
  must((await waiting(tab)).length === 1, 'A note on its way isn’t safe if the page closes');
  await button(tab, 'feedback.cancel').click();
  await gone(tab);
  must(!(await waiting(tab)).length, 'It’s still waiting to send');
  await give(tab).click();
  must(!(await box(tab).inputValue()) && (await sendIt(tab).innerText()) === app('feedback.send'), 'The form isn’t clear');
});

// ---------- When it doesn't send ----------
for (const [what, answer] of [['no connection', 'no answer'], ['Notion isn’t working', 503], ['too many notes', 429], ['a Wi-Fi sign-in page in the way', 'sign-in page']] as const)
  check(`Feedback, saved for later (${what}): it says so, and the next visit sends the same note once`, '/', async (tab) => {
    const notes = await watch(tab, (n) => (n === 1 ? answer : 'real'));
    const comment = wrote('Later');
    await give(tab).click();
    await box(tab).fill(comment);
    await sendIt(tab).click();
    await says(tab, 'feedback.waitingTitle');
    must((await sheet(tab).innerText()).includes(app('feedback.waitingText')), 'The second line is missing');
    must((await tab.evaluate(() => document.activeElement?.tagName)) === 'H2', 'Focus isn’t on the message');
    const [kept] = await waiting(tab);
    must(JSON.stringify(kept) === JSON.stringify(notes[0]) && feedbackSent.safeParse(kept).success, 'The browser kept something else');
    await button(tab, 'feedback.backToPage').click();
    await tab.goto(new URL('/majors/geology', tab.url()).href, { waitUntil: 'networkidle' });
    await tab.waitForFunction(() => !Object.keys(localStorage).some((k) => k.startsWith('met:feedback:')));
    must(notes.length === 2 && JSON.stringify(notes[1]) === JSON.stringify(notes[0]), 'It sent a different note');
    must(rowOf(kept.id).length === 1 && rowOf(kept.id)[0].page === 'home', `Notion has ${rowOf(kept.id).length} rows`);
    await tab.reload({ waitUntil: 'networkidle' });
    must(notes.length === 2, 'It was sent again');
  }); // prettier-ignore
check('Feedback, still not sending: a waiting note stays, and one the server refuses for good goes', '/', async (tab) => {
  const notes = await watch(tab, (n) => (n < 3 ? 503 : 400));
  await give(tab).click();
  await box(tab).fill('Hi');
  await sendIt(tab).click();
  await says(tab, 'feedback.waitingTitle');
  await tab.reload({ waitUntil: 'networkidle' });
  must(notes.length === 2 && (await waiting(tab)).length === 1, 'It’s gone after a second failure');
  await tab.reload({ waitUntil: 'networkidle' });
  must(notes.length === 3 && !(await waiting(tab)).length, 'It keeps trying a note that can never be saved');
});
check('Feedback, two tabs open: neither loses the other’s waiting note, and both notes arrive once', '/', async (tab, { site }) => {
  let down = true;
  await watch(tab, () => (down ? 503 : 'real'));
  const other = await tab.context().newPage();
  await other.goto(site, { waitUntil: 'networkidle' });
  for (const t of [tab, other]) {
    await give(t).click();
    await box(t).fill(wrote('Two tabs'));
  }
  await Promise.all([tab, other].map((t) => sendIt(t).click()));
  for (const t of [tab, other]) await says(t, 'feedback.waitingTitle');
  const ids = (await waiting(tab)).map((n) => n.id);
  must(new Set(ids).size === 2, `${ids.length} notes are waiting, not 2`);
  // Both tabs come back at the same moment, and both send both notes
  down = false;
  await Promise.all([tab, other].map((t) => t.reload({ waitUntil: 'networkidle' })));
  must(!(await waiting(tab)).length, 'A note is still waiting');
  for (const id of ids) must(rowOf(id).length === 1, `Notion has ${rowOf(id).length} rows for one note`);
});
check('Feedback, can’t send or save: the sheet and the answers stay, and the next try sends the same note', DIRECT, async (tab) => {
  const notes = await watch(tab, (n) => (n === 1 ? 'no answer' : 'real'));
  must((await code(tab).inputValue()) === 'T07', 'The code from the link isn’t filled in');
  await pick(tab, 'recommend', '4').click();
  await box(tab).fill('Hi');
  await sendIt(tab).click();
  const status = sheet(tab).locator('.ct-sheet__status');
  await status.getByText(app('feedback.failed')).waitFor({ timeout: 3000 });
  must((await status.getAttribute('role')) === 'status', 'Screen readers don’t hear it');
  must((await picked(tab)) === 1 && (await box(tab).inputValue()) === 'Hi', 'The answers are gone');
  await sendIt(tab).click();
  await says(tab, 'feedback.sentTitle');
  must(notes[0].id === notes[1].id, 'The second try had a new ID, so a note that arrived could be saved twice');
  must(rowOf(notes[0].id).length === 1, 'Notion doesn’t have it once');
}, { before: refuse }); // prettier-ignore

// ---------- During a test ----------
for (const [how, close] of [
  ['Esc', (tab: Page) => tab.keyboard.press('Escape')],
  ['the close button', (tab: Page) => button(tab, 'feedback.close').click()],
  ['the dimmed page', (tab: Page) => tab.mouse.click(300, 60)],
  ['Cancel', (tab: Page) => button(tab, 'feedback.cancel').click()],
  ['Back to the page', async (tab: Page) => {
    await watch(tab, () => 200);
    await box(tab).fill('Hi');
    await sendIt(tab).click();
    await button(tab, 'feedback.backToPage').click();
  }],
] as const)
  check(`Feedback sheet open during a test, closed by ${how}: its keys and clock stop, then go on`, '/test', async (tab) => {
    const round = () => tab.locator('.ct-gamehead__count').innerText();
    const first = await round();
    await tab.locator('.site-feedback button').click();
    await sheet(tab).waitFor();
    await tab.waitForTimeout(1500);
    for (const key of ['a', 'ArrowRight', 'z']) await tab.keyboard.press(key);
    // Even when focus isn't in the sheet
    await tab.evaluate(() => (document.activeElement as HTMLElement).blur());
    for (const key of ['a', 'b']) await tab.keyboard.press(key);
    must((await round()) === first, 'A key worked while the sheet was open');
    await close(tab);
    await gone(tab);
    await tab.waitForTimeout(50);
    must(new URL(tab.url()).pathname === '/test' && (await round()) === first, 'Closing the sheet did something to the test');
    for (let n = 0; n < 3; n++) {
      const was = await round();
      await tab.keyboard.press(n % 2 ? 'b' : 'a');
      await tab.waitForFunction((was) => document.querySelector<HTMLElement>('.ct-gamehead__count')!.innerText !== was, was).catch(() => must(false, 'The keys didn’t come back'));
    }
    await tab.route('**/my-results/**', (r) => r.fulfill({ status: 204 }));
    await tab.locator('.test-controls button').last().click();
    const [ms] = await tab.waitForFunction(() => JSON.parse(localStorage.getItem('met:sessions') ?? 'null')?.tests[0].rounds.map((r: any) => r.ms)).then((h) => h.jsonValue());
    must(ms < 1400, `The first pick took ${ms}ms, so the clock ran while the sheet was open`);
  }); // prettier-ignore

// ---------- Phones ----------
check('Feedback on a phone with its keyboard open: the comment box and Send feedback stay in view', '/', async (tab) => {
  await give(tab).click();
  await box(tab).fill('Hi');
  await box(tab).focus();
  await tab.evaluate(() => (window as any).keyboard(300));
  await frames(tab);
  const seen = await tab.evaluate(() => {
    const at = (s: string) => document.querySelector(s)!.getBoundingClientRect();
    return { box: at('.ct-sheet textarea'), send: at('.ct-sheet button[type=submit]'), head: at('.ct-sheet__head'), foot: at('.ct-sheet__foot'), sheet: at('.ct-sheet') };
  });
  must(seen.sheet.top >= -0.5 && seen.send.bottom <= PHONE.height - 300, `Send feedback ends at ${seen.send.bottom}, under the keyboard at ${PHONE.height - 300}`);
  must(seen.box.bottom <= seen.foot.top + 1 && seen.box.top >= seen.head.bottom - 1, `The box is from ${seen.box.top} to ${seen.box.bottom}, and the questions show from ${seen.head.bottom} to ${seen.foot.top}`);
  await tab.evaluate(() => (window as any).keyboard(0));
  await frames(tab);
  const height = await tab.locator('.ct-sheet').evaluate((s) => s.getBoundingClientRect().height);
  must(Math.abs(height - PHONE.height * 0.82) < 2, `After the keyboard goes, the sheet is ${height}px tall`);
}, {
  viewport: PHONE,
  // The browser tool has no keyboard, so this stands in for what one does to the visible part of the screen
  before: (tab) => tab.addInitScript(() => {
    const seen = Object.assign(new EventTarget(), { scale: 1, offsetTop: 0, height: 0 });
    Object.defineProperty(window, 'visualViewport', { value: seen });
    (window as any).keyboard = (tall: number) => {
      seen.height = innerHeight - tall;
      seen.dispatchEvent(new Event('resize'));
    };
    addEventListener('DOMContentLoaded', () => (window as any).keyboard(0));
  }),
}); // prettier-ignore

// ---------- “Scrolling any other page” ----------
for (const page of ['/', '/feedback'])
  check(`Scrolling any other page: on ${page}, the header stays in place, up and down`, page, async (tab) => {
    if (page === '/feedback') await tab.keyboard.press('Escape');
    for (const y of [150, 400, 250, 0]) {
      await tab.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
      await frames(tab);
      const [top, bar] = await tab.evaluate(() => [document.querySelector('[data-header]')!.getBoundingClientRect().top, document.querySelector('[data-sample-content]')!.getBoundingClientRect().bottom]);
      must(Math.abs(top - Math.max(0, bar)) < 1, `At ${y}px, the header is at ${top}`);
    }
  }, { viewport: PHONE }); // prettier-ignore
