// The closeness rule, held to the ten maps Richard approved. He approved new orders for Computer Science and Psychology with the pairs that always count as close. tests/related-majors.json has those maps,
// and the graduate counts for 2023–24 that broke their ties.
import fs from 'node:fs';
import { ALWAYS_CLOSE, INNER_RING, relatedMajors, subjectWords, SUBJECT_WORDS } from '../apps/web/src/related-majors.ts';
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

// The pairs that always count as close
const names = Object.fromEntries(majors.map((m) => [m.id, m.name]));
const strangers = ALWAYS_CLOSE.flat().filter((id) => !names[id]);
is('every major in a pair is real', !strangers.length, strangers.join());
is('there are 38 different pairs', ALWAYS_CLOSE.length === 38 && new Set(ALWAYS_CLOSE.map((p) => [...p].sort().join())).size === 38 && ALWAYS_CLOSE.every(([a, b]) => a !== b));
const bothWays = ALWAYS_CLOSE.flatMap(([a, b]) => [[a, b], [b, a]]); // prettier-ignore
const outside = bothWays.filter(([a, b]) => !closest(a, INNER_RING).some((x) => x.id === b));
is('each major in a pair is on the other’s inner ring', !outside.length, outside.join(' | '));
const unlike = bothWays.filter(([a, b]) => !closest(a).find((x) => x.id === b)?.subjects);
is('and counts as having similar subjects', !unlike.length, unlike.join(' | '));

// The subject words, against the table Richard approved in research/majors/major-lists.md
const notes = fs.readFileSync('research/majors/major-lists.md', 'utf8');
const table = (title) => [...(notes.split(`\n## ${title}\n`)[1] ?? '').split(/\n#/)[0].matchAll(/^\| (.+?) \| (.+?) \|$/gm)].slice(1).map((m) => [m[1], m[2]]);
const inNotes = table('Subject words').map(([word, list]) => `${word}: ${list.split('; ').sort().join('; ')}`);
const inRule = [...SUBJECT_WORDS].map((word) => `${word}: ${majors.filter((m) => subjectWords(m).has(word)).map((m) => m.name).sort().join('; ')}`); // prettier-ignore
const differ = [...inNotes.filter((x) => !inRule.includes(x)), ...inRule.filter((x) => !inNotes.includes(x))];
is(`the ${inRule.length} subject words link the same majors as the table in the notes`, inNotes.length > 30 && !differ.length, differ.join(' | '));
const naval = majors.find((m) => m.id === 'naval-architecture-and-marine-engineering');
is('Naval Architecture & Marine Engineering shares no subject word with any major', naval && !majors.some((m) => m !== naval && [...subjectWords(naval)].some((w) => subjectWords(m).has(w))));
is('the notes list the same pairs', table('Pairs that always count as close').map((x) => x.join()).join('|') === ALWAYS_CLOSE.map((p) => p.map((id) => names[id]).join()).join('|'));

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
{
  const [a, b] = ALWAYS_CLOSE[0];
  const pairPoints = (from, to) => relatedMajors([{ id: a, name: 'Aaa', ...base }, { id: b, name: 'Bbb', ...other }])(from).find((x) => x.id === to); // prettier-ignore
  is('a pair that always counts as close: 8 more, in both directions', pairPoints(a, b).points === 9 && pairPoints(b, a).points === 9);
  is('and similar subjects, though nothing else says so', pairPoints(a, b).subjects && !relatedMajors([{ id: 'a', name: 'Aaa', ...base }, { id: 'b', name: 'Bbb', ...other }])('a')[0].subjects);
}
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
