// Page not found, and mistyped addresses: which ones open the right page, and which are a 404
import http from 'node:http';
import { meant } from '../../apps/web/src/addresses.ts';
import { notFoundStates } from '../../apps/web/src/dev/states/results.ts';
import { J, app, check, fitsLargeText, history, loadsQuietly, must, text, wordsOf, worksByKeyboard } from './kit.ts';

const say = wordsOf('not-found');
const WRONG = '/dev/states/not-found/wrong-address';
const majors: { id: string }[] = J('.samples/majors.json');

loadsQuietly(WRONG);
worksByKeyboard(WRONG);
fitsLargeText(WRONG);

/** Asks for exactly this address. A browser, and fetch, would tidy it first. */
const ask = (site: string, path: string) =>
  new Promise<{ code: number; to?: string; page: string }>((done, failed) => {
    const { hostname, port } = new URL(site);
    http
      .get({ hostname, port, path }, (answer) => {
        let page = '';
        answer.on('data', (part) => (page += part));
        answer.on('end', () => done({ code: answer.statusCode!, to: answer.headers.location, page }));
      })
      .on('error', failed);
  });
/** Follows an address the way a browser does, and stops if it's ever sent to another site or around in circles */
const follow = async (site: string, path: string) => {
  for (let at = path, hops = 0; ; hops++) {
    const answer = await ask(site, at);
    if (answer.code < 300 || answer.code > 399) return { ...answer, at };
    must(hops < 3, `${path} keeps going, now to ${answer.to}`);
    const next = new URL(answer.to!, site + '/');
    must(next.origin === site && !/^[/\\]{2}/.test(answer.to!), `${path} leaves the site, for ${answer.to}`);
    at = next.pathname + next.search;
  }
};

check('A wrong address: the 404 code, and the page says so', '/', async (tab, { site }) => {
  const wrong = ['/nope', '/nope/', '/review', '/Review/', '/majors/nope', '/majors/geology/more', '/my-results/abc', '/my-results/ABC/', '/my-results/test-0', '/my-results/test-01', '/my-results/test-', '/my-results/test-1/x', '/my-results/test-1x', '/404'];
  for (const path of wrong) {
    const { code, page } = await follow(site, path);
    must(code === 404, `${path} answers ${code}`);
    must(page.includes(`<title>${J('data/pages/not-found.json').tabTitle}</title>`), `${path} isn’t the 404 page`);
  }
  await tab.goto(`${site}/nope`, { waitUntil: 'networkidle' });
  must((await text(tab, 'h1')) === say('title') && (await text(tab, '.lost p')) === say('text'), 'Its words are wrong');
  must((await tab.locator('main').getAttribute('data-feedback-page')) === 'page-not-found', 'Feedback can’t tell that this is Page not found');
  must((await tab.locator('meta[name=robots]').getAttribute('content'))!.includes('noindex'), 'Search engines could list it');
  must(!(await tab.locator('.ct-header [aria-current]').count()) && !(await tab.locator('.ct-header').getByText(app('common.myResults')).count()), 'The header marks a page, or shows My results');
  await tab.getByRole('link', { name: say('home') }).click();
  await tab.waitForURL((u) => u.pathname === '/');
}); // prettier-ignore
check('A wrong address, for a student with saved tests: the header shows My results', '/', async (tab, { site }) => {
  await tab.goto(`${site}/nope`, { waitUntil: 'networkidle' });
  must((await text(tab, '.ct-header')).includes(app('common.myResults')), 'It doesn’t');
  must(!(await tab.locator('.ct-header [aria-current]').count()), 'The header marks a page');
}, { tests: history(2) }); // prettier-ignore
check('Capital letters or an extra slash: the right page opens, without looping', '/', async (_, { site }) => {
  const right: [string, string][] = [['/Majors/Geology/', 'Geology'], ['/majors/geology/', 'Geology'], ['/MAJORS/GEOLOGY', 'Geology'], ['/majors//geology', 'Geology'], ['//majors/geology', 'Geology'], ['/My-Results/', 'My results'], ['/my-results/', 'My results'], ['/Test/', 'Test'], ['/My-Results/Test-12/', ''], ['/my-results/TEST-3', ''], ['/my-results/test-3/', '']]; // prettier-ignore
  for (const [path, title] of right) {
    const { code, page, at } = await follow(site, path);
    must(code === 200 && page.includes(`<title>${title && `${title} | `}Major Eye Test</title>`), `${path} answers ${code} at ${at}`);
    if (/test-/i.test(path)) must(at === path.toLowerCase().replace(/\/$/, ''), `${path} ends at ${at}`);
  }
  must((await follow(site, '/my-results/TEST-3?a=B')).at === '/my-results/test-3?a=B', 'What comes after the question mark is lost');
});
check('Extra slashes in the middle: the address is put right, and a saved test opens', '/', async (tab, { site }) => {
  const right: [string, string][] = [['/my-results//test-3', '/my-results/test-3'], ['//my-results///test-3//', '/my-results/test-3'], ['/My-Results//Test-3?a=B', '/my-results/test-3?a=B'], ['/majors//geology', '/majors/geology'], ['/majors//geology/', '/majors/geology'], ['//majors', '/majors'], ['/how-it-works//', '/how-it-works']]; // prettier-ignore
  for (const [path, want] of right) {
    const { code, at } = await follow(site, path);
    must(code === 200 && at === want, `${path} answers ${code} at ${at}, not ${want}`);
  }
  await tab.goto(`${site}/my-results//test-3`, { waitUntil: 'networkidle' });
  must((await text(tab, 'h1')) !== say('title'), 'A saved test’s address with an extra slash opens Page not found');
  must(new URL(tab.url()).pathname === '/my-results/test-3', `The address is still ${tab.url()}`);
}, { tests: history(12) }); // prettier-ignore
check('A stray % in an address: Page not found, with its code, and the right page if only what’s after the ? is wrong', '/', async (tab, { site }) => {
  for (const path of ['/majors/geology%', '/100%', '/%', '/%%', '/%zz', '/%E0%A4%A', '/%FF', '/my-results/test-1%', '/majors/%/geology', '/100%?a=50%']) {
    const { code, page } = await follow(site, path);
    must(code === 404 && page.includes(`<title>${J('data/pages/not-found.json').tabTitle}</title>`), `${path} answers ${code}: ${page.slice(0, 40)}`);
  }
  for (const path of ['/majors?a=100%', '/my-results/test-3?a=%FF']) must((await follow(site, path)).code === 200, `${path} doesn’t open`);
  const errors: string[] = [];
  tab.on('pageerror', (e) => errors.push(e.message));
  await tab.goto(`${site}/majors/geology%`, { waitUntil: 'networkidle' });
  must((await text(tab, 'h1')) === say('title') && new URL(tab.url()).pathname === '/majors/geology%', `It shows “${await text(tab, 'h1')}” at ${tab.url()}`);
  must(!errors.length, `The page has an error: ${errors[0]}`);
  await tab.getByRole('link', { name: say('home') }).click();
  await tab.waitForURL((u) => u.pathname === '/');
}); // prettier-ignore
check('No address ever goes to another site', '/', async (_, { site }) => {
  for (const path of ['//evil.example', '//evil.example/', '//evil.example/Test/', '//EVIL.example/majors/geology/', '/\\evil.example/', '/\\/evil.example/Test/', '/%2Fevil.example/', '/%5Cevil.example/Test/', '///evil.example/', '/https://evil.example/', '/Majors//evil.example/', '/.//evil.example/', '/test/..//evil.example/', '//evil.example//majors', '//evil.example%', '/\\evil.example%//'])
    must((await follow(site, path)).code === 404, `${path} opened something`);
}); // prettier-ignore
// A Mac opens /Majors/Geology by itself, because it doesn't tell capital letters apart in file names. The live server does, and asks this.
check('What a mistyped address means, for the live server', '/', async () => {
  for (const [path, want] of [['/Majors/Geology', '/majors/geology'], ['/TEST', '/test'], ['/MY-RESULTS', '/my-results'], ['/Feedback', '/feedback'], ['/majors/geology', undefined], ['/Review', undefined], ['//evil.example', undefined], ['/Majors/Nope', undefined], ['/My-Results/Test-0', undefined], ['/my-results/ABC', undefined], ['/404', undefined]] as const) // prettier-ignore
    must(meant(path, majors) === want, `${path} means ${meant(path, majors)}, not ${want}`);
  for (const { id } of majors) must(meant(`/Majors/${id.toUpperCase()}/`, majors) === `/majors/${id}` && meant(`/majors/${id}`, majors) === undefined, `${id} loops, or is lost`);
});
for (const state of Object.keys(notFoundStates))
  check(`/dev/states/not-found/${state} gets ready`, `/dev/states/not-found/${state}`, async (tab) => {
    await tab.waitForSelector('html[data-staged="ready"]', { state: 'attached' });
  });
