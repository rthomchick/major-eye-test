// The files that get downloaded by hand once a year, and how to tell that each is the right one.
// For a new year: change the file names, the years and the words to look for here. docs-for-content.md says how.
import fs from 'node:fs';
import path from 'node:path';
import { openWorkbook, openZip } from './spreadsheet.ts';

export type Download = {
  id: string; // the source's ID in data/figures/sources.json
  file: string; // the exact name, as the site gives it
  title: string; // students see this in a guide's source list, with the organization and years
  organization: string;
  link: string; // the page that offers the file
  dataYears: string[];
  usedFor: string;
  inside?: string; // the file in the zip
  sheet?: string; // none means a CSV file
  says?: string; // words near the top that only this year's file has
  columns: string[]; // headings that have to be in one row
  cell?: { row: string; column: string; has: string }; // a value that shows the year, if the top of the file doesn't
  atLeast: number; // rows. A real file has more, and one that's cut short has fewer
};

const BLS = { organization: 'U.S. Bureau of Labor Statistics' };
const SCORECARD = { organization: 'U.S. Department of Education', dataYears: ['2017-18', '2018-19'] };

export const DOWNLOADS: Download[] = [
  {
    ...BLS,
    id: 'bls-pay',
    file: 'oesm25nat.zip',
    title: 'Occupational Employment and Wage Statistics',
    link: 'https://www.bls.gov/oes/tables.htm',
    dataYears: ['2025'],
    usedFor: 'Typical pay and pay range for each job, by the year and by the hour',
    inside: 'oesm25nat/national_M2025_dl.xlsx',
    sheet: 'national_M2025_dl',
    columns: ['OCC_CODE', 'OCC_TITLE', 'O_GROUP', 'H_PCT10', 'H_MEDIAN', 'H_PCT90', 'A_PCT10', 'A_MEDIAN', 'A_PCT90', 'ANNUAL', 'HOURLY'],
    atLeast: 1200,
  },
  {
    ...BLS,
    id: 'bls-outlook',
    file: 'occupation.xlsx',
    title: 'Employment Projections data tables',
    link: 'https://www.bls.gov/emp/tables.htm',
    dataYears: ['2025-35'],
    usedFor: 'Growth, openings, jobs today and the degree to start',
    sheet: 'Table 1.2',
    says: 'Occupational projections, 2025–35, and worker characteristics, 2025',
    columns: [
      '2025 National Employment Matrix code',
      'Employment, 2025',
      'Employment change, percent, 2025–35',
      'Occupational openings, 2025–35 annual average',
      'Typical education needed for entry',
    ],
    atLeast: 1000,
  },
  {
    ...BLS,
    id: 'bls-ai',
    file: 'ai-exposure-categories.xlsx',
    title: 'Super Intelligence (SI) exposure categories',
    link: 'https://www.bls.gov/emp/publications/ai-exposure-categories.htm',
    dataYears: ['2025-35'],
    usedFor: 'AI rating',
    sheet: 'SI Exposure Categories',
    says: 'SI exposure categories and 2025–35 employment projections',
    columns: ['2025 National Employment Matrix code', 'Relative SI exposure'],
    atLeast: 750,
  },
  {
    ...BLS,
    id: 'bls-employers',
    file: 'matrix.xlsx',
    title: 'National Employment Matrix',
    link: 'https://www.bls.gov/emp/data/occupational-data.htm',
    dataYears: ['2025-35'],
    usedFor: 'Who hires',
    sheet: 'Matrix',
    columns: ['Occupation code', 'Industry type', 'Industry code', 'Industry title', '2025 Percent of Occupation', 'Percent change, 2025-35'],
    atLeast: 100_000,
  },
  {
    id: 'nyfed-outcomes',
    file: 'College-labor-data.xlsx',
    title: 'The Labor Market for Recent College Graduates',
    organization: 'Federal Reserve Bank of New York',
    link: 'https://www.newyorkfed.org/research/college-labor-market',
    dataYears: ['2024'], // only the web page says this. The file has just the date it was updated
    usedFor: 'Share in jobs that need a college degree, share with a graduate degree, and unemployment',
    sheet: 'outcomes by major',
    says: 'Updated: February 4, 2026',
    columns: ['Major', 'Unemployment Rate', 'Underemployment Rate', 'Share with Graduate Degree'],
    atLeast: 80,
  },
  {
    ...SCORECARD,
    id: 'scorecard-field-of-study',
    file: 'Most-Recent-Cohorts-Field-of-Study_10152026.zip',
    title: 'College Scorecard data by field of study',
    link: 'https://collegescorecard.ed.gov/data/',
    usedFor: 'Pay after graduating',
    inside: 'Most-Recent-Cohorts-Field-of-Study.csv',
    columns: ['CIPCODE', 'CIPDESC', 'CREDLEV', 'CREDDESC', 'EARN_MDN_4YR_NAT'],
    atLeast: 200_000,
  },
  {
    ...SCORECARD,
    id: 'scorecard-dictionary',
    file: 'CollegeScorecardDataDictionary.xlsx',
    title: 'College Scorecard data dictionary',
    link: 'https://collegescorecard.ed.gov/data/data-documentation/',
    usedFor: 'Shows which years’ graduates the pay figure covers. The pay file doesn’t say',
    sheet: 'FieldOfStudy_Cohort_Map',
    columns: ['Variable Name', 'FieldOfStudyMostRecent datafile'],
    cell: { row: 'EARN_MDN_4YR_NAT', column: 'FieldOfStudyMostRecent datafile', has: 'AY2017-2018, AY2018-2019' },
    atLeast: 1000,
  },
];

/** The heading row and the number of rows, without keeping a big CSV file in memory twice */
function csv(file: Buffer): { rows: string[][]; count: number } {
  let count = 0;
  for (let at = file.indexOf(10); at >= 0; at = file.indexOf(10, at + 1)) count++;
  const first = file.toString('utf8', 0, Math.max(0, file.indexOf(10))); // trim() below also takes off the invisible mark that some CSV files start with
  return { rows: [first.trim().split(',').map((h) => h.replace(/^"|"$/g, ''))], count };
}

/** Why this isn't the right file. Undefined if it is. */
export function wrongWith(d: Download, bytes: Buffer): string | undefined {
  const years = d.dataYears.join(' and ');
  try {
    let file: Buffer | undefined = bytes;
    if (d.inside) {
      const zip = openZip(bytes);
      file = zip.read(d.inside);
      if (!file) return `doesn’t have ${d.inside} in it. It has ${zip.names.filter((n) => !n.endsWith('/')).join(', ') || 'nothing'}`;
    }
    let rows: string[][], count: number;
    if (d.sheet) {
      const book = openWorkbook(file);
      const sheet = book.rows(d.sheet);
      if (!sheet) return `doesn’t have a sheet called “${d.sheet}”. It has ${book.sheets.join(', ')}`;
      [rows, count] = [sheet, sheet.length];
    } else ({ rows, count } = csv(file));

    const top = rows.slice(0, 15);
    if (d.says && !top.some((r) => r.some((v) => v.includes(d.says!)))) {
      const instead = top.flat().find((v) => /\b20\d\d\b/.test(v));
      return `isn’t the file for ${years}. It should say “${d.says}”${instead ? `, but it says “${instead.trim().slice(0, 120)}”` : ''}`;
    }
    const most = top.map((r) => ({ r, missing: d.columns.filter((c) => !r.includes(c)) })).sort((a, b) => a.missing.length - b.missing.length)[0];
    if (!most || most.missing.length) return `doesn’t have ${(most?.missing ?? d.columns).map((c) => `“${c}”`).join(', ')} as a heading. It’s from another year, or its layout changed`;
    if (d.cell) {
      const { row, column, has } = d.cell;
      const value = rows.find((r) => r[0] === row)?.[most.r.indexOf(column)];
      if (!value?.includes(has)) return `isn’t the one for ${years}. For ${row}, it should say “${has}”, but it says ${value ? `“${value.slice(0, 160)}”` : 'nothing'}`;
    }
    if (count < d.atLeast) return `has only ${count.toLocaleString('en-US')} rows, so part of it may be missing`;
  } catch (e: any) {
    // Anything else that goes wrong while reading means that the file is damaged
    return /^(isn’t|is damaged)/.test(e.message) ? e.message : 'can’t be read. It may not have downloaded completely';
  }
}

const day = (d: Date) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');

/** Looks at every file. A record is made only for one that's right. */
export function lookAt(folder: string, list = DOWNLOADS) {
  const there = fs.existsSync(folder) ? fs.readdirSync(folder).filter((f) => !f.startsWith('.')) : [];
  const files = list.map((d) => {
    if (!there.includes(d.file)) return { d, wrong: 'isn’t there' };
    const at = path.join(folder, d.file);
    const wrong = wrongWith(d, fs.readFileSync(at));
    if (wrong) return { d, wrong };
    const downloaded = day(fs.statSync(at).mtime); // when the file was saved
    const { id, title, organization, link, dataYears, file: fileName } = d;
    const record = { id, title, organization, link, kind: 'official', covers: { area: 'country' }, dataYears, lastChecked: downloaded, fileName, downloaded };
    return { d, record };
  });
  return { files, extra: there.filter((f) => !list.some((d) => d.file === f)) };
}
