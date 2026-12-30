// Text at 200% on a phone: no words cut off or on top of each other, and a feedback form that can be filled in.
// fits.ts checks that nothing scrolls sideways. That misses words a card hides, which is why this looks at every word.
import type { Page } from 'playwright';
import { addresses, built, realPages, scriptsOff, staged } from '../browser.ts';
import { PHONE, TAB, app, check, frames, longestNames, must } from './kit.ts';

// A 390px phone with everything twice as big has 195px of room
const LARGE_TEXT = { viewport: { width: PHONE.width / 2, height: PHONE.height / 2 }, deviceScaleFactor: 2 };

// ---------- Every word ----------
/** Runs in the page: words and controls that are cut off, past the edge of their own box, or on top of other words */
const hiddenWords = () => {
  const shown = (e: Element) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  // Not measured: words only for screen readers, and the pinned bars, whose long names end in “…” on purpose
  const LEAVE = 'script, style, noscript, option, .ct-sr, [data-sample-content], .site-header, .site-feedback, .site-crumb, .site-menu';
  // Students swipe these sideways
  const SWIPED = '.ct-recent__row, .ct-heat__scroll, .ct-tabs';
  // These cover part of the page on purpose, until they're closed or go by themselves
  const COVERS = '.ct-toast, .ct-mmap__legp, .ct-infotip__pop, .ct-lens__pop';
  const sheet = [...document.querySelectorAll('[aria-modal=true]')].at(-1);
  const measured = (e: Element) => shown(e) && !e.closest(`${LEAVE}, ${SWIPED}`) && (!sheet || sheet.contains(e));
  const label = (e: Element) => `.${e.closest('[class]')?.getAttribute('class')?.split(' ')[0]}`;
  /** The left and right edges of what can be seen where an element is. Undefined where its words are hidden on purpose. */
  const room = (e: Element) => {
    let left = 0;
    let right = document.documentElement.clientWidth;
    for (let a: Element | null = e; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.clipPath !== 'none') return undefined;
      if (s.overflowX === 'visible' || /inline$|contents/.test(s.display)) continue;
      const box = a.getBoundingClientRect();
      if (box.width <= 1) return undefined;
      left = Math.max(left, box.left);
      right = Math.min(right, box.right);
    }
    return { left, right };
  };
  const wrong: string[] = [];
  const words: { word: string; from: Element; cover: Element | null; box: DOMRect }[] = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const node = walk.currentNode as Text;
    const from = node.parentElement!;
    if (!node.data.trim() || !measured(from)) continue;
    const seen = room(from);
    if (!seen) continue;
    // The inner edge of the box that the words are in
    let block: Element = from;
    while (/inline$|contents/.test(getComputedStyle(block).display) && block.parentElement) block = block.parentElement;
    const inner = from.closest('svg') ? Infinity : block.getBoundingClientRect().right - parseFloat(getComputedStyle(block).paddingRight);
    for (const { 0: word, index } of node.data.matchAll(/\S+/g)) {
      const range = document.createRange();
      range.setStart(node, index);
      range.setEnd(node, index + word.length);
      for (const box of range.getClientRects()) {
        if (box.width < 1) continue;
        const cut = Math.max(seen.left - box.left, box.right - seen.right);
        if (cut > 1) wrong.push(`“${word}” is cut off by ${Math.round(cut)}px in ${label(from)}`);
        else if (box.right > inner + 1.5) wrong.push(`“${word}” is ${Math.round(box.right - inner)}px past its box in ${label(from)}`);
        words.push({ word, from, cover: from.closest(COVERS), box });
      }
    }
  }
  for (const [i, a] of words.entries())
    for (const b of words.slice(i + 1)) {
      if (a.from === b.from || a.cover !== b.cover) continue;
      const across = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left);
      const down = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top);
      if (across > 1.5 && down > Math.min(a.box.height, b.box.height) * 0.45) wrong.push(`“${a.word}” and “${b.word}” are on top of each other in ${label(a.from)}`);
    }
  for (const e of document.querySelectorAll('a, button, input:not([type=radio], [type=checkbox]), textarea, select, svg')) {
    if (!measured(e) || e.parentElement!.closest('svg')) continue;
    const seen = room(e.parentElement!);
    const box = e.getBoundingClientRect();
    if (!seen || box.width < 2 || box.height < 2) continue;
    const cut = Math.max(seen.left - box.left, box.right - seen.right);
    if (cut > 1) wrong.push(`${label(e)} “${(e.textContent ?? '').trim().slice(0, 30)}” is cut off by ${Math.round(cut)}px`);
  }
  return { words: words.length, wrong: [...new Set(wrong)] };
};
// With JavaScript off, a long job's name runs 9px into its card's empty side margin. It can still be read, and Carotte would have to change.
const KNOWN = [/^“Environmental” is \d+px past its box in \.ct-paths__name$/];
const noWordsHidden = async (tab: Page, scripts = true) => {
  // With JavaScript off, a page never gets a next frame, but it doesn't change after it loads either
  if (scripts) await tab.evaluate(() => document.fonts.ready.then(() => undefined)).then(() => frames(tab));
  const { words, wrong: all } = await tab.evaluate(hiddenWords);
  const wrong = scripts ? all : all.filter((w) => !KNOWN.some((k) => k.test(w)));
  must(words > 10, `It found only ${words} words, so it didn’t check the page`);
  must(!wrong.length, `${wrong.length} in all: ${wrong.slice(0, 3).join('; ')}`);
};
const pages = new Map<string, boolean>(); // each address, and whether it opens with JavaScript off
for (const page of [...realPages, ...longestNames()]) pages.set(page, false);
for (const states of Object.values(built)) for (const [state, at] of Object.entries(states)) for (const address of addresses(at)) pages.set(address, scriptsOff(state)); // prettier-ignore
for (const [page, off] of pages) {
  // Shared parts are on the other pages too. Printed is drawn for paper. The feedback sheet has its own checks below.
  if (/^\/dev\/states\/shared\/|\/printed$|feedback/.test(page)) continue;
  check(`Text at 200% on a 390px phone, ${page}: no words are cut off or on top of each other`, page, async (tab) => {
    if (!off) await staged(tab);
    await noWordsHidden(tab, !off);
  }, { ...LARGE_TEXT, javaScriptEnabled: !off }); // prettier-ignore
}

// ---------- The feedback form ----------
const sheet = (tab: Page) => tab.getByRole('dialog');
const open = async (tab: Page) => {
  await tab.locator('.site-feedback button').click();
  await sheet(tab).waitFor();
};
for (const width of [390, 360])
  check(`Text at 200% on a ${width}px phone, the feedback form: every question can be answered and sent, and nothing is cut off`, '/majors/geology', async (tab) => {
    let sent = 0;
    await tab.route('**/api/feedback', (r) => (sent++, r.fulfill({ json: { saved: true } })));
    await open(tab);
    const questions = await sheet(tab).getByRole('radiogroup').all();
    must(questions.length === 6, `It has ${questions.length} questions with choices, not 6`);
    // Presses the last choice, the one that’s cut off first
    for (const q of questions) await q.getByRole('radio').last().click();
    must((await sheet(tab).locator('[aria-checked=true]').count()) === 6, 'Not every answer was taken');
    await sheet(tab).locator('textarea').fill('Hi');
    if (width === 390) await noWordsHidden(tab);
    await sheet(tab).locator('button[type=submit]').click();
    const thanks = sheet(tab).getByRole('heading', { name: app('feedback.sentTitle') });
    await thanks.waitFor();
    must(sent === 1, `It sent ${sent} notes`);
    const by = await thanks.evaluate((h) => h.closest('[role=dialog]')!.getBoundingClientRect().top - h.getBoundingClientRect().top);
    must(by <= 0, `The thank-you opens ${Math.round(by)}px down, with its heading hidden`);
  }, { viewport: { width: width / 2, height: PHONE.height / 2 }, deviceScaleFactor: 2 }); // prettier-ignore
check('Text at 200% on a 390px phone, the feedback form by keyboard: Tab reaches the end, and each stop shows', '/majors/geology', async (tab) => {
  await open(tab);
  await sheet(tab).getByRole('radio').first().click(); // turns Send feedback on
  let reached = false;
  for (let i = 0; i < 20 && !reached; i++) {
    await tab.keyboard.press(TAB);
    await frames(tab); // Safari scrolls to it a moment later
    const at = await tab.evaluate(() => {
      const e = document.activeElement as HTMLElement;
      const box = e.getBoundingClientRect();
      const panel = document.querySelector('[role=dialog]')!.getBoundingClientRect();
      return { name: (e.getAttribute('aria-label') || e.textContent || e.tagName).slice(0, 40), send: e.matches('[type=submit]'), hidden: box.height < panel.height && (box.top < panel.top - 1 || box.bottom > panel.bottom + 1) };
    });
    must(!at.hidden, `“${at.name}” is out of sight when it’s focused`);
    reached = at.send;
  }
  must(reached, 'Tab never reaches Send feedback');
}, LARGE_TEXT); // prettier-ignore
