// "npm run downloads": confirms that every yearly download is in downloads/ and is the right file.
// If they all are, it records each one's name, data year and download date in data/figures/sources.json. If any isn't, it changes nothing.
//   npm run downloads
//   --from <folder>, --data <folder>   other locations
// It needs no internet. git ignores downloads/, so this isn't part of "npm run check".
import fs from 'node:fs';
import path from 'node:path';
import { lookAt } from './download-list.ts';

const arg = (n: string, or: string) => {
  const i = process.argv.indexOf('--' + n);
  return i < 0 ? or : process.argv[i + 1];
};
const FROM = arg('from', 'downloads');
const SOURCES = path.join(arg('data', 'data'), 'figures', 'sources.json');

const { files, extra } = lookAt(FROM);
for (const { d, record, wrong } of files) {
  console.log(record ? `  ok   ${d.file}: ${d.dataYears.join(' and ')}, downloaded ${record.downloaded}` : `STOP   ${d.file} ${wrong}`);
  console.log(`       ${d.usedFor}${wrong ? `\n       Get it from ${d.link}` : ''}`);
}
if (extra.length) console.log(`\nNot on the list, so nothing uses them: ${extra.join(', ')}`);
const bad = files.filter((f) => f.wrong).length;
if (bad) {
  console.log(`\n${bad} of ${files.length} files are missing or wrong. Nothing was recorded. Keep each file’s own name, and leave zip files zipped.`);
  process.exit(1);
}

const text = fs.existsSync(SOURCES) ? fs.readFileSync(SOURCES, 'utf8') : '[]\n';
let old: any[];
try {
  old = JSON.parse(text);
} catch {
  console.log(`\nSTOP   ${SOURCES} isn’t readable JSON. Nothing was recorded.`);
  process.exit(1);
}
// Records keep their places, and other scripts' records stay as they are
const made = new Map<string, any>(files.map((f) => [f.record!.id, f.record]));
const all = [...old.map((s) => made.get(s.id) ?? s), ...[...made.values()].filter((r) => !old.some((s) => s.id === r.id))];
const next = JSON.stringify(all, null, 2) + '\n';
if (next !== text) {
  fs.mkdirSync(path.dirname(SOURCES), { recursive: true });
  fs.writeFileSync(SOURCES + '.new', next);
  fs.renameSync(SOURCES + '.new', SOURCES);
}
console.log(`\nAll ${files.length} files are right. ${next === text ? 'They were already recorded' : 'Recorded'} in ${SOURCES}.`);
