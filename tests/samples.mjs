// Tests the check that keeps samples out of data/, and the samples themselves.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { isRealText } from '../scripts/real-text.ts';
import { readTests } from '../schema/records.ts';
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'met-samples-'));
process.on('exit', () => fs.rmSync(T, { recursive: true, force: true }));
const D = path.join(T, 'data');
let good = 0,
  n = 0;
const is = (what, ok, saw = '') => {
  n++;
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Samples  ', what, ok ? '' : saw);
};
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const W = (f, o) => {
  fs.mkdirSync(path.dirname(path.join(D, f)), { recursive: true });
  fs.writeFileSync(path.join(D, f), JSON.stringify(o, null, 2));
};
const fresh = () => {
  fs.rmSync(D, { recursive: true, force: true });
  fs.cpSync('data', D, { recursive: true });
};
const check = () => {
  const r = spawnSync('node', ['scripts/check-copies.ts', '--data', D], { encoding: 'utf8' });
  return { stops: r.status === 1, says: r.stdout + r.stderr };
};
const refuses = (what, change, want) => {
  fresh();
  change();
  const r = check();
  is(what, r.stops && want.test(r.says), r.says);
};

fresh();
let r = check();
is('the real content passes', !r.stops, r.says);

// Every sample, copied by itself
const files = fs
  .readdirSync('fixtures', { recursive: true })
  .map((f) => f.split(path.sep).join('/'))
  .filter((f) => fs.statSync('fixtures/' + f).isFile() && !path.basename(f).startsWith('.') && !isRealText(f) && !['README.md', 'components.json'].includes(f));
const missed = files.filter((f) => {
  fresh();
  fs.mkdirSync(path.dirname(path.join(D, f)), { recursive: true });
  fs.copyFileSync('fixtures/' + f, path.join(D, f));
  const r = check();
  return !(r.stops && r.says.includes(f));
});
is(`each of the ${files.length} sample files is refused`, !missed.length && files.length > 40, 'got through: ' + missed.join(', '));

const record = (f, o, want) => refuses(`one record from ${f} is refused`, () => W(f, o), want);
record('figures/comparisons.json', { allJobs: J('fixtures/figures/comparisons.json').allJobs }, /allJobs is copied/);
record('figures/colleges.json', { sources: {}, colleges: [J('fixtures/figures/colleges.json').colleges[7]] }, /made-up college/);
record('outcome-groups.json', [J('fixtures/outcome-groups.json')[0]], /copied from/);
record('jobs/geologist.json', J('fixtures/jobs/hydrologist.json'), /made-up text/);
refuses('a sample guide with another name is refused', () => W('guides/biology.json', J('fixtures/guides/geology.json')), /guides\/biology.json: has made-up text/);
refuses('an edited sample is refused', () => W('guides/italian.json', { ...J('fixtures/guides/italian.json'), status: 'draft' }), /guides\/italian.json/);
refuses(
  'an example source is refused',
  () => W('sources/geology-page.json', { ...J('fixtures/sources/example-association.json'), title: 'A page' }),
  /an example source or link/,
);
refuses('pointing to an example source is refused', () => W('guides/biology.json', { tagline: { proof: [{ source: 'example-association', passage: 'x' }] } }), /an example source/);
refuses(
  'a made-up federal code is refused',
  () => W('majors.json', J('data/majors.json').map((m) => (m.id === 'geology' ? { ...m, federalCodes: { codes2020: ['99.0012'], codes2010: 'none' } } : m))),
  /majors.json: has a made-up federal code/,
);
refuses('a sample picture with another name is refused', () => fs.cpSync('fixtures/images/U8Zq6oXjAr0.webp', path.join(D, 'images/rock.webp')), /images\/rock.webp: is a copy/);

// Sign-offs
const signed = (name, k = 'signOff') => ({ status: 'draft', [k]: { name, date: '2026-12-25', version: '0123456789ab' } });
refuses('a sign-off from someone unlisted is refused', () => W('guides/biology.json', signed('Pat Lee')), /“Pat Lee”, who isn’t in reviewers.json/);
refuses('a typo fix from someone unlisted is refused', () => W('jobs/biologist.json', signed('Pat Lee', 'typoFix')), /typo fix by “Pat Lee”/);
refuses(
  'any sign-off is refused with no reviewer list',
  () => (fs.rmSync(path.join(D, 'reviewers.json')), W('guides/biology.json', signed('Richard'))),
  /who isn’t in reviewers.json/,
);
const passes = (what, change) => {
  fresh();
  change();
  const r = check();
  is(what, !r.stops, r.says);
};
passes('a listed reviewer’s sign-off passes', () => W('guides/biology.json', signed(J('data/reviewers.json')[0].name)));
passes('“made up of” and “made-up brands” in real text pass', () => W('guides/biology.json', { a: 'Cells are made up of smaller parts.', b: 'Try ads for made-up brands.' }));

// The samples do what fixtures/README.md says
const majors = new Set(J('data/majors.json').map((m) => m.id));
const saved = Object.fromEntries([0, 1, 2, 3, 12, 51].map((k) => [k, readTests(fs.readFileSync(`fixtures/histories/${k}-tests.json`, 'utf8'))]));
is('the histories hold 0, 1, 2, 3, 12 and 50 tests', Object.values(saved).map((t) => t.length).join() === '0,1,2,3,12,50');
is('after 51 tests, the newest 50 are left, numbered 2 to 51', saved[51][0].number === 2 && saved[51].at(-1).number === 51);
const tests = Object.values(saved).flat();
is('every major in a history is a real one', tests.every((t) => t.rounds.every((r) => majors.has(r.a) && majors.has(r.b))));
is(
  'no history repeats a matchup in a test, or keeps a major past five in a row',
  tests.every((t) => {
    const pairs = t.rounds.map((r) => [r.a, r.b].sort().join());
    let run = 0,
      last;
    return (
      new Set(pairs).size === pairs.length &&
      t.rounds.every((r) => {
        const win = r[r.pick];
        run = win === last ? run + 1 : 1;
        last = win;
        return run <= 5;
      })
    );
  }),
);
is(
  'every winner keeps its lens, unless it has won five in a row or the playoff starts',
  tests.every((t) => {
    let moved = 0;
    t.rounds.forEach((r, i) => {
      const before = t.rounds[i - 1];
      if (before && r[before.pick] !== before[before.pick]) moved++;
    });
    return moved <= t.rounds.length / 5 + 1;
  }),
);
const g = J('fixtures/guides/geology.json'),
  it = J('fixtures/guides/italian.json');
is(
  'the Geology guide has every optional part',
  g.status === 'published' && g.whatItsLike.video && g.careers.whatAiChanges && g.relatedMajors && g.getReady.collegesLookFor.transfer,
);
is(
  'the Italian guide leaves out the optional parts',
  it.status === 'published' && !it.whatItsLike.video && !it.relatedMajors && !it.getReady.collegesLookFor.transfer,
);
is('Motorsport Engineering has no federal code', J('fixtures/majors.json').find((m) => m.id === 'motorsport-engineering').federalCodes === 'none');
is('there are about 60 colleges', Math.abs(J('fixtures/figures/colleges.json').colleges.length - 60) <= 5);
console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
