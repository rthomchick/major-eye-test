// Writes build/dist/carotte-foundations.css: every token that isn't a color (type, spacing, radius, motion,
// shadow, border, size, breakpoint, z-index), from tokens.json. Run from the project folder:
//   node build/foundations.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const t = JSON.parse(readFileSync('tokens.json', 'utf8'));
const light = [], dark = [];
const fam = t.type.families;
for (const [k, v] of Object.entries(fam)) light.push(`--font-${k}: ${v};`);
for (const g of ['spacing', 'radius', 'shadow', 'border', 'size', 'breakpoint', 'zIndex', 'duration', 'easing']) {
  for (const tok of t[g].tokens) {
    if (typeof tok.value === 'object') {
      light.push(`--${tok.name}: ${tok.value.light};`);
      if (tok.value.dark) dark.push(`--${tok.name}: ${tok.value.dark};`);
    } else light.push(`--${tok.name}: ${tok.value};`);
  }
}
const styles = [];
for (const grp of t.type.groups) {
  for (const s of grp.styles) {
    styles.push(`.ct-type-${s.name} { font-family: var(--font-${grp.family}); font-size: ${s.fontSize}; line-height: ${s.lineHeight}; font-weight: ${s.fontWeight};${s.letterSpacing ? ` letter-spacing: ${s.letterSpacing};` : ''} }`);
  }
}
const css = `/* Carotte foundations: type, spacing, radius, shadow, border, size, breakpoint, z-index, duration and easing.
   Generated from tokens.json by build/foundations.mjs. Load after carotte.css (the colors). */
:root, [data-theme="light"], [data-theme="high-contrast"] {
  ${light.join('\n  ')}
}
[data-theme="dark"] {
  ${dark.join('\n  ')}
}
${styles.join('\n')}
`;
writeFileSync('build/dist/carotte-foundations.css', css);
console.log('wrote build/dist/carotte-foundations.css', light.length + dark.length, 'variables,', styles.length, 'type styles');
