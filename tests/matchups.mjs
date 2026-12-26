// The rules that choose each major. First every arrival in tests/test-rules/examples, then Undo, how a test ends,
// and the rules the examples don't settle.
import fs from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { testRules, numbersFrom } from '../apps/web/src/test-rules/index.ts';
import { FIELDS } from '../schema/shared.ts';
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const examples = J('tests/test-rules/examples/test-rules-examples.json');
const majors = J('data/majors.json');
let good = 0,
  n = 0;
const is = (what, saw, want = true, quiet = false) => {
  n++;
  const ok = isDeepStrictEqual(saw, want);
  if (ok) good++;
  if (!ok || !quiet)
    console.log(
      ok ? '  ok ' : ' BAD ',
      'Matchups ',
      what,
      ok ? '' : `\n        came out as ${JSON.stringify(saw)?.slice(0, 600)}\n        should be   ${JSON.stringify(want)?.slice(0, 600)}`,
    );
  return ok;
};

// The examples use names, and the app uses IDs
const idOf = new Map(majors.map((m) => [m.name, m.id]));
const fieldOf = new Map(J('data/fields.json').map((f) => [f.name, f.id]));
const place = new Map(majors.map((m, i) => [m.id, i]));
const id = (name) => idOf.get(name) ?? `no major called ${name}`;
const inOrder = (names) => names.map(id).sort((x, y) => place.get(x) - place.get(y));
const played = (t) => t.picks.map((p) => ({ a: id(p.a), b: id(p.b), pick: p.pick, ms: p.ms }));
const winner = (r) => (r.pick === 'a' ? r.a : r.b);
const rules = testRules(majors);

// Every arrival in the file
let arrivals = 0,
  matched = 0,
  tests = 0,
  endings = 0;
const kinds = {};
for (const student of [examples.theo, ...examples.students]) {
  student.tests.forEach((t, i) => {
    const who = `${student.name}, test ${i + 1}`;
    const file = t.arrivals.map((x) => ({ round: x.round, kind: x.kind, major: id(x.major), choices: inOrder(x.choices) }));
    // Each number picks out the file's major from the file's list, so the app carries on from the same place
    const random = (k) => (file[k] ? (file[k].choices.indexOf(file[k].major) + 0.5) / file[k].choices.length : 0.5);
    const saved = student.tests.slice(0, i).map(played);
    const picks = played(t);
    let state = rules.startTest({ saved, rounds: t.rounds ?? 'until-done', fields: t.fields.map((f) => fieldOf.get(f)), random });
    for (const [k, r] of picks.entries()) {
      if (!is(`${who}, round ${k + 1}: the same two majors`, [state.a, state.b].sort(), [r.a, r.b].sort(), true)) break;
      state = rules.pick(state, state.a === winner(r) ? 'a' : 'b', r.ms);
    }
    tests++;
    if (
      is(
        `${who}: ends after its last round`,
        [state.over, state.a, state.rounds.length],
        [t.rounds ? 'last-round' : 'no-majors', undefined, picks.length],
        true,
      )
    )
      endings++;
    arrivals += file.length;
    is(`${who}: the same number of arrivals`, state.arrivals.length, file.length, true);
    file.forEach((want, k) => {
      kinds[want.kind] = (kinds[want.kind] ?? 0) + 1;
      const saw = state.arrivals[k];
      if (
        is(
          `${who}, round ${want.round}, arrival ${k + 1}`,
          saw && { round: saw.round, kind: saw.kind, major: saw.major, choices: saw.choices },
          want,
          true,
        )
      )
        matched++;
    });
  });
}
console.log(
  `${matched === arrivals ? '  ok ' : ' BAD '} Matchups  ${matched} of ${arrivals} arrivals match the examples file: the same kind, and the same list of allowed majors`,
);
console.log(
  `            ${Object.entries(kinds)
    .map(([k, c]) => `${k} ${c}`)
    .join(', ')}`,
);
console.log(`${endings === tests ? '  ok ' : ' BAD '} Matchups  ${endings} of ${tests} tests end where the examples do`);

// Undo
const three = examples.theo.tests.map(played);
const start = (saved, o = {}) => rules.startTest({ saved, rounds: 25, fields: FIELDS, random: numbersFrom(7), ...o });
const other = (side) => (side === 'a' ? 'b' : 'a');
const winnerSide = (s) =>
  s.rounds.length && s.a === winner(s.rounds.at(-1)) ? 'a' : s.rounds.length && s.b === winner(s.rounds.at(-1)) ? 'b' : 'a';
const seen = (s) => ({ a: s.a, b: s.b, streak: s.streak, turn: s.turn, out: s.out, rounds: s.rounds, arrivals: s.arrivals, over: s.over });
// Goes back over the last pick, tries the other major, goes back again, then makes the first pick again
const undoes = (what, before, side) => {
  const saved = structuredClone(seen(before));
  const after = rules.pick(before, side, 2000);
  is(`Undo ${what}: everything is as it was`, seen(rules.undo(after)), saved);
  const changed = rules.pick(rules.undo(after), other(side), 900);
  const again = rules.pick(rules.undo(changed), side, 5000);
  is(
    `Undo ${what}: the same pick brings the same next major`,
    [again.a, again.b, again.streak, again.turn, again.out, again.arrivals],
    [after.a, after.b, after.streak, after.turn, after.out, after.arrivals],
  );
  return after;
};
// Plays on until "when" is true of the state after the next pick, then hands back the state before it
// It gives up after 300 picks, so a broken rule fails the test and can't hang it.
const playUntil = (state, when, side = (s) => winnerSide(s)) => {
  for (let s = state; !s.over && s.rounds.length < 300; s = rules.pick(s, side(s), 2000)) if (when(rules.pick(s, side(s), 2000))) return s;
  console.log(' BAD  Matchups  the next Undo test needs something that never came up');
  process.exit(1);
};
const latest = (s) => s.arrivals.at(-1).kind;
const switching = (s) => (s.streak >= 3 ? other(winnerSide(s)) : winnerSide(s));
{
  // With 15 saved picks there's no opening, so the turn order moves too
  const before = playUntil(start(three.slice(0, 1)), (s) => s.out.length === 1);
  const after = undoes('after five wins in a row', before, winnerSide(before));
  is('those two arrivals moved the turn order', after.turn > before.turn);
  is(
    'five wins in a row: that major leaves, and two arrive',
    [before.streak, after.streak, after.out.length, after.arrivals.length - before.arrivals.length],
    [4, 0, 1, 2],
  );
}
for (const [what, kind] of [
  ['before a repeat favorite', 'repeat favorite'],
  ['before a close call', 'close call'],
  ['before a wildcard', 'wildcard'],
]) {
  const before = playUntil(start(three.slice(0, 2), { rounds: 'until-done' }), (s) => latest(s) === kind, switching);
  undoes(what, before, switching(before));
}
{
  let s = start(three, { rounds: 15 });
  while (s.rounds.length < 11) s = rules.pick(s, 'a', 2000);
  for (const what of ['into the playoff', 'in the playoff’s first round', 'in the playoff’s second round']) s = undoes(what, s, 'b');
  is(
    'those rounds were a playoff',
    s.arrivals.slice(-4).map((x) => x.kind),
    ['playoff', 'playoff', 'playoff', 'playoff'],
  );
}
{
  const first = start(three, { rounds: 15 });
  let s = first;
  while (!s.over) s = rules.pick(s, s.rounds.length % 3 ? 'a' : 'b', 2000);
  for (let k = 0; k < 15; k++) s = rules.undo(s);
  is('Undo works all the way back to round 1', seen(s), seen(first));
  is('Undo in round 1 does nothing', rules.undo(first) === first);
}
{
  const play = (seed) => {
    let s = start(three, { random: numbersFrom(seed) });
    while (!s.over) s = rules.pick(s, s.rounds.length % 4 ? 'a' : 'b', 2000);
    return s.arrivals.map((x) => x.major);
  };
  is(
    'the same random numbers give the same test, and others give another',
    [isDeepStrictEqual(play(1), play(1)), isDeepStrictEqual(play(1), play(2))],
    [true, false],
  );
  const many = Array.from({ length: 20000 }, (_, i) => numbersFrom(99)(i));
  const tenths = Array.from({ length: 10 }, (_, k) => many.filter((x) => Math.floor(x * 10) === k).length);
  is(
    'the random numbers are spread evenly from 0 to 1',
    [many.every((x) => x >= 0 && x < 1), tenths.every((c) => c > 1800 && c < 2200)],
    [true, true],
  );
}

// How a test ends
{
  let s = start([], { rounds: 15 });
  is('See my results does nothing before three picks', rules.stop(s) === s);
  for (let k = 0; k < 3; k++) s = rules.pick(s, 'a', 2000);
  const stopped = rules.stop(s);
  const two = rules.undo(s);
  is('or after two', [two.rounds.length, rules.stop(two) === two], [2, true]);
  is('See my results ends the test after three picks', [stopped.over, stopped.rounds.length], ['student', 3]);
  is('no more picks once a test is over', rules.pick(stopped, 'a', 2000) === stopped);
  while (!s.over) s = rules.pick(s, 'a', 2000);
  is(
    'a test ends after its last round, with no new major',
    [s.over, s.rounds.length, s.arrivals.filter((x) => x.round > 15).length],
    ['last-round', 15, 0],
  );
}

// The opening and the playoff
for (const [length, opening] of [
  [10, 4],
  [15, 5],
  [25, 9],
  [30, 11],
  [40, 14],
  ['until-done', 9],
]) {
  let s = start([], { rounds: length });
  while (!s.over && s.turn === 0) s = rules.pick(s, s.rounds.length % 2 ? 'a' : 'b', 1000);
  is(`a first test of ${length} rounds: turns start after ${opening} opening rounds`, s.rounds.length, opening);
}
{
  const off = testRules(majors.map((m) => ({ ...m, inTheTest: m.id !== 'nutrition-and-dietetics' })));
  let s = off.startTest({ saved: three.slice(0, 2), rounds: 15, fields: FIELDS, random: numbersFrom(7) });
  while (s.rounds.length < 12) s = off.pick(s, 'a', 1000);
  is('the streak starts over when the playoff brings two new majors', [s.arrivals.at(-1).kind, s.streak], ['playoff', 0]);
  while (!s.over) s = off.pick(s, 'a', 1000);
  is(
    'a favorite that’s been switched off isn’t in the playoff',
    [s.arrivals.filter((x) => x.kind === 'playoff').length, s.arrivals.some((x) => x.major === 'nutrition-and-dietetics')],
    [4, false],
  );
}

// Things that are always true, in tests with every mix of length, fields and history
{
  const broken = new Set();
  const check = (ok, what) => ok || broken.add(what);
  let rounds = 0,
    playoffs = 0;
  const pair = (r) => [r.a, r.b].sort().join(' ');
  for (let k = 0; k < 60; k++) {
    const luck = numbersFrom(1000 + k);
    let d = 0;
    const next = () => luck(d++);
    const saved = [];
    for (let t = 0; t < 4; t++) {
      const fields = FIELDS.filter(() => next() < [0.15, 0.5, 1][k % 3]);
      if (!fields.length) fields.push('EDU');
      const length = [8, 15, 25, 40, 'until-done'][Math.floor(next() * 5)];
      let s = rules.startTest({ saved, rounds: length, fields, random: numbersFrom(k * 10 + t) });
      const before = new Set(saved.flat().map(pair));
      const outAt = [];
      while (!s.over) {
        const field = (m) => majors[place.get(m)].field;
        check(fields.includes(field(s.a)) && fields.includes(field(s.b)), 'a major from a field the student didn’t choose');
        check(!s.rounds.some((r) => pair(r) === pair(s)), 'the same matchup twice in one test');
        check(!outAt.includes(s.a) && !outAt.includes(s.b), 'a major back after five wins in a row');
        const x = s.arrivals.at(-1);
        const wasNew = !saved
          .flat()
          .concat(s.rounds)
          .some((r) => [r.a, r.b].includes(x.major));
        if (['different', 'cousin', 'favorite', 'wildcard'].includes(x.kind)) check(wasNew, `a ${x.kind} the student had already seen`);
        if (x.kind !== 'around') check(!before.has(pair(s)), 'a matchup from an earlier test, with other majors left');
        if (x.kind === 'playoff') (playoffs++, check(s.rounds.length >= length - 3, 'a playoff before the last three rounds'));
        s = rules.pick(s, next() < 0.6 ? 'a' : 'b', 500 + Math.round(next() * 5000));
        outAt.splice(0, outAt.length, ...s.out);
        rounds++;
        if (s.rounds.length === 120) s = rules.stop(s); // a student who stops an “Until done” test
      }
      saved.push(s.rounds);
    }
  }
  is(`nothing that should never happen came up in ${rounds.toLocaleString('en-US')} rounds, ${playoffs} of them playoffs`, [...broken], []);
}

// A small made-up catalog, for what the examples don't settle
const made = (id, types, field = 'SCI', inTheTest = true) => ({ id, field, interestTypes: [...types], inTheTest });
const r = (winner, loser, ms = 2000) => ({ a: winner, b: loser, pick: 'a', ms });
const only = (majors, saved, o = {}) => testRules(majors).startTest({ saved, rounds: 15, fields: FIELDS, random: () => 0, ...o });
{
  // c beats d, e, f and g, then loses to w, which beats all five. Now c was seen longest ago, but it has faced everyone left.
  const six = ['c', 'd', 'e', 'f', 'g', 'w'].map((m) => made(m, 'RI'));
  const few = testRules(six);
  let s = few.startTest({ saved: [], rounds: 'until-done', fields: ['SCI'], random: () => 0 });
  while (!s.over) s = few.pick(s, s.a === 'w' || (s.a === 'c' && s.b !== 'w') ? 'a' : 'b', 1000);
  is(
    'after five wins, the test ends if the first new major has nobody left to face',
    [s.over, s.rounds.map(winner).join('')],
    ['no-majors', 'ccccwwwww'],
  );
  is('a test ends at once if only one major can come up', only([made('a', 'RI')], []).over, 'no-majors');
  is('a switched-off major never comes up', only([made('a', 'RI'), made('b', 'RI', 'SCI', false)], []).over, 'no-majors');
}
// Two new Agriculture majors come up first, so the third arrival is a favorite that depends only on the saved test
const thirdArrival = (catalog, past) => {
  const here = testRules([...catalog, made('agr-1', 'RE', 'AGR'), made('agr-2', 'RE', 'AGR')]);
  const s = here.pick(here.startTest({ saved: [past], rounds: 15, fields: FIELDS, random: () => 0 }), 'a', 1000);
  const { kind, choices } = s.arrivals[2];
  return [kind, choices];
};
const others = Array.from({ length: 40 }, (_, i) => made(`edu-${i}`, 'EC', 'EDU'));
{
  // Every pick is in Humanities. Natural Sciences came up once and was passed on.
  const catalog = [
    made('hum', 'AS', 'HUM'),
    made('hum-new', 'AS', 'HUM'),
    made('sci-new', 'AS', 'SCI'),
    made('sci-passed', 'RC', 'SCI'),
    ...others,
  ];
  const past = [r('hum', 'sci-passed'), ...Array.from({ length: 15 }, (_, i) => r('hum', `edu-${i}`))];
  is('a field with no picks is never one of the three most picked', thirdArrival(catalog, past), ['favorite', ['hum-new']]);
}
{
  // Four picks each in four fields, but Natural Sciences came up once more, so its pick rate is lower. It's first in the app's order.
  const F = ['SCI', 'CMP', 'ENG', 'HLTH'];
  const catalog = [
    ...F.flatMap((f) => [made(`${f}-liked`, 'AS', f), made(`${f}-new`, 'AS', f)]),
    made('sci-passed', 'RC', 'SCI'),
    ...others,
  ];
  const past = [...F.flatMap((f, k) => [0, 1, 2, 3].map((j) => r(`${f}-liked`, `edu-${k * 4 + j}`))), r('edu-30', 'sci-passed')];
  is('when the most-picked fields tie, the lower pick rate drops out', thirdArrival(catalog, past), [
    'favorite',
    ['CMP-new', 'ENG-new', 'HLTH-new'],
  ]);
}
{
  // No close calls at all, so a favorite fills in at the 10th, and the 15th is still a favorite's turn
  const past = [examples.theo.tests[0], examples.theo.tests[1]].map((t) => played(t).map((x) => ({ ...x, ms: 1000 })));
  let s = start([past[0]], { rounds: 'until-done' });
  while (!s.over && s.arrivals.length < 26) s = rules.pick(s, switching(s), 1000);
  const at = (k) => s.arrivals[k - 1].kind;
  is('with no close call, a favorite fills in', [at(5), at(10)], ['repeat favorite', 'repeat favorite']);
}
{
  // One close call, too few rounds back to be used at the 5th. It waits for the 10th, and the 15th goes back to a favorite.
  const past = played(examples.theo.tests[0]).map((x, i) => ({ ...x, ms: i === 7 ? 9000 : 1000 }));
  let s = start([past], { rounds: 'until-done' });
  while (!s.over && s.arrivals.length < 16) s = rules.pick(s, switching(s), 1000);
  is(
    'repeats take turns: a favorite, a close call, a favorite',
    [5, 10, 15].map((k) => s.arrivals[k - 1].kind),
    ['repeat favorite', 'close call', 'repeat favorite'],
  );
}
console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
