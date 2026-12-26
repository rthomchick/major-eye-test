// Carotte color build: DTCG source (tokens/*.tokens.json) -> CSS custom properties (dist/carotte.css).
// Run from a folder where style-dictionary 5.8.0 is installed:
//   npm i -D style-dictionary@5.8.0 && node style-dictionary.config.mjs
// Light is the default theme (:root). Dark and high contrast are their own mappings, set with data-theme="dark" or "high-contrast".
import StyleDictionary from 'style-dictionary';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const at = (p) => path.join(here, p);
const THEMES = [
  { id: 'light', selector: ':root, [data-theme="light"]', palette: true },
  { id: 'dark', selector: '[data-theme="dark"]', palette: false },
  { id: 'high-contrast', selector: '[data-theme="high-contrast"]', palette: false },
];

const parts = [];
for (const theme of THEMES) {
  const sd = new StyleDictionary({
    source: [at('tokens/palette.tokens.json'), at(`tokens/roles.${theme.id}.tokens.json`), at(`tokens/meanings.${theme.id}.tokens.json`), at('tokens/components.tokens.json')],
    log: { verbosity: 'silent', warnings: 'disabled' },
    platforms: {
      css: {
        transformGroup: 'css',
        buildPath: at('dist') + path.sep,
        files: [{
          destination: `carotte.${theme.id}.css`,
          format: 'css/variables',
          // The palette is declared once, in the light block; the other blocks re-point roles and meanings.
          // Component tokens point at roles with var(), so they too are declared once and follow every theme.
          filter: theme.palette ? undefined : (token) => !/(palette|components)\.tokens\.json$/.test(token.filePath),
          options: { selector: theme.selector, outputReferences: true, showFileHeader: false },
        }],
      },
    },
  });
  await sd.buildAllPlatforms();
  const css = await readFile(at(`dist/carotte.${theme.id}.css`), 'utf8');
  // Paper always gets the light theme (Dec 24): dark text on white, whatever the screen shows.
  parts.push(theme.id === 'dark' ? `/* Paper always gets the light theme. */\n@media not print {\n${css.trimEnd()}\n}\n` : css);
}
const header = '/* Carotte color tokens: generated from build/tokens by style-dictionary.config.mjs. Do not edit by hand. */\n';
await writeFile(at('dist/carotte.css'), header + parts.join('\n'));
console.log('wrote dist/carotte.css');
