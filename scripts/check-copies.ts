// Keeps made-up content and unknown sign-offs out of data/. It runs before every live build. Stops if data/ has:
//   - a copy of a sample from fixtures/
//   - anything that's marked as made up, or an example source
//   - a sign-off from someone who isn't in data/reviewers.json
//   --data <folder>, --samples <folder>   use other locations
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { isRealText } from './real-text.ts';

const arg = (n: string, or: string) => {
  const i = process.argv.indexOf('--' + n);
  return i < 0 ? or : process.argv[i + 1];
};
const DATA = arg('data', 'data'),
  SAMPLES = arg('samples', 'fixtures');
const stops: string[] = [];

const files = (dir: string) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile() && !f.name.startsWith('.'))
        .map((f) => path.relative(dir, path.join(f.parentPath, f.name)).split(path.sep).join('/'))
        .sort()
    : [];
const read = (dir: string, f: string) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  } catch {
    return undefined; // scripts/check.ts reports files it can't read
  }
};

// Every sample carries at least one of these marks. fixtures/README.md explains them.
const MARKS: [RegExp, string][] = [
  [/^example-|\bexample\.(org|com|net|edu|gov)\b/, 'an example source or link'],
  // With a capital M, or in a link. Real text can say “real or made-up brands” or “made up of cells”.
  [/\bMade-up\b|^Made up\.?$|[/@]made-up\b|^madeup/, 'made-up text'],
  [/^Example [A-Z]/, 'a made-up name'],
  [/^99\.\d{4}$/, 'a made-up federal code'],
  [/^999\d{3}$/, 'a made-up college'],
];
const strings = (o: any): string[] =>
  typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => [...(Array.isArray(o) ? [] : [k]), ...strings(v)]) : [];

/** The parts of a file that could be copied one at a time: each record in a list, or each part of a single record. */
const parts = (f: string, o: any): [string, string][] => {
  const each: [string, any][] = Array.isArray(o)
    ? o.map((x, i) => [String(x?.id ?? i + 1), x])
    : Object.entries(o ?? {}).flatMap(([k, v]): [string, any][] =>
        // Which sources a file uses can rightly be the same in both folders
        k === 'sources' ? [] : Array.isArray(v) ? v.map((x, i): [string, any] => [String(x?.id ?? `${k} ${i + 1}`), x]) : [[k, { [k]: v }]],
      );
  return each.map(([k, v]): [string, string] => [k, JSON.stringify(v)]).filter(([, v]) => v.length > 40 || f === 'figures/us-map.json');
};
const hash = (dir: string, f: string) => createHash('sha256').update(fs.readFileSync(path.join(dir, f))).digest('hex');

const samples = files(SAMPLES).filter((f) => !isRealText(f) && f !== 'majors.json'); // the majors' names and descriptions are real
const pictures = Object.fromEntries(samples.filter((f) => !f.endsWith('.json')).map((f) => [hash(SAMPLES, f), f]));

for (const f of files(DATA)) {
  if (!f.endsWith('.json')) {
    const same = pictures[hash(DATA, f)];
    if (same) stops.push(`${f}: is a copy of the sample ${SAMPLES}/${same}`);
    continue;
  }
  const o = read(DATA, f);
  if (o === undefined) continue;
  if (path.basename(f).startsWith('example-')) stops.push(`${f}: is an example source`);

  const theirs = samples.includes(f) ? new Set(parts(f, read(SAMPLES, f)).map(([, v]) => v)) : new Set();
  const copied = parts(f, o).filter(([, v]) => theirs.has(v));
  if (copied.length) stops.push(`${f}: ${copied.length === 1 ? copied[0][0] + ' is' : `${copied.length} parts are`} copied from ${SAMPLES}/${f}`);

  const all = strings(o);
  for (const [mark, what] of MARKS) {
    const found = all.filter((s) => mark.test(s));
    if (found.length) stops.push(`${f}: has ${what}, “${found[0].slice(0, 80)}”${found.length > 1 ? `, and ${found.length - 1} more` : ''}`);
  }
}

const people = new Set((read(DATA, 'reviewers.json') ?? []).map((r: any) => r.name));
for (const f of files(DATA).filter((f) => /^(guides|jobs)\/.*\.json$/.test(f))) {
  const o = read(DATA, f);
  if (o?.signOff && !people.has(o.signOff.name)) stops.push(`${f}: is signed off by “${o.signOff.name}”, who isn’t in reviewers.json`);
  if (o?.typoFix && !people.has(o.typoFix.name)) stops.push(`${f}: has a typo fix by “${o.typoFix.name}”, who isn’t in reviewers.json`);
}

stops.forEach((s) => console.log('STOP  ' + s));
console.log(stops.length ? `${stops.length} made-up or unsigned. Samples stay in ${SAMPLES}/` : 'No samples, example sources or unknown sign-offs in ' + DATA);
process.exit(stops.length ? 1 : 0);
