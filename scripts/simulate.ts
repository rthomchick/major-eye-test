// "npm run simulate": made-up students take tests with the app's own rules, to see how often the results are right.
// It uses the baseline's settings: the same 6,000 students, all fields, 25 rounds and six tests each.
//   npm run simulate
//   npm run simulate -- --students 500     a quick look, with the first 500 students only
import fs from 'node:fs';
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { FIELDS, TYPES } from '../schema/shared.ts';
import { numbersFrom, testRules, type Major, type Round } from '../apps/web/src/test-rules/index.ts';

const ROUNDS = 25;
const TESTS = 6;
const AFTER = [1, 3, 6];
// docs/spec.md, "Simulation baseline"
const BASELINE = [
  { name: 'All three letters right', scores: [28, 38, 45] },
  { name: 'At least two letters right', scores: [89, 94, 97] },
  { name: 'True top five majors on “Your top majors”', scores: [14, 27, 34] },
];
const WITHIN = 2; // points
type Totals = { sums: number[][]; repeated: number[]; rounds: number };
const none = (): Totals => ({ sums: BASELINE.map(() => AFTER.map(() => 0)), repeated: AFTER.map(() => 0), rounds: 0 });

// How the approved simulator makes a student and how they pick: tests/test-rules/simulator, with clear interests
function student(start: string, order: string[], majors: Major[]) {
  let s = BigInt(start);
  const even = () => {
    s ^= (s << 13n) & 0xffffffffffffffffn;
    s ^= s >> 7n;
    s ^= (s << 17n) & 0xffffffffffffffffn;
    return Number(s >> 11n) / 2 ** 53;
  };
  const bell = (next: () => number) => {
    const size = Math.sqrt(-2 * Math.log(next() + 1e-300));
    return size * Math.cos(6.283185307 * next());
  };
  const inTurn = (keys: string[]) => new Map(keys.map((k) => [k, bell(even)]));
  const types = inTurn(TYPES);
  // The simulator's field order. Changing it would make different students.
  const fields = inTurn(['SCI', 'AGR', 'ARTS', 'BUS', 'EDU', 'ENG', 'HLTH', 'HUM', 'CMP', 'SOC']);
  // One of these for each major, in the baseline's order, so moving a row in data/majors.json doesn't change the students
  const own = inTurn(order);
  const liking = (m: Major) =>
    0.75 * (types.get(m.interestTypes[0])! + types.get(m.interestTypes[1])!) + 0.6 * fields.get(m.field)! + 0.6 * own.get(m.id)!;
  const likes = new Map(majors.map((m) => [m.id, liking(m)]));
  return {
    types: [...TYPES].sort((x, y) => types.get(y)! - types.get(x)!).slice(0, 3),
    majors: new Set([...likes.keys()].sort((x, y) => likes.get(y)! - likes.get(x)!).slice(0, 5)),
    // The closer the two majors, the more often the pick goes the other way, and the longer it takes
    pick(a: string, b: string, next: () => number) {
      const gap = likes.get(a)! - likes.get(b)!;
      const side: 'a' | 'b' = next() < 1 / (1 + Math.exp(-1.7 * gap)) ? 'a' : 'b';
      return { side, ms: Math.round(2000 * (1 + 1.2 * Math.exp(-Math.abs(gap) / 0.6)) * Math.exp(0.35 * bell(next))) };
    },
  };
}

function simulate(starts: string[], from: number, to: number, order: string[], majors: Major[]) {
  const rules = testRules(majors);
  const totals = none();
  const pair = (r: Round) => [r.a, r.b].sort().join(' ');
  for (let k = from; k < to; k++) {
    const who = student(starts[k], order, majors);
    // Each student and each test has its own random numbers, so splitting the students up changes nothing
    let drawn = 0;
    const luck = numbersFrom(k * 7);
    const saved: Round[][] = [];
    const met = new Set<string>();
    for (let t = 1; t <= TESTS; t++) {
      let state = rules.startTest({ saved, rounds: ROUNDS, fields: FIELDS, random: numbersFrom(k * 7 + t) });
      while (!state.over) {
        const { side, ms } = who.pick(state.a!, state.b!, () => luck(drawn++));
        state = rules.pick({ ...state, before: undefined }, side, ms);
      }
      const repeated = state.rounds.filter((r) => met.has(pair(r))).length;
      AFTER.forEach((after, i) => (totals.repeated[i] += t <= after ? repeated : 0));
      totals.rounds += state.rounds.length;
      state.rounds.forEach((r) => met.add(pair(r)));
      saved.push(state.rounds);
      const i = AFTER.indexOf(t);
      if (i < 0) continue;
      const right = rules.interestCode(saved.flat()).letters.filter((x) => who.types.includes(x)).length;
      totals.sums[0][i] += right === 3 ? 100 : 0;
      totals.sums[1][i] += right >= 2 ? 100 : 0;
      totals.sums[2][i] += rules.topMajors(saved).filter((m) => who.majors.has(m.major)).length * 20;
    }
  }
  return totals;
}

if (!isMainThread) {
  const { starts, from, to, order, majors } = workerData;
  parentPort!.postMessage(simulate(starts, from, to, order, majors));
} else {
  const majors: Major[] = JSON.parse(fs.readFileSync('data/majors.json', 'utf8'));
  const { majors: order, starts }: { majors: string[]; starts: string[] } = JSON.parse(
    fs.readFileSync('tests/baseline-students.json', 'utf8'),
  );
  const at = process.argv.indexOf('--students');
  const count = at < 0 ? starts.length : Number(process.argv[at + 1]);
  if (!Number.isInteger(count) || count < 1 || count > starts.length) {
    console.log(`--students has to be a whole number from 1 to ${starts.length}`);
    process.exit(1);
  }
  const added = majors.map((m) => m.id).filter((id) => !order.includes(id));
  const gone = order.filter((id) => !majors.some((m) => m.id === id));
  const began = Date.now();
  const say = (n: number) => n.toLocaleString('en-US');
  console.log(`${say(count)} made-up students are taking ${TESTS} tests each, with ${ROUNDS} rounds and all fields…\n`);
  const groups = Math.min(count, 8, Math.max(2, os.availableParallelism() - 1));
  const share = (i: number) => Math.round((count * i) / groups);
  const parts = await Promise.all(
    Array.from({ length: groups }, (_, i) => {
      const worker = new Worker(new URL(import.meta.url), {
        workerData: { starts, from: share(i), to: share(i + 1), order: [...order, ...added], majors },
      });
      return new Promise<Totals>((done, fail) => worker.once('message', done).once('error', fail));
    }),
  );
  const total = none();
  for (const p of parts) {
    p.sums.forEach((row, m) => row.forEach((x, i) => (total.sums[m][i] += x)));
    p.repeated.forEach((x, i) => (total.repeated[i] += x));
    total.rounds += p.rounds;
  }

  const widths = [45, 15, 15, 15];
  const line = (cells: string[]) =>
    console.log(
      cells
        .map((c, i) => c.padEnd(widths[i]))
        .join('')
        .trimEnd(),
    );
  line(['Measure (now / baseline)', ...AFTER.map((t) => `After ${t}`)]);
  const wrong: string[] = [];
  BASELINE.forEach(({ name, scores }, m) => {
    const now = total.sums[m].map((x) => x / count);
    const bad = now.map((x, i) => x < scores[i] - WITHIN);
    now.forEach(
      (x, i) =>
        bad[i] &&
        wrong.push(`${name}, after ${AFTER[i]}: ${x.toFixed(1)}% is more than ${WITHIN} points below the baseline’s ${scores[i]}%`),
    );
    line([name, ...now.map((x, i) => `${x.toFixed(1)}% / ${scores[i]}%${bad[i] ? ' !' : ''}`)]);
  });
  line(['Head-to-heads repeated from an earlier test', ...total.repeated.map((x) => `${x ? say(x) + ' !' : 'None'} / None`)]);
  console.log(`\n${say(total.rounds)} rounds, in ${((Date.now() - began) / 1000).toFixed(0)} seconds`);
  if (added.length || gone.length)
    console.log(
      `LOOK The majors have changed since the baseline (${added.length} added, ${gone.length} removed), so it may need a new run. See docs/spec.md, “Simulation baseline”`,
    );
  if (count < starts.length)
    console.log(`This is a quick look, so it isn’t judged. Only all ${say(starts.length)} students can be compared with the baseline.`);
  else {
    if (total.repeated.at(-1)) wrong.push(`${say(total.repeated.at(-1)!)} matchups from an earlier test came back`);
    wrong.forEach((w) => console.log(`BAD  ${w}`));
    if (!wrong.length) console.log(`Every score is within ${WITHIN} points of the baseline, or better, and no matchup came back`);
    process.exitCode = wrong.length ? 1 : 0;
  }
}
