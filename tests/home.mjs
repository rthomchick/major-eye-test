// Tests what Home works out: the setup a link asks for, and the words and counts for a setup. How it looks and behaves is checked elsewhere.
import fs from 'node:fs';
import { homeView } from '../apps/web/src/home/view.ts';
import { readLink, sameSetup, toLink } from '../apps/web/src/setup-link.ts';
import { history } from './helpers/content.mjs';
let good = 0,
  n = 0;
const same = (what, saw, want) => {
  n++;
  const ok = JSON.stringify(saw) === JSON.stringify(want);
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Home     ', what, ok ? '' : JSON.stringify(saw)?.slice(0, 600));
};
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const fields = J('data/fields.json').sort((a, b) => a.order - b.order);
const majors = J('data/majors.json');
const ALL = fields.map((f) => f.id);
const usual = { rounds: 25, fields: ALL, showDescriptions: true };
const total = majors.filter((m) => m.inTheTest).length;
const inField = (...ids) => majors.filter((m) => m.inTheTest && ids.includes(m.field)).length;
const view = (setup = {}, more = {}) => homeView({ setup: { ...usual, ...setup }, tests: [], linked: false, fields, majors, ...more });

// ---------- Links ----------
const link = (s) => readLink(s, ALL);
same('a counselor link sets rounds, fields and descriptions', link('?rounds=20&areas=SCI,ENG,HLTH&desc=0'), { rounds: 20, fields: ['SCI', 'ENG', 'HLTH'], showDescriptions: false });
same('it can set only one of them', [link('?rounds=40'), link('?areas=ARTS'), link('?desc=1')], [{ rounds: 40 }, { fields: ['ARTS'] }, { showDescriptions: true }]);
same('0 rounds means until done', link('?rounds=0'), { rounds: 'until-done' });
same('1 and 2 rounds are ignored, and 3 isn’t', [link('?rounds=1'), link('?rounds=2'), link('?rounds=3')], [undefined, undefined, { rounds: 3 }]);
same('over 100 rounds is ignored, and 100 isn’t', [link('?rounds=101'), link('?rounds=100')], [undefined, { rounds: 100 }]);
same('rounds that aren’t a whole number are ignored', ['-5', '2.5', 'ten', '', '1e2', ' 20'].map((r) => link(`?rounds=${r}`)), Array(6).fill(undefined));
same('one unknown field ignores the whole field list, and keeps the rest', link('?rounds=20&areas=SCI,LAW&desc=0'), { rounds: 20, showDescriptions: false });
same('an empty field list is ignored', [link('?areas='), link('?areas=SCI,')], [undefined, undefined]);
same('a field listed twice counts once, and the order doesn’t matter', link('?areas=HLTH,SCI,HLTH'), { fields: ['SCI', 'HLTH'] });
same('descriptions are only 0 or 1', link('?desc=no'), undefined);
same('a plain address or a tester link isn’t a counselor link', [link(''), link('?t=T07')], [undefined, undefined]);
for (const setup of [usual, { rounds: 20, fields: ['SCI', 'ENG'], showDescriptions: false }, { rounds: 'until-done', fields: ['AGR'], showDescriptions: true }]) same(`a setup of ${setup.rounds} rounds survives the trip to the test`, link(toLink(setup)), setup);
same('two setups match whatever order their fields are in', [sameSetup(usual, { ...usual, fields: [...ALL].reverse() }), sameSetup(usual, { ...usual, rounds: 15 }), sameSetup(usual, { ...usual, showDescriptions: false }), sameSetup(usual, { ...usual, fields: ['SCI'] })], [true, false, false, false]);

// ---------- The setup card ----------
let v = view();
same('a first visit', [v.label, v.summary, v.time, v.canStart], ['Your test', `25 rounds, all ${total} majors`, 'About 3 minutes.', true]);
const saved = (setup) => [{ ...history(1)[0], setup: { ...usual, ...setup } }];
same('“Same as last time” only if the setup matches the last finished test', [view({}, { tests: saved() }).label, view({}, { tests: saved({ rounds: 15 }) }).label, view({ rounds: 15 }, { tests: saved({ rounds: 15 }) }).label], ['Same as last time', 'Your test', 'Same as last time']);
same('only the last test counts', view({}, { tests: [...saved(), ...saved({ rounds: 40 })] }).label, 'Your test');
same('a counselor link always says “Your test”', view({}, { tests: saved(), linked: true }).label, 'Your test');
same('until done', [view({ rounds: 'until-done' }).summary, view({ rounds: 'until-done' }).time], [`Until you’re done, all ${total} majors`, 'Stop whenever you like.']);
same('some fields', view({ fields: ['SCI', 'ENG', 'HLTH'], rounds: 20 }).summary, `20 rounds, 3 fields (${inField('SCI', 'ENG', 'HLTH')} majors)`);
same('one field, until done', view({ fields: ['SCI'], rounds: 'until-done' }).summary, `Until you’re done, 1 field (${inField('SCI')} majors)`);
same('minutes are rounds × 7 seconds, rounded, and never 0', [3, 9, 15, 20, 25, 40, 100].map((rounds) => view({ rounds }).time), ['About 1 minute.', 'About 1 minute.', 'About 2 minutes.', 'About 2 minutes.', 'About 3 minutes.', 'About 5 minutes.', 'About 12 minutes.']);

// ---------- The options ----------
same('each field has its name and count, in order', v.fields.map((f) => [f.id, f.count, f.on]), ALL.map((id) => [id, inField(id), true]));
same('the counts add up', v.fields.reduce((sum, f) => sum + f.count, 0), total);
same('rounds buttons, with the page’s own words for until done', v.roundOptions, [15, 25, 40, { value: 0, label: 'Until done' }]);
same('a counselor’s number joins them, in order', [20, 3, 100].map((r) => view({}, { extraRounds: r }).roundOptions.slice(0, 4)), [[15, 20, 25, 40], [3, 15, 25, 40], [15, 25, 40, 100]]);
same('a usual number doesn’t join twice', view({}, { extraRounds: 25 }).roundOptions.length, 4);
same('with no saved test, it only counts what’s included', [v.scope, v.scopeNote], [`Includes ${total} of ${total} majors.`, undefined]);
v = view({ fields: [] });
same('no fields', [v.summary, v.scope, v.scopeNote, v.canStart], ['25 rounds, 0 fields (0 majors)', 'Pick at least one field.', undefined, false]);
const twelve = { tests: history(12) };
const seen = new Set(twelve.tests.flatMap((t) => t.rounds.flatMap((r) => [r.a, r.b])));
const fresh = (...ids) => majors.filter((m) => m.inTheTest && ids.includes(m.field) && !seen.has(m.id)).length;
same('with a saved test, it says how many are new', view({}, twelve).scope, `Includes ${total} of ${total} majors. ${fresh(...ALL)} you haven’t seen yet.`);
same('with every field on, it never asks for another', view({}, { tests: history(51) }).scopeNote, undefined);
v = view({ fields: ['SOC'] }, twelve);
same('few new majors', [v.scope, v.scopeNote], [`Includes ${inField('SOC')} of ${total} majors. ${fresh('SOC')} you haven’t seen yet.`, 'Add a field to see more new majors.']);
v = view({ fields: ['SCI'] }, twelve);
same('no new majors', [v.scope, v.scopeNote, fresh('SCI')], [`Includes ${inField('SCI')} of ${total} majors. You’ve seen them all.`, 'Add a field to see more new majors.', 0]);
// Eighteen is enough, and seventeen isn't
const seeing = (left) => {
  const ids = majors.filter((m) => m.inTheTest && m.field === 'SCI').map((m) => m.id).slice(left);
  return view({ fields: ['SCI'] }, { tests: [{ ...saved()[0], rounds: ids.map((a) => ({ a, b: majors.find((m) => m.field === 'HUM').id, pick: 'a', ms: 1 })) }] });
};
same('it asks for another field under 18 new ones', [seeing(18).scopeNote, seeing(17).scopeNote, seeing(1).scope.endsWith(' 1 you haven’t seen yet.')], [undefined, 'Add a field to see more new majors.', true]);
const off = majors.map((m, i) => (i === 0 ? { ...m, inTheTest: false } : m));
same('a major that’s switched off isn’t counted', view({}, { majors: off }).summary, `25 rounds, all ${total - 1} majors`);

console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
