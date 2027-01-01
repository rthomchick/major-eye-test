// Runs every test file, side by side, so they finish sooner. Shows each result, then the totals.
import { spawn } from 'node:child_process';
import os from 'node:os';
const GROUPS = 6;
const jobs = [
  ...Array.from({ length: GROUPS }, (_, i) => ['tests/broken.mjs', { GROUP: `${i + 1}/${GROUPS}` }]),
  ['tests/records.mjs'],
  ['tests/feedback.mjs'],
  ['tests/scoring.mjs'],
  ['tests/matchups.mjs'],
  ['tests/history.mjs'],
  ['tests/majors.mjs'],
  ['tests/related-majors.mjs'],
  ['tests/home.mjs'],
  ['tests/browse.mjs'],
  ['tests/test.mjs'],
  ['tests/results.mjs'],
  ['tests/major.mjs'],
  ['tests/how-it-works.mjs'],
  ['tests/colleges.mjs'],
  ['tests/photos.mjs'],
  ['tests/samples.mjs'],
  ['tests/guide-report.mjs'],
  ['tests/review.mjs'],
  ['tests/sign-off.mjs'],
  ['tests/links.mjs'],
  ['tests/downloads.mjs'],
  ['tests/figures.mjs'],
  ['tests/states.mjs'],
  ['tests/tokens.mjs'],
  ['tests/screenshots.mjs'],
  ['tests/check-steps.mjs'],
  ['tests/printed.mjs'],
];
const run = ([file, env]) =>
  new Promise((done) => {
    const p = spawn('node', [file], { env: { ...process.env, ...env } });
    let out = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (out += d));
    p.on('close', (code) => done({ file, code, out }));
  });
const results = [];
const next = async () => {
  while (jobs.length) results.push(await run(jobs.shift()));
};
await Promise.all(Array.from({ length: Math.min(GROUPS, Math.max(2, os.availableParallelism() - 2)) }, next));
results.sort((a, b) => a.file.localeCompare(b.file));
let good = 0,
  total = 0;
for (const r of results) {
  console.log(r.out.trimEnd());
  const m = r.out.match(/(\d+) of (\d+) came out right/);
  if (m) (good += +m[1]), (total += +m[2]);
}
const crashed = results.filter((r) => !/came out right/.test(r.out)).map((r) => r.file);
crashed.forEach((f) => console.log(` BAD  ${f} stopped before the end`));
console.log(`\nAll tests: ${good} of ${total} came out right`);
process.exitCode = good === total && !crashed.length && results.every((r) => r.code === 0) ? 0 : 1;
