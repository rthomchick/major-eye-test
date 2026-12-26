// Makes data/majors.json from docs/major-descriptions.csv. Run it again after the sheet changes: npm run majors
// The sheet decides each major's name, descriptions, field, types and math level. Anything added to data/majors.json since then,
// such as federal codes, stays. A detail nobody has supplied is left out, and scripts/check.ts lists it as missing.
//   --csv <file>, --data <folder>   use other locations
import fs from 'node:fs';
import path from 'node:path';

const arg = (n: string, or: string) => {
  const i = process.argv.indexOf('--' + n);
  return i < 0 ? or : process.argv[i + 1];
};
const csv = arg('csv', 'docs/major-descriptions.csv'),
  dir = arg('data', 'data'),
  out = path.join(dir, 'majors.json');
const COLUMNS = ['Major', 'Test description', 'Longer description', 'Field', 'Types', 'Math level'];

const quit = (problems: string[]) => {
  problems.forEach((p) => console.log('STOP  ' + p));
  console.log(`${out} wasn’t changed`);
  process.exit(1);
};

/** Rows of a CSV file. A value in quotation marks can hold commas, line breaks and doubled quotation marks. */
function rows(text: string) {
  const all: string[][] = [];
  let row: string[] = [],
    value = '',
    quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') value += c;
      else if (text[i + 1] === '"') value += text[++i];
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ',' || c === '\n') {
      row.push(value);
      value = '';
      if (c === '\n') {
        all.push(row);
        row = [];
      }
    } else if (c !== '\r') value += c;
  }
  if (value || row.length) all.push([...row, value]);
  return all.filter((r) => r.some((v) => v.trim()));
}

/** Lowercase with hyphens. “&” becomes “and”, and apostrophes are dropped. */
const makeId = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const [head, ...body] = rows(fs.readFileSync(csv, 'utf8').replace(/^\uFEFF/, ''));
if (JSON.stringify(head) !== JSON.stringify(COLUMNS)) quit([`${csv}: the columns have to be ${COLUMNS.join(', ')}`]);
const fields = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(dir, 'fields.json'), 'utf8')).map((f: any) => [f.name, f.id]));
const before: any[] = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : [];
const old = Object.fromEntries(before.map((m) => [m.id, m]));

const problems: string[] = [];
const majors = body.map((r, i) => {
  const [name, testDescription, longerDescription, field, types, math] = r.map((v) => v.trim());
  const where = `${csv} row ${i + 2}, ${name || 'no name'}`;
  if (r.length !== COLUMNS.length) problems.push(`${where}: has ${r.length} columns, not ${COLUMNS.length}`);
  [name, testDescription, longerDescription].forEach((v, n) => v || problems.push(`${where}: ${COLUMNS[n]} is empty`));
  if (!fields[field]) problems.push(`${where}: “${field}” isn’t one of the fields`);
  if (!/^[RIASEC]{2}$/.test(types ?? '')) problems.push(`${where}: “${types}” isn’t two interest types`);
  if (!/^[123]$/.test(math ?? '')) problems.push(`${where}: “${math}” isn’t a math level`);
  const id = makeId(name);
  const { nameInSentence, inTheTest = true, ...kept } = old[id] ?? {};
  return {
    ...{ id, name, ...(nameInSentence && { nameInSentence }) },
    ...kept,
    ...{ name, field: fields[field], interestTypes: [...(types ?? '')], mathLevel: Number(math), testDescription, longerDescription },
    inTheTest,
  };
});
const ids = majors.map((m) => m.id);
ids.filter((x, i) => ids.indexOf(x) !== i).forEach((x) => problems.push(`${csv}: two majors would share the ID ${x}`));
// An ID is permanent, because saved tests and web addresses use it
before
  .filter((m) => !ids.includes(m.id))
  .forEach((m) => problems.push(`${csv}: ${m.id} isn’t in the sheet anymore. To take a major out of the test, set its inTheTest to false`));
if (problems.length) quit(problems);

fs.writeFileSync(out, JSON.stringify(majors, null, 2) + '\n');
const added = ids.filter((x) => !old[x]).length,
  changed = majors.filter((m) => old[m.id] && JSON.stringify(m) !== JSON.stringify(old[m.id])).length;
console.log(`${out}: ${majors.length} majors, ${added} added, ${changed} changed`);
