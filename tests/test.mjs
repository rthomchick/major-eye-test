// Tests what the Test page works out: the words around the lenses, its keys, its clock, and why each major came up. How it looks and
// behaves is checked elsewhere, and the rules that choose majors in tests/matchups.mjs.
import fs from 'node:fs';
import { replay } from '../apps/web/src/dev/replay.ts';
import { numbersFrom, testRules } from '../apps/web/src/test-rules/index.ts';
import { isPaused, pauseTest, pickClock } from '../apps/web/src/test/pause.ts';
import { keyMeans, testView } from '../apps/web/src/test/view.ts';
import { history } from './helpers/content.mjs';
let good = 0,
  n = 0;
const same = (what, saw, want) => {
  n++;
  const ok = JSON.stringify(saw) === JSON.stringify(want);
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Test     ', what, ok ? '' : JSON.stringify(saw)?.slice(0, 600));
};
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const majors = J('data/majors.json');
const ALL = [...new Set(majors.map((m) => m.field))];
const rules = testRules(majors);
const start = (setup = {}, tests = [], seed = 1) => {
  const all = { rounds: 25, fields: ALL, showDescriptions: true, ...setup };
  return { setup: all, tests, majors, state: rules.startTest({ saved: tests.map((t) => t.rounds), rounds: all.rounds, fields: all.fields, random: numbersFrom(seed) }) };
};
// Always picks the newest major, so nothing wins twice in a row
const newest = (s) => (s.arrivals.at(-1).major === s.a ? 'a' : 'b');
const after = (t, picks) => {
  let { state } = t;
  for (let i = 0; i < picks; i++) state = rules.pick(state, newest(state), 1000);
  return { ...t, state };
};
const view = (picks, setup, tests) => testView(after(start(setup, tests), picks));

// ---------- The words around the lenses ----------
let v = view(0);
same('round 1', [v.round, v.total, v.hint, v.note, v.canUndo, v.canFinish], [1, 25, 'Pick 3 more to see results', undefined, false, false]);
same('the countdown, then See my results', [1, 2, 3].map((p) => [view(p).round, view(p).hint, view(p).canUndo, view(p).canFinish]), [[2, 'Pick 2 more to see results', true, false], [3, 'Pick 1 more to see results', true, false], [4, undefined, true, true]]);
same('until done has no total', [view(12, { rounds: 'until-done' }).round, view(12, { rounds: 'until-done' }).total], [13, 0]);
same('discarding one pick, and several', [view(1).discard, view(11).discard], ['Press again to discard your pick', 'Press again to discard your 11 picks']);
same('the familiar note, from the second test on, until three picks', [0, 1, 2, 3].map((p) => view(p, {}, history(1)).note), ['familiar', 'familiar', 'familiar', undefined]);
const pickedFields = new Set(history(1)[0].rounds.map((r) => majors.find((m) => m.id === r[r.pick]).field));
const [notPicked, wasPicked] = [ALL.filter((f) => !pickedFields.has(f)), [...pickedFields]];
same('no familiar note if nothing was picked in the chosen fields', [notPicked.length > 0, view(0, { fields: notPicked }, history(1)).note, view(0, { fields: [wasPicked[0]] }, history(1)).note], [true, undefined, 'familiar']);
same('the playoff note, for the last three rounds only', [21, 22, 23, 24].map((p) => view(p, {}, history(3)).note), [undefined, 'playoff', 'playoff', 'playoff']);
same('no playoff note in “Until done”, or after one test', [view(22, { rounds: 'until-done' }, history(3)).note, view(22, {}, history(1)).note], [undefined, undefined]);

// ---------- Keys ----------
const key = (k, more = {}) => keyMeans({ key: k, ctrlKey: false, metaKey: false, altKey: false, repeat: false, ...more });
same('its keys, in either case', ['a', 'A', 'ArrowLeft', 'b', 'B', 'ArrowRight', 'z', 'Z', 'Escape'].map((k) => key(k)), ['a', 'a', 'a', 'b', 'b', 'b', 'undo', 'undo', 'cancel']);
same('no other key does anything', ['c', 'Enter', ' ', 'ArrowUp', 'Tab', 'constructor'].filter((k) => key(k) !== undefined), []);
same('a shortcut or a key held down doesn’t count', [key('z', { ctrlKey: true }), key('a', { metaKey: true }), key('ArrowLeft', { altKey: true }), key('a', { repeat: true })], Array(4).fill(undefined));

// ---------- The pause and the clock ----------
let time = 0;
const clock = pickClock(() => time);
time = 1000;
same('the clock runs', clock.read(), 1000);
const resume = pauseTest();
time = 5000;
same('a pause stops it', [isPaused(), clock.read()], [true, 1000]);
const another = pauseTest();
resume();
time = 6000;
same('two things can pause it, and both have to be done', [isPaused(), clock.read()], [true, 1000]);
resume(); // a second time does nothing
another();
time = 6500;
same('then it goes on from where it was', [isPaused(), clock.read()], [false, 1500]);
clock.restart();
time = 6700;
same('a new round starts from 0', clock.read(), 200);
const during = pauseTest();
clock.restart();
time = 9000;
same('a round that starts during a pause waits', clock.read(), 0);
during();
time = 9100;
same('and starts after it', clock.read(), 100);
clock.stop();

// ---------- Why each major came up ----------
const play = (setup, tests, seed, choose) => {
  const t = start(setup, tests, seed);
  let { state } = t;
  while (!state.over) state = rules.pick(state, choose(state), 1000 + ((state.rounds.length * 7919) % 3000));
  return { state, test: { number: tests.length + 1, finished: '2026-12-28T00:00:00.000Z', setup: t.setup, rounds: state.rounds } };
};
const ways = { 'always the newest': newest, 'always lens A': () => 'a', 'now and then': (s) => ((s.rounds.length * 5) % 3 ? 'a' : 'b') };
for (const [how, choose] of Object.entries(ways)) {
  const wrong = [];
  for (let seed = 1; seed <= 6; seed++)
    for (const [setup, tests] of [[{ rounds: 15 }, []], [{}, history(1)], [{ rounds: 40 }, history(3)], [{ rounds: 40, fields: ['CMP'] }, history(2)]]) {
      const { state, test } = play(setup, tests, seed, choose);
      const r = replay(rules, tests, test);
      if (r.wrong || JSON.stringify(r.arrivals) !== JSON.stringify(state.arrivals)) wrong.push([seed, setup, r.wrong]);
    }
  same(`the reasons worked out from a saved test match the real ones, picking ${how}`, wrong, []);
}
const { test } = play({ rounds: 15 }, [], 1, newest);
const swapped = structuredClone(test);
swapped.rounds[4].a = swapped.rounds[0].a;
same('a test that breaks the rules is found out', Boolean(replay(rules, [], swapped).wrong), true);

console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
