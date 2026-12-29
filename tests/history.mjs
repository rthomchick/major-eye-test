// The history module: the only code that reads and writes saved tests and settings in the browser.
import fs from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { openHistory } from '../apps/web/src/history.ts';
import { savedTest, FORMAT } from '../schema/records.ts';
import { FIELDS } from '../schema/shared.ts';
let good = 0,
  n = 0;
const is = (what, saw, want = true) => {
  n++;
  const ok = isDeepStrictEqual(saw, want);
  if (ok) good++;
  console.log(
    ok ? '  ok ' : ' BAD ',
    'History  ',
    what,
    ok ? '' : `\n        came out as ${JSON.stringify(saw)}\n        should be   ${JSON.stringify(want)}`,
  );
};
const TESTS = 'met:sessions',
  SETTINGS = 'met:settings';

// A stand-in for the browser's storage. "room" is how many characters fit, and "blocked" refuses everything, as some browser settings do.
const browser = ({ saved = {}, room = Infinity, blocked = false } = {}) => {
  const kept = new Map(Object.entries(saved).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));
  const size = () => [...kept].reduce((sum, [k, v]) => sum + k.length + v.length, 0);
  const open = () => {
    if (blocked) throw new DOMException('The operation is insecure.', 'SecurityError');
    return {
      getItem: (k) => kept.get(k) ?? null,
      removeItem: (k) => void kept.delete(k),
      setItem: (k, v) => {
        if (size() - (kept.has(k) ? k.length + kept.get(k).length : 0) + k.length + v.length > room)
          throw new DOMException('Full', 'QuotaExceededError');
        kept.set(k, v);
      },
    };
  };
  return { kept, open, size };
};
const MAJORS = ['geology', 'hydrology', 'horticulture', 'microbiology'];
let ids = 0;
const history = (b, majors = MAJORS) =>
  openHistory({
    storage: b.open,
    now: () => new Date('2026-12-26T18:05:00Z'),
    newId: () => `00000000-0000-4000-8000-00000000000${++ids}`,
    majors: majors.map((id) => ({ id })),
  });
const setup = { rounds: 25, fields: ['SCI', 'AGR'], showDescriptions: true };
const rounds = ['hydrology', 'horticulture', 'microbiology'].map((b) => ({
  a: 'geology',
  b,
  pick: 'a',
  ms: 2100,
}));
const test = (number, o = {}) => ({
  number,
  finished: '2026-12-23T18:05:00Z',
  setup,
  rounds,
  ...o,
});
const file = (...tests) => ({ format: FORMAT, tests });
const numbers = (h) => h.tests().map((t) => t.number);
const inStorage = (b, key = TESTS) => JSON.parse(b.kept.get(key) ?? 'null');

// No tests
{
  const b = browser(),
    h = history(b);
  is('no tests: an empty list, and no crash', [h.tests(), h.test(1), h.canSave()], [[], undefined, true]);
  is('looking at an empty history stores nothing', b.kept.size, 0);
  is('the first test is number 1', h.saveTest({ setup, rounds }), {
    saved: true,
    number: 1,
  });
  is('it’s stored with its date and the format number', inStorage(b), file(test(1, { finished: '2026-12-26T18:05:00.000Z' })));
  is('it passes the schema, and opens by number', [savedTest.safeParse(h.test(1)).success, h.test(1)?.number], [true, 1]);
  is(
    'a test with fewer than three picks isn’t saved',
    [h.saveTest({ setup, rounds: rounds.slice(1) }), numbers(h)],
    [{ saved: false, why: 'not-valid' }, [1]],
  );
  is('extra details about a student aren’t saved', h.saveTest({ setup, rounds: rounds.map((r) => ({ ...r, name: 'x' })) }), {
    saved: false,
    why: 'not-valid',
  });
}
// One damaged test among good ones
{
  const b = browser({
      saved: { [TESTS]: file(test(1), test(2, { rounds: '?' }), test(3)) },
    }),
    h = history(b);
  is('a damaged test is skipped, and the rest show', numbers(h), [1, 3]);
  is('reading doesn’t change what’s stored', inStorage(b).tests.length, 3);
  is(
    'the next test is number 4, and the damaged one goes',
    [h.saveTest({ setup, rounds }), numbers(h), inStorage(b).tests.length],
    [{ saved: true, number: 4 }, [1, 3, 4], 3],
  );
}
{
  const h = history(
    browser({
      saved: { [TESTS]: file(test(1), test(2), test(3, { rounds: '?' })) },
    }),
  );
  is('if the newest is damaged, its number isn’t used again', [h.saveTest({ setup, rounds }).number, numbers(h)], [4, [1, 2, 4]]);
}
for (const [what, number] of [
  ['missing', undefined],
  ['a word', 'three'],
  ['not a real count', 1e300],
  ['negative', -5],
]) {
  const h = history(browser({ saved: { [TESTS]: file(test(1), test(number)) } }));
  is(`a damaged number that’s ${what} is ignored`, h.saveTest({ setup, rounds }).number, 2);
}
for (const [what, raw] of [
  ['cut off', '{"format":1,"tests":[{"num'],
  ['something else', '"hello"'],
  ['a list with nothing in it', '{"format":1,"tests":[null]}'],
]) {
  const h = history(browser({ saved: { [TESTS]: raw } }));
  is(`saved tests that are ${what}: no crash, and the next test is number 1`, [h.tests(), h.saveTest({ setup, rounds }).number], [[], 1]);
}
// A 51st test
{
  const b = browser({
      saved: {
        [TESTS]: file(...Array.from({ length: 50 }, (_, i) => test(i + 1))),
      },
    }),
    h = history(b);
  is('the 51st test is number 51', h.saveTest({ setup, rounds }).number, 51);
  is('the oldest drops off, and the numbers stay', [h.tests().length, numbers(h)[0], numbers(h).at(-1), h.test(1)], [50, 2, 51, undefined]);
}
{
  const saved = JSON.parse(fs.readFileSync('fixtures/histories/51-tests.json', 'utf8'));
  const b = browser({ saved: { [TESTS]: saved } });
  const h = history(
    b,
    JSON.parse(fs.readFileSync('data/majors.json', 'utf8')).map((m) => m.id),
  );
  is(
    'the sample with 51 tests taken: 2 to 51, then 52',
    [numbers(h).length, numbers(h)[0], h.saveTest({ setup, rounds }).number, numbers(h)[0]],
    [50, 2, 52, 3],
  );
}
// Storage that's blocked or full
{
  const h = history(browser({ blocked: true }));
  is(
    'blocked storage: says it can’t save, and nothing crashes',
    [h.canSave(), h.tests(), h.saveTest({ setup, rounds }), h.saveSettings({ rounds: 15 }), h.deleteAll()],
    [false, [], { saved: false, why: 'storage' }, false, false],
  );
  is('blocked storage: settings are the usual ones', [h.settings().rounds, h.settings().fields], [25, FIELDS]);
}
{
  const full = file(test(1), test(2), test(3), test(4));
  const b = browser({ saved: { [TESTS]: full } });
  const h = history(browser({ saved: { [TESTS]: full }, room: b.size() + 10 }));
  is('full storage: the oldest test makes room', [h.saveTest({ setup, rounds }), numbers(h)], [{ saved: true, number: 5 }, [2, 3, 4, 5]]);
}
{
  const b = browser({ saved: { [TESTS]: file(test(1), test(2)) }, room: 500 }),
    h = history(b),
    before = b.kept.get(TESTS);
  const long = Array.from({ length: 40 }, () => rounds[0]);
  is(
    'no room even for the new test alone: it says so, and keeps the old ones',
    [h.saveTest({ setup: { ...setup, rounds: 40 }, rounds: long }), b.kept.get(TESTS) === before],
    [{ saved: false, why: 'storage' }, true],
  );
  is(
    'no room for settings: it says so',
    [history(browser({ room: 5 })).canSave(), history(browser({ room: 5 })).saveSettings({ rounds: 15 })],
    [false, false],
  );
}
{
  const b = browser({ saved: { [TESTS]: file(test(1), test(2)) } }),
    before = b.kept.get(TESTS);
  const unreadable = { ...b, open: () => ({ ...b.open(), getItem: () => { throw new DOMException('Refused', 'SecurityError'); } }) }; // prettier-ignore
  const h = history(unreadable);
  is(
    'if the browser won’t show the saved tests, nothing is written over them',
    [h.canSave(), h.saveTest({ setup, rounds }), h.saveSettings({ rounds: 15 }), b.kept.get(TESTS) === before],
    [false, { saved: false, why: 'storage' }, false, true],
  );
}
{
  const h = history(browser({ saved: { [TESTS]: file(test(1), test(Number.MAX_SAFE_INTEGER, { rounds: '?' })) } }));
  is('a damaged number too big to count on from is ignored', h.saveTest({ setup, rounds }).number, 2);
}
// Data from a later version of the app, such as when an old tab is still open
{
  const later = { [TESTS]: { format: FORMAT + 1, tests: [test(1), test(2)] }, [SETTINGS]: { format: FORMAT + 1, rounds: 15 } };
  const b = browser({ saved: later }),
    h = history(b);
  is(
    'a later version’s tests and settings are never written over',
    [h.canSave(), h.saveTest({ setup, rounds }), h.saveSettings({ rounds: 40 }), inStorage(b), inStorage(b, SETTINGS)],
    [false, { saved: false, why: 'storage' }, false, later[TESTS], later[SETTINGS]],
  );
}
// Asking whether anything can be saved
{
  const before = { format: FORMAT, rounds: 15, testerCode: 'T07' };
  const b = browser({ saved: { [SETTINGS]: before, [TESTS]: file(test(1)) } });
  is(
    'asking whether it can save changes nothing',
    [history(b).canSave(), inStorage(b, SETTINGS), inStorage(b)],
    [true, before, file(test(1))],
  );
  const tests = { [TESTS]: file(test(1), test(2)) };
  is(
    'full storage with saved tests still counts as able to save',
    history(browser({ saved: tests, room: browser({ saved: tests }).size() })).canSave(),
  );
}
{
  const b = browser();
  history(b).saveTest({ setup, rounds: rounds.map((r, i) => ({ ...r, ms: [2100.4, 1999.6, -3][i] })) });
  is(
    'pick times are saved as whole numbers, never below 0',
    inStorage(b)?.tests[0].rounds.map((r) => r.ms),
    [2100, 2000, 0],
  );
}
// Majors that were switched off, or aren't there at all
{
  const real = JSON.parse(fs.readFileSync('data/majors.json', 'utf8')).map((m) => ({ ...m, inTheTest: m.id !== 'geology' }));
  const h = openHistory({
    storage: browser({ saved: { [TESTS]: file(test(1), test(2)) } }).open,
    now: () => new Date(),
    newId: () => '',
    majors: real,
  });
  is('a test with a major that’s been switched off since still opens', numbers(h), [1, 2]);
}
{
  const gone = test(2, {
    rounds: rounds.map((r, i) => (i ? r : { ...r, b: 'phrenology' })),
  });
  const b = browser({ saved: { [TESTS]: file(test(1), gone, test(3)) } }),
    h = history(b);
  is('a test with a major that isn’t there at all is skipped', [numbers(h), h.test(2)], [[1, 3], undefined]);
  h.saveTest({ setup, rounds });
  is(
    'it stays in storage, in case the major comes back',
    inStorage(b).tests.map((t) => t.number),
    [1, 2, 3, 4],
  );
}
// Settings
{
  const b = browser(),
    h = history(b);
  is('settings start at 25 rounds, all fields, descriptions on, high school', h.settings(), {
    rounds: 25,
    fields: FIELDS,
    showDescriptions: true,
    route: 'high-school',
    unlockSeen: false,
    testerCode: undefined,
    browserId: undefined,
  });
  is(
    'one change is saved and the rest stay',
    [h.saveSettings({ rounds: 'until-done' }), h.saveSettings({ route: 'community-college' }), h.settings().rounds, h.settings().route],
    [true, true, 'until-done', 'community-college'],
  );
  is('settings carry the format number', inStorage(b, SETTINGS).format, FORMAT);
  is('a counselor’s 20 rounds are never saved', [h.saveSettings({ rounds: 20 }), h.settings().rounds], [false, 'until-done']);
  is('no fields at all are never saved', [h.saveSettings({ fields: [] }), h.settings().fields], [false, FIELDS]);
  is(
    'a setting that isn’t on the list is never saved',
    [h.saveSettings({ email: 'x' }), 'email' in inStorage(b, SETTINGS)],
    [false, false],
  );
  const id = h.browserId();
  is('the random browser ID is made once, then kept', [h.browserId(), history(b).browserId()], [id, id]);
}
{
  const h = history(
    browser({
      saved: { [SETTINGS]: { format: FORMAT, rounds: 999, fields: ['SCI'] } },
    }),
  );
  is('one damaged setting falls back by itself', [h.settings().rounds, h.settings().fields], [25, ['SCI']]);
  is('unreadable settings give the usual ones', history(browser({ saved: { [SETTINGS]: '{oops' } })).settings().rounds, 25);
}
{
  const h = history(browser());
  h.settings().fields.pop();
  is('changing a copy of the settings changes nothing else', [h.settings().fields.length, FIELDS.length], [10, 10]);
}
// Delete all my tests
{
  const b = browser({ saved: { [TESTS]: file(test(1)) } });
  const refuses = {
    ...b,
    open: () => ({
      ...b.open(),
      removeItem: () => {
        throw new DOMException('Refused', 'SecurityError');
      },
    }),
  };
  is('if the browser won’t delete the tests, it says so', [history(refuses).deleteAll(), b.kept.has(TESTS)], [false, true]);
}
{
  const b = browser({ saved: { [TESTS]: file(test(8), test(9)) } }),
    h = history(b);
  h.saveSettings({
    rounds: 15,
    fields: ['SCI'],
    showDescriptions: false,
    unlockSeen: true,
    route: 'community-college',
    testerCode: 'T07',
  });
  const id = h.browserId();
  is('Delete all my tests removes the tests', [h.deleteAll(), h.tests(), b.kept.has(TESTS)], [true, [], false]);
  is('it resets the setup and the unlocked message, forgets the tester code and the browser’s ID, and keeps the route', h.settings(), {
    rounds: 25,
    fields: FIELDS,
    showDescriptions: true,
    route: 'community-college',
    unlockSeen: false,
    testerCode: undefined,
    browserId: undefined,
  });
  is('neither is left in storage', ['T07', id].filter((what) => JSON.stringify([...b.kept]).includes(what)), []);
  is('feedback sent later gets a new ID', h.browserId() !== id, true);
  is('numbering starts again at 1', h.saveTest({ setup, rounds }).number, 1);
}
// Nothing else in the app may touch saved tests or settings. feedback/waiting.ts keeps the notes that wait to send, and nothing else.
{
  const app = 'apps/web/src';
  const WAITING = path.join('feedback', 'waiting.ts');
  const code = fs.readdirSync(app, { recursive: true }).filter((f) => /\.(astro|[cm]?[jt]sx?)$/.test(f) && f !== 'history.ts');
  const using = (what, files) => files.filter((f) => what.test(fs.readFileSync(path.join(app, f), 'utf8')));
  is('no other file in the app uses the browser’s saved data', using(/localStorage|met:(sessions|settings)/, code.filter((f) => f !== WAITING)), []);
  is('the file for waiting notes never names saved tests or settings', using(/met:(sessions|settings)/, [WAITING]), []);
}
console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
