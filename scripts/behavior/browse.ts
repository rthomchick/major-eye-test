// Browse majors: its list, its search, the field menu, Recent picks, and what Back brings back
import type { Page } from 'playwright';
import { find, listMajors, streak } from '../../apps/web/src/browse/view.ts';
import { testRules } from '../../apps/web/src/test-rules/index.ts';
import { J, PHONE, TAB, app, check, fitsLargeText, frames, history, loadsQuietly, must, near, ready, scrollTo, text, wordsOf, worksByKeyboard } from './kit.ts';

const say = wordsOf('browse-majors');
const fields: { id: string; name: string }[] = J('data/fields.json').sort((a: any, b: any) => a.order - b.order);
const majors = J('.samples/majors.json').map((m: any) => ({ ...m, description: m.longerDescription, hasGuide: ['geology', 'italian'].includes(m.id) }));
const all = listMajors(fields, majors);
const nameOf = (major: string): string => majors.find((m: any) => m.id === major).name;
const field = (id: string) => all.find((g) => g.id === id)!;
const matching = (search: string) => find(all, search).groups;
const ADDRESS = '/majors';

const box = (tab: Page) => tab.getByLabel(say('search'));
const menu = (tab: Page) => tab.getByRole('combobox');
const shownIn = (tab: Page, id: string) => tab.locator(`#field-${id} .ct-fieldgroup__major`).locator('visible=true').count();
const listed = (tab: Page) => tab.evaluate(() => [...document.querySelectorAll('.ct-fieldgroup')].map((g) => ({ id: g.id.replace('field-', ''), says: g.querySelector('h2 small')!.textContent, majors: [...g.querySelectorAll<HTMLElement>('.ct-fieldgroup__major')].filter((m) => m.getClientRects().length).length })));
const topOf = (tab: Page, selector: string) => tab.evaluate((s) => document.querySelector(s)!.getBoundingClientRect().top, selector);
const pathOf = (tab: Page) => tab.url().replace(/^https?:\/\/[^/]+/, '');
const more = (tab: Page, id: string) => tab.locator(`#field-${id} .ct-fieldgroup__more`);
const row = (tab: Page, id: string) => tab.locator(`#field-${id} h2 button`);
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
/** Whether a field sits right under the header */
const underHeader = async (tab: Page, id: string) => {
  const [top, header] = [await topOf(tab, `#field-${id}`), await tab.evaluate(() => document.querySelector('[data-header]')!.getBoundingClientRect().bottom)];
  must(top >= header && top <= header + 20, `${id} is at ${top.toFixed(0)}, and the header ends at ${header.toFixed(0)}`);
};

// Most students have ordinary motion, where the page glides to places. The checks run with reduced motion unless they ask for this.
const MOTIONS = ['reduce', 'no-preference'] as const;
/** Waits until the page has stopped moving */
const still = async (tab: Page) => {
  for (let last = -1, same = 0; same < 4; await tab.waitForTimeout(100)) {
    const y = await tab.evaluate(() => scrollY);
    same = y === last ? same + 1 : 0;
    last = y;
  }
};

loadsQuietly(ADDRESS);
worksByKeyboard(ADDRESS);
fitsLargeText(ADDRESS);

// ---------- The list ----------
check('Browse majors: ten fields in order, nine majors in each, finished guides first, then A to Z', ADDRESS, async (tab) => {
  must(same(await listed(tab), all.map((g) => ({ id: g.id, says: app('common.majors', { number: g.majors.length }), majors: 9 }))), 'The fields, their counts or how many show are wrong');
  for (const id of ['SCI', 'HUM']) must(same(await tab.locator(`#field-${id} .ct-fieldgroup__major b`).allInnerTexts().then((l) => l.slice(0, 9)), field(id).majors.slice(0, 9).map((m) => m.name)), `${id} is in another order`);
  must((await text(tab, '.browse-head p')) === say('intro', { total: majors.length, fields: 10 }), `The introduction says “${await text(tab, '.browse-head p')}”`);
}); // prettier-ignore
check('Browse majors: “Under construction” is beside every major with no finished guide, and no other', ADDRESS, async (tab) => {
  const soon = await tab.locator('.ct-fieldgroup__major:has(.ct-badge)').evaluateAll((l) => l.map((e) => e.getAttribute('href')!.replace('/majors/', '')));
  must(soon.length === majors.length - 2 && !soon.includes('geology') && !soon.includes('italian'), `${soon.length} have it`);
});
check('Browse majors: Show all opens that field only, for good, and the keyboard goes on to the next major', ADDRESS, async (tab) => {
  await more(tab, 'SCI').focus();
  await tab.keyboard.press('Enter');
  must((await shownIn(tab, 'SCI')) === field('SCI').majors.length && (await shownIn(tab, 'CMP')) === 9, 'It opened something else');
  must(!(await more(tab, 'SCI').count()), 'Show all is still there');
  const at = await tab.evaluate(() => document.activeElement!.getAttribute('href'));
  must(at === field('SCI').majors[9].href, `The keyboard is at ${at}`);
});
check('Browse majors: Show all by mouse leaves no outline behind, and the page doesn’t move', ADDRESS, async (tab) => {
  await more(tab, 'SCI').scrollIntoViewIfNeeded();
  const y = await tab.evaluate(() => scrollY);
  await more(tab, 'SCI').click();
  await frames(tab);
  must(!(await tab.locator('main :focus-visible').count()), 'Something has an outline');
  must((await tab.evaluate(() => scrollY)) === y, 'The page moved');
});
check('Browse majors, phone: every field starts folded, and pressing its name opens and closes it', ADDRESS, async (tab) => {
  must((await listed(tab)).every((g) => g.majors === 0), 'A field starts open');
  must(!(await menu(tab).isVisible()), 'The field menu shows');
  await row(tab, 'HUM').click();
  must((await shownIn(tab, 'HUM')) === field('HUM').majors.length, 'It doesn’t show every major');
  must((await row(tab, 'HUM').getAttribute('aria-expanded')) === 'true', 'A screen reader doesn’t hear that it opened');
  await row(tab, 'HUM').click();
  must(!(await shownIn(tab, 'HUM')), 'It didn’t close');
}, { viewport: PHONE }); // prettier-ignore

// ---------- Search ----------
check('Browse majors, searching: only fields with matches, every match, and nothing sent, saved or put in the address', ADDRESS, async (tab, { requests }) => {
  await more(tab, 'ENG').click();
  const before = requests.length;
  await box(tab).pressSequentially('Animals');
  must(same(await listed(tab), matching('animals').map((g) => ({ id: g.id, says: say('matches', { number: g.majors.length }), majors: g.majors.length })).map((g) => (g.majors === 1 ? { ...g, says: '1 match' } : g))), `It shows ${JSON.stringify(await listed(tab))}`);
  must(!(await tab.locator('.ct-fieldgroup__more').count()), 'Show all is there');
  // Science has 28 majors, so all of them have to show
  await box(tab).fill(field('SCI').name);
  must((await shownIn(tab, 'SCI')) === field('SCI').majors.length, 'Some matches are folded away');
  await tab.waitForTimeout(1000);
  must(requests.length === before, `It asked for ${requests[before]}`);
  must(pathOf(tab) === ADDRESS, `The address is ${pathOf(tab)}`);
  must((await tab.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length)) === 0, 'It saved something');
  await box(tab).fill('   ');
  must((await listed(tab)).length === 10 && !(await tab.locator('.browse-none').count()), 'Only spaces isn’t an empty search');
  await box(tab).fill('');
  must((await shownIn(tab, 'ENG')) === field('ENG').majors.length && (await shownIn(tab, 'SCI')) === 9, 'The field opened before the search isn’t as it was');
}); // prettier-ignore
check('Browse majors, searching: it’s read aloud once typing pauses', ADDRESS, async (tab) => {
  const heard = () => tab.locator('.browse-find [role=status]').innerText();
  await box(tab).pressSequentially('anima');
  must((await heard()) === '', 'It speaks while they’re still typing');
  await box(tab).pressSequentially('ls');
  const total = matching('animals').reduce((sum, g) => sum + g.majors.length, 0);
  await tab.getByRole('status').getByText(say('found', { number: total }), { exact: true }).waitFor({ timeout: 3000 });
  await box(tab).fill('quidditch');
  await tab.getByRole('status').getByText(say('noMatch', { search: 'quidditch' }), { exact: true }).waitFor({ timeout: 3000 });
  await box(tab).fill('');
  await frames(tab);
  must((await heard()) === '', 'It still has the last search');
});
check('Browse majors, searching: a new search is read aloud even when it finds as many majors as the last one', ADDRESS, async (tab) => {
  const [first, second] = ['forest', 'ocean'].map((s) => matching(s).reduce((sum, g) => sum + g.majors.length, 0));
  must(first === second && first > 1, `This check needs two searches with as many matches: they have ${first} and ${second}`);
  const says = say('found', { number: first });
  await box(tab).pressSequentially('forest');
  await tab.getByRole('status').getByText(says, { exact: true }).waitFor({ timeout: 3000 });
  await tab.locator('.browse-find [role=status]').evaluate((e) => {
    const heard: string[] = ((window as any).heard = []);
    new MutationObserver(() => heard.push(e.textContent!)).observe(e, { childList: true, subtree: true, characterData: true });
  });
  await box(tab).selectText();
  await box(tab).pressSequentially('ocean');
  await tab.waitForTimeout(1200);
  const heard: string[] = await tab.evaluate(() => (window as any).heard);
  must(same(heard, ['', says]), `After the second search, a screen reader is given ${JSON.stringify(heard)}`);
});
check('Browse majors, no matches: it says so, no field shows, and the field menu has nothing to open', ADDRESS, async (tab) => {
  await box(tab).fill(' quidditch ');
  must((await text(tab, '.browse-none')) === say('noMatch', { search: 'quidditch' }), `It says “${await text(tab, '.browse-none')}”`);
  must(!(await listed(tab)).length, 'A field shows');
  await menu(tab).click();
  must(!(await tab.getByRole('listbox').count()), 'It opened an empty list');
  await box(tab).fill('<b>'.repeat(80));
  must((await tab.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, 'A long search makes the page scroll sideways');
});
check('Browse majors, searching on a phone: matches start open, can be folded, and open again for the next search', ADDRESS, async (tab) => {
  await box(tab).fill('animals');
  must((await listed(tab)).every((g) => g.majors > 0), 'A field with matches is folded');
  await row(tab, 'SCI').click();
  must(!(await shownIn(tab, 'SCI')), 'It didn’t fold');
  await box(tab).fill('animal');
  must((await shownIn(tab, 'SCI')) > 0, 'It’s still folded for the next search');
  await box(tab).fill('');
  must((await listed(tab)).every((g) => g.majors === 0), 'The search left a field open');
}, { viewport: PHONE }); // prettier-ignore
check('Browse majors: what’s typed before the page is ready still counts', ADDRESS, async (tab) => {
  must((await box(tab).inputValue()) === 'animals', 'The words are gone');
  must((await listed(tab)).length === matching('animals').length, 'It didn’t search');
}, { before: (tab) => tab.addInitScript(() => document.addEventListener('DOMContentLoaded', () => (document.querySelector<HTMLInputElement>('#browse-search')!.value = 'animals'))) }); // prettier-ignore

// ---------- Jump to a field ----------
for (const how of ['mouse', 'keyboard'] as const)
  check(`Browse majors, field menu by ${how}: it never opens or stays open by itself while the student types`, ADDRESS, async (tab) => {
    const press = async () => {
      if (how === 'mouse') return menu(tab).click();
      await tab.keyboard.press(TAB);
      await tab.keyboard.press('Enter');
    };
    const typeNew = async (words: string) => {
      if (how === 'mouse') await box(tab).click();
      else await tab.keyboard.press(`Shift+${TAB}`);
      await box(tab).selectText();
      await tab.keyboard.type(words);
      await frames(tab);
    };
    await box(tab).click();
    await tab.keyboard.type('quidditch');
    await press();
    must(!(await tab.getByRole('listbox').count()), 'It opened an empty list');
    await typeNew('music');
    must((await listed(tab)).length > 0 && !(await tab.getByRole('listbox').count()), 'It opened by itself');
    await press();
    must((await tab.getByRole('option').count()) === matching('music').length, 'It doesn’t open when it’s pressed');
    await typeNew('animals');
    must(!(await tab.getByRole('listbox').count()), 'It’s still open over the results');
  });
check('Browse majors, field menu: every field with its count, and one goes there and opens', ADDRESS, async (tab) => {
  await menu(tab).click();
  must(same(await tab.getByRole('option').allInnerTexts(), all.map((g) => `${g.name}\n${g.majors.length}`)), 'The list is wrong');
  await tab.getByRole('option', { name: field('AGR').name }).click();
  await frames(tab);
  await underHeader(tab, 'AGR');
  must((await shownIn(tab, 'AGR')) === field('AGR').majors.length && (await shownIn(tab, 'ENG')) === 9, 'It opened another field');
  must((await menu(tab).innerText()) === say('jumpPrompt') && !(await tab.getByRole('listbox').count()), 'The menu didn’t reset');
  must(pathOf(tab) === ADDRESS, `The address is ${pathOf(tab)}`);
}, { tests: history(12) }); // prettier-ignore
check('Browse majors, field menu by keyboard: arrows and Enter go to a field, and Tab goes on from there', ADDRESS, async (tab) => {
  await menu(tab).focus();
  for (const key of ['Enter', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'Enter']) await tab.keyboard.press(key);
  await frames(tab);
  await underHeader(tab, 'ENG');
  await tab.keyboard.press(TAB);
  const at = await tab.evaluate(() => document.activeElement!.getAttribute('href'));
  must(at === field('ENG').majors[0].href, `Tab went to ${at}`);
});
check('Browse majors, field menu while searching: only fields with matches, with their number, and the search stays', ADDRESS, async (tab) => {
  await box(tab).fill('and');
  const groups = matching('and');
  await menu(tab).click();
  must(same(await tab.getByRole('option').allInnerTexts(), groups.map((g) => `${g.name}\n${g.majors.length}`)), 'The list is wrong');
  await tab.getByRole('option', { name: field('HLTH').name }).click();
  await frames(tab);
  await underHeader(tab, 'HLTH');
  must((await box(tab).inputValue()) === 'and' && (await listed(tab)).length === groups.length, 'The search is gone');
  await box(tab).fill('');
  must((await shownIn(tab, 'HLTH')) === 9, 'Going to its matches also opened the whole field');
});
for (const [screen, viewport] of [['desktop', { width: 1280, height: 800 }], ['phone', PHONE]] as const)
  for (const tests of [0, 12])
    for (const [id, reducedMotion] of [['ENG', 'reduce'], ['ENG', 'no-preference'], ['AGR', 'no-preference']] as const)
      check(`Browse majors, #field-${id}, ${screen}, ${tests} tests, motion ${reducedMotion}: that field is open, right under the header`, `${ADDRESS}#field-${id}`, async (tab) => {
        await still(tab);
        await underHeader(tab, id);
        must((await shownIn(tab, id)) === field(id).majors.length, 'It isn’t open');
        must((await listed(tab)).filter((g) => g.majors > 9).length === 1, 'Another field is open too');
      }, { viewport, reducedMotion, tests: tests ? history(tests) : undefined }); // prettier-ignore
for (const reducedMotion of MOTIONS)
  check(`Browse majors, motion ${reducedMotion}: the field in a major’s breadcrumb opens that field`, '/majors/geology', async (tab) => {
    await tab.locator('[data-crumb]').getByRole('link', { name: field('SCI').name }).click();
    await tab.waitForURL('**/majors#field-SCI');
    await ready(tab);
    await still(tab);
    await underHeader(tab, 'SCI');
    must((await shownIn(tab, 'SCI')) === field('SCI').majors.length, 'It isn’t open');
  }, { reducedMotion, tests: history(12) }); // prettier-ignore
check('Browse majors: once it has arrived, going to a field from the menu glides there', ADDRESS, async (tab) => {
  await still(tab);
  await menu(tab).click();
  await tab.getByRole('option', { name: field('AGR').name }).click();
  await frames(tab);
  must((await topOf(tab, '#field-AGR')) > 800, 'It was there at once');
  await still(tab);
  await underHeader(tab, 'AGR');
}, { reducedMotion: 'no-preference' }); // prettier-ignore
for (const wrong of ['#field-ABC', '#field-', '#x'])
  check(`Browse majors, a wrong field in the address (${wrong}): it opens at the top, as usual`, `${ADDRESS}${wrong}`, async (tab) => {
    must((await tab.evaluate(() => scrollY)) === 0, 'It moved');
    must((await listed(tab)).every((g) => g.majors === 9), 'A field is open');
  });

// ---------- The promo and Recent picks ----------
/** Notes, at every frame, which of the two can be seen */
const watching = (tab: Page) =>
  tab.addInitScript(() => {
    const seen = ((window as any).seen = new Set<string>());
    const look = () => {
      for (const s of ['.ct-promo', '.browse-recent']) if (document.querySelector(s)?.checkVisibility({ visibilityProperty: true })) seen.add(s);
      requestAnimationFrame(look);
    };
    look();
  });
const seen = (tab: Page) => tab.evaluate(() => [...((window as any).seen as Set<string>)].join());
check('Browse majors, no tests: the promo shows, and Recent picks never does', ADDRESS, async (tab) => {
  must((await seen(tab)) === '.ct-promo', `These showed: ${await seen(tab)}`);
  must((await tab.locator('.ct-promo a').getAttribute('href')) === '/', 'Take the test doesn’t go Home');
  must(same(await tab.getByRole('heading', { level: 2 }).allInnerTexts().then((l) => l.slice(0, 1)), [say('promoTitle')]), 'The promo isn’t the first heading');
}, { before: watching }); // prettier-ignore
for (const count of [1, 12])
  check(`Browse majors, ${count} tests: Recent picks shows, and the promo never does, even for a moment`, ADDRESS, async (tab) => {
    must((await seen(tab)) === '.browse-recent', `These showed: ${await seen(tab)}`);
    const picks = testRules(majors).recentPicks(history(count), 7);
    const cards = await tab.locator('.ct-pickcard').evaluateAll((l) => l.map((c) => [c.querySelector('a')!.textContent, c.querySelector('a')!.getAttribute('href'), c.querySelector('p')?.textContent ?? null]));
    must(same(cards, picks.map((p) => [nameOf(p.major), `/majors/${p.major}`, streak(p.longestRun) ?? null])), `The cards are ${JSON.stringify(cards)}`);
    const images = J('.samples/photos.json').map((p: any) => p.subject);
    must((await tab.locator('.ct-pickcard img').count()) === picks.filter((p) => images.includes(`major-${p.major}`)).length, 'A photo is missing, or one that isn’t the major’s own shows');
  }, { tests: history(count), before: watching }); // prettier-ignore
check('Browse majors, Recent picks: the arrows go both ways and stop at the ends', ADDRESS, async (tab) => {
  const [newer, older] = [tab.getByRole('button', { name: say('newerPicks') }), tab.getByRole('button', { name: say('olderPicks') })];
  must((await newer.isDisabled()) && (await older.isEnabled()), 'It doesn’t start at the newest');
  await older.click();
  await tab.waitForFunction(() => document.querySelector('.ct-recent__row')!.scrollLeft > 400);
  await frames(tab);
  must((await newer.isEnabled()) && (await older.isDisabled()), 'It isn’t at the oldest');
  await newer.click();
  await tab.waitForFunction(() => document.querySelector('.ct-recent__row')!.scrollLeft < 3);
}, { tests: history(12) }); // prettier-ignore

for (const [page, what] of [[ADDRESS, 'Recent picks'], ['/my-results', 'Test history']] as const)
  check(`${what}: both arrows show, and can be pressed, from 601px wide, and neither does on phones`, page, async (tab) => {
    await tab.locator('.ct-recent__row').waitFor();
    for (const width of [390, 600, 601, 768, 1024, 1180, 1280]) {
      await tab.setViewportSize({ width, height: 900 });
      await frames(tab);
      const arrows = await tab.evaluate(() => [...document.querySelectorAll<HTMLElement>('.ct-recent__arrow')].filter((e) => e.getClientRects().length).map((e) => {
        e.scrollIntoView({ block: 'center', behavior: 'instant' });
        const b = e.getBoundingClientRect();
        const top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        return b.left >= 0 && b.right <= document.documentElement.clientWidth && !!top && (e === top || e.contains(top));
      }));
      const want = width > 600 ? 2 : 0;
      must(arrows.length === want, `At ${width}px wide, ${arrows.length} arrows show, not ${want}`);
      must(arrows.every(Boolean), `At ${width}px wide, an arrow is off the screen or covered`);
    }
  }, { tests: history(12) }); // prettier-ignore

// ---------- Back from a major ----------
const goodBack = async (tab: Page) => {
  await tab.goBack({ waitUntil: 'networkidle' });
  await ready(tab);
  await still(tab);
  must(await tab.locator('main.browse').evaluate((m) => m.checkVisibility({ visibilityProperty: true })), 'The page is still hidden');
};
for (const [screen, viewport] of [['desktop', { width: 1280, height: 800 }], ['phone', PHONE]] as const) {
  for (const reducedMotion of MOTIONS) check(`Back from a major, ${screen}, motion ${reducedMotion}: the opened fields and the place on the page are back, twice`, ADDRESS, async (tab) => {
    for (const id of ['SCI', 'EDU']) await (screen === 'phone' ? row(tab, id) : more(tab, id)).click();
    const last = tab.locator(`#field-EDU a[href="${field('EDU').majors.at(-1)!.href}"]`);
    await last.scrollIntoViewIfNeeded();
    await frames(tab);
    const [y, list] = [await tab.evaluate(() => scrollY), await listed(tab)];
    must(y > 1000, 'It isn’t far enough down to tell');
    for (const time of ['first', 'second']) {
      await last.click();
      await tab.waitForURL('**/majors/*');
      must(!tab.url().includes('?') && !tab.url().includes('#'), `The major’s address is ${tab.url()}`);
      await goodBack(tab);
      must(pathOf(tab) === ADDRESS, `The address is ${pathOf(tab)}`);
      must(same(await listed(tab), list), 'The fields aren’t as they were');
      const now = await tab.evaluate(() => ({ y: scrollY, kept: window.history.state.browse.y as number }));
      must(near(now.y, y, 1) && near(now.kept, y, 1), `The ${time} time, it’s ${now.y}px down and keeps ${now.kept}, not ${y}`);
    }
  }, { viewport, reducedMotion, tests: history(12) }); // prettier-ignore
  check(`Back from a major, ${screen}: the search is back, for this tab only, and it’s never sent`, ADDRESS, async (tab, { requests, site }) => {
    await box(tab).fill('animals');
    const list = await listed(tab);
    await tab.locator('#field-AGR .ct-fieldgroup__major').first().click();
    await tab.waitForURL('**/majors/*');
    await goodBack(tab);
    must((await box(tab).inputValue()) === 'animals' && same(await listed(tab), list), 'The search isn’t as it was');
    must(!requests.some((r) => r.includes('animals')), 'An address the page asked for has the search in it');
    must((await tab.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length)) === 0, 'It saved something outside the tab’s history');
    // Another tab, and then the header's link in this one, start fresh
    const other = await tab.context().newPage();
    await other.goto(site + ADDRESS, { waitUntil: 'networkidle' });
    must((await box(other).inputValue()) === '', 'Another tab has the search');
    await other.close();
    await tab.goto(site + ADDRESS, { waitUntil: 'networkidle' });
    must((await box(tab).inputValue()) === '' && (await listed(tab)).length === 10, 'Opening the page again keeps the search');
  }, { viewport }); // prettier-ignore
}
check('Browse majors from the header: it starts fresh, even from Browse majors itself', ADDRESS, async (tab) => {
  const press = async () => {
    await Promise.all([tab.waitForNavigation({ waitUntil: 'networkidle' }), tab.locator('[data-header]').getByRole('link', { name: app('common.browseMajors') }).click()]);
    await ready(tab);
    await frames(tab);
    must((await box(tab).inputValue()) === '' && (await listed(tab)).every((g) => g.majors === 9) && (await listed(tab)).length === 10, 'It didn’t start fresh');
    must((await tab.evaluate(() => scrollY)) === 0, 'It isn’t at the top');
  };
  await more(tab, 'SCI').click();
  await box(tab).fill('music');
  await scrollTo(tab, 300);
  await press();
  await more(tab, 'SCI').click();
  await scrollTo(tab, 900);
  await tab.locator('#field-CMP a').first().click();
  await tab.waitForURL('**/majors/*');
  await ready(tab);
  await press();
}); // prettier-ignore
check('Browse majors, reloaded: it stays as it was', ADDRESS, async (tab) => {
  await more(tab, 'SCI').click();
  await scrollTo(tab, 700);
  await tab.waitForTimeout(400);
  await tab.reload({ waitUntil: 'networkidle' });
  await ready(tab);
  await frames(tab);
  must((await shownIn(tab, 'SCI')) === field('SCI').majors.length && near(await tab.evaluate(() => scrollY), 700, 2), 'The opened field or the place is gone');
});
check('Browse majors: just looking keeps nothing', ADDRESS, async (tab) => {
  await tab.waitForTimeout(400);
  must(!(await tab.evaluate(() => window.history.state?.browse)), 'It kept a place before the student did anything');
});

// ---------- Without scripts, on paper, and its words ----------
for (const [screen, viewport] of [['desktop', { width: 1280, height: 800 }], ['phone', PHONE]] as const)
  check(`Browse majors, JavaScript off, ${screen}: every field is open with every major, and nothing shows that can’t work`, ADDRESS, async (tab) => {
    for (const { id, majors } of all) must((await shownIn(tab, id)) === majors.length, `${id} doesn’t show every major`);
    must((await tab.locator('.ct-promo').isVisible()) && (await tab.locator('.ct-promo a').getAttribute('href')) === '/', 'The promo is hidden');
    for (const s of ['.ct-input', '.ct-jump', '.ct-fieldgroup__more', '.ct-fieldgroup button', '.browse-recent']) must(!(await tab.locator(s).locator('visible=true').count()), `${s} shows`);
  }, { viewport, javaScriptEnabled: false }); // prettier-ignore
check('Browse majors on paper: the list as it’s shown, without the header, search or feedback bar', ADDRESS, async (tab) => {
  await more(tab, 'SCI').click();
  await tab.emulateMedia({ media: 'print' });
  for (const s of ['[data-header]', '.browse-find', '.site-feedback']) must(!(await tab.locator(s).isVisible()), `${s} prints`);
  must((await shownIn(tab, 'SCI')) === field('SCI').majors.length && (await shownIn(tab, 'ARTS')) === 9, 'The list changed');
});
check('Browse majors: its title, its headings and the words of its link preview', ADDRESS, async (tab) => {
  const meta = (name: string) => tab.locator(`meta[${name}]`).getAttribute('content');
  must((await tab.title()) === J('data/pages/browse-majors.json').tabTitle, `Its title is “${await tab.title()}”`);
  must((await meta('property="og:title"')) === app('common.browseMajors') && (await meta('property="og:description"')) === say('intro', { total: majors.length, fields: 10 }), 'The link preview has other words');
  must((await tab.getByRole('heading', { level: 1 }).innerText()) === app('common.browseMajors'), 'The main heading is wrong');
  must((await tab.getByRole('heading', { level: 2 }).count()) === 11, 'The headings under it are wrong');
});
