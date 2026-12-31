// Tests “npm run downloads” with made-up files. The real ones aren't in Git, so GitHub doesn't have them.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { crc32, deflateRawSync } from 'node:zlib';
import { DOWNLOADS, lookAt } from '../scripts/download-list.ts';
import { openWorkbook, openZip } from '../scripts/spreadsheet.ts';
import { dataSource } from '../schema/media.ts';
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'met-downloads-'));
process.on('exit', () => fs.rmSync(T, { recursive: true, force: true }));
let good = 0,
  n = 0;
const is = (what, ok, saw = '') => {
  n++;
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Downloads', what, ok ? '' : JSON.stringify(saw)?.slice(0, 700));
};

// ---------- Making zips and spreadsheets ----------
function zip(files) {
  const parts = [],
    list = [];
  let at = 0;
  for (const [name, text] of Object.entries(files)) {
    const whole = Buffer.from(text),
      packed = deflateRawSync(whole, { level: 1 }),
      title = Buffer.from(name);
    const about = Buffer.alloc(26);
    about.writeUInt16LE(20, 0);
    about.writeUInt16LE(8, 4);
    about.writeUInt32LE(crc32(whole), 10);
    about.writeUInt32LE(packed.length, 14);
    about.writeUInt32LE(whole.length, 18);
    about.writeUInt16LE(title.length, 22);
    const start = Buffer.alloc(4);
    start.writeUInt32LE(at);
    parts.push(Buffer.from('PK\x03\x04'), about, title, packed);
    list.push(Buffer.from('PK\x01\x02'), Buffer.from([20, 0]), about, Buffer.alloc(10), start, title);
    at += 30 + title.length + packed.length;
  }
  const names = Buffer.concat(list),
    end = Buffer.alloc(18);
  end.writeUInt16LE(Object.keys(files).length, 4);
  end.writeUInt16LE(Object.keys(files).length, 6);
  end.writeUInt32LE(names.length, 8);
  end.writeUInt32LE(at, 12);
  return Buffer.concat([...parts, names, Buffer.from('PK\x05\x06'), end]);
}
const safe = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const letter = (i) => (i > 25 ? letter(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26));
const excel = (sheets) =>
  zip({
    'xl/workbook.xml': `<workbook><sheets>${Object.keys(sheets).map((s, i) => `<sheet name="${safe(s)}" sheetId="${i + 1}" r:id="r${i}"/>`).join('')}</sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `<Relationships>${Object.keys(sheets).map((_, i) => `<Relationship Id="r${i}" Type="t" Target="worksheets/s${i}.xml"/>`).join('')}</Relationships>`,
    ...Object.fromEntries(
      Object.values(sheets).map((rows, i) => [
        `xl/worksheets/s${i}.xml`,
        `<worksheet><sheetData>${rows.map((r, y) => `<row r="${y + 1}">${r.map((v, x) => `<c r="${letter(x)}${y + 1}" t="inlineStr"><is><t>${safe(v)}</t></is></c>`).join('')}</row>`).join('')}</sheetData></worksheet>`,
      ]),
    ),
  });

// ---------- Reading a spreadsheet ----------
const tricky = openWorkbook(
  zip({
    'xl/workbook.xml': '<workbook><sheets><sheet name="A &amp; B" sheetId="1" r:id="rId9"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels': '<Relationships><Relationship Target="/xl/worksheets/one.xml" Id="rId9"/></Relationships>',
    'xl/sharedStrings.xml': '<sst><si><t>Bachelor&#8217;s &lt;1&gt;</t></si><si><r><rPr><b/></rPr><t xml:space="preserve">In two </t></r><r><t>pieces</t></r></si><si><t>One\r\nTwo</t></si></sst>',
    'xl/worksheets/one.xml':
      '<worksheet><sheetData><row r="1" ht="15"/><row r="3"><c r="A3" s="2"/><c r="B3" t="s"><v>0</v></c><c r="D3" s="1" t="s"><v>1</v></c><c r="E3" t="s"><v>2</v></c><c r="AA3"><v>3.5</v></c></row></sheetData></worksheet>',
  }),
);
const [, , third] = tricky.rows('A & B');
is('empty rows and cells keep their places', tricky.rows('A & B').length === 3 && third.length === 27 && third[0] === '' && third[2] === '' && third[26] === '3.5', tricky.rows('A & B'));
is('special characters, and words in pieces, come out right', third[1] === 'Bachelor’s <1>' && third[3] === 'In two pieces', third);
is('a line break is the same one, whichever computer made the file', third[4] === 'One\nTwo', third[4]);
is('a sheet that isn’t there gives nothing', tricky.rows('C') === undefined && tricky.sheets.join() === 'A & B');
const two = zip({ 'a.txt': 'first file', 'b.txt': 'second file' });
is('a zip gives each file', openZip(two).read('b.txt').toString() === 'second file' && openZip(two).read('c.txt') === undefined);

const changed = zip({ 'a.txt': 'first file' });
changed[changed.lastIndexOf('PK\x01\x02') + 16] ^= 255; // the zip's own note of what the file should add up to
let refused = '';
try {
  openZip(changed).read('a.txt');
} catch (e) {
  refused = e.message;
}
is('a file that doesn’t match the zip’s own sum is called damaged', refused === 'is damaged', refused);

// ---------- The seven files ----------
/** A made-up file with everything the list looks for */
function make(d, { says = d.says, columns = d.columns, has = d.cell?.has, rows = d.atLeast, sheet = d.sheet, inside = d.inside } = {}) {
  let bytes;
  if (d.sheet) {
    const table = [...(says ? [[`Table: ${says}`]] : []), ['Extra', ...columns]];
    if (d.cell) table[0] = columns;
    if (d.cell) table.push([d.cell.row, `Treasury ${has} pooled`]);
    while (table.length < rows) table.push(['x', '1']);
    bytes = excel({ Notes: [['Made-up file']], [sheet]: table });
  } else bytes = Buffer.from('\uFEFF' + columns.join(',') + '\r\n' + '1,2,3\r\n'.repeat(rows - 1));
  return d.inside ? zip({ [inside]: bytes }) : bytes;
}
const small = DOWNLOADS.map((d) => ({ ...d, atLeast: 20 })); // so that each test is quick
const folder = path.join(T, 'downloads');
const put = (d, bytes) => fs.writeFileSync(path.join(folder, d.file), bytes);
const fresh = () => {
  fs.rmSync(folder, { recursive: true, force: true });
  fs.mkdirSync(folder);
  for (const d of small) put(d, make(d));
};
const of = (id) => small.find((d) => d.id === id);
const wrong = () => lookAt(folder, small).files.filter((f) => f.wrong);
fresh();
is('the right files are all fine', !wrong().length && lookAt(folder, small).files.length === 7, wrong());
is('each one’s record fits the schema', lookAt(folder, small).files.every((f) => dataSource.safeParse(f.record).success));
is('each has its own ID and file name', new Set(DOWNLOADS.map((d) => d.id)).size === 7 && new Set(DOWNLOADS.map((d) => d.file)).size === 7);
fs.utimesSync(path.join(folder, of('bls-ai').file), new Date(2026, 0, 2, 23, 30), new Date(2026, 0, 2, 23, 30));
is('the download date is the day the file was saved here', lookAt(folder, small).files.find((f) => f.d.id === 'bls-ai').record.downloaded === '2026-01-02');
fs.writeFileSync(path.join(folder, 'occupation (1).xlsx'), 'x');
fs.writeFileSync(path.join(folder, '.DS_Store'), 'x');
is('a file that’s not on the list is named, and a hidden one isn’t', lookAt(folder, small).extra.join() === 'occupation (1).xlsx', lookAt(folder, small).extra);

/** Only this file is wrong, and it says why */
const finds = (what, id, bytes, why) => {
  fresh();
  if (bytes) put(of(id), bytes);
  else fs.rmSync(path.join(folder, of(id).file));
  const w = wrong();
  is(what, w.length === 1 && w[0].d.id === id && why.test(w[0].wrong), w.map((f) => [f.d.id, f.wrong]));
};
for (const d of small) finds(`${d.file} is missing`, d.id, undefined, /isn’t there/);
for (const d of small) {
  finds(`${d.file} is cut short`, d.id, make(d).subarray(0, -40), /isn’t a whole zip/);
  finds(`${d.file} has too few rows`, d.id, make(d, { rows: 12 }), /only 12 rows/);
  finds(`${d.file} lost a heading`, d.id, make(d, { columns: d.columns.map((c, i) => (i === d.columns.length - 1 ? 'Something else' : c)) }), new RegExp(`doesn’t have “${d.columns.at(-1)}”`));
  finds(`${d.file} is really a web page`, d.id, Buffer.from('<html>Access Denied</html>'), /isn’t a whole zip/);
}
for (const d of small.filter((d) => d.says)) finds(`${d.file} is from another year`, d.id, make(d, { says: 'Something else, 2024–34' }), new RegExp(`isn’t the file for ${d.dataYears[0]}.*2024–34`));
finds('last year’s pay under this year’s name', 'bls-pay', make(of('bls-pay'), { inside: 'oesm24nat/national_M2024_dl.xlsx' }), /doesn’t have oesm25nat.*It has oesm24nat/);
finds('last year’s employers under this year’s name', 'bls-employers', make(of('bls-employers'), { columns: of('bls-employers').columns.map((c) => c.replace('2025', '2024')) }), /another year/);
finds('a dictionary for other graduates', 'scorecard-dictionary', make(of('scorecard-dictionary'), { has: 'AY2016-2017, AY2017-2018' }), /isn’t the one for 2017-18 and 2018-19.*AY2016-2017/);
finds('one BLS file saved under another’s name', 'bls-ai', make(of('bls-outlook')), /doesn’t have a sheet/);
const hurt = make(of('nyfed-outcomes'));
hurt[hurt.length >> 1] ^= 255;
finds('a file that’s damaged inside', 'nyfed-outcomes', hurt, /damaged|can’t be read/);
is('a folder that isn’t there: every file is missing', lookAt(path.join(T, 'none'), small).files.every((f) => f.wrong === 'isn’t there'));

// ---------- The command, with files as long as the real ones ----------
fresh();
for (const d of DOWNLOADS) put(d, make(d));
const data = path.join(T, 'data'),
  sources = path.join(data, 'figures/sources.json');
fs.mkdirSync(path.dirname(sources), { recursive: true });
const other = { id: 'ipeds-completions', title: 'Kept as it is' };
const save = (o) => fs.writeFileSync(sources, typeof o === 'string' ? o : JSON.stringify(o, null, 2) + '\n');
const run = () => {
  const r = spawnSync('node', ['scripts/check-downloads.ts', '--from', folder, '--data', data], { encoding: 'utf8' });
  return { code: r.status, says: r.stdout + r.stderr, saved: fs.readFileSync(sources, 'utf8') };
};
save([{ id: 'bls-pay', title: 'Last year’s' }, other]);
const first = run();
const saved = JSON.parse(first.saved);
is('it records all seven, and says so', first.code === 0 && /All 7 files are right\. Recorded/.test(first.says) && saved.length === 8, first.says);
is('last year’s record is replaced, and other scripts’ records stay', saved[0].fileName === 'oesm25nat.zip' && JSON.stringify(saved[1]) === JSON.stringify(other), saved.slice(0, 2));
const again = run();
is('a second run changes nothing', again.code === 0 && again.saved === first.saved && /already recorded/.test(again.says), again.says);
fs.rmSync(path.join(folder, 'matrix.xlsx'));
save([other]);
const missing = run();
is('with one file missing, it stops, says where to get it, and records nothing', missing.code === 1 && !/Error/.test(missing.says) && /STOP +matrix\.xlsx isn’t there/.test(missing.says) && missing.says.includes('https://www.bls.gov/emp/data/occupational-data.htm') && missing.saved === JSON.stringify([other], null, 2) + '\n', missing);
put(DOWNLOADS.find((d) => d.file === 'matrix.xlsx'), make(DOWNLOADS.find((d) => d.file === 'matrix.xlsx')));
save('[{');
const broken = run();
is('a source list it can’t read stays as it is', broken.code === 1 && broken.saved === '[{' && /isn’t readable/.test(broken.says), broken.says);
is('git ignores downloads/', spawnSync('git', ['check-ignore', '-q', 'downloads/any.xlsx']).status === 0);

console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
