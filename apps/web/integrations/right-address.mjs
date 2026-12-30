// Lets src/right-address.ts see each request first. Astro's own server answers an address with a stray % by itself, and sends one with an extra
// slash to the wrong place, before any of our pages run. So this adds one line to the file that does it. If that file ever changes, the build stops
// here, and those addresses can't quietly break again.
import { fileURLToPath } from 'node:url';

const RIGHT = fileURLToPath(new URL('../src/right-address.ts', import.meta.url));
const SERVER = /@astrojs\/node\/dist\/standalone\.js$/;
const FIRST = /return \(req, res\) => \{(?=\s*try \{\s*\/\/ validate request path)/;

export default () => ({
  name: 'right-address',
  hooks: {
    'astro:config:setup': ({ command, updateConfig }) => {
      if (command !== 'build') return;
      let added = false;
      updateConfig({
        vite: {
          plugins: [
            {
              name: 'right-address',
              applyToEnvironment: (environment) => environment.name === 'ssr',
              transform(code, id) {
                if (!SERVER.test(id.split('?')[0].replaceAll('\\', '/')) || !FIRST.test(code)) return;
                added = true;
                return { code: `import { rightAddress } from ${JSON.stringify(RIGHT)};\n${code.replace(FIRST, '$&\n\t\tif (rightAddress(req, res)) return;')}`, map: null };
              },
              generateBundle() {
                if (!added) this.error('The server doesn’t put wrong addresses right. See integrations/right-address.mjs.');
              },
            },
          ],
        },
      });
    },
  },
});
