// The Test page: whole tests by mouse and by keyboard, Undo, Cancel, leaving, the pause, and what gets saved
import type { Page } from 'playwright';
import { replay } from '../../apps/web/src/dev/replay.ts';
import { testRules, type Round } from '../../apps/web/src/test-rules/index.ts';
import { showsTheScores } from '../read-result.ts';
import { J, PHONE, app, check, fitsLargeText, frames, history, loadsQuietly, must, text, wordsOf, worksByKeyboard } from './kit.ts';

const say = wordsOf('test');
const home = wordsOf('home');
const majors: { id: string; name: string; field: string }[] = J('.samples/majors.json');
const rules = testRules(majors as any);
const byName = new Map(majors.map((m) => [m.name, m]));
type Side = 'a' | 'b';
type Seen = Omit<Round, 'ms'>;
const other = (side: Side): Side => (side === 'a' ? 'b' : 'a');

const savedTests = (tab: Page) => tab.evaluate(() => JSON.parse(localStorage.getItem('met:sessions') ?? 'null')?.tests ?? []);
const lens = (tab: Page, side: Side) => tab.locator(`.ct-lens--${side}`);
const names = (tab: Page) => tab.evaluate(() => ['a', 'b'].map((s) => document.querySelector(`.ct-lens--${s} > .ct-lens__content .ct-lens__name`)!.textContent!)) as Promise<[string, string]>;
const count = (tab: Page) => tab.evaluate(() => Number(document.querySelector('.ct-gamehead__count')!.textContent!.match(/\d+/)![0]));
const button = (tab: Page, id: string) => tab.getByRole('button', { name: say(id), exact: true });
const cancel = (tab: Page) => tab.locator('.ct-confirm');
const round = (tab: Page, n: number) => tab.waitForFunction((n) => document.querySelector('.ct-gamehead__count')?.textContent?.match(/\d+/)?.[0] === String(n), n);
const press = async (tab: Page, side: Side, how: 'mouse' | 'keys', n = 0) => {
  if (how === 'mouse') return lens(tab, side).click({ force: true }); // a lens can be pressed while its majors still turn
  await tab.keyboard.press({ a: ['a', 'ArrowLeft'], b: ['b', 'ArrowRight'] }[side][n % 2]);
};
/** Picks once, and gives back what was on screen */
const pick = async (tab: Page, side: Side, how: 'mouse' | 'keys' = 'keys'): Promise<Seen> => {
  const [a, b] = (await names(tab)).map((n) => byName.get(n)!.id);
  const n = await count(tab);
  await press(tab, side, how, n);
  await round(tab, n + 1);
  return { a, b, pick: side };
};
/** The major that stayed has a badge. This picks the other one, so nothing wins twice in a row. */
const pickNewest = async (tab: Page, how: 'mouse' | 'keys' = 'keys') => pick(tab, (await lens(tab, 'a').locator('> .ct-lens__content .ct-lens__kept').count()) ? 'b' : 'a', how);

/** Plays to the end, or until `stopAfter` picks, then See my results. Gives back what was picked. */
const play = async (tab: Page, how: 'mouse' | 'keys', rounds: number, { stop = false, choose }: { stop?: boolean; choose?: (n: number) => Side } = {}) => {
  const seen: Seen[] = [];
  const last = stop ? rounds : rounds - 1;
  for (let n = 0; n < last; n++) seen.push(await (choose ? pick(tab, choose(n), how) : pickNewest(tab, how)));
  if (stop) await button(tab, 'seeResults').click();
  else {
    const [a, b] = (await names(tab)).map((n) => byName.get(n)!.id);
    const side = choose ? choose(last) : 'a';
    seen.push({ a, b, pick: side });
    await press(tab, side, how);
  }
  await tab.waitForURL(/\/my-results\/test-\d+$/);
  return seen;
};
/** The saved test is what was picked, it follows the rules, and its result page shows what the scoring module gives for those picks */
const rightResult = async (tab: Page, seen: Seen[], number: number) => {
  must(new URL(tab.url()).pathname === `/my-results/test-${number}`, `It opened ${new URL(tab.url()).pathname}`);
  const tests = await savedTests(tab);
  const test = tests.at(-1);
  must(test.number === number, `It was saved as test ${test.number}, not ${number}`);
  const kept = test.rounds.map(({ a, b, pick }: Round) => ({ a, b, pick }));
  must(JSON.stringify(kept) === JSON.stringify(seen), `It saved ${kept.length} picks that aren’t the ${seen.length} made on screen`);
  must(test.rounds.every((r: Round) => r.ms > 0 && r.ms < 60_000), `The times are wrong: ${test.rounds.map((r: Round) => r.ms)}`);
  const { arrivals, wrong } = replay(rules, tests.slice(0, -1), test);
  must(!wrong, `It broke the rules. ${wrong}`);
  await tab.locator('.ct-rx').waitFor();
  // Worked out here from the picks seen on screen, not from what was saved
  await showsTheScores(tab, seen.map((r) => ({ ...r, ms: 0 }))); // prettier-ignore
  const stayed = (n: number, id: string) => n > 0 && [seen[n - 1].a, seen[n - 1].b].includes(id);
  must(seen.every((r, n) => [r.a, r.b].every((id) => stayed(n, id) || arrivals.some((x) => x.round === n + 1 && x.major === id && x.kind))), 'A major came up for no reason');
  return arrivals;
};
/** The browser already has this setup */
const having = (setup: object) => (tab: Page) => tab.addInitScript((s) => localStorage.getItem('met:settings') ?? localStorage.setItem('met:settings', s), JSON.stringify({ format: 1, ...setup }));

loadsQuietly('/test');
worksByKeyboard('/test');
fitsLargeText('/test');

// ---------- Whole tests ----------
for (const how of ['mouse', 'keys'] as const)
  check(`A whole test, 15 rounds by ${how}: it’s saved, and its result matches the scoring module`, '/test', async (tab) => {
    must((await text(tab, '.ct-gamehead__count')) === app('test.roundOf', { round: 1, total: 15 }), 'It isn’t round 1 of 15');
    await rightResult(tab, await play(tab, how, 15), 1);
    must((await tab.evaluate(() => Object.keys(localStorage).sort().join())) === 'met:sessions,met:settings', 'It saved something else too');
  }, { before: having({ rounds: 15 }) }); // prettier-ignore
check('A whole test, “Until done”: it goes on until See my results', '/test', async (tab) => {
  await rightResult(tab, await play(tab, 'mouse', 28, { stop: true }), 1);
}, { before: having({ rounds: 'until-done' }) }); // prettier-ignore
check('Three tests in a row: the notes, then a playoff in the third', '/test', async (tab, { site }) => {
  const note = () => tab.locator('.ct-gamenote').allInnerTexts();
  must(!(await note()).length, 'The first test has a note');
  await rightResult(tab, await play(tab, 'keys', 15), 1);
  await tab.goto(site + '/test', { waitUntil: 'networkidle' });
  must((await note()).join() === say('familiar'), 'The second test doesn’t say why there are familiar majors');
  await rightResult(tab, await play(tab, 'keys', 15, { choose: (n) => (n % 4 === 1 ? 'b' : 'a') }), 2);
  await tab.goto(site + '/test', { waitUntil: 'networkidle' });
  const seen: Seen[] = [];
  for (let n = 1; n < 15; n++) {
    const want = n <= 3 ? say('familiar') : n >= 13 ? say('playoff') : '';
    must((await note()).join() === want, `In round ${n}, the note is “${await note()}”, not “${want}”`);
    seen.push(await pickNewest(tab));
  }
  must((await note()).join() === say('playoff'), 'The last round has no playoff note');
  const [a, b] = (await names(tab)).map((x) => byName.get(x)!.id);
  await tab.keyboard.press('b');
  await tab.waitForURL(/\/my-results\/test-3$/);
  const arrivals = await rightResult(tab, [...seen, { a, b, pick: 'b' }], 3);
  must(arrivals.filter((x) => x.kind === 'playoff').length === 4, 'The third test had no playoff');
}, { before: having({ rounds: 15 }) }); // prettier-ignore
check('Few majors, many rounds: 40 rounds in one field of 20', '/test#rounds=40&areas=CMP', async (tab) => {
  const seen = await play(tab, 'keys', 40);
  await rightResult(tab, seen, 1);
  must(seen.every((r) => [r.a, r.b].every((id) => majors.find((m) => m.id === id)!.field === 'CMP')), 'A major came from another field');
});
check('“Until done” in one small field: it ends by itself when no major can face the winner, and it’s saved', '/test#rounds=0&areas=CMP', async (tab) => {
  let picks = 0;
  for (; picks < 400 && new URL(tab.url()).pathname === '/test'; picks++) {
    await tab.keyboard.press('a');
    if (picks % 10 === 9) await tab.waitForTimeout(30);
  }
  await tab.waitForURL(/\/my-results\/test-1$/);
  const [test] = await savedTests(tab);
  must(test.rounds.length > 20 && test.rounds.length < 400 && !replay(rules, [], test).wrong, `It ended after ${test.rounds.length} rounds, or broke the rules`);
});
check('The last round pressed twice at once: one test is saved, with 15 rounds', '/test', async (tab) => {
  for (let n = 0; n < 14; n++) await pickNewest(tab);
  await tab.evaluate(() => { for (const s of ['a', 'b', 'a']) document.querySelector<HTMLElement>(`.ct-lens--${s}`)!.click(); }); // prettier-ignore
  await tab.waitForURL(/\/my-results\/test-1$/);
  const tests = await savedTests(tab);
  must(tests.length === 1 && tests[0].rounds.length === 15, `It saved ${tests.map((t: any) => t.rounds.length)}`);
}, { before: having({ rounds: 15 }) }); // prettier-ignore
check('A finished test takes the Test page’s place, so Back goes Home', '/', async (tab) => {
  await tab.getByRole('button', { name: home('start') }).click();
  await tab.waitForURL('**/test');
  await tab.waitForSelector('[data-ready]');
  for (let n = 0; n < 3; n++) await pickNewest(tab);
  await button(tab, 'seeResults').click();
  await tab.waitForURL(/test-1$/);
  await tab.goBack();
  must(new URL(tab.url()).pathname === '/', `Back went to ${tab.url()}`);
});

// ---------- One round at a time ----------
check('Round 1 to 4: the countdown, Undo and See my results', '/test', async (tab) => {
  for (const [n, left] of [[1, 3], [2, 2], [3, 1], [4, 0]]) {
    const hint = tab.locator('.ct-gamehead__hint');
    must(left ? (await hint.innerText()) === say('pickMore', { number: left }) || left === 1 : !(await hint.count()), `Round ${n} has the wrong countdown`);
    must((await button(tab, 'undo').isEnabled()) === n > 1, `In round ${n}, Undo is ${n > 1 ? 'off' : 'on'}`);
    must((await button(tab, 'seeResults').count()) === (left ? 0 : 1), `In round ${n}, See my results is ${left ? 'there' : 'missing'}`);
    if (n < 4) await pickNewest(tab);
  }
}); // prettier-ignore
check('Undo, by button and by Z: goes back a round, and the same pick brings the same major', '/test', async (tab) => {
  for (let n = 0; n < 4; n++) await pickNewest(tab);
  for (const how of ['button', 'z'] as const) {
    const was = await names(tab);
    await pick(tab, 'a');
    const next = await names(tab);
    if (how === 'button') await button(tab, 'undo').click();
    else await tab.keyboard.press('z');
    await round(tab, 5);
    must((await names(tab)).join() === was.join(), `After Undo by ${how}, the majors are ${await names(tab)}, not ${was}`);
    await pick(tab, 'a');
    must((await names(tab)).join() === next.join(), `The same pick brought ${await names(tab)}, not ${next}`);
    await tab.keyboard.press('z');
    await round(tab, 5);
  }
  for (let n = 4; n > 0; n--) {
    await tab.keyboard.press('z');
    await round(tab, n);
  }
  await tab.keyboard.press('z');
  await frames(tab);
  must((await count(tab)) === 1, 'Undo went back past round 1');
});
check('Read aloud: each lens is one button, and each new major is announced', '/test', async (tab) => {
  must((await tab.getByRole('heading', { level: 1 }).innerText()).replace(/\s+/g, ' ') === say('question'), 'The question isn’t the page’s heading');
  must((await tab.title()) === J('data/pages/test.json').tabTitle, `Its title is “${await tab.title()}”`);
  const [a] = await names(tab);
  must((await lens(tab, 'a').getAttribute('aria-label'))!.startsWith(`A: ${a}.`), 'Lens A isn’t named by its letter and major');
  await pick(tab, 'a');
  const heard = await text(tab, '.ct-phoropter [role=status]');
  const want = say('newMajor', { number: 2, side: 'B', major: (await names(tab))[1] });
  must(heard === want, `Screen readers hear “${heard}”, not “${want}”`);
  must((await lens(tab, 'a').getAttribute('aria-label'))!.includes(app('lens.beatOne')), 'Lens A doesn’t say its streak');
});
check('Keys: ignored for shortcuts, while typing and in a dialog', '/test', async (tab) => {
  await pick(tab, 'a');
  for (const keys of ['Control+z', 'Meta+a', 'Alt+ArrowRight']) await tab.keyboard.press(keys);
  await frames(tab);
  must((await count(tab)) === 2, 'A shortcut changed the round');
  await tab.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<input id="typing"><div role="dialog"><button id="inside">x</button></div>'));
  for (const id of ['typing', 'inside']) {
    await tab.focus(`#${id}`);
    await tab.keyboard.type('abz');
    await tab.keyboard.press('ArrowLeft');
    must((await count(tab)) === 2, `A key changed the round from ${id === 'typing' ? 'a text box' : 'a dialog'}`);
  }
}); // prettier-ignore
check('“Until done” on a phone says “of ∞”, with no site title or key hint', '/test#rounds=0', async (tab) => {
  must((await text(tab, '.ct-gamehead__count')) === `${app('test.round', { round: 1 })} ${app('test.ofNoEnd')}`, `It says “${await text(tab, '.ct-gamehead__count')}”`);
  for (const s of ['.ct-wordmark', '.test-keys', '[data-header]']) must(!(await tab.locator(s).locator('visible=true').count()), `${s} shows`);
}, { viewport: PHONE }); // prettier-ignore
check('On a tablet, the key hint is hidden', '/test', async (tab) => must(!(await tab.locator('.test-keys').isVisible()), 'It shows'), { viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true });
check('Motion: majors turn in, and reduced motion stops everything', '/test', async (tab) => {
  const moving = () => tab.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
  await tab.keyboard.press('a');
  must((await moving()) > 0, 'Nothing moves after a pick, so this check isn’t looking at anything');
  await tab.emulateMedia({ reducedMotion: 'reduce' });
  await tab.waitForTimeout(700);
  for (let n = 0; n < 6; n++) {
    await tab.keyboard.press('a');
    must((await moving()) === 0, `${await moving()} things move with reduced motion, after pick ${n + 2}`);
  }
}, { reducedMotion: 'no-preference' }); // prettier-ignore

check('Each test starts with different majors', '/test', async (tab) => {
  const first = await names(tab);
  await tab.reload({ waitUntil: 'networkidle' });
  await tab.waitForSelector('[data-ready]');
  must((await names(tab)).join() !== first.join(), `Both started with ${first.join(' and ')}`);
});

// ---------- Setups ----------
check('A counselor’s setup: used for this test, saved with it, and the student’s own stays', '/test#rounds=20&areas=SCI,ENG&desc=0', async (tab) => {
  must((await text(tab, '.ct-gamehead__count')) === app('test.roundOf', { round: 1, total: 20 }), 'It isn’t 20 rounds');
  must(!(await tab.locator('.ct-lens__desc').count()) && (await tab.locator('.ct-lens__field').count()) === 2, 'The fields don’t show in place of descriptions');
  const seen = await play(tab, 'keys', 5, { stop: true });
  await rightResult(tab, seen, 1);
  const [{ setup }] = await savedTests(tab);
  must(JSON.stringify(setup) === JSON.stringify({ rounds: 20, fields: ['SCI', 'ENG'], showDescriptions: false }), `The test’s setup is ${JSON.stringify(setup)}`);
  must((await tab.evaluate(() => localStorage.getItem('met:settings'))) === JSON.stringify({ format: 1, rounds: 40 }), 'The student’s own setup changed');
}, { before: having({ rounds: 40 }) }); // prettier-ignore

// ---------- Cancel, and leaving ----------
for (const how of ['button', 'Esc'] as const) {
  const stop = (tab: Page) => (how === 'button' ? cancel(tab).click() : tab.keyboard.press('Escape'));
  check(`Cancel by ${how}, no picks: goes Home at once, with no message`, '/test', async (tab) => {
    await stop(tab);
    await tab.waitForURL((u) => u.pathname === '/');
    await tab.waitForLoadState('networkidle');
    must(!(await text(tab, '.ct-toast')), 'Home has a message');
  });
  check(`Cancel by ${how}, with picks: asks first, and nothing is saved`, '/test', async (tab) => {
    await pickNewest(tab);
    await stop(tab);
    must((await cancel(tab).innerText()) === say('discard', { number: 1 }).replace('your 1 picks', 'your pick'), `With one pick, it says “${await cancel(tab).innerText()}”`);
    await pickNewest(tab); // a pick means they're still playing
    must((await cancel(tab).innerText()) === say('cancel'), 'It still asks after another pick');
    await stop(tab);
    must((await cancel(tab).innerText()) === say('discard', { number: 2 }), `With two picks, it says “${await cancel(tab).innerText()}”`);
    await tab.waitForTimeout(4300);
    must((await cancel(tab).innerText()) === say('cancel'), 'It still asks after 4 seconds');
    await stop(tab);
    must(new URL(tab.url()).pathname === '/test', 'It left on the first press');
    await stop(tab);
    await tab.waitForURL((u) => u.pathname === '/');
    await tab.getByText(home('canceled')).waitFor({ timeout: 3000 });
    must(!(await savedTests(tab)).length, 'The canceled test was saved');
  });
}
// A counselor's setup lasts until the student leaves by themselves, and never replaces their own
const counselors = '/?rounds=20&areas=SCI,ENG,HLTH&desc=0';
const own = { format: 1, rounds: 40, fields: ['ARTS', 'HUM'], showDescriptions: true };
for (const picks of [0, 1])
  check(`Counselor link, canceled with ${picks ? 'picks' : 'no picks'}: Home still has the counselor’s setup, also after a reload, and the student’s own stays saved`, counselors, async (tab, { requests, site }) => {
    const card = () => text(tab, '.ct-startcard__sum');
    const before = await card();
    must(before.includes('20') && before.includes(J('data/app-text.json').find((t: any) => t.id === 'common.fields').text.replace('{number}', '3')), `The link’s setup isn’t there to start with: “${before}”`);
    const begin = async () => {
      await tab.getByRole('button', { name: home('start') }).click();
      await tab.waitForURL((u) => u.pathname === '/test');
      await tab.locator('[data-ready]').waitFor();
    };
    const canceled = async () => {
      for (let n = 0; n < picks; n++) await pickNewest(tab);
      await cancel(tab).click();
      if (picks) await cancel(tab).click();
      await tab.waitForURL((u) => u.pathname === '/');
      await tab.waitForLoadState('networkidle');
      await tab.waitForFunction(() => document.querySelector('.ct-options'), undefined, { timeout: 3000 }).catch(() => {});
    };
    const same = async (when: string) => {
      must((await card()) === before, `${when}, the card says “${(await card()).replace('\n', ' / ')}”, not “${before.replace('\n', ' / ')}”`);
      must((await tab.locator('.ct-seg button').allInnerTexts()).join() === `15,20,25,40,${home('untilDone')}`, `${when}, the number 20 isn’t in the rounds buttons`);
      must(!(await tab.locator('.ct-options input[type=checkbox]').isChecked()), `${when}, descriptions are on`);
      const { rounds, fields, showDescriptions } = await tab.evaluate(() => JSON.parse(localStorage.getItem('met:settings')!));
      must(JSON.stringify({ format: 1, rounds, fields, showDescriptions }) === JSON.stringify(own), `${when}, the student’s own setup became ${rounds} rounds`);
    };
    await begin();
    await canceled();
    if (picks) await tab.getByText(home('canceled')).waitFor({ timeout: 3000 });
    else must(!(await text(tab, '.ct-toast')), 'Home has a message');
    await same('After Cancel');
    await tab.reload({ waitUntil: 'networkidle' });
    must(!(await text(tab, '.ct-toast')), 'The message came back after a reload');
    await same('After a reload');
    await begin(); // the next test has it too
    await canceled();
    await same('After a second test');
    const sent = requests.filter((r) => new URL(r).search.includes('rounds='));
    must(sent.length === 1, `Canceling sent the setup to the server: ${sent.at(-1)}`);
    // The visit ends when the student opens Home again without the link
    await tab.goto('about:blank');
    await tab.goto(site, { waitUntil: 'networkidle' });
    must((await card()).includes('40'), `On the next visit, the card says “${await card()}”`);
  }, { before: (tab) => tab.addInitScript((s) => localStorage.getItem('met:settings') ?? localStorage.setItem('met:settings', s), JSON.stringify(own)) }); // prettier-ignore
check('Canceling a test without a counselor’s link leaves nothing about the setup in the address', '/test', async (tab) => {
  await cancel(tab).click();
  await tab.waitForURL((u) => u.pathname === '/');
  must(!/rounds|areas|desc/.test(tab.url()), `It went to ${tab.url()}`);
});
// On a small laptop, the button starts under the feedback bar. Its message has to show before a second Esc can count.
/** Runs in the page. Says where the button is. With `press`, it presses Esc first and looks at once, before the browser can take another press. */
const lookAtCancel = (press: boolean) => {
  if (press) document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  const button = document.querySelector<HTMLElement>('.ct-confirm')!;
  const box = button.getBoundingClientRect();
  const bar = document.querySelector('.site-feedback')!.getBoundingClientRect().top;
  return { shows: box.top >= 0 && box.bottom <= bar, says: button.innerText, y: scrollY, where: `${Math.round(box.top)} to ${Math.round(box.bottom)}px, and the bar starts at ${Math.round(bar)}px` };
};
for (const [width, height] of [[1366, 641], [1280, 640]] as const) {
  const small = { viewport: { width, height }, reducedMotion: 'no-preference' } as const;
  for (const [what, picks, tests] of [['4 picks', 4, undefined], ['1 pick and a note', 1, history(1)]] as const)
    check(`Esc at ${width}x${height}, with ${what}: the whole message shows after one press, and a second press goes Home`, '/test', async (tab) => {
      const asks = picks === 1 ? J('data/pages/test.json').text.find((t: any) => t.id === 'discard').one : say('discard', { number: picks });
      const shows = (at: ReturnType<typeof lookAtCancel>, when: string) => must(at.says === asks && at.shows, `${when}, it says “${at.says}” at ${at.where}`);
      for (let n = 0; n < picks; n++) await pickNewest(tab, n % 2 ? 'keys' : 'mouse');
      const before = await tab.evaluate(lookAtCancel, false);
      must(before.y === 0, 'Picking a lens scrolled the page');
      must(!before.shows, 'The button shows from the start, so this check isn’t looking at anything');
      shows(await tab.evaluate(lookAtCancel, true), 'Right after Esc');
      await tab.waitForTimeout(300);
      shows(await tab.evaluate(lookAtCancel, false), 'A moment later');
      await tab.keyboard.press('Escape');
      await tab.waitForURL((u) => u.pathname === '/');
      await tab.getByText(home('canceled')).waitFor({ timeout: 3000 });
    }, { ...small, tests: tests && [...tests] }); // prettier-ignore
  check(`Esc at ${width}x${height}: holding it down, or pressing it when the message is out of view, never ends the test`, '/test', async (tab) => {
    for (let n = 0; n < 4; n++) await pickNewest(tab);
    const still = async (after: string) => {
      await tab.waitForTimeout(200);
      must(new URL(tab.url()).pathname === '/test', `${after} ended the test`);
      const at = await tab.evaluate(lookAtCancel, false);
      must(at.says === say('discard', { number: 4 }) && at.shows, `After ${after}, it says “${at.says}” at ${at.where}`);
    };
    for (let n = 0; n < 10; n++) await tab.keyboard.down('Escape'); // the browser marks all but the first as held down
    await still('Holding Esc');
    await tab.keyboard.up('Escape');
    await tab.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await tab.keyboard.press('Escape');
    await still('Esc with the message out of view');
  }, small);
}
check('Reload or leave: the browser asks only when there are picks, and then they’re gone', '/test', async (tab, { site }) => {
  const asked: string[] = [];
  let answer: 'accept' | 'dismiss' = 'dismiss';
  tab.on('dialog', (d) => (asked.push(d.type()), d[answer]()));
  await tab.mouse.click(5, 300); // the browser asks only after the student has touched the page
  await tab.reload({ waitUntil: 'networkidle' });
  must(!asked.length, 'It asked with no picks');
  await pickNewest(tab, 'mouse');
  await tab.goto(site + '/majors/geology').catch(() => {});
  must(asked.join() === 'beforeunload' && (await count(tab)) === 2, `It asked ${asked.length} times, and round ${await count(tab)} is on screen`);
  answer = 'accept';
  await tab.reload({ waitUntil: 'networkidle' });
  must(asked.length === 2 && (await count(tab)) === 1, 'After leaving, the picks are still there');
  must(!(await savedTests(tab)).length, 'It saved the test');
});
check('Going back to a test that was left: it starts again', '/test', async (tab, { site }) => {
  tab.on('dialog', (d) => d.accept());
  await pickNewest(tab, 'mouse');
  await tab.goto(site + '/majors/geology', { waitUntil: 'networkidle' });
  await tab.goBack({ waitUntil: 'networkidle' });
  await tab.waitForSelector('[data-ready]');
  must((await count(tab)) === 1, `It went back to round ${await count(tab)}`);
});

check('A phone’s Back button brings the page back as it was: it starts again, without asking', '/test', async (tab) => {
  const asked: string[] = [];
  tab.on('dialog', (d) => (asked.push(d.type()), d.accept()));
  await pickNewest(tab, 'mouse');
  // This browser never keeps a page, so this says what one that does would say
  const again = tab.waitForNavigation({ waitUntil: 'networkidle' });
  await tab.evaluate(() => void window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
  await again;
  await tab.waitForSelector('[data-ready]');
  must((await count(tab)) === 1 && !asked.length, `It asked ${asked.length} times, and round ${await count(tab)} is on screen`);
});

// ---------- The pause ----------
const paused = '/dev/states/test/paused';
/** The state page keeps its tests in memory, so the result is stopped from opening, and they're read from there */
const timesAfter = async (tab: Page) => {
  await tab.route('**/my-results/**', (r) => r.fulfill({ status: 204 }));
  await button(tab, 'seeResults').click();
  await tab.waitForFunction(() => window.madeUpStore!.getItem('met:sessions'));
  return tab.evaluate(() => JSON.parse(window.madeUpStore!.getItem('met:sessions')!).tests[0].rounds.map((r: any) => r.ms)) as Promise<number[]>;
};
check('Paused, as with the feedback sheet open: its keys stop, and so does the clock', paused, async (tab) => {
  await tab.evaluate(() => ((window as any).goOn = window.pauseTest!()));
  await tab.waitForTimeout(1500);
  for (const key of ['a', 'ArrowRight', 'z', 'Escape']) await tab.keyboard.press(key);
  await frames(tab);
  must((await count(tab)) === 1 && new URL(tab.url()).pathname === paused, 'A key worked during the pause');
  await tab.evaluate(() => (window as any).goOn());
  await pick(tab, 'a');
  await tab.waitForTimeout(1500);
  await pickNewest(tab);
  await pickNewest(tab);
  const times = await timesAfter(tab);
  must(times[0] < 1200, `The first pick took ${times[0]}ms, so the clock ran during the pause`);
  must(times[1] >= 1500, `The second pick took ${times[1]}ms, so the clock didn’t start again`);
  must(times[2] < times[1], `The third pick took ${times[2]}ms, so the clock didn’t start from 0 for a new round`);
});
for (const [what, go, back] of [
  ['another tab', () => (Object.defineProperty(document, 'hidden', { value: true, configurable: true }), document.dispatchEvent(new Event('visibilitychange'))), () => (Object.defineProperty(document, 'hidden', { value: false, configurable: true }), document.dispatchEvent(new Event('visibilitychange')))],
  ['another app', () => window.dispatchEvent(new Event('blur')), () => window.dispatchEvent(new Event('focus'))],
] as const)
  check(`Student in ${what}: the clock pauses until they’re back`, paused, async (tab) => {
    await tab.evaluate(go);
    await tab.waitForTimeout(1500);
    await tab.evaluate(back);
    for (let n = 0; n < 3; n++) await pickNewest(tab);
    const times = await timesAfter(tab);
    must(times[0] < 1200, `The first pick took ${times[0]}ms, so the clock ran while they were away`);
  }); // prettier-ignore

// ---------- When something's blocked ----------
const blockedMessage = (tab: Page) => tab.getByRole('alert').getByText(app('common.storageBlocked')).waitFor({ timeout: 3000 });
check('Test, saved data blocked: the message takes the test’s place', '/test', async (tab) => {
  await blockedMessage(tab);
  must(!(await tab.locator('.ct-lens').count()), 'The lenses still show');
}, { before: (tab) => tab.addInitScript(() => Object.defineProperty(window, 'localStorage', { get: () => { throw new DOMException('Refused', 'SecurityError'); } })) }); // prettier-ignore
check('Test, the browser won’t save the finished test: it says so and stays', '/test', async (tab) => {
  for (let n = 0; n < 3; n++) await pickNewest(tab);
  await tab.evaluate(() => (Storage.prototype.setItem = () => { throw new DOMException('Full', 'QuotaExceededError'); })); // prettier-ignore
  await button(tab, 'seeResults').click();
  await blockedMessage(tab);
  must(new URL(tab.url()).pathname === '/test' && !(await tab.locator('.ct-lens').count()), 'It left the page, or the lenses still show');
});
check('Test, JavaScript off: it asks for it in place of the test', '/test', async (tab) => {
  must(await tab.getByText(app('common.needsScripts')).isVisible(), 'The message is missing');
  must((await tab.getByRole('heading', { level: 1 }).count()) === 1, 'There isn’t one heading');
  for (const s of ['.ct-lens', '.test-controls', '.ct-gamehead']) must(!(await tab.locator(s).locator('visible=true').count()), `${s} still shows`);
}, { javaScriptEnabled: false }); // prettier-ignore

// ---------- Short phones ----------
for (const [width, height] of [[360, 640], [375, 629], [390, 664]] as const)
  check(`Test at ${width}x${height}: Cancel test, Undo and See my results are on one row, above the feedback bar`, '/test', async (tab) => {
    await tab.evaluate(() => document.querySelector('[data-sample-content]')?.remove()); // only the sample site has it
    await frames(tab);
    // Other computers and phones draw letters a little wider, so one line has to fit with room to spare. A second line pushes the buttons down.
    const spare = await tab.evaluate(() => {
      const question = [...document.querySelectorAll<HTMLElement>('.test-question')].find((e) => e.offsetHeight > 5)!;
      const words = document.createRange();
      words.selectNodeContents(question);
      question.style.whiteSpace = 'nowrap';
      const left = question.clientWidth - words.getBoundingClientRect().width;
      question.style.whiteSpace = '';
      return Math.round(left * 10) / 10;
    });
    must(spare >= 8, `The question has ${spare}px to spare on one line, and needs 8px`);
    // A note under the question pushes them down. The spec accepts that, so this is a first test, which has none.
    for (let n = 1; n <= 8; n++) {
      const at = await tab.evaluate(() => {
        const bar = document.querySelector('.site-feedback')!.getBoundingClientRect().top;
        const all = [...document.querySelectorAll<HTMLElement>('.test-controls button')].map((e) => ({ says: e.innerText, box: e.getBoundingClientRect() }));
        return { y: scrollY, under: all.filter((b) => b.box.bottom > bar).map((b) => `${b.says} is ${Math.round(b.box.bottom - bar)}px under the feedback bar`), says: all.map((b) => b.says), spare: Math.round(document.querySelector('.test-controls')!.clientWidth - (Math.max(...all.map((b) => b.box.right)) - Math.min(...all.map((b) => b.box.left)))), rows: Math.max(...all.map((b) => b.box.top)) - Math.min(...all.map((b) => b.box.top)) > 20 ? 2 : 1 };
      });
      must(at.y === 0, 'The page scrolled, so this proves nothing');
      must(at.says.length === (n < 4 ? 2 : 3) && (n < 4 || at.says.includes(say('seeResults'))), `In round ${n}, the buttons are ${at.says.join(', ')}`);
      must(!at.under.length, `In round ${n}, ${at.under.join(', and ')}`);
      must(at.rows === 1, `In round ${n}, the buttons are on ${at.rows} rows`);
      must(at.spare >= 8, `In round ${n}, the buttons have ${at.spare}px to spare on one row, and need 8px`);
      await pickNewest(tab);
    }
  }, { viewport: { width, height } }); // prettier-ignore

// ---------- Sideways, and large text ----------
for (const [what, viewport] of [
  ['a phone turned sideways', { width: 844, height: 390 }],
  ['a small phone turned sideways', { width: 667, height: 320 }],
  ['a computer at 200%', { width: 640, height: 400 }],
  ['a phone at 200%', { width: 195, height: 332 }],
  ['a phone turned sideways, at 200%', { width: 422, height: 195 }],
] as const)
  check(`Names stay readable: ${what}`, '/test', async (tab) => {
    for (let n = 0; n < 6; n++) {
      const wrong = await tab.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('.ct-lens')].flatMap((l) => {
          const glass = l.getBoundingClientRect();
          const name = l.querySelector<HTMLElement>('.ct-lens__name')!;
          const n = name.getBoundingClientRect();
          const inside = n.left >= glass.left && n.right <= glass.right && n.top >= glass.top && n.bottom <= glass.bottom && name.scrollWidth <= name.clientWidth + 1;
          const onScreen = glass.left >= -0.5 && glass.right <= innerWidth + 0.5;
          return inside && onScreen && parseFloat(getComputedStyle(name).fontSize) >= 14 ? [] : [`${name.textContent} (${getComputedStyle(name).fontSize}, lens ${Math.round(glass.left)} to ${Math.round(glass.right)} of ${innerWidth}px)`];
        }),
      );
      must(!wrong.length, `Not readable: ${wrong.join('; ')}`);
      await pickNewest(tab);
    }
    // At 195px, Carotte's feedback bar is 13px too wide on every page, which only Carotte can fix. Everything else has to fit.
    const out = await tab.evaluate(() => [...document.querySelectorAll('main *:not(.ct-phoropter), main')].filter((e) => e.getClientRects().length && e.getBoundingClientRect().right > innerWidth + 0.5).map((e) => e.className || e.tagName));
    must(!out.length, `${out[0]} runs off the side`);
    if (viewport.width > 240) must((await tab.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, 'It scrolls sideways');
  }, { viewport }); // prettier-ignore
