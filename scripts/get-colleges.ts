// Gets the government's college data and saves it in data/figures/: each major's colleges and banner figures, and each college's details.
//   npm run colleges               takes three to five minutes. Run it once a year
//   --data <folder>                use another data folder
//   --tables <folder>              keep each table in this folder, and use the ones already there instead of getting them again
//   --api <address>, --nces <address>   where to get the tables, for the tests
// Nothing is saved unless every table arrives whole, the six majors in the spec match exactly, and the new files pass scripts/check.ts.
// If anything goes wrong, the files from last time stay as they were.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { inflateRawSync } from 'node:zlib';
import { rows as csvRows } from './csv.ts';
import { work, SOURCES, NOW, BEFORE, type Row } from './college-data.ts';

const arg = (n: string, or: string) => {
  const i = process.argv.indexOf('--' + n);
  return i < 0 ? or : process.argv[i + 1];
};
const DATA = arg('data', 'data');
const API = arg('api', 'https://educationdata.urban.org/api/v1/college-university/ipeds');
const NCES = arg('nces', 'https://nces.ed.gov/ipeds/datacenter/data');
const TRIES = 4;
const wait = Number(arg('wait', '5000')); // before another try. It doubles each time
const TABLES = arg('tables', '');
const FIGURES = path.join(DATA, 'figures');
// The tables name a school year by its first half: 2023 is 2023–24
const first = (years: string) => Number(years.slice(0, 4));
const schoolYear = (y: number) => `${y}-${String(y + 1).slice(2)}`;

/** Something to tell Richard. Throwing it, rather than stopping there, lets the temporary files be cleaned up. */
class Problem extends Error {
  all: string[];
  constructor(...all: string[]) {
    super(all.join('\n'));
    this.all = all;
  }
}

/** When each table was downloaded. The oldest date goes in the source list. */
const got: Date[] = [];
async function get(address: string, name: string): Promise<Buffer> {
  const kept = TABLES && path.join(TABLES, name);
  if (kept && fs.existsSync(kept)) {
    got.push(fs.statSync(kept).mtime);
    return fs.readFileSync(kept);
  }
  for (let n = 1; ; n++) {
    try {
      const r = await fetch(address, { signal: AbortSignal.timeout(180_000) });
      if (r.status === 403) throw new Problem(`${new URL(address).hostname} blocks this script. Its “Access blocked” page says who to contact. Don’t work around it`);
      if (!r.ok) throw new Error(`it answered “${r.status}”`);
      const answer = Buffer.from(await r.arrayBuffer());
      got.push(new Date());
      if (kept) {
        fs.mkdirSync(TABLES, { recursive: true });
        fs.writeFileSync(kept, answer);
      }
      return answer;
    } catch (e: any) {
      if (e instanceof Problem) throw e;
      if (n === TRIES) throw new Problem(`${address} didn’t work after ${TRIES} tries: ${e.cause?.code ?? e.message}`);
      await new Promise((done) => setTimeout(done, wait * 2 ** (n - 1)));
    }
  }
}

/** A whole table, page by page. Stops if a row is missing, repeated, from another year, or without a detail we need. */
async function table(name: string, year: number, needs: string[], filters = ''): Promise<Row[]> {
  const what = `${name} for ${schoolYear(year)}`;
  const all: Row[] = [];
  let next: string | null = `${API}/${name}/${year}/?${filters}per_page=10000`;
  let count = 0;
  for (let n = 1; next; n++) {
    let page: any;
    try {
      page = JSON.parse((await get(next, `${name}-${year}-${n}.json`)).toString('utf8'));
    } catch (e) {
      if (e instanceof Problem) throw e;
      throw new Problem(`${what}: the answer isn’t data`);
    }
    if (!Number.isInteger(page?.count) || !Array.isArray(page.results) || !(page.next === null || typeof page.next === 'string'))
      throw new Problem(`${what}: the answer has changed shape`);
    count = page.count;
    all.push(...page.results);
    if (page.next && !page.next.startsWith(API + '/')) throw new Problem(`${what}: the next page is on another site, ${page.next}`);
    if (page.next && !page.results.length) throw new Problem(`${what}: a page came back empty`);
    next = page.next;
  }
  if (all.length !== count) throw new Problem(`${what}: it has ${count} rows, but ${all.length} arrived`);
  for (const r of all) {
    const bad = r.year !== year ? 'year' : ['unitid', ...needs].find((k) => !Number.isInteger(r[k]));
    if (bad) throw new Problem(`${what}: a row for college ${r.unitid} has “${r[bad]}” as its ${bad}`);
  }
  if (new Set(all.map((r) => `${r.unitid} ${r.cipcode_6digit}`)).size !== all.length) throw new Problem(`${what}: some rows came twice`);
  console.log(`  ${what}: ${all.length.toLocaleString('en-US')} rows`);
  return all;
}

const degrees = (years: string) =>
  table('completions-cip-6', first(years), ['cipcode_6digit', 'awards_6digit'], 'award_level=7&majornum=1&sex=99&race=99&');

/** Lists of colleges, from the year of the degrees to the newest there is */
async function directories() {
  const lists: { year: number; rows: Row[] }[] = [];
  for (let year = first(NOW); year <= new Date().getFullYear(); year++) {
    // Kept tables are from one day, so they don't get mixed with a newer list
    if (TABLES && lists.length >= 2 && !fs.existsSync(path.join(TABLES, `directory-${year}-1.json`))) break;
    const rows = await table('directory', year, []);
    if (!rows.length) break;
    lists.push({ year, rows });
  }
  if (lists.length < 2) throw new Problem('There’s no list of colleges newer than the degrees, so closed colleges can’t be found');
  return lists;
}

/** The files inside a zip */
function unzip(zip: Buffer) {
  const files: Record<string, Buffer> = {};
  const end = zip.lastIndexOf(Buffer.from('PK\x05\x06', 'latin1'));
  if (end < 0) throw new Problem('The open-admission file isn’t a zip');
  let at = zip.readUInt32LE(end + 16);
  for (let n = zip.readUInt16LE(end + 10); n > 0; n--) {
    const [method, size, name, extra, note, start] = [zip.readUInt16LE(at + 10), zip.readUInt32LE(at + 20), zip.readUInt16LE(at + 28), zip.readUInt16LE(at + 30), zip.readUInt16LE(at + 32), zip.readUInt32LE(at + 42)]; // prettier-ignore
    const from = start + 30 + zip.readUInt16LE(start + 26) + zip.readUInt16LE(start + 28);
    const packed = zip.subarray(from, from + size);
    files[zip.toString('utf8', at + 46, at + 46 + name)] = method === 0 ? packed : inflateRawSync(packed, { maxOutputLength: 100_000_000 });
    at += 46 + name + extra + note;
  }
  return files;
}

/** Whether each college has open admission. The service has this only up to 2022, so it comes from the government's own file (Richard, Dec 27). */
async function openAdmission() {
  const name = `IC${first(NOW)}`;
  const files = unzip(await get(`${NCES}/${name}.zip`, `${name}.zip`));
  const file = files[`${name}_RV.csv`] ?? files[`${name}.csv`]; // the corrected version, if there is one
  if (!file) throw new Problem(`${name}.zip doesn’t have ${name}.csv in it`);
  const [head, ...rows] = csvRows(file.toString('latin1').replace(/^\xEF\xBB\xBF/, '').replace(/\r/g, ''));
  const [id, answer] = ['UNITID', 'OPENADMP'].map((k) => head.map((h) => h.trim()).indexOf(k));
  if (id < 0 || answer < 0) throw new Problem(`${name}.csv has changed shape`);
  const said = rows.filter((r) => r.length > 1).map((r): [number, string] => [Number(r[id]), r[answer]?.trim()]);
  const odd = said.find(([college, a]) => !Number.isInteger(college) || !/^(1|2|-\d)$/.test(a));
  if (odd || said.length < 1) throw new Problem(`${name}.csv has an answer that isn’t expected: ${odd}`);
  console.log(`  open admission for ${NOW}: ${said.length.toLocaleString('en-US')} rows`);
  return new Map(said.filter(([, a]) => a === '1' || a === '2').map(([college, a]) => [college, a === '1'])); // 1 is yes, 2 is no
}

/** One record on each line, so a change is easy to see */
const lines = (list: any[], indent = '  ') => `[\n${list.map((x) => indent + JSON.stringify(x)).join(',\n')}\n${indent.slice(2)}]`;

async function main() {
  const majors: Row[] = JSON.parse(fs.readFileSync(path.join(DATA, 'majors.json'), 'utf8'));
  const closedByHand: Row[] = JSON.parse(fs.readFileSync(path.join(DATA, 'closed-colleges.json'), 'utf8'));
  console.log(`Getting the government’s college data${TABLES ? `, using the tables kept in ${TABLES}` : '. This takes three to five minutes'}`);
  const [degreesNow, degreesBefore, [lists, admissions, open]] = await Promise.all([
    degrees(NOW),
    degrees(BEFORE),
    (async () => [await directories(), await table('admissions-enrollment', first(NOW), ['number_applied', 'number_admitted'], 'sex=99&'), await openAdmission()] as const)(),
  ]);
  const made = work(majors, { degreesNow, degreesBefore, directories: lists.map((l) => l.rows), admissions, openAdmission: open, closed: new Set(closedByHand.map((c) => Number(c.id))) });
  if (made.problems.length) throw new Problem(...made.problems);

  const day = new Date(Math.min(...got.map(Number))).toLocaleDateString('en-CA'); // like 2026-12-27
  const about = { organization: 'U.S. Department of Education', kind: 'official', covers: { area: 'country' }, lastChecked: day, downloaded: day };
  const portal = { link: 'https://educationdata.urban.org/documentation/colleges.html', apiAddress: API };
  const sources = [
    { id: SOURCES.degrees, title: 'IPEDS completions, via Urban Institute Education Data Portal', ...about, ...portal, dataYears: [BEFORE, NOW] },
    { id: SOURCES.colleges, title: 'IPEDS directory and admissions, via Urban Institute Education Data Portal', ...about, ...portal, dataYears: lists.map((l) => schoolYear(l.year)) },
    { id: SOURCES.openAdmission, title: 'IPEDS institutional characteristics', ...about, link: 'https://nces.ed.gov/ipeds/', fileName: `IC${first(NOW)}.zip`, dataYears: [NOW] },
  ];

  // The new files go in a copy of data/ first. The project's own check has to pass there before they replace anything.
  const trial = fs.mkdtempSync(path.join(path.dirname(path.resolve(DATA)), '.colleges-'));
  try {
    const copy = path.join(trial, 'data'),
      figures = path.join(copy, 'figures');
    fs.cpSync(DATA, copy, { recursive: true });
    fs.rmSync(path.join(figures, 'major-colleges'), { recursive: true, force: true });
    fs.mkdirSync(path.join(figures, 'major-colleges'), { recursive: true });
    const save = (f: string, text: string) => fs.writeFileSync(path.join(figures, f), text + '\n');
    save('majors.json', lines(made.figures));
    save('colleges.json', `{\n  "sources": ${JSON.stringify(made.colleges.sources)},\n  "colleges": ${lines(made.colleges.colleges, '    ')}\n}`);
    for (const [id, l] of Object.entries(made.lists)) save(`major-colleges/${id}.json`, `{\n  "source": ${JSON.stringify(l.source)},\n  "colleges": ${lines(l.colleges, '    ')}\n}`);
    // Other scripts' sources stay
    const old: Row[] = fs.existsSync(path.join(FIGURES, 'sources.json')) ? JSON.parse(fs.readFileSync(path.join(FIGURES, 'sources.json'), 'utf8')) : [];
    save('sources.json', JSON.stringify([...sources, ...old.filter((s) => !sources.some((x) => x.id === s.id))], null, 2));

    const check = spawnSync('node', [path.join(import.meta.dirname, 'check.ts'), '--data', copy, '--base', DATA], { encoding: 'utf8' });
    if (check.status !== 0) {
      const says = check.stdout.split('\n').filter((l) => /^\s*STOP/.test(l));
      throw new Problem(...(says.length ? says.map((l) => l.replace(/^\s*STOP\s+/, '')) : [`The check didn’t finish: ${(check.stderr || check.stdout).trim().slice(-300)}`]));
    }
    const was = path.join(trial, 'was');
    if (fs.existsSync(FIGURES)) fs.renameSync(FIGURES, was);
    try {
      fs.renameSync(figures, FIGURES);
    } catch (e) {
      if (fs.existsSync(was)) fs.renameSync(was, FIGURES);
      throw e;
    }
  } finally {
    fs.rmSync(trial, { recursive: true, force: true });
  }

  const closed = made.colleges.colleges.filter((c: Row) => !c.stillOpen);
  console.log(`\nSaved ${made.figures.length} majors and ${made.colleges.colleges.length.toLocaleString('en-US')} colleges in ${FIGURES}. The six majors in the spec match exactly.`);
  console.log(`\nLOOK  No college reported these, so their pages say so: ${made.unreported.join(', ') || 'none'}`);
  const byHand = new Set(closedByHand.map((c) => c.id));
  const listClosed = (list: Row[]) => list.map((c) => `${c.name} (${c.state})`).join('; ') || 'none';
  console.log(`LOOK  ${closed.length} colleges are marked “No longer open”`);
  console.log(`        from closed-colleges.json: ${listClosed(closed.filter((c: Row) => byHand.has(c.id)))}`);
  console.log(`        from the government’s lists: ${listClosed(closed.filter((c: Row) => !byHand.has(c.id)))}`);
  console.log(`LOOK  ${made.small.length} majors had under 100 graduates in ${BEFORE}. showGrowth in majors.json decides whether their growth shows:`);
  for (const f of made.small) console.log(`        ${f.id}: ${f.graduates[BEFORE]} to ${f.graduates[NOW]}${f.growth === undefined ? '' : `, ${Math.round(f.growth)}%`}`);
}

await main().catch((e) => {
  const problems = e instanceof Problem ? e.all : [`Something unexpected went wrong: ${e.stack ?? e}`];
  problems.forEach((p) => console.log('STOP  ' + p));
  console.log(fs.existsSync(path.join(FIGURES, 'majors.json')) ? 'Nothing was saved. The files from last time are still in place' : 'Nothing was saved');
  process.exitCode = 1;
});
