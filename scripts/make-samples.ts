// Puts together .samples/, the content of the sample build: the 290 real majors and the site's real words from data/,
// with everything else from fixtures/. The folder is made again each time, and Git ignores it.
import fs from 'node:fs';
import path from 'node:path';
import { REAL_TEXT } from './real-text.ts';

const OUT = '.samples';
const read = (f: string) => JSON.parse(fs.readFileSync(f, 'utf8'));

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync('fixtures', OUT, { recursive: true });
for (const f of ['components.json', 'histories', 'long-guide.json', 'README.md']) fs.rmSync(path.join(OUT, f), { recursive: true, force: true }); // not site content
for (const f of REAL_TEXT) {
  fs.rmSync(path.join(OUT, f), { recursive: true, force: true });
  fs.cpSync(path.join('data', f), path.join(OUT, f), { recursive: true });
}

// These details of a major go with the sample figures, so only the majors with samples have them. The rest show their “missing” states.
const samples = Object.fromEntries(read('fixtures/majors.json').map((m: any) => [m.id, m]));
const majors = read('data/majors.json').map(({ federalCodes, outcomeGroups, usuallyOfferedWithin, showGrowth, ...real }: any) => {
  const s = samples[real.id];
  if (!s) return real;
  delete samples[real.id];
  return {
    ...real,
    nameInSentence: real.nameInSentence ?? s.nameInSentence,
    ...Object.fromEntries(['federalCodes', 'outcomeGroups', 'usuallyOfferedWithin', 'showGrowth'].filter((k) => k in s).map((k) => [k, s[k]])),
  };
});
const lost = Object.keys(samples);
if (lost.length) {
  console.log(`STOP  fixtures/majors.json: ${lost.join(', ')} isn’t in data/majors.json`);
  process.exit(1);
}
fs.writeFileSync(path.join(OUT, 'majors.json'), JSON.stringify(majors, null, 2) + '\n');
console.log(`${OUT}: ${majors.length} real majors, with samples for ${read('fixtures/majors.json').length} of them`);
