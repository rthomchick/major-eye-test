// The header, the breadcrumb and the section menu
import { DESKTOP, PHONE, boxes, check, frames, must, near, scrollTo } from './kit.ts';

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
