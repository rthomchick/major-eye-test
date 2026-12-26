// Runs scripts/make-majors.ts on small made-up sheets, in a temporary folder.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'met-majors-'));
process.on('exit', () => fs.rmSync(T, { recursive: true, force: true }));
let good = 0,
  n = 0;
const is = (what, ok, saw = '') => {
  n++;
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Majors   ', what, ok ? '' : saw);
};
const HEAD = 'Major,Test description,Longer description,Field,Types,Math level\n';
const out = path.join(T, 'majors.json');
const read = () => JSON.parse(fs.readFileSync(out, 'utf8'));
const make = (rows, before) => {
  fs.copyFileSync('data/fields.json', path.join(T, 'fields.json'));
  fs.rmSync(out, { force: true });
  if (before) fs.writeFileSync(out, JSON.stringify(before));
  fs.writeFileSync(path.join(T, 'sheet.csv'), HEAD + rows.join('\n') + '\n');
  const r = spawnSync('node', ['scripts/make-majors.ts', '--csv', path.join(T, 'sheet.csv'), '--data', T], { encoding: 'utf8' });
  return { ok: r.status === 0, says: r.stdout + r.stderr };
};
const row = (name, rest = 'A line,A longer line.,Natural Sciences,IR,2') => `${name},${rest}`;

let r = make([row('Animal Behavior'), row('Gender & Women’s Studies'), row('Chicana/o & Latina/o Studies'), row('"Politics & Economics (PPE)"')]);
is(
  'IDs: “&” is “and”, no apostrophes, hyphens for the rest',
  r.ok && read().map((m) => m.id).join() === 'animal-behavior,gender-and-womens-studies,chicana-o-and-latina-o-studies,politics-and-economics-ppe',
  r.says,
);
is('every major is in the test', read().every((m) => m.inTheTest === true));
is('details the sheet lacks are left out', !('federalCodes' in read()[0] || 'nameInSentence' in read()[0] || 'outcomeGroups' in read()[0]));
r = make([row('Geology', '"Rocks, maps and ""layers""","One, two.",Natural Sciences,IR,3')]);
is('commas and quotation marks inside a value', r.ok && read()[0].testDescription === 'Rocks, maps and "layers"' && read()[0].mathLevel === 3, r.says);
const full = { ...read()[0], federalCodes: 'none', nameInSentence: 'geology', inTheTest: false };
r = make([row('Geology')], [full]);
is('details added later stay', r.ok && read()[0].federalCodes === 'none' && read()[0].nameInSentence === 'geology', r.says);
is('a major that was switched off stays off', read()[0].inTheTest === false);
is('the sheet’s own columns are updated', read()[0].testDescription === 'A line' && read()[0].mathLevel === 2);
for (const [what, rows, want, before] of [
  ['a major missing from the sheet', [row('Biology')], /geology isn’t in the sheet anymore/, [full]],
  ['two majors with one ID', [row('Geology'), row('geology')], /share the ID geology/],
  ['an unknown field', [row('Geology', 'A,B,Rocks,IR,2')], /“Rocks” isn’t one of the fields/],
  ['a bad interest type', [row('Geology', 'A,B,Natural Sciences,IX,2')], /isn’t two interest types/],
  ['a bad math level', [row('Geology', 'A,B,Natural Sciences,IR,4')], /isn’t a math level/],
  ['an empty description', [row('Geology', ',B,Natural Sciences,IR,2')], /Test description is empty/],
]) {
  r = make(rows, before);
  const untouched = before ? JSON.stringify(read()) === JSON.stringify(before) : !fs.existsSync(out);
  is(`${what} is refused, and the file isn’t changed`, !r.ok && want.test(r.says) && untouched, r.says);
}
console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
