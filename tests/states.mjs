// Tests how /dev/states reads docs/state-checks.md.
import fs from 'node:fs';
import built, { testedOnly } from '../apps/web/src/dev/built-states.js';
import { readStates } from '../apps/web/src/dev/states.js';
import { spawnSync } from 'node:child_process';
let good = 0,
  n = 0;
const is = (what, ok, saw = '') => {
  n++;
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'States   ', what, ok ? '' : saw);
};
const fails = (run) => {
  try {
    run();
    return '';
  } catch (e) {
    return e.message;
  }
};
const doc = fs.readFileSync('docs/state-checks.md', 'utf8');
const pages = readStates(doc, built);
const all = pages.flatMap((p) => p.states);
is('every table in the document is read', pages.length === (doc.match(/^\| State \| How to check \| Image \|$/gm) ?? []).length);
is('every state has a name and a way to check it', all.every((s) => s.name && s.check));
// The document's own totals, from its first table
const totals = [...doc.matchAll(/^\| (Matches its image|Nearest image|First screenshots|Automatic test) \| (\d+) \|/gm)];
is(
  'each way of checking adds up to the document’s total',
  totals.length === 4 && totals.every(([, check, count]) => all.filter((s) => s.check === check).length === +count),
);
is('a state with an address opens', readStates(doc, { Home: { 'First visit': '/x' } }).find((p) => p.page === 'Home').states[0].href === '/x');
is('a misspelled state is refused', /isn’t in docs/.test(fails(() => readStates(doc, { Home: { 'Frist visit': '/x' } }))));
// What the list says when a state has no page to open
const says = (list) => list.flatMap((p) => p.states.filter((s) => !s.href).map((s) => `${p.page}: ${s.name}: ${s.says}`));
const none = says(readStates(doc, built, testedOnly));
is('every state opens, or has an automatic test', !none.some((s) => /Not built yet/.test(s)) && none.length > 0, none.join('\n'));
is('a state with a test and no page says “Automatic test only”', none.every((s) => s.endsWith(': Automatic test only')), none.join('\n'));
is('a state with neither still says “Not built yet”', says(readStates(doc, {}, {})).every((s) => s.endsWith(': Not built yet')));
is('a misspelled state with a test is refused', /isn’t in docs/.test(fails(() => readStates(doc, {}, { Major: { 'Toss-up': ['tests/major.mjs', 'x'] } }))));
is('a state can’t have a page and be marked as having none', /has a page/.test(fails(() => readStates(doc, { Home: { 'First visit': '/x' } }, { Home: { 'First visit': ['tests/home.mjs', 'x'] } }))));
is('Major with three or more tests opens its page', built.Major['Three or more tests'] === '/dev/states/major/three-tests');
// The tests it names have to be there, and pass
for (const [page, states] of Object.entries(testedOnly))
  for (const [state, [file, name]] of Object.entries(states)) {
    if (file.startsWith('scripts/behavior/')) {
      // These need a browser, so “npm run check” runs them. Here, only that it's there.
      is(`${page}: ${state} has its test in ${file}`, fs.readFileSync(file, 'utf8').includes(`'${name}'`));
      continue;
    }
    const { stdout } = spawnSync('node', [file], { encoding: 'utf8' });
    is(`${page}: ${state} has a test in ${file} that passes`, stdout.split('\n').some((l) => /^\s*ok /.test(l) && l.includes(name)), name);
  }
is('a state missing from a table is noticed', /says there are/.test(fails(() => readStates(doc.replace(/^\| Returning \|.*\n/m, '')))));
console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
