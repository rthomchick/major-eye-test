// Tests what Test result, My results and Page not found work out: apps/web/src/results/view.ts, addresses.ts and the made-up tests in dev/made-up-tests.ts
import fs from 'node:fs';
import { meant } from '../apps/web/src/addresses.ts';
import { play } from '../apps/web/src/dev/made-up-tests.ts';
import { replay } from '../apps/web/src/dev/replay.ts';
import { myResultsStates, testResultStates } from '../apps/web/src/dev/states/results.ts';
import { combinedView, historyView, showsUnlock, testResultView } from '../apps/web/src/results/view.ts';
import { testRules } from '../apps/web/src/test-rules/index.ts';
import { savedTest } from '../schema/records.ts';

let good = 0,
  n = 0;
const is = (what, saw, want) => {
  n++;
  const ok = JSON.stringify(saw) === JSON.stringify(want);
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Results  ', what, ok ? '' : `\n        got ${JSON.stringify(saw)}\n        not ${JSON.stringify(want)}`);
};
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const GUIDES = ['geology', 'medical-humanities'];
const majors = J('data/majors.json').map((m) => ({ ...m, nameInSentence: m.nameInSentence ?? m.name, hasGuide: GUIDES.includes(m.id) }));
const names = {
  fields: Object.fromEntries(J('data/fields.json').map((f) => [f.id, f.name])),
  types: Object.fromEntries(J('data/interest-types.json').map((t) => [t.id, t])),
};
const rules = testRules(majors);
const asked = (tests, more = {}) => ({ tests, majors, rules, names, ...more });
const history = (count) => J(`fixtures/histories/${count}-tests.json`).tests;
const result = (tests, number = tests.at(-1).number, more) => testResultView(tests.find((t) => t.number === number), asked(tests, more));
const made = (state) => play(state.plays, rules, majors, history(12).slice(0, state.after ?? 0));
const staged = (name) => result(made(testResultStates[name]));

// ---------- Test result ----------
{
  const one = result(history(1));
  is('First test: the link back, the heading and the eye meter', [one.back, one.meta, one.eye], [
    'My results',
    ['Dec 8, 2026', '15 picks, 16 majors seen', 'All fields'],
    { level: 1, read: 'Early read.', text: 'One test is a first look. Take another to see what holds.' },
  ]);
  is('its headline and summary', [one.headline, one.summary], [
    'Helping people and figuring things out',
    'Your picks leaned toward one field: Health & Medicine. You kept coming back to medical humanities, nutrition & dietetics and health sciences.',
  ]);
  is('three majors to explore, and only a finished guide says “Read the guide”', one.explore.map((m) => [m.name, m.line]), [
    ['Medical Humanities', 'Read the guide'],
    ['Nutrition & Dietetics', 'See this major'],
    ['Health Sciences', 'See this major'],
  ]);
  is('with a finished guide, it says what guides are for', Boolean(one.exploreText), true);
  is('with none, it doesn’t', result(history(1), 1, { majors: majors.map((m) => ({ ...m, hasGuide: false })) }).exploreText, undefined);
  is('two tests', [result(history(2)).back, result(history(2)).eye], ['All results (2)', { level: 2, read: 'Getting clearer.', text: '2 tests in. Take one more test to unlock your combined results.' }]);
  is('three tests', result(history(3)).eye, { level: 2, read: 'Getting clearer.', text: '3 tests in. Your combined results are in My results.' });
  is('four or more, on an older result too: today’s number', [12, 1].map((number) => result(history(12), number).eye), Array(2).fill({ level: 3, read: 'Sharp read.', text: '12 tests in. Your combined results are in My results.' }));
}
{
  const short = staged('short-first');
  is('a short first test says how short', short.eye.text, 'This test was short: 9 picks. Take a longer one to see more majors.');
  const later = play([{ seed: 1, rounds: 15, likes: 'IRS' }, { seed: 238, rounds: 25, picks: 9, likes: 'RIC' }], rules, majors);
  is('a later short test doesn’t', result(later).eye.text, '2 tests in. Take one more test to unlock your combined results.');
  const three = staged('very-short');
  is('no major picked twice: one sentence takes the place of the summary, with no streaks', [three.summary, three.picked.map((m) => [m.count, m.detail])], [
    'You picked social psychology, music performance and forensic science.',
    Array(3).fill(['Picked 1 time', undefined]),
  ]);
}
{
  const back = staged('came-back');
  is('picked more times than its longest run: both numbers', [back.picked[0].count, back.picked[0].detail], ['Picked 5 times', 'Beat 3 majors in a row']);
  const field = staged('one-field');
  is('one field: “1 field”, no field sentence, and two letters', [field.meta[2], field.summary, field.codeIntro], ['1 field', 'You kept coming back to geology, molecular & cell biology and entomology.', 'Your strongest interest types:']);
  is('few majors for a type: the note', [staged('few-majors').fewFields, result(history(1)).fewFields].map(Boolean), [true, false]);
  const some = staged('some-fields');
  is('some fields only', [some.meta[2], some.unpicked, some.summary.startsWith('Your picks leaned toward two fields: Engineering & Technology; Natural Sciences.')], ['3 fields', '', true]);
  is('no field stands out: no field sentence', staged('no-field-stands-out').summary.startsWith('You kept coming back to '), true);
  is('every field picked: nothing is “seen but not picked”', staged('every-field-picked').unpicked, '');
  is('fewer than three top majors', staged('one-top-major').explore.length, 1);
  const toss = result(history(12), 4);
  is('only the third letter can be a toss-up', toss.letters.map((l) => l.tossUp), [false, false, true]);
  is('seen once and picked', result(history(12)).fields.filter((f) => f.label).map((f) => [f.field, f.label]), [['Business & Management', 'Seen once, too soon to tell']]);
}
{
  const test = history(1)[0];
  const off = majors.map((m) => (m.id === 'medical-humanities' ? { ...m, inTheTest: false } : m));
  const view = result([test], 1, { majors: off, rules: testRules(off) });
  is('a major that was switched off since still shows, with its link', [view.picked[0].name, view.picked[0].href], ['Medical Humanities', '/majors/medical-humanities']);
}
{
  // A type that never came up isn't 0%. It has no bar.
  const types = (view) => view.lean.map((row) => row.label);
  is('a type that never came up has no bar', [types(staged('one-field')).length, types(result(history(1))).length], [3, 6]);
  const orders = history(12).map((t) => result(history(12), t.number).lean.map((r) => r.value));
  is('the bars go from the strongest down', orders, orders.map((o) => [...o].sort((x, y) => y - x)));
}

// ---------- The unlock note ----------
{
  const three = history(3);
  const shown = (tests, seen) => tests.map((t) => showsUnlock(t, tests, seen));
  is('it shows on the third test only', shown(three, false), [false, false, true]);
  is('not once it’s been seen', shown(three, true), [false, false, false]);
  is('not with two tests, or with four', [...shown(three.slice(0, 2), false), ...shown(history(12).slice(0, 4), false)].some(Boolean), false);
}

// ---------- My results ----------
{
  const cards = historyView(asked(history(12)));
  is('one card for each test, newest first, and only the first is the latest', [cards.map((c) => c.number), cards.map((c) => c.latest).indexOf(true), cards.filter((c) => c.latest).length], [[12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1], 0, 1]);
  is('what a card says', cards[0], {
    number: 12,
    date: 'Dec 20',
    latest: true,
    headline: 'Taking charge and creative work',
    pickedMost: 'Horticulture',
    pickedHref: '/majors/horticulture',
    stats: '15 picks, 18 majors seen',
    code: 'EAS',
    toss: [2],
    href: '/my-results/test-12',
  });
  is('no combined results before the third test', [0, 1, 2, 3].map((k) => Boolean(combinedView(asked(history(k))))), [false, false, false, true]);
  const view = combinedView(asked(history(12)));
  is('the combined card’s heading', view.meta, ['12 tests, 270 picks', 'Oct 26 to Dec 20, 2026']);
  is('two Stable letters hold steady', [view.letters.map((l) => [l.letter, l.detail, l.stable]), view.eye.text], [
    [['E', 'Top 3 in 10 of 12 tests', true], ['I', 'Top 3 in 9 of 12 tests', true], ['C', 'Top 3 in 6 of 12 tests', false]],
    '12 tests in. Your first two letters are holding steady.',
  ]);
  is('five top majors, and the five most recent', [view.top.length, view.recent.length, view.top[0].detail, view.recent[0].detail], [5, 5, 'Picked in 9 tests. Beat 5 majors in a row.', 'Beat 5 majors in a row in Test 12, Dec 20.']);
  is('majors seen, out of all of them', [view.seen, view.total], [260, 290]);
  const [first] = view.fields;
  is('the fields chart: every field, newest test first, and its total', [view.fields.length, view.tests.length, first.cells.length, first.total], [10, 12, 12, `${first.cells.reduce((sum, c) => sum + (c?.picked ?? 0), 0)}/${first.cells.reduce((sum, c) => sum + (c?.shown ?? 0), 0)}`]);
  is('a field that didn’t come up is empty', view.fields.find((f) => f.field === 'Agriculture & Environment').cells.filter((c) => c === null).length, 3);
}
{
  const many = combinedView(asked(history(51)));
  is('more than 50 tests: numbers go on, and the count is 50', [many.tests[0], many.meta[0]], [51, '50 tests, 1,130 picks']);
  is('only the first letter Stable: no “holding steady”', many.eye.text, '50 tests in.');
  const across = history(3).map((t, i) => (i ? t : { ...t, finished: '2025-12-30T20:00:00Z' }));
  const at = (...times) => combinedView(asked(history(3).map((t, i) => ({ ...t, finished: new Date(...times[i]).toISOString() })))).meta[1]; // in this computer's own time, as the page shows it
  is('every test on one day: one date', at([2026, 11, 20, 0, 5], [2026, 11, 20, 12], [2026, 11, 20, 23, 55]), 'Dec 20, 2026');
  is('ten minutes apart, on two days: both dates', at([2026, 11, 19, 23, 55], [2026, 11, 20, 0, 1], [2026, 11, 20, 0, 5]), 'Dec 19 to Dec 20, 2026');
  is('the same day a year apart: both dates', at([2025, 11, 20, 12], [2026, 5, 1, 12], [2026, 11, 20, 12]), 'Dec 20, 2025 to Dec 20, 2026');
  is('tests in two years: both dates say theirs', combinedView(asked(across)).meta[1], 'Dec 30, 2025 to Dec 20, 2026');
  const mine = (name) => combinedView(asked(made(myResultsStates[name])));
  is('no field stands out in all of them', mine('no-field-stands-out').summary.startsWith('You kept coming back to '), true);
  // Three tests of three picks, always the major that just came
  const once = play([1, 2, 3].map((seed) => ({ seed, rounds: 25, picks: 3, likes: 'the newest' })), rules, majors);
  const { twice, majors: firstThree } = rules.combinedSummary(once.map((t) => t.rounds));
  const inText = firstThree.map((id) => majors.find((m) => m.id === id).nameInSentence);
  is('no major picked twice in all of them: the first three of “Your top majors”', [twice, combinedView(asked(once)).summary, combinedView(asked(once)).top.slice(0, 3).map((m) => m.href)], [
    false,
    `You picked ${inText[0]}, ${inText[1]} and ${inText[2]}.`,
    firstThree.map((id) => `/majors/${id}`),
  ]);
  is('few majors for a type, across every test', [Boolean(mine('few-majors').fewFields), Boolean(many.fewFields)], [true, false]);
  is('narrow tests: five fields, so there’s nothing more to show', mine('five-fields').fields.length, 5);
}

// ---------- Every sentence is whole, in every made-up test ----------
{
  const all = [history(12), history(51), ...[...Object.values(testResultStates), ...Object.values(myResultsStates)].filter((s) => s.plays).map(made)];
  const wrong = [];
  for (const tests of all) {
    const views = [...tests.map((t) => result(tests, t.number)), combinedView(asked(tests)), historyView(asked(tests))].filter(Boolean);
    const words = JSON.stringify(views).match(/"[^"]*(\{\w+\}|undefined|NaN| {2})[^"]*"/);
    if (words) wrong.push(words[0]);
  }
  is(`no gaps in ${all.flat().length} results`, wrong, []);
}
{
  // The private states only prove something if a student could have these tests
  const plays = [...Object.entries(testResultStates), ...Object.entries(myResultsStates)].filter(([, s]) => s.plays);
  const broken = plays.flatMap(([name, s]) => made(s).flatMap((t, i, tests) => (savedTest.safeParse(t).success && !(i >= (s.after ?? 0) && replay(rules, tests.slice(0, i), t).wrong) ? [] : [`${name} ${t.number}`])));
  is('every made-up test follows the test rules, and the browser would keep it', broken, []);
}

// ---------- Addresses ----------
{
  const to = (list) => list.map((a) => meant(a, majors));
  is('capital letters and extra slashes', to(['/Majors/Geology/', '//majors//geology', '/MY-RESULTS', '/My-Results/Test-12', '/Test/', '//', '/how-it-works/']), ['/majors/geology', '/majors/geology', '/my-results', '/my-results/test-12', '/test', '/', '/how-it-works']);
  is('an address that’s already right goes nowhere, so it can’t loop', to(['/', '/test', '/majors/geology', '/my-results/test-12']), Array(4).fill(undefined));
  is('nothing else is an address', to(['/review', '/Review', '//evil.example', '/\\evil.example', '/majors/nope', '/My-Results/abc', '/my-results/Test-0', '/my-results/Test-012', '/Test/1', '/majors/geology/x', '/dev/States', '/MAJORS/constructor']), Array(12).fill(undefined));
}
console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
