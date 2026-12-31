// Tests what the guide skills read: the report on one guide, and “to fix” kept apart from what a later stage supplies.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'met-report-'));
process.on('exit', () => fs.rmSync(T, { recursive: true, force: true }));
let good = 0,
  n = 0;
const is = (what, ok, saw = '') => {
  n++;
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Report   ', what, ok ? '' : saw);
};
const at = (f) => path.join(T, f);
const change = (f, fn) => {
  const o = JSON.parse(fs.readFileSync(at(f), 'utf8'));
  fs.writeFileSync(at(f), JSON.stringify(fn(o) ?? o, null, 2));
};
const remove = (f) => fs.rmSync(at(f), { recursive: true, force: true });
const check = (...more) => {
  const r = spawnSync('node', ['scripts/check.ts', '--data', T, ...more], { encoding: 'utf8' });
  return { code: r.status, says: r.stdout + r.stderr };
};
/** The report on a guide, after one change to fresh samples */
const report = (id, breakIt = () => {}) => {
  fs.rmSync(T, { recursive: true, force: true });
  fs.cpSync('fixtures', T, { recursive: true });
  breakIt();
  return check('--guide', id);
};
const SKIPPED = /NOT FULLY CHECKED/;
const DRAFT = 'guides/hydrology.json'; // an unfinished draft
const JOB = 'jobs/geological-technician.json'; // not signed yet

// ---------- Checks that were skipped ----------
const whole = report('hydrology');
is('nothing broken: the whole report, with no warning', whole.code === 0 && !SKIPPED.test(whole.says) && /Still to write \(10\)/.test(whole.says), whole.says);
for (const [what, file, breakIt] of [
  ['a mistake in a list', 'fields.json SCI: name is missing', () => change('fields.json', (l) => void delete l[0].name)],
  ['a file that can’t be read', 'quotes.json: isn’t readable JSON', () => fs.writeFileSync(at('quotes.json'), '[{')],
  ['a missing file', 'slider-pairs.json: the file is missing', () => remove('slider-pairs.json')],
  ['a mistake in one of its jobs', `${JOB}: name is missing`, () => change(JOB, (j) => void delete j.name)],
  ['a mistake in another guide', 'guides/geology.json: status can’t be "done"', () => change('guides/geology.json', (g) => void (g.status = 'done'))],
]) {
  const r = report('hydrology', breakIt);
  is(`${what}: says that checks were skipped, and names the file`, r.code === 1 && SKIPPED.test(r.says) && r.says.includes(`  - ${file}`), r.says);
}
const many = report('hydrology', () => change('majors.json', (l) => l.forEach((m) => delete m.mathLevel)));
is('a mistake in many records: names ten, and counts the rest', (many.says.match(/ {2}- majors\.json/g) ?? []).length <= 10 && /and \d+ more/.test(many.says), many.says);
const own = report('hydrology', () => change(DRAFT, (g) => void (g.status = 'done')));
is('a mistake in the guide itself: says to fix that first, and blames no other file', SKIPPED.test(own.says) && /To fix \(1\)/.test(own.says) && !/other file/.test(own.says), own.says);
const later = report('hydrology', () => change(DRAFT, (g) => void (g.careers.jobs[0].job = 'nobody')));
is('a mistake that skips nothing: no warning', later.code === 1 && !SKIPPED.test(later.says) && /a job called “nobody”/.test(later.says), later.says);

// ---------- A guide that can't be read isn't a guide that doesn't exist ----------
const unreadable = report('hydrology', () => fs.writeFileSync(at(DRAFT), '{'));
is('a guide file that can’t be read says so', unreadable.code === 1 && /^hydrology: the guide’s file can’t be read/.test(unreadable.says) && !/no guide yet/.test(unreadable.says), unreadable.says);
const none = report('biology');
is('a major with no guide file says “no guide yet”', /^biology: no guide yet/.test(none.says), none.says);

// ---------- Text that's too long, in a draft and in a job that isn't signed ----------
const long = report('hydrology', () => {
  change(DRAFT, (g) => void (g.tagline.text = 'x'.repeat(97)));
  change(JOB, (j) => void (j.description.text = 'x'.repeat(130) + '[a]'));
});
is('a draft’s report names the field, its length and the limit', long.says.includes('  - tagline is 97 characters; the limit is 85'), long.says);
const everything = check('--quiet');
is('the full run does the same for an unsigned job', everything.says.includes(`STOP  ${JOB}: description is 130 characters; the limit is 120`), everything.says);
report('hydrology', () => {
  change(DRAFT, (g) => void (g.tagline.text = 'x'.repeat(85)));
  change(JOB, (j) => void (j.description.text = 'x'.repeat(120) + '[a]'));
});
is('text right at the limit is fine, and a source marker doesn’t count', /^0 to fix/m.test(check('--quiet').says), check('--quiet').says);

// ---------- What a later stage supplies is never “to fix” ----------
const early = () => {
  for (const f of ['employer-names.json', 'outcome-groups.json', 'official-sources.json', 'photos.json', 'quotes.json', 'figures']) remove(f);
  change('majors.json', (l) => l.map(({ nameInSentence, federalCodes, outcomeGroups, usuallyOfferedWithin, ...m }) => m));
  for (const f of fs.readdirSync(at('jobs'))) change(`jobs/${f}`, ({ signOff, ...j }) => j);
  for (const f of ['geology', 'italian']) change(`guides/${f}.json`, ({ signOff, ...g }) => ({ ...g, status: 'draft' }));
};
const draft = report('geology', early);
is('no figures and no signed jobs: the draft’s report lists them as still to come', draft.code === 0 && /has no figures yet/.test(draft.says) && /isn’t approved yet/.test(draft.says) && !/To fix/.test(draft.says), draft.says);
const full = check('--quiet');
is('and the full run says “0 to fix”, with the rest listed as missing', full.code === 0 && /^0 to fix, .* [1-9]\d* missing until a later stage$/m.test(full.says), full.says);
change('fields.json', (l) => void delete l[0].name);
const mixed = check('--quiet');
is('a real mistake beside them is the only thing to fix', mixed.code === 1 && /^1 to fix/m.test(mixed.says), mixed.says);

console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
