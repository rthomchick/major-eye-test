// Tests “npm run check-links” with a made-up website on this computer. It never opens a real site.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { findLinks, openAll, reportOf, verdict } from '../scripts/link-rules.ts';
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'met-links-'));
process.on('exit', () => fs.rmSync(T, { recursive: true, force: true }));
let good = 0,
  n = 0;
const is = (what, ok, saw = '') => {
  n++;
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Links    ', what, ok ? '' : JSON.stringify(saw)?.slice(0, 700));
};

// ---------- What each answer means ----------
const status = (code, headers = {}, more = {}) => ({ status: code, headers: new Headers(headers), from: 'https://a.test/page', to: 'https://a.test/page', ...more });
const kind = (o, link) => verdict(o, link).kind;
is('a page that opens works', kind(status(200)) === 'works', verdict(status(200)));
for (const code of [404, 410]) is(`${code}: broken`, kind(status(code)) === 'broken', verdict(status(code)));
is('a site that doesn’t exist: broken', kind({ error: 'ENOTFOUND' }) === 'broken', verdict({ error: 'ENOTFOUND' }));
for (const e of ['CERT_HAS_EXPIRED', 'ERR_TLS_CERT_ALTNAME_INVALID'])
  is(`${e}: broken, because a browser shows a security warning`, kind({ error: e }) === 'broken' && /security warning/.test(verdict({ error: e }).why), verdict({ error: e }));
for (const code of [400, 401, 403, 405, 406, 429, 451, 999]) is(`${code}: the site turns scripts away, so it isn’t called broken`, kind(status(code)) === 'blocked', verdict(status(code)));
is('a “prove you’re human” page isn’t called broken, or working', kind(status(503, { 'cf-mitigated': 'challenge' })) === 'blocked' && kind(status(202, { 'x-amzn-waf-action': 'challenge' })) === 'blocked', verdict(status(202, { 'x-amzn-waf-action': 'challenge' })));
for (const e of ['UNABLE_TO_VERIFY_LEAF_SIGNATURE', 'HPE_INVALID_HEADER_TOKEN', 'TOO_MANY_REDIRECTS']) is(`${e}: a browser may still open it`, kind({ error: e }) === 'blocked', verdict({ error: e }));
for (const code of [500, 502, 503, 504]) is(`${code}: no answer for now`, kind(status(code)) === 'silent', verdict(status(code)));
for (const e of ['TIMEOUT', 'ECONNREFUSED', 'ECONNRESET', 'EAI_AGAIN', 'SOMETHING_NEW']) is(`${e}: no answer for now`, kind({ error: e }) === 'silent', verdict({ error: e }));
is('a slow connection is called slow, not a code', /took too long/.test(verdict({ error: 'UND_ERR_CONNECT_TIMEOUT' }).why), verdict({ error: 'UND_ERR_CONNECT_TIMEOUT' }));
const home = { to: 'https://www.a.test/' };
is('a page that now goes to the front page: broken', kind(status(200, {}, home)) === 'broken' && /front page/.test(verdict(status(200, {}, home)).why), verdict(status(200, {}, home)));
is('but not for a website’s own address', kind(status(200, {}, home), { website: true }) === 'works', verdict(status(200, {}, home), { website: true }));
is('and a page that moved to another page works', kind(status(200, {}, { to: 'https://a.test/new-page' })) === 'works');

// ---------- Which links ----------
const data = path.join(T, 'data');
fs.cpSync('fixtures', data, { recursive: true });
const read = (f) => JSON.parse(fs.readFileSync(path.join(data, f), 'utf8'));
const change = (f, fn) => {
  const o = read(f);
  fs.writeFileSync(path.join(data, f), JSON.stringify(fn(o) ?? o));
};
for (const f of ['components.json', 'histories', 'feedback.json', 'long-guide.json', 'research']) fs.rmSync(path.join(data, f), { recursive: true, force: true });
const { colleges } = read('figures/colleges.json');
const [first, replaced, closed, shut] = colleges.filter((c) => c.stillOpen && c.website);
change('college-websites.json', () => [{ id: replaced.id, name: replaced.name, website: 'https://right.example.edu/', sources: ['https://why.example.org/a'] }]);
change('closed-colleges.json', () => [{ id: closed.id, name: closed.name, closed: '2026-05', sources: ['https://news.example.org/closed'] }]);
change('figures/colleges.json', (o) => void Object.assign(o.colleges.find((c) => c.id === shut.id), { stillOpen: false, website: 'https://shut.example.edu' }));
const own = { [first.id]: 'https://first.example.edu', [replaced.id]: 'https://wrong.example.edu', [closed.id]: 'https://closed.example.edu' };
change('figures/colleges.json', (o) => o.colleges.forEach((c) => own[c.id] && (c.website = own[c.id])));
// A source that only one job's figures use, with an address for scripts
change('figures/sources.json', (l) => void l.push({ ...l[0], id: 'only-pay', link: 'https://pay.example.org/table', apiAddress: 'https://api.example.org/v1' }));
change('figures/jobs.json', (l) => void (l.find((f) => f.id === 'hydrologist').sources.pay = 'only-pay'));
const found = findLinks(data);
const has = (u) => found.links.find((l) => l.url === u);
const written = new Set();
// The data service's own address is for scripts. It isn't a page.
const walk = (o) => (typeof o === 'string' ? /^https?:\/\/\S+$/.test(o) && written.add(o) : o && typeof o === 'object' && Object.entries(o).forEach(([k, v]) => k !== 'apiAddress' && walk(v)));
for (const f of fs.readdirSync(data, { recursive: true }).filter((f) => f.endsWith('.json'))) walk(read(f));
const absent = [...written].filter((u) => !has(u));
is('every link in every file is on the list, once', written.size > 20 && found.links.length === new Set(found.links.map((l) => l.url)).size && absent.every((u) => /wrong|closed|shut|\.edu/.test(u)), absent);
is('a college’s address that the site doesn’t use is left out, and counted', !has('https://wrong.example.edu') && !has('https://closed.example.edu') && !has('https://shut.example.edu') && found.unused >= 3, found.unused);
is('the right address and its source are on the list', has('https://right.example.edu/') && has('https://why.example.org/a') && has('https://news.example.org/closed'));
is('an address for scripts is left out, and the page beside it isn’t', !has('https://api.example.org/v1') && !!has('https://pay.example.org/table'));
is('each link says which file and record it’s in', has('https://first.example.edu')?.places.join() === `figures/colleges.json: ${first.name}`, has('https://first.example.edu'));
is('and whether it’s a website’s own address', has('https://first.example.edu')?.website === true && !has('https://why.example.org/a')?.website);
change('sources/example-survey.json', (s) => void (s.link = 'https://example.org/only-in-a-job-or-guide'));
const some = findLinks(data, 'geology').links.map((l) => l.url);
const linkOf = (s) => (fs.existsSync(path.join(data, `sources/${s}.json`)) ? read(`sources/${s}.json`) : read('figures/sources.json').find((x) => x.id === s)).link;
const inGuide = new Set();
const sourcesIn = (o) => o && typeof o === 'object' && Object.entries(o).forEach(([k, v]) => (k === 'source' ? inGuide.add(v) : sourcesIn(v)));
const geology = read('guides/geology.json');
[geology, ...geology.careers.jobs.map((j) => read(`jobs/${j.job}.json`)), read('quotes.json').find((q) => q.id === 'major-geology')].forEach(sourcesIn);
is('one guide: every source in the guide, its jobs and its quote', inGuide.size > 3 && [...inGuide].every((s) => some.includes(linkOf(s))), [...inGuide].filter((s) => !some.includes(linkOf(s))));
is('its jobs’ figures, its photo and its video too', some.includes('https://pay.example.org/table') && some.includes(read('photos.json').find((p) => p.subject === 'major-geology').page) && some.includes(geology.whatItsLike.video.link), some);
is('and no colleges', !some.includes('https://first.example.edu') && some.length < found.links.length / 2, some.length);
is('a guide that doesn’t exist gives no list', findLinks(data, 'biology') === undefined);
fs.writeFileSync(path.join(data, 'quotes.json'), '[{');
is('a file that can’t be read is named, and the rest still get checked', findLinks(data).unread?.join() === 'quotes.json' && findLinks(data).links.length > 20, findLinks(data).unread);

// ---------- Opening them, on a made-up website ----------
const visits = [];
let now = 0,
  most = 0,
  flaky = 0;
const site = async () => {
  let here = 0;
  const server = http.createServer((q, r) => {
    here++, now++;
    most = Math.max(most, now);
    visits.push({ port: server.address().port, url: q.url, at: Date.now(), together: here, agent: q.headers['user-agent'], method: q.method, headers: q.headers });
    const end = (code, headers) => setTimeout(() => (here--, now--, r.writeHead(code, headers), r.end('Hello')), 20);
    if (q.url === '/gone') end(404);
    else if (q.url === '/no-scripts') end(403);
    else if (q.url === '/moved') end(301, { location: '/new' });
    else if (q.url === '/lost') end(302, { location: '/' });
    else if (q.url === '/loop') end(302, { location: '/loop' });
    // Many sites hand out a cookie, and want it back before they show the page
    else if (q.url === '/cookie') q.headers.cookie === 'seen=yes; lang=en' ? end(200) : end(302, { location: '/cookie-set' });
    else if (q.url === '/cookie-set') end(q.headers.cookie ? 404 : 302, { location: '/cookie', 'set-cookie': ['seen=yes; path=/; HttpOnly', 'lang=en'] });
    else if (q.url === '/cookie-away') end(302, { location: `http://127.0.0.1:${servers[1].address().port}/from-away`, 'set-cookie': 'private=1' });
    else if (q.url === '/flaky') end(flaky++ ? 200 : 503);
    else if (q.url === '/down') end(503);
    else if (q.url === '/slow') here--, now--; // never answers
    else end(200);
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return server;
};
const servers = await Promise.all(Array.from({ length: 6 }, site));
const at = (i, p) => `http://127.0.0.1:${servers[i].address().port}${p}`;
{
  const { results } = await openAll(['/cookie', '/cookie-away', '/cookie'].map((p, i) => ({ url: at(0, p) + (i === 2 ? '#again' : ''), places: [] })), { pause: 0, again: 0 });
  is('a site that wants its cookie back gets it, so its page isn’t called broken', results[0].kind === 'works', results[0]);
  is('no other site gets that cookie', results[1].kind === 'works' && !visits.find((v) => v.url === '/from-away').headers.cookie, visits);
  is('and it’s gone by the next visit', visits.filter((v) => v.url === '/cookie').map((v) => !!v.headers.cookie).join() === 'false,true,false,true', visits.map((v) => [v.url, v.headers.cookie]));
  visits.length = 0;
}
const quick = { pause: 120, patience: 1500, atOnce: 3, again: 0 };
const links = ['/ok', '/gone', '/no-scripts', '/moved', '/lost', '/loop', '/flaky', '/down', '/slow'].map((p) => ({ url: at(0, p), places: ['a.json: ' + p] }));
for (let i = 1; i < 6; i++) links.push(...['/1', '/2'].map((p) => ({ url: at(i, p), places: ['b.json'] })));
const { results } = await openAll(links, quick);
const got = (p) => results.find((r) => r.url === at(0, p))?.kind;
is('real answers get sorted the same way', ['works', 'broken', 'blocked', 'works', 'broken', 'blocked', 'works', 'silent', 'silent'].join() === ['/ok', '/gone', '/no-scripts', '/moved', '/lost', '/loop', '/flaky', '/down', '/slow'].map(got).join(), results.slice(0, 9));
is('every link gets a result', results.length === links.length, results.length);
const times = (p) => visits.filter((v) => v.port === servers[0].address().port && v.url === p).length;
is('no answer gets one more try, and nothing else does', times('/flaky') === 2 && times('/down') === 2 && times('/slow') === 2 && times('/ok') === 1 && times('/gone') === 1 && times('/no-scripts') === 1, visits.map((v) => v.url));
is('one page at a time on each site', visits.every((v) => v.together === 1), Math.max(...visits.map((v) => v.together)));
const gaps = servers.slice(1).map((s) => visits.filter((v) => v.port === s.address().port).map((v) => v.at)).map(([a, b]) => b - a);
is('with a pause between them', gaps.every((g) => g >= 115), gaps);
is('and only a few sites at once', most > 1 && most <= 3, most);
is('it says it’s a link checker, and gives no name, project or address', visits.every((v) => /link-check/i.test(v.agent) && !/major|eye|richard|rick|thomchick|@|https?:/i.test(v.agent) && !v.headers.cookie && !v.headers.referer && !v.headers.from), visits[0]);

let together = 0,
  worst = 0;
const slowly = async () => ((worst = Math.max(worst, ++together)), await new Promise((done) => setTimeout(done, 30)), together--, status(200));
await openAll(['https://www.a.test/1', 'https://a.test/2', 'https://www.a.test/3'].map((url) => ({ url, places: [] })), { ...quick, pause: 0, open: slowly });
is('an address with www and one without are the same site', worst === 1, worst);

// ---------- When this computer goes offline ----------
const list = ['a', 'b', 'c', 'd'].map((x) => ({ url: `https://${x}.test/x`, places: ['c.json'] }));
let calls = 0;
const dropsAfter = (k) => async () => (++calls > k ? { error: 'ENOTFOUND' } : status(200));
const offline = await openAll(list, { ...quick, pause: 0, atOnce: 1, open: dropsAfter(0) });
is('offline from the start: calls nothing broken', offline.online === false && offline.results.every((r) => r.kind !== 'broken'), offline);
calls = 0;
const dropped = await openAll(list, { ...quick, pause: 0, atOnce: 1, open: dropsAfter(2) });
is('offline halfway: calls nothing broken', dropped.online === false && dropped.results.every((r) => r.kind !== 'broken') && dropped.results.filter((r) => r.kind === 'works').length === 2, dropped);
const oneGone = await openAll(list, { ...quick, pause: 0, atOnce: 1, open: async (u) => (u.includes('//b.') ? { error: 'ENOTFOUND' } : status(200)) });
is('online, with one site that doesn’t exist: only that one is broken', oneGone.online === true && oneGone.results.filter((r) => r.kind === 'broken').length === 1, oneGone);

// ---------- What it says ----------
const says = reportOf(results, { unused: 4, online: true }).join('\n');
const order = ['NO ANSWER (2)', 'OPEN THESE YOURSELF (2)', 'BROKEN (2)'].map((t) => says.indexOf(t));
is('three lists, with the broken ones last, where you’ll see them', order.every((x) => x >= 0) && order.join() === [...order].sort((a, b) => a - b).join(), says);
is('each broken link has its address, its reason and its place', says.includes(`${at(0, '/gone')}`) && /404/.test(says) && says.includes('a.json: /gone'), says);
is('it counts what works and what it left out', /15 work/.test(says) === (results.filter((r) => r.kind === 'works').length === 15) && says.includes(`${results.filter((r) => r.kind === 'works').length} work`) && /4 college addresses/.test(says), says);
is('nothing broken: it says so', /BROKEN \(0\)|No broken links/.test(reportOf(oneGone.results.filter((r) => r.kind === 'works'), { unused: 0, online: true }).join('\n')));
is('offline: it says that first', /^This computer (is|went) offline/.test(reportOf(dropped.results, { unused: 0, online: false }).join('\n')), reportOf(dropped.results, { online: false }));

// ---------- The command ----------
const small = path.join(T, 'small');
fs.mkdirSync(path.join(small, 'sources'), { recursive: true });
for (const p of ['/ok', '/gone', '/no-scripts']) fs.writeFileSync(path.join(small, `sources/s${p.slice(1)}.json`), JSON.stringify({ title: 'Trial', organization: `Trial ${p}`, link: at(3, p) }));
const before = fs.readdirSync(small, { recursive: true }).map((f) => fs.statSync(path.join(small, f)).mtimeMs + f).join();
const command = (...args) =>
  new Promise((done) => {
    const p = spawn('node', ['scripts/check-links.ts', ...args]);
    let out = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (out += d));
    p.on('close', (code) => done({ code, out }));
  });
const [run, wrong] = await Promise.all([command('--data', small), command('--data', data, '--guide', 'biology')]);
is('a broken link only warns: the command still ends well', run.code === 0 && /BROKEN \(1\)/.test(run.out) && /sources\/sgone\.json: Trial \/gone/.test(run.out), run);
is('and no file changes', before === fs.readdirSync(small, { recursive: true }).map((f) => fs.statSync(path.join(small, f)).mtimeMs + f).join());
is('a guide that doesn’t exist: it says so, and opens nothing', wrong.code === 1 && /no guide called “biology”/.test(wrong.out), wrong);

servers.forEach((s) => (s.closeAllConnections(), s.close()));
console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
