// Works out the pay, outlook, employer and outcome figures from the yearly downloads. get-figures.ts saves them.
// Every figure comes with the file, row and column it's from. One that isn't published is left out and listed, never replaced with something close.
import { DOWNLOADS } from './download-list.ts';
import { topEmployers } from './employers.ts';
import { number, type Files, type Row, type Table } from './tables.ts';

/** Where a figure came from */
export type Trail = { figure: string; says: string; at: string };

const people = (thousands: string) => {
  const n = number(thousands);
  return n === undefined ? undefined : Math.round(n * 1000);
};
export class Problem extends Error {}

// ---------- Outcomes ----------
const SCORECARD_PAY = DOWNLOADS.find((d) => d.id === 'scorecard-field-of-study')!.columns.find((c) => /^EARN_MDN_\d+YR_NAT$/.test(c))!;
const BACHELORS = '3';
// Who each figure covers. The ages are in the notes under the table on the New York Fed's page, and the pay group is in College Scorecard's dictionary.
// The files don't say, so check both when a new year's files arrive.
const WHO_WAS_COUNTED = {
  pay: 'Working graduates who received federal student aid and weren’t back in school',
  inCollegeJobs: '22 to 27',
  graduateDegree: '25 to 65',
  unemployment: '22 to 27',
};
const subject = (title: string) => title.replace(/\s+/g, ' ').trim().replace(/\.$/, '');

export function outcomeFigures(files: Files, groups: { id: string; from: string; officialName: string }[]) {
  const trail: (Trail & { id: string })[] = [],
    missing: string[] = [];
  const scorecard = files['scorecard-field-of-study'],
    fed = files['nyfed-outcomes'];
  const subjects = new Map<string, { codes: Set<string>; pay: Map<number, Row> }>();
  for (const r of scorecard.rows) {
    if (r.get('CREDLEV') !== BACHELORS) continue;
    const name = subject(r.get('CIPDESC'));
    if (!subjects.has(name)) subjects.set(name, { codes: new Set(), pay: new Map() });
    const s = subjects.get(name)!;
    s.codes.add(r.get('CIPCODE'));
    const pay = number(r.get(SCORECARD_PAY)); // the national figure repeats on every college's row, except where it's hidden
    if (pay !== undefined && !s.pay.has(pay)) s.pay.set(pay, r);
  }
  const majors = new Map(fed.rows.map((r) => [r.get('Major'), r]));
  const collegeScorecard: any[] = [],
    newYorkFed: any[] = [];

  for (const g of groups) {
    if (g.from === 'college-scorecard') {
      const s = subjects.get(g.officialName);
      if (!s) throw new Problem(`College Scorecard has no bachelor’s degrees called “${g.officialName}” (${g.id})`);
      if (s.codes.size > 1) throw new Problem(`College Scorecard has ${s.codes.size} subjects called “${g.officialName}” (${g.id})`);
      if (s.pay.size > 1) throw new Problem(`College Scorecard has ${s.pay.size} national pay figures for “${g.officialName}” (${g.id})`);
      if (!s.pay.size) {
        missing.push(`${g.officialName}: College Scorecard doesn’t publish pay`);
        continue;
      }
      const [[amount, row]] = s.pay;
      collegeScorecard.push({ id: g.id, pay: { amount, yearsAfter: Number(SCORECARD_PAY.match(/\d+/)![0]) } });
      trail.push({ id: g.id, figure: 'pay', says: row.get(SCORECARD_PAY), at: scorecard.at(row, SCORECARD_PAY) });
    } else {
      const row = majors.get(g.officialName);
      if (!row) throw new Problem(`The New York Fed’s table has no “${g.officialName}” (${g.id})`);
      const made: any = { id: g.id };
      for (const [figure, column, worked] of [
        ['inCollegeJobs', 'Underemployment Rate', (n: number) => Math.round(100 - n)], // the table has the share in jobs that don't need a degree
        ['graduateDegree', 'Share with Graduate Degree', Math.round],
        ['unemployment', 'Unemployment Rate', tenth],
      ] as [string, string, (n: number) => number][]) {
        const n = number(row.get(column));
        if (n === undefined) missing.push(`${g.officialName}: the New York Fed doesn’t publish “${column}”`);
        else {
          made[figure] = worked(n);
          trail.push({ id: g.id, figure, says: row.get(column), at: fed.at(row, column) });
        }
      }
      if (Object.keys(made).length > 1) newYorkFed.push(made);
    }
  }
  const figures = { sources: { collegeScorecard: 'scorecard-field-of-study', newYorkFed: 'nyfed-outcomes' }, whoWasCounted: WHO_WAS_COUNTED, collegeScorecard, newYorkFed };
  return { figures, trail, missing };
}
const tenth = (n: number) => Math.round(n * 10) / 10;

// ---------- All U.S. jobs, and all recent graduates ----------
const CODE = '2025 National Employment Matrix code';
const GROWTH = 'Employment change, percent, 2025–35';
const ALL_JOBS = '00-0000';

export function comparisons(files: Files) {
  const pay = files['bls-pay'].rows.find((r) => r.get('OCC_CODE') === ALL_JOBS),
    outlook = files['bls-outlook'].rows.find((r) => r.get(CODE) === ALL_JOBS),
    graduates = files['nyfed-outcomes'].rows.find((r) => r.get('Major') === 'Overall');
  const [growth, yearlyPay, hourlyPay, unemployment] = [outlook?.get(GROWTH), pay?.get('A_MEDIAN'), pay?.get('H_MEDIAN'), graduates?.get('Unemployment Rate')].map((v) => number(v ?? ''));
  if ([growth, yearlyPay, hourlyPay, unemployment].includes(undefined)) throw new Problem('A figure for all U.S. jobs or all recent graduates isn’t in the files');
  return {
    allJobs: { growth, yearlyPay, hourlyPay, sources: { pay: 'bls-pay', outlook: 'bls-outlook' } },
    allRecentGraduates: { unemployment: tenth(unemployment!), source: 'nyfed-outcomes' },
  };
}

// ---------- Jobs ----------
const RATINGS = ['Low', 'Moderate', 'High', 'Very high'];
// Codes that BLS's pay survey made up for a group of jobs. Found by comparing the pay file with the official list of jobs on Dec 31, 2026:
// https://www.bls.gov/soc/2018/major_groups.htm. A code that's in the file but not on that list, and doesn't end in 0, belongs here. Check again each year.
const GROUP_CODES = ['21-1018', '25-2052', '25-9045', '51-2028', '53-1047'];
/** The most that BLS publishes. A “#” in the pay file means this much or more, and the file's own notes give the amounts. */
function cap(notes: string[][], per: 'year' | 'hour') {
  const found = notes.flat().join(' ').match(/equal to or greater than \$([\d,.]+) per hour or \$([\d,.]+) per year/);
  if (!found) throw new Problem('The pay file marks pay above BLS’s limit with “#”, but its notes don’t say what the limit is');
  return Number(found[per === 'hour' ? 1 : 2].replaceAll(',', ''));
}

export function jobFigures(files: Files, job: { id: string; blsCode: string }) {
  const trail: Trail[] = [],
    missing: string[] = [];
  const pay = files['bls-pay'],
    outlook = files['bls-outlook'],
    ai = files['bls-ai'];
  const inPay = pay.rows.filter((r) => r.get('OCC_CODE') === job.blsCode),
    own = inPay.find((r) => r.get('O_GROUP') === 'detailed'),
    ahead = outlook.rows.find((r) => r.get(CODE) === job.blsCode && r.get('Occupation type') === 'Line item');
  if (!own || !ahead) {
    const wider = pay.rows.filter((r) => r.get('O_GROUP') === 'broad' && r.get('OCC_CODE').slice(0, 6) === job.blsCode.slice(0, 6)).map((r) => `${r.get('OCC_TITLE')} (${r.get('OCC_CODE')})`)[0];
    throw new Problem(`BLS doesn’t publish ${!own ? 'pay' : 'an outlook'} for ${job.blsCode} by itself${wider ? `. The closest it has is ${wider}, which wasn’t used` : ''}`);
  }
  const keep = (figure: string, table: Table, row: Row, column: string) => {
    trail.push({ figure, says: row.get(column), at: table.at(row, column) });
    return row.get(column);
  };

  // Hourly only if that's all BLS publishes. Never worked out from the other one.
  const per = own.get('HOURLY') === 'TRUE' ? 'hour' : 'year';
  const letter = per === 'hour' ? 'H' : 'A';
  const amount = (column: string, figure: string) => {
    const says = own.get(`${letter}_${column}`);
    const money = says === '#' ? { amount: cap(pay.notes, per), moreThan: true } : { amount: number(says) };
    if (money.amount === undefined) return;
    keep(figure, pay, own, `${letter}_${column}`);
    return money;
  };
  const median = amount('MEDIAN', 'typical pay');
  if (!median) throw new Problem(`BLS doesn’t publish typical pay for ${job.blsCode}`);
  // For other groups, BLS lists the same code twice: as a group, and as a job
  const group = GROUP_CODES.includes(job.blsCode) || inPay.some((r) => r.get('O_GROUP') === 'broad');
  const [low, high] = group ? [] : [amount('PCT10', 'low pay'), amount('PCT90', 'high pay')];
  const range = low && high ? { low, high } : {};
  if (group) missing.push(`pay range and employers: BLS has them only for a group of jobs, “${own.get('OCC_TITLE')}”`);
  else if (!low || !high) missing.push('pay range: not published');

  const [growth, openings, jobsToday] = [
    number(keep('growth', outlook, ahead, GROWTH)),
    people(keep('openings a year', outlook, ahead, 'Occupational openings, 2025–35 annual average')),
    people(keep('jobs today', outlook, ahead, 'Employment, 2025')),
  ];
  const degreeToStart = keep('degree to start', outlook, ahead, 'Typical education needed for entry');
  if (growth === undefined || openings === undefined || !jobsToday || !/[a-z]/i.test(degreeToStart)) throw new Problem(`BLS doesn’t publish the whole outlook for ${job.blsCode}`);

  const rated = ai.rows.find((r) => r.get(CODE) === job.blsCode);
  const aiRating = rated && RATINGS.includes(rated.get('Relative SI exposure')) ? keep('AI rating', ai, rated, 'Relative SI exposure') : undefined;
  if (!aiRating) missing.push('AI rating: not published');

  const { top: hires, hidden, dropped } = group ? { top: [], hidden: 0, dropped: 0 } : topEmployers(files['bls-employers'], job.blsCode);
  hires.forEach((h) => keep(`who hires: ${h.employer}`, files['bls-employers'], h.row, '2025 Percent of Occupation'));
  if (dropped) missing.push(`${hires.length ? `${dropped} of the top three` : 'all'} employers: BLS hides ${hidden}% of this job’s employers, and they could be larger`);
  else if (!hires.length && !group) missing.push('employers: not published');

  const figures = {
    id: job.id,
    blsCode: job.blsCode,
    blsName: own.get('OCC_TITLE'),
    pay: { per, median, ...range },
    degreeToStart,
    growth,
    openings,
    jobsToday,
    ...(aiRating && { aiRating }),
    ...(hires.length && { whoHires: hires.map(({ employer, share }) => ({ employer, share: Math.round(share) })) }),
    ...(group && { wideGroup: true as const }),
    sources: { pay: 'bls-pay', outlook: 'bls-outlook', ...(aiRating && { aiRating: 'bls-ai' }), ...(hires.length && { whoHires: 'bls-employers' }) },
  };
  return { figures, trail, missing, selfEmployed: number(ahead.get('Percent self-employed, 2025')) };
}
