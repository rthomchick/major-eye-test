// The closeness rule, held to the ten maps Richard approved on Dec 26, 2026. tests/related-majors.json has those maps,
// and the graduate counts for 2023–24 that broke their ties.
import fs from 'node:fs';
import { relatedMajors } from '../apps/web/src/related-majors.ts';
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const majors = J('data/majors.json');
const { graduates, closest: approved } = J('tests/related-majors.json');
let good = 0,
  n = 0;
const is = (what, ok, saw = '') => {
  n++;
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Related  ', what, ok ? '' : saw);
};
const ids = (list) => list.map((x) => x.id).join();

const closest = relatedMajors(majors, graduates);
for (const [id, want] of Object.entries(approved)) is(`${id} matches its approved map, in order`, ids(closest(id)) === want.join(), ids(closest(id)));
is(
  'every major gets 20 others, closest first, and never itself',
  majors.every((m) => {
    const list = closest(m.id);
    return (
      new Set(list.map((x) => x.id)).size === 20 &&
      list.every((x, i) => x.id !== m.id && x.points > 0 && (!i || x.points <= list[i - 1].points))
    );
  }),
);

// Small made-up majors, one rule at a time
const base = { field: 'SCI', interestTypes: ['I', 'R'], mathLevel: 2, federalCodes: { codes2020: ['40.0601'] } };
const other = { field: 'HUM', interestTypes: ['S', 'E'], mathLevel: 2, federalCodes: { codes2020: ['16.0901'] } };
const points = (a, b, more = []) => relatedMajors([{ id: 'a', name: 'Aaa', ...a }, { id: 'b', name: 'Bbb', ...b }, ...more])('a').find((x) => x.id === 'b').points;
is('nothing shared but math: 1', points(base, other) === 1);
is('math one level apart: ½', points(base, { ...other, mathLevel: 3 }) === 0.5);
is('math two levels apart: 0', points({ ...base, mathLevel: 1 }, { ...other, mathLevel: 3 }) === 0);
is('the same field: 3 more', points(base, { ...other, field: 'SCI' }) === 4);
is('one shared type, not first in both: 1 more', points(base, { ...other, interestTypes: ['R', 'E'] }) === 2);
is('both types in the same order: 3 more', points(base, { ...other, interestTypes: ['I', 'R'] }) === 4);
is('codes with the same four digits: 4 more', points(base, { ...other, federalCodes: { codes2020: ['40.0605'] } }) === 5);
is('codes with the same two digits: 2 more', points(base, { ...other, federalCodes: { codes2020: ['40.0801'] } }) === 3);
const mixed = (c) => ({ federalCodes: { codes2020: [c] } });
is('the mixed-subjects group doesn’t count', points({ ...base, ...mixed('30.0000') }, { ...other, ...mixed('30.1501') }) === 1);
is('a shared subject word: 4 more', points({ ...base, name: 'Music Business' }, { ...other, name: 'Music Therapy' }) === 5);
is('other shared words don’t count', points({ ...base, name: 'Middle School Education' }, { ...other, name: 'Middle Eastern Studies' }) === 1);
is(
  'a major with no code borrows from the majors it’s offered within',
  points(base, { ...other, federalCodes: 'none', usuallyOfferedWithin: ['c'] }, [{ id: 'c', name: 'Ccc', ...base }]) === 5,
);
const three = [
  { id: 'a', name: 'Aaa', ...base },
  { id: 'b', name: 'Bbb', ...other },
  { id: 'c', name: 'Ccc', ...other },
];
is('ties go to the major with more graduates', ids(relatedMajors(three, { b: 5, c: 9 })('a')) === 'c,b');
is('without counts, ties go alphabetically', ids(relatedMajors(three)('a')) === 'b,c');

console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
