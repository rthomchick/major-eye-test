// "npm run check": runs every check, and says which file and rule failed.
//   npm run check
//   npm run check -- --base <folder> [--changed <files>]   also compares data/ with main's, on a pull request
import { spawn } from 'node:child_process';

type Step = { name: string; run: string[]; env?: Record<string, string>; needs?: Step };
type Result = { step: Step; ok: boolean; skipped?: boolean; out: string; seconds: number };
const extra = process.argv.slice(2);
const node = (file: string, ...args: string[]) => ['node', file, ...args];
const npm = (script: string) => ['npm', 'run', '--silent', script];

const data: Step = { name: 'Real content in data/: the schema, and no samples', run: npm('validate') };
const main: Step = { name: 'Real content in data/, compared with main', run: node('scripts/check.ts', ...extra) };
const samples: Step = { name: 'Samples in fixtures/: the schema', run: npm('validate:samples') };
const tokens: Step = { name: 'Colors in apps/web/: only Carotte’s role and meaning tokens', run: node('scripts/check-tokens.ts') };
const tests: Step = { name: 'Tests', run: npm('test') };
const live: Step = { name: 'Live build, with no samples or private pages', run: npm('build') };
const types: Step = { name: 'Types', run: npm('types') };
const sample: Step = { name: 'Sample build', run: npm('build:samples') };
const pages: Step = { name: 'Pages: scrolling, text size and tap targets', run: node('scripts/check-pages.ts'), needs: sample };
const behavior: Step = { name: 'Behavior: scrolling, pressing, keyboard, large text, JavaScript off', run: node('scripts/check-behavior.ts'), needs: sample };
const map: Step = { name: 'Related-majors map: all 290 majors, with no names or circles overlapping', run: node('scripts/check-map.ts'), needs: sample };
const print: Step = { name: 'Printed summary: two pages at most, with sections whole, black, 11 point or bigger', run: node('scripts/check-print.ts'), needs: sample };
const lenses: Step = { name: 'Lenses: all 290 majors fit, and “5 in a row” shows only after a fifth win', run: node('scripts/check-lenses.ts'), needs: sample };
const simulation: Step = { name: 'Simulation: 6,000 made-up students, compared with the baseline', run: npm('simulate') };
const shots: Step = { name: 'Screenshots', run: node('scripts/take-screenshots.ts'), needs: sample };

const results: Result[] = [];
const run = async (step: Step) => {
  if (step.needs && !results.find((r) => r.step === step.needs)?.ok) {
    results.push({ step, ok: false, skipped: true, out: '', seconds: 0 });
    return;
  }
  const started = Date.now();
  let out = '';
  const code = await new Promise<number>((done) => {
    const p = spawn(step.run[0], step.run.slice(1), { env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0', ...step.env } });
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

console.log('Checking everything. This takes about a minute and a half.\n');
// The builds and the types check share Astro's folder, so they take turns. The rest runs beside them.
await Promise.all([inTurn(live, types, sample), inTurn(data, ...(extra.includes('--base') ? [main] : []), samples, tokens), run(tests)]);
await Promise.all([run(pages), inTurn(map, lenses, print, behavior, shots)]);
await run(simulation); // alone, because it uses most of the computer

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
