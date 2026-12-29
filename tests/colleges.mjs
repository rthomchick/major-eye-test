// Tests the script that gets the college data, with a stand-in for the government's service. Also holds the real data to the spec's table.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { deflateRawSync } from 'node:zlib';
import { SIX, website } from '../scripts/college-data.ts';
import { collegesFor } from '../apps/web/src/major/view.ts';
import { placeOnMap } from '../apps/web/src/major/place-on-map.ts';
import us from '../packages/carotte/components/us-map.mjs';

let good = 0,
  n = 0;
const is = (what, ok, saw = '') => {
  n++;
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Colleges ', what, ok ? '' : typeof saw === 'string' ? saw : JSON.stringify(saw));
};
const same = (what, saw, want) => is(what, JSON.stringify(saw) === JSON.stringify(want), saw);
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'met-colleges-'));
process.on('exit', () => fs.rmSync(T, { recursive: true, force: true }));

// ---------- Made-up answers that still give the six majors' real totals ----------
const majors = J('data/majors.json');
const number = (code) => Number(code.replace('.', ''));
const FIRST = 900001; // made-up college IDs start here
function answers() {
  const rows = { 2023: [], 2018: [] };
  const add = (year, unitid, code, awards_6digit) => rows[year].push({ year, unitid, cipcode_6digit: number(code), awards_6digit });
  for (const m of majors) {
    if (m.federalCodes === 'none' || ['motorsport-engineering', 'wildland-fire-management'].includes(m.id)) continue;
    const { codes2020, codes2010 } = m.federalCodes;
    const { colleges, now, before } = SIX[m.id] ?? { colleges: 1, now: 200, before: 200 };
    for (let i = 0; i < colleges; i++) {
      const already = rows[2023].some((r) => r.cipcode_6digit === number(codes2020[0]) && r.unitid === FIRST + i);
      if (!already) add(2023, FIRST + i, codes2020[0], i ? 1 : now - colleges + 1);
    }
    if (codes2010 !== 'none' && !rows[2018].some((r) => r.cipcode_6digit === number(codes2010[0]))) add(2018, FIRST, codes2010[0], before);
  }
  const directory = (year) =>
    Array.from({ length: 512 }, (_, i) => ({
      year, unitid: FIRST + i, inst_name: `Test College  ${i}`, city: 'Lincoln', state_abbr: 'NE', latitude: 40.8, longitude: -96.7, inst_control: 1 + (i % 3),
      inst_size: i % 6 || -1, url_school: 'www.test.edu/', currently_active_ipeds: 1, date_closed: '-2',
    })); // prettier-ignore
  return {
    'completions-cip-6/2023': rows[2023],
    'completions-cip-6/2018': rows[2018],
    'directory/2023': directory(2023),
    'directory/2024': directory(2024),
    'directory/2025': directory(2025).map(({ year, unitid }) => ({ year, unitid })), // the newest list can come without details
    'admissions-enrollment/2023': [{ year: 2023, unitid: FIRST, number_applied: 300, number_admitted: 100 }],
    open: `\uFEFFUNITID,NOTE,OPENADMP\r\n${FIRST},"a, b",2\r\n${FIRST + 1},x,1\r\n${FIRST + 2},x,-2\r\n`,
  };
}
function zip(name, text) {
  const [title, whole] = [Buffer.from(name), Buffer.from(text)];
  const packed = deflateRawSync(whole);
  const head = Buffer.alloc(30);
  head.writeUInt32LE(0x04034b50, 0), head.writeUInt16LE(8, 8), head.writeUInt16LE(title.length, 26);
  const list = Buffer.alloc(46);
  list.writeUInt32LE(0x02014b50, 0), list.writeUInt16LE(8, 10), list.writeUInt32LE(packed.length, 20), list.writeUInt32LE(whole.length, 24), list.writeUInt16LE(title.length, 28);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0), end.writeUInt16LE(1, 8), end.writeUInt16LE(1, 10), end.writeUInt32LE(46 + title.length, 12), end.writeUInt32LE(30 + title.length + packed.length, 16);
  return Buffer.concat([head, title, packed, list, title, end]);
}

const PAGE = 300; // small pages, so every run follows “next”
/** Runs the script against made-up answers. `change` breaks them; `reply` can answer a request itself. */
async function run(name, { change = () => {}, reply = () => undefined, before, more = [], port = 0 } = {}) {
  const data = path.join(T, name, 'data');
  fs.cpSync('data', data, { recursive: true, filter: (f) => !f.startsWith(path.join('data', 'figures')) });
  before?.(data);
  const all = answers();
  change(all);
  let asked = 0;
  const server = http.createServer((q, a) => {
    asked++;
    const url = new URL(q.url, 'http://localhost');
    const own = reply(url, asked);
    if (own) return a.writeHead(own.status ?? 200).end(own.body);
    if (url.pathname.endsWith('.zip')) return a.end(zip('IC2023.csv', all.open));
    const [, , table, year] = url.pathname.split('/');
    const rows = all[`${table}/${year}`] ?? [];
    const page = Number(url.searchParams.get('page') ?? 1);
    url.searchParams.set('page', page + 1);
    const next = page * PAGE < rows.length ? `http://localhost:${server.address().port}${url.pathname}${url.search}` : null;
    a.end(JSON.stringify({ count: rows.length, next, previous: null, results: rows.slice((page - 1) * PAGE, page * PAGE) }));
  });
  await new Promise((done) => server.listen(port, done));
  const own = server.address().port;
  const site = `http://localhost:${own}`;
  const out = await new Promise((done) => {
    const p = spawn('node', ['scripts/get-colleges.ts', '--data', data, '--api', `${site}/api`, '--nces', site, '--wait', '5', ...more]);
    let says = '';
    p.stdout.on('data', (d) => (says += d));
    p.stderr.on('data', (d) => (says += d));
    p.on('close', (code) => done({ code, says }));
  });
  server.close();
  const file = (f) => path.join(data, 'figures', f);
  return { ...out, asked, port: own, file, has: (f) => fs.existsSync(file(f)), read: (f) => J(file(f)), left: fs.readdirSync(path.join(T, name)) };
}

const tables = path.join(T, 'tables');
const CORRECTED = JSON.stringify([{ id: String(FIRST + 16), name: 'Test College 16', website: 'https://right.test.edu/', sources: ['https://right.test.edu/'] }]);
const [fine, blocked, retried, down, shape, short, twice, lost, wrong, half, small] = await Promise.all([
  run('fine', {
    // Kept by hand: closed, though every government list still has it
    before: (data) => {
      const f = path.join(data, 'closed-colleges.json');
      fs.writeFileSync(f, JSON.stringify([...J(f), { id: String(FIRST + 15), name: 'Test College 15', closed: '2026-05', sources: ['https://www.test.edu/'] }]));
      // Also kept by hand: a right address, where the government's doesn't work
      fs.writeFileSync(path.join(data, 'college-websites.json'), CORRECTED);
    },
    change: (t) => {
      const code = number('26.0502'); // Microbiology
      const own = t['completions-cip-6/2023'].filter((r) => r.cipcode_6digit === code);
      // One college's count is hidden, and another's is zero. The spec's totals have to hold with the first counted and the second left out.
      own[0].awards_6digit += own[5].awards_6digit;
      own[5].awards_6digit = -3;
      t['completions-cip-6/2023'].push({ year: 2023, unitid: FIRST + 500, cipcode_6digit: code, awards_6digit: 0 });
      t['directory/2025'] = t['directory/2025'].filter((r) => r.unitid !== FIRST + 10); // gone from the newest list
      t['directory/2024'][11].date_closed = '12/14/2024';
      t['directory/2024'][12].currently_active_ipeds = 0;
      t['directory/2023'].splice(13, 1); // a new college, so only the next list has it
      t['directory/2023'][14].state_abbr = 'PR';
      for (const [i, number_applied, number_admitted] of [[1, 19, 19], [2, 0, -2], [3, 20, 5], [4, -1, -1]])
        t['admissions-enrollment/2023'].push({ year: 2023, unitid: FIRST + i, number_applied, number_admitted }); // prettier-ignore
    },
  }),
  run('blocked', { reply: () => ({ status: 403, body: 'Access blocked' }), more: ['--tables', tables] }),
  run('retried', { reply: (_, asked) => (asked === 3 ? { status: 503, body: 'Busy' } : undefined) }),
  run('down', {
    reply: (url) => (url.pathname.includes('2018') ? { status: 500, body: 'Down' } : undefined),
    before: (data) => {
      fs.mkdirSync(path.join(data, 'figures'));
      fs.writeFileSync(path.join(data, 'figures/majors.json'), '[]\n');
      fs.writeFileSync(path.join(data, 'figures/from-last-time.txt'), 'still here');
    },
  }),
  run('shape', { change: (t) => t['completions-cip-6/2023'].forEach((r) => ((r.awards = r.awards_6digit), delete r.awards_6digit)) }),
  run('short', { reply: (url) => (url.pathname.includes('directory/2024') ? { body: JSON.stringify({ count: 512, next: null, results: [] }) } : undefined) }),
  run('twice', { change: (t) => t['completions-cip-6/2023'].push(t['completions-cip-6/2023'][0]) }),
  run('lost', { change: (t) => (t['directory/2025'] = t['directory/2025'].slice(0, 300)) }),
  run('wrong', { change: (t) => t['completions-cip-6/2023'].find((r) => r.cipcode_6digit === number('40.0601')).awards_6digit++ }),
  run('half', { reply: (url) => (url.pathname.endsWith('.zip') ? { body: 'Not a zip' } : undefined) }),
  run('small', { change: (t) => (t['completions-cip-6/2018'].find((r) => r.cipcode_6digit === number('45.0901')).awards_6digit = 50) }), // International Relations, with no showGrowth
]);

is('good answers are saved', fine.code === 0 && fine.has('majors.json') && fine.has('colleges.json') && fine.has('sources.json'), fine.says);
if (fine.code === 0) {
  const all = Object.fromEntries(fine.read('majors.json').map((m) => [m.id, m]));
  is('and the six majors match the spec', Object.entries(SIX).every(([id, s]) => all[id].colleges === s.colleges && all[id].graduates['2023-24'] === s.now && all[id].graduates['2018-19'] === s.before));
  const micro = fine.read('major-colleges/microbiology.json').colleges;
  is('a hidden count is “withheld”, and the college still counts', micro.length === 82 && micro.filter((c) => c.graduates === 'withheld').length === 1 && micro.at(-1).graduates === 'withheld', micro.slice(-2));
  is('a college with no graduates isn’t listed', !micro.some((c) => c.college === String(FIRST + 500)));
  const college = Object.fromEntries(fine.read('colleges.json').colleges.map((c) => [Number(c.id) - FIRST, c]));
  is('a college is closed if it’s gone from the newest list, has a closing date or isn’t active', [10, 11, 12].every((i) => !college[i].stillOpen) && [0, 9, 13].every((i) => college[i].stillOpen));
  is('a college in closed-colleges.json is closed, even when the government lists it as open', !college[15].stillOpen && college[16].stillOpen);
  is('the yearly update leaves the corrected addresses alone, and keeps the government’s own in its file', fs.readFileSync(fine.file('../college-websites.json'), 'utf8') === CORRECTED && college[16].website === 'https://www.test.edu/', college[16]);
  is('a new college gets its details from the next list', college[13].name === 'Test College 13', college[13]);
  is('admission rates come from applicants, and aren’t made up', college[0].admissionRate === 33.3333 && !('admissionRate' in college[5]), college[0]);
  same('under 20 applicants, there’s no rate. From 20, there is', [1, 2, 3, 4].map((i) => college[i].admissionRate), ['too-few-applicants', 'too-few-applicants', 25, undefined]);
  is('open admission is yes, no or not reported', JSON.stringify([0, 1, 2, 3].map((i) => college[i].openAdmission)) === '[false,true,"not-reported","not-reported"]');
  is('a size that isn’t reported says so', college[0].size === 'not-reported' && college[5].size === '20000-plus');
  is('majors no college reported have no figures', !all['motorsport-engineering'] && !fine.has('major-colleges/motorsport-engineering.json'));
  is('a major with no matching 2010 code has no growth', all['data-science'] && !('growth' in all['data-science']) && !('2018-19' in all['data-science'].graduates));
}
is('it tries again when the service is busy', retried.code === 0, retried.says);
is('if the service blocks it, it stops at once and doesn’t try again', blocked.code === 1 && /blocks this script/.test(blocked.says) && blocked.asked <= 3, [blocked.asked, blocked.says]);
const kept = await run('kept', { more: ['--tables', tables] });
const again = await run('again', { port: kept.port, more: ['--tables', tables], reply: () => ({ status: 500, body: 'Down' }) });
is('kept tables are used instead of getting them again', kept.code === 0 && again.code === 0 && again.read('majors.json').length === kept.read('majors.json').length, again.says);
fs.writeFileSync(path.join(tables, 'directory-2024-2.json'), '{"count":512,"next":null,"results":[]}');
const spoiled = await run('spoiled', { port: kept.port, more: ['--tables', tables] });
is('and they get the same checks', spoiled.code === 1 && /rows, but \d+ arrived|came twice/.test(spoiled.says) && !spoiled.has('majors.json'), spoiled.says);
is('if the service fails, the last good files stay', down.code === 1 && fs.readFileSync(down.file('from-last-time.txt'), 'utf8') === 'still here' && /files from last time are still in place/.test(down.says), down.says);
const stopped = (what, r, why) => is(what, r.code === 1 && why.test(r.says) && !r.has('majors.json'), r.says);
stopped('it stops if the answers change shape', shape, /“undefined” as its awards_6digit/);
stopped('it stops if rows are missing', short, /it has 512 rows, but 0 arrived/);
stopped('it stops if a row comes twice', twice, /some rows came twice/);
stopped('it stops if the newest list of colleges isn’t whole', lost, /has only 300 of the 512/);
stopped('it stops if one of the six is off by a single graduate', wrong, /geology doesn’t match the spec’s table: now is 3684, and has to be 3683/);
stopped('it stops if the open-admission file isn’t right', half, /isn’t a zip/);
stopped('it stops if a small major needs a decision about growth', small, /under 100 graduates in 2018–19, so showGrowth is required/);
is('no temporary files are left behind', [fine, down, small].every((r) => r.left.length === 1), [fine, down, small].map((r) => r.left));
is('college websites become full links', JSON.stringify(['www.a.edu/', 'http://b.edu', 'c.edu/x#at=Y, GA', '-1', '', null, 'none'].map(website)) === JSON.stringify(['https://www.a.edu/', 'http://b.edu/', 'https://c.edu/x#at=Y,%20GA', undefined, undefined, undefined, undefined]), ['www.a.edu/', 'c.edu/x#at=Y, GA', 'none'].map(website));

// ---------- The real data ----------
const real = Object.fromEntries(J('data/figures/majors.json').map((m) => [m.id, m]));
for (const [id, s] of Object.entries(SIX)) {
  const m = real[id],
    whole = Math.round(m.growth);
  is(`the real ${id} matches the spec’s table`, m.colleges === s.colleges && m.graduates['2023-24'] === s.now && m.graduates['2018-19'] === s.before && (Math.abs(whole) <= 2 ? 'Steady' : whole) === s.growth, m);
}
const TERRITORIES = ['PR', 'GU', 'VI', 'AS', 'MP', 'FM', 'MH', 'PW'];
const [away, mapped] = [[], []];
for (const c of J('data/figures/colleges.json').colleges) {
  const { x, y } = placeOnMap(c.position);
  const box = us.states[c.state];
  const right = TERRITORIES.includes(c.state) ? x === undefined : x >= box[0] - 1 && x <= box[2] + 1 && y >= box[1] - 1 && y <= box[3] + 1;
  (right ? mapped : away).push(`${c.name} (${c.state})`);
}
is('every real college is inside its own state on the map, and territories aren’t on it', mapped.length > 2000 && !away.length, away.slice(0, 5));

const colleges = Object.fromEntries(J('data/figures/colleges.json').colleges.map((c) => [c.id, c]));
const closed = J('data/closed-colleges.json');
is(`the ${closed.length} real colleges closed by hand are closed in the data`, closed.length >= 12 && closed.every((c) => !colleges[c.id] || (colleges[c.id].name === c.name && !colleges[c.id].stillOpen)));
is('Sterling College in Vermont is closed, and the one in Kansas is open', !colleges['231095'].stillOpen && colleges['155937'].stillOpen && colleges['155937'].state === 'KS');

// Where each real college's name links on the site, across every major's list
const websites = J('data/college-websites.json');
const by = (list) => Object.fromEntries(list.map((x) => [x.id, x]));
const lists = Object.fromEntries(fs.readdirSync('data/figures/major-colleges').map((f) => [f.replace('.json', ''), J(`data/figures/major-colleges/${f}`)]));
const content = { colleges, majorColleges: lists, closedColleges: by(closed), collegeWebsites: by(websites) };
const shown = by(Object.keys(lists).flatMap((id) => collegesFor(id, content)));
const off = websites.filter((w) => shown[w.id]?.website !== (w.website === 'none' ? undefined : w.website) || shown[w.id].closed || w.name !== colleges[w.id].name);
is(`the ${websites.length} real colleges with a corrected address use it, and none is marked as closed`, websites.length > 0 && !off.length, off);
const changed = Object.values(shown).filter((c) => !content.collegeWebsites[c.id] && c.website !== colleges[c.id].website);
is('and every other college keeps the government’s address', Object.keys(shown).length > 2000 && !changed.length, changed.slice(0, 5));

console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
