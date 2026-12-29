// Saved tests, settings and feedback notes. They aren't files, so scripts/check.ts doesn't see them.
import { randomUUID } from 'crypto';
import { savedTest, readTests, addTest, readSettings, feedbackSent, feedbackNote, FORMAT } from '../schema/records.ts';
import { FIELDS } from '../schema/shared.ts';
let good = 0,
  n = 0;
const is = (what, ok, saw = '') => {
  n++;
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', what, ok ? '' : saw);
};
const says = (schema, v) => {
  const r = schema.safeParse(v);
  return r.success ? 'fine' : r.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ');
};
const test = (o = {}) => ({
  number: 1,
  finished: '2026-12-23T18:05:00Z',
  setup: { rounds: 25, fields: ['SCI', 'AGR'], showDescriptions: true },
  rounds: ['hydrology', 'horticulture', 'microbiology'].map((b) => ({ a: 'geology', b, pick: 'a', ms: 2100 })),
  ...o,
});
is('a finished test', says(savedTest, test()) === 'fine');
is('a counselor link with 20 rounds', says(savedTest, test({ setup: { rounds: 20, fields: FIELDS, showDescriptions: false } })) === 'fine');
is('until I’m done', says(savedTest, test({ setup: { rounds: 'until-done', fields: FIELDS, showDescriptions: true } })) === 'fine');
is('two picks is refused', /fewer than 3/.test(says(savedTest, test({ rounds: test().rounds.slice(1) }))));
is('the same major twice is refused', /both lenses/.test(says(savedTest, test({ rounds: test().rounds.map((r) => ({ ...r, b: r.a })) }))));
is('a bad date is refused', /full date/.test(says(savedTest, test({ finished: 'yesterday' }))));
is('a stored result is refused', says(savedTest, { ...test(), interestCode: 'RIA' }) !== 'fine');
let all = [];
for (let i = 0; i < 53; i++) all = addTest(all, test());
is('53 tests keep the newest 50, 4 to 53', all.length === 50 && all[0].number === 4 && all.at(-1).number === 53);
is(
  'one damaged test of three is skipped',
  readTests(JSON.stringify({ format: FORMAT, tests: [test(), { ...test(), rounds: '?' }, test()] })).length === 2,
);
is('after every test is deleted, numbering starts at 1', addTest([], test({ number: 57 }))[0].number === 1);
is('a separate test ID is refused', says(savedTest, { ...test(), id: 'k3f9x2ab' }) !== 'fine');
is('unreadable storage gives no tests, no crash', readTests('{oops').length === 0);
is('nothing saved gives no tests', readTests(null).length === 0);
const none = readSettings(null);
is('settings start at 25 rounds, all fields, high school', none.rounds === 25 && none.fields.length === 10 && none.route === 'high-school');
const some = readSettings({ rounds: 999, fields: ['SCI'], route: 'community-college' });
is('one damaged setting leaves the others alone', some.rounds === 25 && some.fields.length === 1 && some.route === 'community-college');
const note = (o = {}) => ({
  id: randomUUID(),
  answers: { closerLook: 4, mostUseful: 'careers', comment: 'Made up.' },
  testerCode: 'T07',
  page: 'major',
  guide: 'geology',
  section: 'careers',
  device: 'phone',
  testsTaken: 2,
  interestCode: 'RIA',
  browserId: randomUUID(),
  ...o,
});
is('a full note', says(feedbackSent, note()) === 'fine');
const braces = ['I like it :}', 'a { b', '}{', '{number}', '{"a": 1}'].filter((comment) => says(feedbackSent, note({ answers: { comment } })) !== 'fine');
is('a comment can have any curly brackets', !braces.length, braces);
is('a two-letter code', says(feedbackSent, note({ interestCode: 'IR' })) === 'fine');
is('a one-letter code is refused', says(feedbackSent, note({ interestCode: 'I' })) !== 'fine');
is('a note from page not found', says(feedbackSent, note({ page: 'page-not-found', guide: undefined, section: undefined })) === 'fine');
is('a letter twice in a code is refused', says(feedbackSent, note({ interestCode: 'II' })) !== 'fine');
is(
  'a comment before any test',
  says(
    feedbackSent,
    note({
      answers: { comment: 'Hi' },
      testsTaken: 0,
      interestCode: undefined,
      testerCode: undefined,
      page: 'home',
      guide: undefined,
      section: undefined,
    }),
  ) === 'fine',
);
is(
  'the stored note needs a date',
  says(feedbackNote, note()) !== 'fine' && says(feedbackNote, note({ sent: '2026-12-23T18:10:00Z' })) === 'fine',
);
for (const [what, o, want] of [
  ['no answers', { answers: {} }, /no answers/],
  ['a comment of only spaces', { answers: { comment: '  ' } }, /is empty/],
  ['a score of 6', { answers: { closerLook: 6 } }, /1 to 5/],
  ['an answer not on the list', { answers: { newMajor: 'maybe' } }, /newMajor/],
  ['a comment over 1,500', { answers: { comment: 'a'.repeat(1501) } }, /1,500/],
  ['a bad tester code', { testerCode: 'T 07!' }, /can only use/],
  ['an email field', { email: 'x' }, /email/],
  ['a guide on Browse', { page: 'browse-majors', section: undefined }, /only for a major/],
  ['an interest code with no tests', { testsTaken: 0 }, /before the first test/],
  ['a date set by the browser', { sent: '2020-01-01T00:00:00Z' }, /sent/],
])
  is(what + ' is refused', want.test(says(feedbackSent, note(o))), says(feedbackSent, note(o)));
console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
