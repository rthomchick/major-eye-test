// The scoring rules, checked against every result in tests/test-rules/examples, then the rules the examples don't cover.
import fs from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { scoringFor } from '../apps/web/src/test-rules/scoring.ts';
import { FIELDS, TYPES } from '../schema/shared.ts';
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const examples = J('tests/test-rules/examples/test-rules-examples.json');
const majors = J('data/majors.json');
const fieldNames = J('data/fields.json');
let good = 0,
  n = 0;
const is = (what, saw, want = true, quiet = false) => {
  n++;
  const ok = isDeepStrictEqual(saw, want);
  if (ok) good++;
  if (!ok || !quiet)
    console.log(
      ok ? '  ok ' : ' BAD ',
      'Scoring  ',
      what,
      ok ? '' : `\n        came out as ${JSON.stringify(saw)}\n        should be   ${JSON.stringify(want)}`,
    );
};

// The examples use names, and the app uses IDs
const idOf = new Map(majors.map((m) => [m.name, m.id]));
const fieldOf = new Map(fieldNames.map((f) => [f.name, f.id]));
const major = (name) => idOf.get(name) ?? `no major called ${name}`;
const rounds = (picks) => picks.map((p) => ({ a: major(p.a), b: major(p.b), pick: p.pick, ms: p.ms }));

const same = majors.filter((m) => {
  const c = examples.catalog[m.name];
  return c && fieldOf.get(c.field) === m.field && c.types === m.interestTypes.join('');
});
is(
  'the 290 majors have the same fields and types as the examples',
  [same.length, majors.length, Object.keys(examples.catalog).length],
  [290, 290, 290],
);

// Every result in the file
const s = scoringFor(majors);
const four = (x) => Math.round(x * 1e4) / 1e4;
// Counted from the examples' own catalog, not by the app
const tooFew = (fields) =>
  TYPES.some((t) => Object.values(examples.catalog).filter((m) => fields.includes(fieldOf.get(m.field)) && m.types.includes(t)).length < 5);
let matched = 0,
  compared = 0,
  noteDiffers = 0;
const compare = (who, tests, fields, want) => {
  const all = tests.flat();
  const code = s.interestCode(all);
  const names = (list) => list.map(major);
  const pairs = {
    code: [code.letters.join(''), want.code],
    toss: [code.tossUp, want.toss],
    types: [TYPES.map((t) => [code.types[t].picks, code.types[t].showings]), TYPES.map((t) => want.types[t])],
    fields: [s.fieldList(all).map((f) => [f.field, f.picks, f.showings]), want.fields.map(([f, p, c]) => [fieldOf.get(f), p, c])],
    stand: [s.standoutFields(all), want.stand.map((f) => fieldOf.get(f))],
    majors: [s.majorsPicked(all).map((m) => [m.major, m.picks]), want.majors.map(([m, p]) => [major(m), p])],
    sentence: [s.summary(all), { twice: want.sentence[0] === 'twice', majors: names(want.sentence[1]) }],
    combinedSentence: [
      s.combinedSummary(tests),
      {
        twice: want.combinedSentence[0] === 'twice',
        majors: names(want.combinedSentence[1]),
      },
    ],
    top: [
      s.topMajors(tests).map((m) => [m.major, four(m.rating), m.picks, m.tests, m.longestRun]),
      want.top.map(([m, ...rest]) => [major(m), ...rest]),
    ],
    stable: [
      s.stableLetters(tests).map((l) => [l.letter, l.tests, tests.length, l.stable]),
      [...want.code].map((t) => [t, ...want.stable[t]]),
    ],
    close: [tests.map((t) => s.closeCalls(t).map((c) => c.round)), want.close],
    median: [tests.map(s.medianTime), want.median],
    fit: [s.strongFits(code.letters).toSorted(), names(want.fit).toSorted()],
    // The file always says no here, even for one field. Richard chose the spec's rule on Dec 26, 2026.
    few: [s.tooFewFields(fields), tooFew(fields)],
  };
  if (want.few !== tooFew(fields)) noteDiffers++;
  const missed = Object.keys(want).filter((k) => !pairs[k]);
  if (missed.length) is(`${who}: every result is compared`, missed, []);
  for (const [k, [saw, should]] of Object.entries(pairs)) {
    compared++;
    if (isDeepStrictEqual(saw, should)) matched++;
    is(`${who}: ${k}`, saw, should, true);
  }
};
for (const student of [examples.theo, ...examples.students]) {
  const tests = student.tests.map((t) => rounds(t.picks));
  const fields = student.tests.map((t) => t.fields.map((f) => fieldOf.get(f)));
  compare(student.name, tests, [...new Set(fields.flat())], student.results);
  compare(`${student.name}, first test`, tests.slice(0, 1), fields[0], student.firstTestResults);
}
for (const e of examples.edges) compare(e.name, [rounds(e.picks)], FIELDS, e.results);
console.log(
  `${matched === compared ? '  ok ' : ' BAD '} Scoring   ${matched} of ${compared} results are right: ${matched - noteDiffers} match the examples file, and ${noteDiffers} match the spec where the file is wrong`,
);
if (noteDiffers)
  console.log(
    `LOOK tests/test-rules/examples/test-rules-examples.json: “few” is wrong in ${noteDiffers} results. The tests use the spec’s rule for the “too few fields” note until the file is corrected.`,
  );

// A small made-up catalog, for the rules the examples don't cover
const made = (id, types, field = 'SCI', inTheTest = true) => ({
  id,
  field,
  interestTypes: [...types],
  inTheTest,
});
const r = (winner, loser, ms = 2000) => ({
  a: winner,
  b: loser,
  pick: 'a',
  ms,
});
const small = scoringFor([
  made('ra', 'RA'),
  made('ia', 'IA'),
  made('ia-2', 'IA'),
  made('sc', 'SC'),
  made('ec', 'EC'),
  made('es', 'ES'),
  made('off', 'RI', 'SCI', false),
  made('hum-1', 'AS', 'HUM'),
  made('hum-2', 'AS', 'HUM'),
]);
is(
  'a tie on main letters counts each major once, not each pick',
  small.interestCode([r('ra', 'sc'), r('ra', 'ec'), r('ia', 'sc'), r('ia-2', 'ec')]).letters,
  ['A', 'I', 'R'],
);
is('a switched-off major still counts in results', small.majorsPicked([r('off', 'sc'), r('off', 'ec')]), [{ major: 'off', picks: 2 }]);

// "even" beats a chain of 9 majors and "odd" a chain of 10, so their ratings differ only far past the fourth decimal
const chain = (top, length) => Array.from({ length }, (_, i) => r(i ? `${top}-${i - 1}` : top, `${top}-${i}`));
const chains = scoringFor(
  ['even', 'odd'].flatMap((t) => [made(t, 'RI'), ...Array.from({ length: 10 }, (_, i) => made(`${t}-${i}`, 'RI'))]),
);
const [even, odd] = [chain('even', 9), chain('odd', 10)];
for (const [last, rounds] of [
  ['odd', [...even, ...odd]],
  ['even', [...odd, ...even]],
]) {
  const ranked = chains.ranking(rounds).filter((m) => m.major === 'even' || m.major === 'odd');
  const [x, y] = ranked.map((m) => m.rating);
  is(
    `ratings that match to four decimals: ${last}, picked last, goes first`,
    [ranked[0].major, x !== y, four(x) === four(y)],
    [last, true, true],
  );
}
const fifth = ['hum-1', 'hum-2', 'hum-1'].map((m) => r(m, 'sc')).concat(Array.from({ length: 12 }, () => r('ra', 'sc')));
is(
  'a field with exactly 1 in 5 of all picks stands out, and one more pick elsewhere ends that',
  [fifth, [...fifth, r('ra', 'sc')]].map((t) => small.standoutFields(t).includes('HUM')),
  [true, false],
);

// Recent picks: the rule on Browse majors
const test = (number, ...rounds) => ({ number, rounds });
const first = test(4, r('ra', 'sc'), r('ra', 'ec'), r('ra', 'es'), r('ia', 'ra'), r('hum-1', 'ia'));
const second = test(5, r('sc', 'ec'), r('ia', 'sc'), r('ia', 'es'), r('ec', 'ia'), r('ia', 'ec'), r('es', 'ra'));
const picks = small.recentPicks([first, second], 7);
is(
  'Recent picks: newest test first, most picked first, then the latest',
  picks.map((p) => p.major),
  ['ia', 'es', 'ec', 'sc', 'ra', 'hum-1'],
);
is(
  'Recent picks: each major once, with that test’s number, count and longest run',
  picks.find((p) => p.major === 'ia'),
  { major: 'ia', test: 5, picks: 3, longestRun: 2 },
);
is(
  'Recent picks: a major passed on in the newest test keeps its place from the test it was picked in',
  picks.find((p) => p.major === 'ra'),
  { major: 'ra', test: 4, picks: 3, longestRun: 3 },
);
is(
  'Recent picks: My results stops at five',
  small.recentPicks([first, second], 5).map((p) => p.major),
  ['ia', 'es', 'ec', 'sc', 'ra'],
);
is('Recent picks: none without a test', small.recentPicks([], 7), []);

// A major's page
is(
  'a major’s page uses no test, the latest of two, then all three',
  [0, 1, 2, 3].map((k) => small.testsForMajorPage([first, second, first].slice(0, k)).length),
  [0, 1, 1, 3],
);
is('with two tests, that’s the newest', small.testsForMajorPage([first, second])[0].number, 5);
is('the student’s shape: picked, passed on, and never came up', small.shape([r('ra', 'sc'), r('ia', 'ra')]), {
  R: 0.5,
  I: 1,
  A: 2 / 3,
  S: 0,
  E: 0.5,
  C: 0,
});
is('no strong fits without a code', small.strongFits([]), []);
is('a strong fit takes both types, in any order', small.strongFits(['A', 'R', 'S']), ['ra', 'hum-1', 'hum-2']);

// Longest runs
is(
  'a run stops when the major loses, and starts again at 1',
  small.longestRuns([r('ra', 'sc'), r('ra', 'ec'), r('ia', 'ra'), r('ra', 'ia')]).get('ra'),
  2,
);
is(
  'a run doesn’t carry over from one test to the next',
  small.topMajors([[r('ra', 'sc'), r('ra', 'ec')], [r('ra', 'es')]])[0].longestRun,
  2,
);

// The note about too few fields
const six = ['RI', 'AS', 'EC'].flatMap((t) => [1, 2, 3, 4, 5].map((k) => made(`${t.toLowerCase()}-${k}`, t)));
is('the note stays away when every type has five majors', scoringFor(six).tooFewFields(['SCI']), false);
is(
  'a switched-off major doesn’t count toward the five',
  scoringFor(six.map((m, i) => ({ ...m, inTheTest: i > 0 }))).tooFewFields(['SCI']),
  true,
);
is(
  'every single field shows the note',
  FIELDS.every((f) => s.tooFewFields([f])),
);
is('all ten fields don’t', s.tooFewFields(FIELDS), false);
is(
  'nothing breaks with no picks',
  [small.interestCode([]).letters, small.standoutFields([]), small.topMajors([]), small.summary([]).majors],
  [[], [], [], []],
);

console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
