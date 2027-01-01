// Tests “npm run figures” with made-up files. The real ones aren't in Git, so GitHub doesn't have them.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { comparisons as comparisonsRule, jobFigures as jobRule } from '../schema/job.ts';
import { outcomeFigures as outcomeRule } from '../schema/college.ts';
import { DOWNLOADS } from '../scripts/download-list.ts';
import { badGroups, topEmployers } from '../scripts/employers.ts';
import { comparisons, jobFigures, outcomeFigures } from '../scripts/figures.ts';
import { number, readTable } from '../scripts/tables.ts';
import { excel, zip } from './helpers/excel.mjs';
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'met-figures-'));
process.on('exit', () => fs.rmSync(T, { recursive: true, force: true }));
let good = 0,
  n = 0;
const is = (what, ok, saw = '') => {
  n++;
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Figures', what, ok ? '' : JSON.stringify(saw)?.slice(0, 700));
};
const same_ = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const same = (what, saw, want) => is(what, JSON.stringify(saw) === JSON.stringify(want), { saw, want });
const stops = (what, run, want) => {
  try {
    is(what, false, run());
  } catch (e) {
    is(what, e.constructor.name === 'Problem' && want.test(e.message), e.message);
  }
};

// ---------- Made-up files ----------
const PAY = DOWNLOADS.find((d) => d.id === 'bls-pay').columns;
const pay = (code, title, level, hour, year, only = {}) => {
  const v = { OCC_CODE: code, OCC_TITLE: title, O_GROUP: level, H_PCT10: hour[0], H_MEDIAN: hour[1], H_PCT90: hour[2], A_PCT10: year[0], A_MEDIAN: year[1], A_PCT90: year[2], ...only };
  return PAY.map((c) => v[c] ?? '');
};
const NONE = ['*', '*', '*'];
const payRows = [
  pay('00-0000', 'All Occupations', 'total', [10, 20.5, 60], [20000, 41000, 90000]),
  pay('11-1011', 'Plain Jobs', 'broad', [1, 1, 1], [1, 1, 1]).with(0, '11-1010'),
  pay('11-1011', 'Plain Jobs', 'detailed', [10, 20, 30], [21000, 42000, 63000]),
  pay('22-2022', 'Hourly Jobs', 'detailed', [11.5, '134.47999999999999', 200], NONE, { HOURLY: 'TRUE' }),
  pay('33-3030', 'Grouped Jobs', 'broad', [10, 20, 30], [21000, 42000, 63000]),
  pay('33-3030', 'Grouped Jobs', 'detailed', [10, 20, 30], [21000, 42000, 63000]),
  pay('44-4041', 'High Jobs', 'detailed', [50, 90, '#'], [100000, 180000, '#']),
  pay('44-4042', 'Top Jobs', 'detailed', [50, '#', '#'], [100000, '#', '#']),
  pay('44-4043', 'Hourly Top Jobs', 'detailed', [50, '#', '#'], NONE, { HOURLY: 'TRUE' }),
  pay('55-5051', 'Half-Hidden Jobs', 'detailed', [10, 20, '*'], [21000, 42000, '*']),
  pay('55-5052', 'Unpaid Jobs', 'detailed', NONE, NONE),
  pay('21-1018', 'Grouped Counselors', 'detailed', [10, 20, 30], [21000, 42000, 63000]),
  pay('66-6061', 'Quiet Jobs', 'detailed', [10, 20, 30], [21000, 42000, 63000]),
];
const payNotes = [['Notes:'], ['#  = indicates a wage equal to or greater than $115.00 per hour or $239,200 per year ']];
const LOOK = [...DOWNLOADS.find((d) => d.id === 'bls-outlook').columns, 'Occupation type', 'Percent self-employed, 2025'];
const look = (code, jobs, growth, openings, degree = "Bachelor's degree", type = 'Line item') => [code, jobs, growth, openings, degree, type, '4.5'];
const codes = ['21-1018', '11-1011', '22-2022', '33-3030', '44-4041', '44-4042', '44-4043', '55-5051', '55-5052'];
const lookRows = [look('00-0000', 170280.8, 3.5, 17461.8, '—', 'Summary'), ...codes.map((c) => look(c, '25.399999999999999', '-5.0999999999999996', 1.8)), look('66-6061', 25.4, '—', 1.8), look('77-7071', 1, 1, 1)];
const AI = DOWNLOADS.find((d) => d.id === 'bls-ai').columns;
const M = ['Occupation code', 'Industry type', 'Industry code', 'Industry title', '2025 Percent of Occupation', 'Percent change, 2025-35', '2025 Employment'];
const S = 'Summary',
  L = 'Line item';
const employers = (code, rows) => rows.map(([type, industry, title, share]) => [code, type, industry, title, share, 0, share]);
const WHOLE = { 110000: 1, 210000: 1, 220000: 1, 230000: 1, '31-330': 1, 420000: 1, '44-450': 1, '48-490': 1, 530000: 1, 550000: 1 };
const SPLIT = { 510000: '512000 513200 5136A9 517000 518000', 520000: '521-20 523000 524000 525000', 540000: '541100 541200 541300 541400 541500 541600 541700 541800 541900', 560000: '561000 562000', 610000: '61110L 61110S 61110P 6110Y1 6110P1 6110Y2 6110P2', 620000: '621100 621200 621300 621400 621500 621600 621900 622000 623000 624000', 710000: '711000 712000 713000', 720000: '721000 722000', 810000: '811000 812000 813000 814000', 900000: '910000 999200 999300' };
const everyJob = [...Object.entries(WHOLE).map(([c, n]) => [S, c, c, n]), ...Object.entries(SPLIT).flatMap(([c, kinds]) => [[S, c, c, kinds.split(' ').length], ...kinds.split(' ').map((k) => [L, k, k, 1])])];
const workers = Object.values(WHOLE).length + Object.values(SPLIT).join(' ').split(' ').length;
const matrixRows = [
  ...employers('00-0000', [[S, 'TE1200', 'Total wage and salary employment', workers], ...everyJob]),
  // Self-employed people are the most common, but they aren't an employer. “Government” and its parts are never both listed
  ...employers('11-1011', [[S, 'TE1000', 'Total, all industries', 100], [L, 'TE1100', 'Self-employed workers', 40], [S, '900000', 'Government', 45], [S, '9992-3', 'State and local government', 45], [L, '999200', 'State government', '22.600000000000001'], [L, '999300', 'Local government', 22.4], [S, '540000', 'Professional services', 15], [L, '541100', 'Legal services', 9], [L, '541200', 'Accounting', 6]]),
  ...employers('22-2022', [[S, '810000', 'Other services', 35.3], [S, '813000', 'Religious and civic organizations', 35.3], [L, '813400', 'Civic organizations', 2], [S, '540000', 'Professional services', 9.5], [L, '541100', 'Legal services', 9], [L, '541200', 'Accounting', 0.5], [L, '561000', 'Support services', 0.4]]),
  ...employers('33-3030', [[L, '541100', 'Legal services', 90]]),
  ...employers('44-4041', [[L, '541100', 'Legal services', 90]]),
  ...employers('44-4042', [[S, '620000', 'Health care', 60], [L, '622000', 'Hospitals', 40], [L, '541100', 'Legal services', 15], [L, '541200', 'Accounting', 21]]),
  ...employers('44-4043', [[S, '620000', 'Health care', 90], [L, '622000', 'Hospitals', 30]]),
];
const ny = [['Agriculture', '1.395', '57.097999999999999', 1, 1, '22.515999999999998'], ['Art & Music', '5.55', '', 1, 1, 'n.a.'], ['Overall', '4.2110000000000003', 39.35, 1, 1, 39.3]];
const NY = ['Major', 'Unemployment Rate', 'Underemployment Rate', 'Median Wage Early Career', 'Median Wage Mid-Career', 'Share with Graduate Degree'];
const score = (code, name, level, national) => `1,"${code}","${name}",${level},"Made up",${national}`;
const scorecard = (extra = []) =>
  ['UNITID,CIPCODE,CIPDESC,CREDLEV,CREDDESC,EARN_MDN_4YR_NAT', score('0101', 'Farm Business,  and Management.', 2, 99999), score('0101', 'Farm Business,  and Management.', 3, 'PS'), score('0101', 'Farm Business,  and Management.', 3, 60000), score('0101', 'Farm Business,  and Management.', 3, 60000), score('0102', 'Hidden Studies.', 3, 'PS'), score('0103', 'Graduate Only.', 5, 80000), ...extra].join('\n') + '\n';

// The real list, except that a made-up file can be short
const list = DOWNLOADS.map((d) => ({ ...d, atLeast: 1 }));
const write = (folder, over = {}) => {
  fs.mkdirSync(folder, { recursive: true });
  const f = { pay: payRows, look: lookRows, ai: [],  notes: payNotes, matrix: matrixRows, ny, scorecard: scorecard(), ...over };
  const put = (id, bytes) => fs.writeFileSync(path.join(folder, DOWNLOADS.find((d) => d.id === id).file), bytes);
  put('bls-pay', zip({ 'oesm25nat/national_M2025_dl.xlsx': excel({ national_M2025_dl: [PAY, ...f.pay], 'Field Descriptions': f.notes }) }));
  put('bls-outlook', excel({ 'Table 1.2': [['Occupational projections, 2025–35, and worker characteristics, 2025'], LOOK, ...f.look] }));
  put('bls-ai', excel({ 'SI Exposure Categories': [['SI exposure categories and 2025–35 employment projections'], AI, ['11-1011', 'Very high'], ['22-2022', '—'], ...f.ai] }));
  put('bls-employers', excel({ Matrix: [M, ...f.matrix] }));
  put('nyfed-outcomes', excel({ 'outcomes by major': [['Updated: February 4, 2026'], [], NY, ...f.ny] }));
  put('scorecard-field-of-study', zip({ 'Most-Recent-Cohorts-Field-of-Study.csv': f.scorecard }));
};
const readAll = (folder) => Object.fromEntries(['bls-pay', 'bls-outlook', 'bls-ai', 'bls-employers', 'nyfed-outcomes', 'scorecard-field-of-study'].map((id) => [id, readTable(folder, id, list)]));
const D = path.join(T, 'downloads');
write(D);
const files = readAll(D);

// ---------- Numbers and places ----------
same('a number loses the extra digits that Excel adds', ['134.47999999999999', '-5.0999999999999996', '0'].map(number), [134.48, -5.1, 0]);
same('anything else isn’t a number', ['', '*', '#', '—', 'PS', 'NA', '1,000', '5%', '1e3'].map(number), Array(9).fill(undefined));

// ---------- Jobs ----------
const job = (code, f = files) => jobFigures(f, { id: 'a-job', blsCode: code });
const plain = job('11-1011');
same('a job with everything', plain.figures, {
  ...{ id: 'a-job', blsCode: '11-1011', blsName: 'Plain Jobs', pay: { per: 'year', median: { amount: 42000 }, low: { amount: 21000 }, high: { amount: 63000 } } },
  ...{ degreeToStart: "Bachelor's degree", growth: -5.1, openings: 1800, jobsToday: 25400, aiRating: 'Very high' },
  whoHires: [{ employer: 'State government', share: 23 }, { employer: 'Local government', share: 22 }, { employer: 'Legal services', share: 9 }],
  sources: { pay: 'bls-pay', outlook: 'bls-outlook', aiRating: 'bls-ai', whoHires: 'bls-employers' },
});
same('nothing is listed as missing', plain.missing, []);
const typical = plain.trail.find((t) => t.figure === 'typical pay');
same('a figure comes with its file, row and column', typical, { figure: 'typical pay', says: '42000', at: 'oesm25nat.zip, sheet “national_M2025_dl”, row 4, column “A_MEDIAN”' });
is('every figure has a place', plain.trail.length === 11 && plain.trail.every((t) => / row \d+, column “/.test(t.at)), plain.trail);
const hourly = job('22-2022');
same('hourly pay stays hourly, and nothing is worked out from it', hourly.figures.pay, { per: 'hour', median: { amount: 134.48 }, low: { amount: 11.5 }, high: { amount: 200 } });
is('no AI rating: left out, with its source, and listed', !('aiRating' in hourly.figures) && !('aiRating' in hourly.figures.sources) && hourly.missing.join() === 'AI rating: not published', hourly);
same('each kind is used whole, and a share under half a percent is dropped', hourly.figures.whoHires, [{ employer: 'Religious and civic organizations', share: 35 }, { employer: 'Legal services', share: 9 }, { employer: 'Accounting', share: 1 }]);
const grouped = job('33-3030');
same('a job that BLS only has as a group shows typical pay alone', grouped.figures.pay, { per: 'year', median: { amount: 42000 } });
is('and no employers, and it’s listed', !('whoHires' in grouped.figures) && !('whoHires' in grouped.figures.sources) && /only for a group of jobs, “Grouped Jobs”/.test(grouped.missing[0]), grouped);
same('so does one of BLS’s special codes for a group', job('21-1018').figures.pay, { per: 'year', median: { amount: 42000 } });
same('both are marked as part of a wider group, and no other job is', ['33-3030', '21-1018', '11-1011', '22-2022', '44-4043'].map((c) => job(c).figures.wideGroup), [true, true, undefined, undefined, undefined]);
same('high pay above BLS’s limit', job('44-4041').figures.pay, { per: 'year', median: { amount: 180000 }, low: { amount: 100000 }, high: { amount: 239200, moreThan: true } });
same('typical pay above it', job('44-4042').figures.pay.median, { amount: 239200, moreThan: true });
same('hourly pay above it', job('44-4043').figures.pay.median, { amount: 115, moreThan: true });
const half = job('55-5051');
is('half a pay range is left out and listed', !('low' in half.figures.pay) && half.missing.includes('pay range: not published'), half);
is('no employers: listed', half.missing.includes('employers: not published') && !('whoHires' in half.figures), half);
stops('no typical pay: no figures', () => job('55-5052'), /doesn’t publish typical pay for 55-5052/);
stops('no growth: no figures', () => job('66-6061'), /doesn’t publish the whole outlook/);
stops('a job that’s only in the outlook file', () => job('77-7071'), /doesn’t publish pay for 77-7071 by itself$/);
stops('a job inside a group is refused, and the group isn’t used', () => job('33-3031'), /for 33-3031 by itself\. The closest it has is Grouped Jobs \(33-3030\), which wasn’t used/);
is('a group’s own row in the outlook file doesn’t count as a job', (() => { try { job('00-0000'); } catch { return true; } })());
for (const c of codes.filter((c) => c !== '55-5052')) is(`the figures for ${c} fit the schema`, jobRule.safeParse(job(c).figures).success, jobRule.safeParse(job(c).figures).error?.issues);
write(path.join(T, 'nolimit'), { notes: [['Notes:']] });
const noLimit = readAll(path.join(T, 'nolimit'));
stops('“#” without an amount in the notes stops', () => job('44-4041', noLimit), /its notes don’t say what the limit is/);
is('but other jobs carry on', job('11-1011', noLimit).figures.pay.median.amount === 42000);

// ---------- Employers ----------
const hiding = job('44-4042');
same('an employer is listed only if it’s larger than what BLS hides', hiding.figures.whoHires, [{ employer: 'Hospitals', share: 40 }, { employer: 'Accounting', share: 21 }]);
is('and the rest is listed as missing', hiding.missing.some((m) => /^1 of the top three employers: BLS hides 20%/.test(m)), hiding.missing);
const secret = job('44-4043');
is('if most of it is hidden, no employers show', !('whoHires' in secret.figures) && secret.missing.some((m) => /^all employers: BLS hides 60%/.test(m)), secret);
const tops = (rows) => topEmployers(readTable((write(path.join(T, 'tops'), { matrix: employers('11-1011', rows) }), path.join(T, 'tops')), 'bls-employers', list), '11-1011').top.map((x) => x.employer);
same('a whole industry that’s hidden counts too', tops([[S, 'TE1200', 'Everyone employed', 100], [S, '230000', 'Builders', 60], [S, '530000', 'Real estate', 25], [S, '220000', 'Utilities', 5]]), ['Builders', 'Real estate']);
same('a big industry made of small parts shows as a whole', tops([[S, '420000', 'Wholesale', 21], [L, '423100', 'Car parts wholesalers', 4], [S, '44-450', 'Retail', 16], [L, '441100', 'Car dealers', 6], [L, '541500', 'Computer services', 6]]), ['Wholesale', 'Retail', 'Computer services']);
same('“Other” gives way to the one kind that it is', tops([[S, '541900', 'Other services', 83], [L, '541940', 'Vets', 82.9]]), ['Vets']);
same('the hidden part may be a little larger than it looks', tops([[S, '620000', 'Health', 53], [L, '622000', 'Hospitals', 50], [S, '230000', 'Builders', 3.3]]), ['Hospitals']);
same('but stays when it’s a mix', tops([[S, '541900', 'Other services', 28], [L, '541940', 'Vets', 10]]), ['Other services']);
same('the same size: the order in the file', tops([[L, '541200', 'First', 9], [L, '541100', 'Second', 9]]), ['First', 'Second']);
same('the list of kinds covers everyone', badGroups(files['bls-employers']), []);
const altered = (change) => badGroups(readAll((write(path.join(T, 'changed'), { matrix: change(matrixRows) }), path.join(T, 'changed')))['bls-employers']);
same('a kind that grew is caught', altered((m) => m.map((r) => (r[0] === '00-0000' && r[2] === '541200' ? r.with(6, 45) : r))), ['540000']);
same('a kind that’s gone is caught', altered((m) => m.filter((r) => r[0] !== '00-0000' || r[2] !== '541200')), ['540000']);
same('a new group is caught', altered((m) => m.map((r) => (r[2] === 'TE1200' ? r.with(6, workers + 20) : r))), ['all of them together']);

// ---------- Outcomes ----------
const groups = [
  { id: 'scorecard-farm', from: 'college-scorecard', officialName: 'Farm Business, and Management' },
  { id: 'scorecard-hidden', from: 'college-scorecard', officialName: 'Hidden Studies' },
  { id: 'nyfed-agriculture', from: 'new-york-fed', officialName: 'Agriculture' },
  { id: 'nyfed-art', from: 'new-york-fed', officialName: 'Art & Music' },
];
const out = outcomeFigures(files, groups);
same('pay is the national figure for bachelor’s degrees, with the years from the file', out.figures.collegeScorecard, [{ id: 'scorecard-farm', pay: { amount: 60000, yearsAfter: 4 } }]);
same('jobs that need a degree are the rest of 100, in whole percents. Unemployment keeps one decimal', out.figures.newYorkFed[0], { id: 'nyfed-agriculture', inCollegeJobs: 43, graduateDegree: 23, unemployment: 1.4 });
same('a figure that isn’t there is left out', out.figures.newYorkFed[1], { id: 'nyfed-art', unemployment: 5.6 });
is('and listed', out.missing.length === 3 && /^Hidden Studies: College Scorecard/.test(out.missing[0]) && out.missing.filter((m) => /^Art & Music/.test(m)).length === 2, out.missing);
is('the place for pay is the first row that has it', out.trail[0].at.includes(' row 4, column “EARN_MDN_4YR_NAT”'), out.trail[0]);
is('the figures fit the schema', outcomeRule.safeParse(out.figures).success, outcomeRule.safeParse(out.figures).error?.issues);
stops('a College Scorecard group that isn’t there stops', () => outcomeFigures(files, [{ ...groups[0], officialName: 'Farms' }]), /no bachelor’s degrees called “Farms”/);
stops('one that’s only for other degrees stops too', () => outcomeFigures(files, [{ ...groups[0], officialName: 'Graduate Only' }]), /no bachelor’s degrees called “Graduate Only”/);
stops('a New York Fed group that isn’t there stops', () => outcomeFigures(files, [{ ...groups[2], officialName: 'Farms' }]), /no “Farms”/);
write(path.join(T, 'two'), { scorecard: scorecard([score('0101', 'Farm Business,  and Management.', 3, 60001)]) });
stops('two national figures for one subject stop', () => outcomeFigures(readAll(path.join(T, 'two')), groups), /2 national pay figures/);
write(path.join(T, 'twins'), { scorecard: scorecard([score('0109', 'Farm Business, and Management', 3, 60000)]) });
stops('two subjects with one name stop', () => outcomeFigures(readAll(path.join(T, 'twins')), groups), /2 subjects called/);
const all = comparisons(files);
same('all U.S. jobs, and all recent graduates', all, { allJobs: { growth: 3.5, yearlyPay: 41000, hourlyPay: 20.5, sources: { pay: 'bls-pay', outlook: 'bls-outlook' } }, allRecentGraduates: { unemployment: 4.2, source: 'nyfed-outcomes' } });
is('they fit the schema', comparisonsRule.safeParse(all).success);
write(path.join(T, 'nobody'), { ny: ny.slice(0, 2) });
stops('no row for all graduates stops', () => comparisons(readAll(path.join(T, 'nobody'))), /all recent graduates isn’t in the files/);

// ---------- The command, which checks the real files first ----------
const X = path.join(T, 'data');
fs.cpSync('data', X, { recursive: true });
const run = (...a) => {
  const r = spawnSync('node', ['scripts/get-figures.ts', '--data', X, ...a], { encoding: 'utf8' });
  return { code: r.status, says: r.stdout + r.stderr };
};
const before = fs.readFileSync(path.join(X, 'figures/outcome-groups.json'), 'utf8');
const none = run('--from', path.join(T, 'empty'));
is('with no files it stops, names them, and saves nothing', none.code === 1 && /STOP {2}oesm25nat\.zip isn’t there/.test(none.says) && /Nothing was saved/.test(none.says) && fs.readFileSync(path.join(X, 'figures/outcome-groups.json'), 'utf8') === before, none.says);
const short = run('--from', D);
is('with cut-short files it stops too', short.code === 1 && /part of it may be missing/.test(short.says), short.says);


// Files as long as the real ones, so the command accepts them
const F = path.join(T, 'full');
const long = (rows, id, filler) => [...rows, ...Array(DOWNLOADS.find((d) => d.id === id).atLeast).fill(filler)];
write(F, { pay: long(payRows, 'bls-pay', ['x']), look: long(lookRows, 'bls-outlook', ['x']), ai: long([], 'bls-ai', ['x']), matrix: long(matrixRows, 'bls-employers', ['x']), ny: long(ny, 'nyfed-outcomes', ['x']), scorecard: scorecard(Array(200_000).fill('1,"9999","Filler",1,"x",NA')) });
const cohort = DOWNLOADS.find((d) => d.id === 'scorecard-dictionary');
fs.writeFileSync(path.join(F, cohort.file), excel({ [cohort.sheet]: long([cohort.columns, [cohort.cell.row, cohort.cell.has]], cohort.id, ['x']) }));
const put = (name, what) => (fs.mkdirSync(path.dirname(path.join(X, name)), { recursive: true }), fs.writeFileSync(path.join(X, name), JSON.stringify(what)));
const get = (name) => JSON.parse(fs.readFileSync(path.join(X, name), 'utf8'));
const has = (name) => fs.existsSync(path.join(X, name));
put('outcome-groups.json', groups.map((g) => ({ ...g, nameInSentence: 'x' })));
['figures/outcome-groups.json', 'figures/comparisons.json', 'figures/jobs.json', 'employer-names.json'].forEach((f) => fs.rmSync(path.join(X, f), { force: true }));
fs.rmSync(path.join(X, 'jobs'), { recursive: true, force: true });
const trial = run('--from', F, '--try', '11-1011', '33-3030');
is('a trial shows figures, places and names to approve', trial.code === 0 && /row 4, column “A_MEDIAN”/.test(trial.says) && /Legal services \(11-1011\)/.test(trial.says) && /Left out:/.test(trial.says), trial.says);
is('and saves nothing', !has('figures/outcome-groups.json') && !has('figures/comparisons.json') && !has('figures/jobs.json'));
const refusedTrial = run('--from', F, '--try', '33-3031');
is('a trial of a job inside a group says why not', refusedTrial.code === 1 && /This was a test/.test(refusedTrial.says) && /wasn’t used/.test(refusedTrial.says) && !/\n +at /.test(refusedTrial.says), refusedTrial.says);
const whereFrom = run('--from', F, '--where', 'nyfed-agriculture');
is('--where shows an outcome’s places, and saves nothing', whereFrom.code === 0 && /file says 1\.395/.test(whereFrom.says) && !has('figures/outcome-groups.json'), whereFrom.says);
for (const wrong of [['--try=11-1011'], ['--tyr', '11-1011'], ['11-1011'], ['--try'], ['--from'], ['--from', F, 'x'], ['--try', '11-1011', '--try', '33-3030'], ['--try', '11-1011', '--where', 'nyfed-agriculture']]) is(`“${wrong.join(' ').replace(F, 'folder')}” stops, and saves nothing`, (({ code, says }) => code === 1 && /STOP/.test(says) && !has('figures/outcome-groups.json'))(run(...wrong)));
is('an unknown group in --where stops', (({ code, says }) => code === 1 && /No figures for nyfed-nothing/.test(says))(run('--from', F, '--where', 'nyfed-nothing')));
const first = run('--from', F);
is('with no jobs yet, it saves the outcomes and comparisons only', first.code === 0 && same_(get('figures/outcome-groups.json'), out.figures) && same_(get('figures/comparisons.json'), all) && !has('figures/jobs.json') && /No jobs yet/.test(first.says), first.says);
put('jobs/plain.json', { blsCode: '11-1011' });
put('jobs/inside.json', { blsCode: '33-3031' });
put('jobs/grouped.json', { blsCode: '33-3030' });
const heldBack = run('--from', F);
is('a job waits for its employers’ plain names, and they’re listed', heldBack.code === 1 && same_(get('figures/jobs.json').map((j) => j.id), ['grouped']) && /Local government \(plain\)/.test(heldBack.says) && /plain: an employer or degree/.test(heldBack.says), heldBack.says);
is('a job that BLS doesn’t publish is named, and the rest go ahead', /inside: BLS doesn’t publish pay for 33-3031/.test(heldBack.says), heldBack.says);
put('employer-names.json', ['State government', 'Local government', 'Legal services'].map((blsName) => ({ blsName, name: 'x' })));
fs.rmSync(path.join(X, 'jobs/inside.json'));
const ready = run('--from', F);
is('once they’re approved, the job is saved', ready.code === 0 && same_(get('figures/jobs.json').map((j) => j.id), ['grouped', 'plain']) && same_(get('figures/jobs.json')[1], { ...plain.figures, id: 'plain' }), ready.says);
is('a second run changes nothing', /No change to .*jobs\.json/.test(run('--from', F).says));
put('jobs/empty.json', {});
put('jobs/nothing.json', null);
const unfinished = run('--from', F);
is('a job file with no code is named, and the rest are saved', unfinished.code === 1 && /empty: its file has no BLS code/.test(unfinished.says) && /nothing: its file has no BLS code/.test(unfinished.says) && get('figures/jobs.json').length === 2, unfinished.says);
['empty', 'nothing'].forEach((f) => fs.rmSync(path.join(X, `jobs/${f}.json`)));
const names = get('employer-names.json');
put('employer-names.json', []);
const lost = run('--from', F);
is('a job that loses its figures is named', lost.code === 1 && /had figures, and now they don’t[^]*\n {2}plain\n/.test(lost.says) && same_(get('figures/jobs.json').map((j) => j.id), ['grouped']), lost.says);
put('employer-names.json', names);
put('app-text.json', get('app-text.json').filter((a) => a.id !== 'degree.bachelorsDegree'));
is('a job waits for its degree’s plain name too', (({ code, says }) => code === 1 && /Bachelor's degree \(grouped, plain\)/.test(says))(run('--from', F)));
put('figures/sources.json', get('figures/sources.json').filter((s) => s.id !== 'bls-pay'));
const unrecorded = run('--from', F);
is('a file that isn’t on record stops it', unrecorded.code === 1 && /oesm25nat\.zip isn’t recorded.*npm run downloads/.test(unrecorded.says), unrecorded.says);

console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
