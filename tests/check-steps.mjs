// Tests that GitHub's computers run every check between them. If one were left out, nobody would notice: the rest would still pass.
import fs from 'node:fs';
import { computers, everything, share } from '../scripts/check-steps.ts';
let good = 0,
  n = 0;
const is = (what, ok, saw = '') => {
  n++;
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Computers', what, ok ? '' : JSON.stringify(saw));
};
const all = Object.entries(computers);
for (const step of everything) {
  const on = all.filter(([, c]) => c.steps.includes(step)).map(([, c]) => (step.sharedOut ? c.group : 'whole'));
  const halves = on.map((g) => String(g).split('/').map(Number));
  const whole = step.sharedOut ? on.length > 0 && halves.every(([, of]) => of === on.length) && new Set(on).size === on.length : on.length > 0;
  is(`“${step.name}” runs${step.sharedOut ? ' in full, a share on each computer' : ''}`, whole, on);
}
is('a check’s build is on the same computer', all.every(([, c]) => c.steps.every((s) => !s.needs || c.steps.includes(s.needs))));
is('only a check that can be shared out gets a share', all.every(([, c]) => !c.group || c.steps.some((s) => s.sharedOut)));

for (const count of [0, 1, 2, 7, 301])
  for (const of of [1, 2, 3]) {
    const items = Array.from({ length: count }, (_, i) => i);
    const back = Array.from({ length: of }, (_, i) => share(items, `${i + 1}/${of}`)).flat();
    is(`${count} things in ${of} shares: each is in one, and none is lost`, back.length === count && new Set(back).size === count, back.length);
  }
is('no share means everything', share([1, 2, 3], '').length === 3);
for (const wrong of ['0/2', '3/2', '2', 'half', '1/0']) {
  let stopped = false;
  try {
    share([1, 2, 3], wrong);
  } catch {
    stopped = true;
  }
  is(`a share called “${wrong}” stops the check`, stopped);
}

const file = fs.readFileSync('.github/workflows/check.yml', 'utf8');
const listed = [...(file.match(/\n +computer:\n((?: +- .+\n)+)/)?.[1] ?? '').matchAll(/- (.+)/g)].map((m) => m[1]);
is('GitHub’s list has the same computers', JSON.stringify([...listed].sort()) === JSON.stringify(Object.keys(computers).sort()), listed);
// GitHub counts a skipped job as passed, so the last job has to run whatever happened, and say what happened
const last = file.slice(file.indexOf('\n  check:'));
is('“Check everything” waits for all of them, always runs, and passes only if they all did', /\n    name: Check everything\n/.test(last) && /\n    needs: parts\n/.test(last) && /\n    if: always\(\)\n/.test(last) && last.includes('test "${{ needs.parts.result }}" = success'), last);
is('one computer’s failure doesn’t hide the others’', /fail-fast: false/.test(file) && !/continue-on-error/.test(file));

console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
