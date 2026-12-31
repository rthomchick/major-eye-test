// "npm run check": runs every check, and says which file and rule failed.
//   npm run check
//   npm run check -- --base <folder> [--changed <files>]   also compares data/ with main's, on a pull request
//   npm run check -- --computer <name>                     runs one computer's share, as GitHub does. The names are in check-steps.ts.
import { spawn } from 'node:child_process';
import { behavior, computers, data, everything, lenses, live, main, map, pages, print, sample, samples, shots, simulation, tests, tokens, types, type Step } from './check-steps.ts';

type Result = { step: Step; ok: boolean; skipped?: boolean; out: string; seconds: number };
const extra = process.argv.slice(2);
const at = extra.indexOf('--computer');
const [, name] = at < 0 ? [] : extra.splice(at, 2);
if (at >= 0 && !Object.hasOwn(computers, name ?? '')) {
  console.log(`STOP  There’s no computer called “${name}”. scripts/check-steps.ts has: ${Object.keys(computers).join('; ')}`);
  process.exit(1);
}
const computer = name ? computers[name] : { steps: everything };
const wanted = computer.steps.filter((s) => s !== main || extra.includes('--base'));

const results: Result[] = [];
const run = async (step: Step) => {
  if (!wanted.includes(step)) return;
  if (step.needs && !results.find((r) => r.step === step.needs)?.ok) {
    results.push({ step, ok: false, skipped: true, out: '', seconds: 0 });
    return;
  }
  const started = Date.now();
  let out = '';
  const args = step === main ? extra : [];
  const share = step.sharedOut && computer.group ? { GROUP: computer.group } : {};
  const code = await new Promise<number>((done) => {
    const p = spawn(step.run[0], [...step.run.slice(1), ...args], { env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0', ...share } });
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (out += d));
    p.on('error', (e) => ((out += e.message), done(1)));
    p.on('close', (c) => done(c ?? 1));
  });
  results.push({ step, ok: code === 0, out: out.replace(/\x1b\[[0-9;]*m/g, ''), seconds: (Date.now() - started) / 1000 });
  console.log(`${code === 0 ? '  ok  ' : ' FAIL '} ${step.name} (${((Date.now() - started) / 1000).toFixed(0)}s)`);
};
const inTurn = async (...steps: Step[]) => {
  for (const s of steps) await run(s);
};

console.log(name ? `Checking this computer’s share: ${name}\n` : 'Checking everything. This takes a few minutes.\n');
// The builds and the types check share Astro's folder, so they take turns. The rest runs beside them.
await Promise.all([inTurn(live, types, sample), inTurn(data, main, samples, tokens), run(tests)]);
await Promise.all([run(pages), inTurn(map, lenses, print, behavior, shots)]);
await run(simulation); // alone, because it uses most of the computer
for (const step of wanted) if (!results.some((r) => r.step === step)) results.push({ step, ok: false, out: 'STOP  scripts/check-all.ts: nothing ran this check', seconds: 0 });

// The lines that say what's wrong. If there are none, the end of the output.
const important = (r: Result) => {
  const lines = r.out.split('\n').filter((l) => l.trim() && !/^npm (error|warn)/.test(l));
  const wrong = lines.filter((l) => /^\s*(STOP|BAD)\b|\berror\b.*ts\(|\[[A-Z_]*ERROR\]|\[\w+Error\]|^\s*\w*Error:|Could not resolve|Cannot find module|Timeout [\d.]+ms exceeded/.test(l));
  // Astro calls each file that a later stage supplies "not found". The content check already lists those.
  const real = wrong.filter((l) => !/\[file-loader\] File not found/.test(l));
  return [...new Set(real.length ? real : lines.slice(-20))].map((l) => '  ' + l.trim().slice(0, 600));
};
const failed = results.filter((r) => !r.ok);
for (const r of failed) {
  console.log(`\nFAILED: ${r.step.name}`);
  console.log(r.skipped ? '  Not run, because the sample build failed' : important(r).join('\n'));
}
const look = new Set(results.flatMap((r) => r.out.split('\n').filter((l) => /^(WARN|LOOK)\b/.test(l))));
if (look.size) console.log(`\nTo look at (these don’t stop anything):\n${[...look].map((l) => '  ' + l.replace(/^(WARN|LOOK)\s+/, '')).join('\n')}`);
// What a check says it covered, when that's not everything
for (const l of results.flatMap((r) => r.out.split('\n').filter((l) => /^NOTE\b/.test(l)))) console.log(`\n${l.replace(/^NOTE\s+/, '')}`);
const later = results.find((r) => r.step === data)?.out.match(/(\d+) missing until a later stage/)?.[1];
if (Number(later)) console.log(`\n${later} things are missing from data/ until a later stage. “npm run validate” lists them.`);
console.log(failed.length ? `\n${failed.length} of ${results.length} checks failed` : `\nAll ${results.length} checks passed`);
if (process.env.GITHUB_ACTIONS) {
  // Shows the same lines on the pull request itself
  const safe = (s: string) => s.trim().replace(/%/g, '%25').replace(/\r?\n/g, '%0A');
  for (const r of failed) for (const l of important(r).slice(0, 10)) console.log(`::error title=${safe(r.step.name).replace(/[:,]/g, ' ')}::${safe(l)}`);
  for (const l of look) if (/was removed/.test(l)) console.log(`::warning title=Compared with main::${safe(l)}`);
}
process.exit(failed.length ? 1 : 0);
