// Tests how /dev/states reads docs/state-checks.md.
import fs from 'node:fs';
import built from '../apps/web/src/dev/built-states.js';
import { readStates } from '../apps/web/src/dev/states.js';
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
is('a state missing from a table is noticed', /says there are/.test(fails(() => readStates(doc.replace(/^\| Returning \|.*\n/m, '')))));
console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
