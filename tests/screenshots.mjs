// Tests which screenshots are taken, and which picture each one goes beside.
import fs from 'node:fs';
import { readStates } from '../apps/web/src/dev/states.js';
import { WHOLE, imagesIn, plan, slug } from '../scripts/plan-screenshots.ts';
let good = 0,
  n = 0;
const is = (what, ok, saw = '') => {
  n++;
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Pictures ', what, ok ? '' : JSON.stringify(saw));
};
const pages = readStates(fs.readFileSync('docs/state-checks.md', 'utf8'));
const all = pages.flatMap((p) => p.states.flatMap((s) => imagesIn(s.image)));
const missing = all.filter((i) => !fs.existsSync(`design/${i.name}-${i.screen}.png`));
is(`all ${all.length} pictures the document names are in design/`, all.length > 100 && !missing.length, missing);
const everything = Object.fromEntries(pages.map((p) => [p.page, Object.fromEntries(p.states.map((s) => [s.name, '/x']))]));
const size = (f) => (f.startsWith('design/') ? [1280, 4705] : undefined);
const shots = plan(pages, everything, size);
is('every state gets a desktop and a phone screenshot', pages.every((p) => p.states.every((s) => ['desktop', 'phone'].every((x) => shots.some((t) => t.page === p.page && t.state === s.name && t.screen === x)))));
is('no two screenshots share a file', new Set(shots.map((s) => s.file)).size === shots.length);
is('a state that isn’t built gets none', plan(pages, {}, size).length === 0);
const one = (page, state, sizeOf = size) => plan(pages, { [page]: { [state]: '/x' } }, sizeOf);
let s = one('Home', 'First visit');
is('a drawn state goes beside its image, at its size', s[0].beside === 'design/home/first-visit-desktop.png' && s[0].width === 1280 && s[0].height === 4705 && s[1].beside === 'design/home/first-visit-phone.png', s);
const undrawn = pages.flatMap((p) => p.states.filter((t) => t.check === 'First screenshots' && !t.image).map((t) => [p.page, t.name]))[0];
s = one(...undrawn);
is('a state with no picture is alone, and shows the whole page', s.length === 2 && !s[0].beside && s[0].width === 1280 && s[0].height === WHOLE && s[1].width === 390, s);
const approved = `approved-screenshots/${slug(undrawn[0])}/${slug(undrawn[1])}-phone.png`;
s = one(...undrawn, (f) => (f === approved ? [390, 900] : undefined));
is('an approved screenshot goes beside its state', s[1].beside === approved && s[1].height === 900 && !s[0].beside, s);
s = plan(pages, { 'Shared parts': { 'Menu open': { 'global-navigation/header-menu-open-my-results': '/mine', 'global-navigation/header-menu-open-take-the-test': '/test' } } }, size);
is('a state with several images can open each at its own address', s.find((t) => t.beside?.includes('my-results')).href === '/mine' && s.find((t) => t.beside?.includes('take-the-test')).href === '/test', s);
const ways = (sizeOf) => plan(pages, { Major: { 'College list': { loading: '/a', failed: '/b' } } }, sizeOf);
s = ways(size);
is('a state with no picture that looks different in several ways gets a picture of each', s.length === 4 && s[0].href === '/a' && s[1].href === '/b' && s[0].file === 'major/college-list-loading-desktop', s);
s = ways((f) => (f === 'approved-screenshots/major/college-list-failed-phone.png' ? [390, 900] : undefined));
is('and each is approved by itself', s.filter((t) => t.beside).length === 1 && s.find((t) => t.beside).href === '/b' && s.find((t) => t.beside).screen === 'phone', s);
let said = '';
try {
  one('Home', 'First visit', () => undefined);
} catch (e) {
  said = e.message;
}
is('a picture that doesn’t exist is refused', /names design\/home\/first-visit-desktop.png, which doesn’t exist/.test(said), said);
console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
