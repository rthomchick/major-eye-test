// Tests the color check on small made-up files, in a temporary folder.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'met-tokens-'));
process.on('exit', () => fs.rmSync(T, { recursive: true, force: true }));
let good = 0,
  n = 0;
const is = (what, ok, saw = '') => {
  n++;
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Colors   ', what, ok ? '' : saw);
};
fs.mkdirSync(path.join(T, 'src'));
const check = (name, text) => {
  fs.rmSync(path.join(T, 'src'), { recursive: true });
  fs.mkdirSync(path.join(T, 'src'));
  fs.writeFileSync(path.join(T, 'src', name), text);
  const r = spawnSync('node', ['scripts/check-tokens.ts', '--app', T], { encoding: 'utf8' });
  return { stops: r.status === 1, says: r.stdout + r.stderr };
};
for (const [what, name, text, want] of [
  ['a hex value in CSS', 'a.css', 'a {\n  color: #1f487c;\n}', /a\.css:2: No hex values.*#1f487c/],
  ['a short hex value', 'a.css', 'a { color: #fff }', /No hex values/],
  ['a hex value in a component', 'a.jsx', 'const a = <i style={{ color: "#1f487c" }} />;', /No hex values/],
  ['a palette token', 'a.css', 'a { color: var(--navy-800); }', /No palette tokens.*--navy-800/],
  ['white, which is a palette token', 'a.css', 'a { color: var(--white, 1); }', /No palette tokens/],
  ['a component’s own token', 'a.css', 'a { color: var(--button-primary-bg); }', /belongs to a Carotte component/],
  ['a token Carotte doesn’t have', 'a.css', 'a { color: var(--text-secondary); }', /has no token with this name.*--text-secondary/],
  ['rgb()', 'a.css', 'a { color: rgb(0 0 0 / 50%); }', /typed by hand/],
  ['a color’s name', 'a.css', 'a { border: 1px solid red; }', /typed by hand.*red/],
]) {
  const r = check(name, text);
  is(`${what} is refused`, r.stops && want.test(r.says), r.says);
}
for (const [what, name, text] of [
  ['role, meaning and spacing tokens', 'a.css', 'a { color: var(--text-primary); background: var(--lens-housing); padding: var(--space-16); }'],
  ['links to a part of a page', 'a.astro', '<a href="#fade">Fade</a><a href={`#${id}`}>b</a>'],
  ['a color in a comment', 'a.css', '/* was #fff */\na { color: var(--text-muted); }'],
  ['a token the app sets itself', 'a.css', 'a { --mine: var(--surface-page); color: var(--mine); }'],
  ['words such as “white-space”', 'a.css', 'a { white-space: nowrap; }'],
]) {
  const r = check(name, text);
  is(`${what} pass`, !r.stops, r.says);
}
console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
