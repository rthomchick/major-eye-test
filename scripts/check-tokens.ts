// Checks that the app's colors come only from Carotte's role and meaning tokens. Names the file, the line and the rule.
//   node scripts/check-tokens.ts [--app <folder>]
import fs from 'node:fs';
import path from 'node:path';
const at = process.argv.indexOf('--app');
const APP = at < 0 ? 'apps/web' : process.argv[at + 1];

// Carotte says what layer each color is in, at the start of its description
const colors: { name: string; usage?: string }[] = JSON.parse(fs.readFileSync('packages/carotte/tokens.json', 'utf8')).color.tokens;
const layer = new Map(colors.map((t) => [t.name, (t.usage ?? '').split('.')[0]]));
const css = ['build/dist/carotte.css', 'build/dist/carotte-foundations.css', 'components/bundle.css'].map((f) => fs.readFileSync('packages/carotte/' + f, 'utf8')).join('\n');
const known = new Set([...css.matchAll(/(?<![\w-])--([a-z0-9-]+)/gi)].map((m) => m[1]));

const files = ['src', 'integrations']
  .flatMap((d) => (fs.existsSync(path.join(APP, d)) ? fs.readdirSync(path.join(APP, d), { recursive: true }).map((f) => path.join(APP, d, String(f))) : []))
  .filter((f) => /\.(css|astro|jsx?|tsx?|mjs|svg|html)$/.test(f))
  .sort();
const text = new Map(files.map((f) => [f, fs.readFileSync(f, 'utf8')]));
// Tokens the app itself sets, such as --ct-icon-knockout
for (const t of text.values()) for (const m of t.matchAll(/(?<![\w-])--([a-z0-9-]+)['"]?\s*:/gi)) known.add(m[1]);

const NAMED = 'white|black|red|green|blue|navy|gray|grey|silver|gold|orange|yellow|purple|pink|brown|teal|maroon|olive|lime|aqua|cyan|magenta|crimson|tomato|ivory|beige';
const stops: string[] = [];
for (const [f, t] of text) {
  // Leaves out comments, but keeps the line numbers
  const code = t.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|(?<=^|\s)\/\/.*$/gm, (c) => c.replace(/[^\n]/g, ' '));
  code.split('\n').forEach((line, i) => {
    const stop = (rule: string, what: string) => stops.push(`${f}:${i + 1}: ${rule}. Found “${what}”`);
    for (const m of line.matchAll(/(?<!href=\{?["'`]|url\(["']?|&|[\w/])#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi)) stop('No hex values. Use a role or meaning token', m[0]);
    for (const m of line.matchAll(/\b(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch|color)\([^)]*\)?/gi)) stop('No colors typed by hand. Use a role or meaning token', m[0]);
    for (const m of line.matchAll(new RegExp(`(?:color|background|border[\\w-]*|outline|fill|stroke|box-shadow)['"]?\\s*[:=][^;{}]*?(?<![\\w-])(${NAMED})(?![\\w-])`, 'gi')))
      stop('No colors typed by hand. Use a role or meaning token', m[1]);
    for (const m of line.matchAll(/var\(\s*--([a-z0-9-]+)/gi)) {
      const kind = layer.get(m[1]);
      if (kind === 'Palette') stop('No palette tokens. Use a role or meaning token', '--' + m[1]);
      else if (kind === 'Component') stop('Only role and meaning tokens. This one belongs to a Carotte component', '--' + m[1]);
      else if (!known.has(m[1])) stop('Carotte has no token with this name', '--' + m[1]);
    }
  });
}
stops.forEach((s) => console.log('STOP  ' + s));
console.log(stops.length ? `${stops.length} to fix` : `${files.length} files use only Carotte's role and meaning tokens`);
process.exit(stops.length ? 1 : 0);
