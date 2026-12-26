// Carotte color: DTCG source (tokens/*.tokens.json) -> the `color` family of ../tokens.json, the design-system page's format.
// No dependencies:  node to-carotte.mjs
// It replaces only `color` in tokens.json and keeps every other family as it is.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const load = async (f) => JSON.parse(await readFile(path.join(here, 'tokens', f), 'utf8'));
const THEMES = [{ id: 'light', name: 'Light' }, { id: 'dark', name: 'Dark' }, { id: 'high-contrast', name: 'High contrast' }];
const LAYERS = [['palette', 'Palette'], ['roles', 'Role'], ['meanings', 'Meaning'], ['components', 'Component']];

// Flatten a DTCG tree into [{name: 'navy-800', value, description}], joining the path with hyphens.
function flatten(tree, trail = [], out = []) {
  for (const [key, node] of Object.entries(tree)) {
    if (key.startsWith('$') || typeof node !== 'object') continue;
    const name = [...trail, key].join('-');
    if ('$value' in node) out.push({ name, value: node.$value, description: node.$description ?? '' });
    else flatten(node, [...trail, key], out);
  }
  return out;
}
// A DTCG reference {navy.800} becomes a Carotte alias {navy-800}.
const alias = (v) => (typeof v === 'string' && /^\{.+\}$/.test(v) ? '{' + v.slice(1, -1).replaceAll('.', '-') + '}' : v);

const tokens = [];
for (const [layer, label] of LAYERS) {
  if (layer === 'palette') {
    for (const t of flatten(await load('palette.tokens.json'))) tokens.push({ name: t.name, value: t.value.toUpperCase(), usage: `${label}. ${t.description}`.trim() });
    continue;
  }
  if (layer === 'components') {
    // One value for every theme: each points at a role, which changes per theme.
    for (const t of flatten(await load('components.tokens.json'))) tokens.push({ name: t.name, value: alias(t.value), usage: `${label}. ${t.description}`.trim() });
    continue;
  }
  const byTheme = {};
  for (const th of THEMES) byTheme[th.id] = flatten(await load(`${layer}.${th.id}.tokens.json`));
  for (const t of byTheme.light) {
    const value = {};
    for (const th of THEMES) value[th.id] = alias(byTheme[th.id].find((x) => x.name === t.name)?.value ?? t.value);
    tokens.push({ name: t.name, value, usage: `${label}. ${t.description}`.trim() });
  }
}

const file = path.join(here, '..', 'tokens.json');
const carotte = JSON.parse(await readFile(file, 'utf8'));
carotte.color = { note: 'Generated from build/tokens by build/to-carotte.mjs. Light is the default theme; dark and high contrast are their own mappings.', themes: THEMES, tokens };
await writeFile(file, JSON.stringify(carotte, null, 2) + '\n');
console.log(`tokens.json: ${tokens.length} colors in ${THEMES.length} themes`);
