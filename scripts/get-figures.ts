// "npm run figures": fills in the pay, outlook, employer and outcome figures from the yearly files in downloads/.
//   npm run figures                                saves data/figures/outcome-groups.json and comparisons.json, and jobs.json if data/jobs/ has any jobs
//   npm run figures -- --try 19-2043 27-2042       shows the figures for these BLS codes, and the file and row each came from. Saves nothing.
//   npm run figures -- --where nyfed-nursing       shows where an outcome group's figures came from. Saves nothing.
//   --from <folder>, --data <folder>               other locations
// Run "npm run downloads" first. A figure that isn't published is left out and listed. A job waits if an employer or degree has no approved plain name.
import fs from 'node:fs';
import path from 'node:path';
import { lookAt } from './download-list.ts';
import { badGroups } from './employers.ts';
import { comparisons, jobFigures, outcomeFigures, Problem, type Trail } from './figures.ts';
import { readTable, type Files } from './tables.ts';

const args = process.argv.slice(2);
const quit = (problems: string[]): never => {
  problems.forEach((p) => console.log('STOP  ' + p));
  console.log('\nNothing was saved.');
  process.exit(1);
};
// A typo mustn't turn a trial into a save, so anything unexpected stops
const given: Record<string, string[]> = {};
let last: string | undefined;
for (const a of args) {
  if (a in given) quit([`${a} can be used only once. To try several jobs, list their codes after one --try`]);
  else if (['--try', '--where', '--from', '--data'].includes(a)) given[(last = a)] = [];
  else if (last && !a.startsWith('-')) given[last].push(a);
  else quit([`“${a}” isn’t something this command knows. It takes --try, --where, --from and --data, each followed by a space and a value`]);
}
for (const [k, v] of Object.entries(given)) if (!v.length || (['--from', '--data'].includes(k) && v.length > 1)) quit([`${k} needs ${v.length ? 'only one' : 'a'} value after it`]);
if (given['--try'] && given['--where']) quit(['Use --try or --where, not both']);
const option = (name: string) => given['--' + name];
const FROM = option('from')?.[0] ?? 'downloads',
  DATA = option('data')?.[0] ?? 'data';
const file = (name: string) => path.join(DATA, name);
const read = (name: string, or?: any) => {
  if (!fs.existsSync(file(name))) return or ?? quit([`${file(name)} isn’t there`]);
  try {
    return JSON.parse(fs.readFileSync(file(name), 'utf8'));
  } catch {
    return quit([`${file(name)} isn’t readable JSON`]);
  }
};
const save = (name: string, what: any) => {
  const text = JSON.stringify(what, null, 2) + '\n';
  const before = fs.existsSync(file(name)) ? fs.readFileSync(file(name), 'utf8') : undefined;
  if (text !== before) {
    fs.writeFileSync(file(name) + '.new', text);
    fs.renameSync(file(name) + '.new', file(name));
  }
  return `${text === before ? 'No change to' : 'Saved'} ${file(name)}`;
};
const list = (title: string, lines: string[]) => lines.length && console.log(`\n${title}\n${lines.map((l) => '  ' + l).join('\n')}`);
const show = (trail: Trail[]) => trail.forEach((t) => console.log(`  ${t.figure}: the file says ${t.says}\n      ${t.at}`));

// The files have to be the right ones, and the ones on record, because students see the record in each guide's source list
const { files: found } = lookAt(FROM);
const recorded = new Map<string, any>(read('figures/sources.json').map((s: any) => [s.id, s]));
const wrong = found.filter((f) => f.wrong).map((f) => `${f.d.file} ${f.wrong}`);
const unrecorded = found.filter((f) => f.record && JSON.stringify([recorded.get(f.d.id)?.fileName, recorded.get(f.d.id)?.dataYears]) !== JSON.stringify([f.d.file, f.d.dataYears]));
if (wrong.length || unrecorded.length) quit([...wrong, ...unrecorded.map((f) => `${f.d.file} isn’t recorded in ${file('figures/sources.json')}. Run “npm run downloads”`)]);

try {
  const files: Files = Object.fromEntries(found.filter((f) => f.d.id !== 'scorecard-dictionary').map((f) => [f.d.id, readTable(FROM, f.d.id)]));
  const changed = badGroups(files['bls-employers']);
  if (changed.length) quit([`BLS changed how it groups employers, so the list in scripts/employers.ts has to change too. Look at ${changed.join('; ')}`]);

  const plain = new Set(read('employer-names.json', []).map((e: any) => e.blsName));
  const words = new Set(read('app-text.json').map((a: any) => a.id));
  // The same ID that the page and the check work out from BLS's words
  const degreeId = (d: string) => 'degree.' + d.toLowerCase().replace(/['’]/g, '').replace(/[^a-z]+(.)/g, (_, c) => c.toUpperCase());
  const unnamed = new Map<string, string[]>();
  const waits = (f: any) => {
    const names = [...(f.whoHires ?? []).map((h: any) => h.employer).filter((e: string) => !plain.has(e)), ...(words.has(degreeId(f.degreeToStart)) ? [] : [f.degreeToStart])];
    names.forEach((n) => unnamed.set(n, [...(unnamed.get(n) ?? []), f.id]));
    return names.length > 0;
  };
  const sayUnnamed = () => list('No approved plain name yet. Richard approves each one before it’s saved:', [...unnamed].map(([n, jobs]) => `${n} (${jobs.join(', ')})`));

  const tries = option('try'),
    where = option('where');
  if (tries) {
    for (const code of tries) {
      let job;
      try {
        job = jobFigures(files, { id: code, blsCode: code });
      } catch (e) {
        if (!(e instanceof Problem)) throw e;
        console.log(`\nSTOP  ${e.message}`);
        process.exitCode = 1;
        continue;
      }
      const { figures, trail, missing, selfEmployed } = job;
      console.log(`\n${figures.blsName}, ${code}. ${selfEmployed ?? 'An unknown share'}% work for themselves\n${JSON.stringify(figures, null, 2)}\nWhere each figure came from:`);
      show(trail);
      list('Left out:', missing);
      waits(figures);
    }
    sayUnnamed();
    console.log('\nThis was a test. Nothing was saved.');
  } else {
    const outcomes = outcomeFigures(files, read('outcome-groups.json'));
    if (where) {
      const unknown = where.filter((id) => !outcomes.trail.some((t) => t.id === id));
      if (unknown.length) quit([`No figures for ${unknown.join(', ')}. The IDs are in ${file('outcome-groups.json')}`]);
      for (const id of where) {
        console.log('\n' + id);
        show(outcomes.trail.filter((t) => t.id === id));
      }
      console.log('\nNothing was saved.');
    } else {
      const jobs = fs.existsSync(file('jobs')) ? fs.readdirSync(file('jobs')).filter((f) => f.endsWith('.json')).sort() : [];
      const left = [...outcomes.missing],
        held: string[] = [],
        ready: any[] = [];
      for (const name of jobs) {
        const id = name.slice(0, -5);
        try {
          const blsCode = read(`jobs/${name}`)?.blsCode;
          if (typeof blsCode !== 'string') throw new Problem('its file has no BLS code');
          const { figures, missing } = jobFigures(files, { id, blsCode });
          left.push(...missing.map((m) => `${id}: ${m}`));
          if (waits(figures)) held.push(`${id}: an employer or degree has no plain name`);
          else ready.push(figures);
        } catch (e) {
          if (!(e instanceof Problem)) throw e;
          held.push(`${id}: ${e.message}`);
        }
      }
      const everyone = comparisons(files);
      // Last year's figures can't stay beside this year's files, so a job that has to wait loses them
      const removed = read('figures/jobs.json', []).map((f: any) => f.id).filter((id: string) => !ready.some((f) => f.id === id));
      console.log(save('figures/outcome-groups.json', outcomes.figures) + `: ${outcomes.figures.collegeScorecard.length} groups from College Scorecard, ${outcomes.figures.newYorkFed.length} from the New York Fed`);
      console.log(save('figures/comparisons.json', everyone) + ': all U.S. jobs, and all recent graduates');
      if (jobs.length || removed.length) console.log(save('figures/jobs.json', ready) + `: ${ready.length} of ${jobs.length} jobs`);
      else console.log('No jobs yet. Their figures wait for approved jobs in ' + file('jobs/'));
      list('Left out, because it isn’t published:', left);
      list('Jobs with no figures saved:', held);
      list('These jobs had figures, and now they don’t. Their guides can’t be built until they do:', removed);
      sayUnnamed();
      if (held.length || removed.length) process.exitCode = 1;
    }
  }
} catch (e) {
  if (e instanceof Problem) quit([e.message]);
  throw e;
}
