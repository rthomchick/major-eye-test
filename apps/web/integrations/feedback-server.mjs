// Starts the daily cleanup of feedback notes with the server itself. Astro has no place for work that runs when the server starts, so this adds
// one import to the file that starts it. If that file ever moves, the build stops here, and the cleanup can't quietly go missing.
import { fileURLToPath } from 'node:url';

const START = fileURLToPath(new URL('../src/feedback/server/start.ts', import.meta.url));
const SERVER = /@astrojs\/node\/dist\/server\.js$/;

export default () => ({
  name: 'feedback-server',
  hooks: {
    'astro:config:setup': ({ command, updateConfig }) => {
      if (command !== 'build') return;
      let added = false;
      updateConfig({
        vite: {
          plugins: [
            {
              name: 'feedback-server',
              applyToEnvironment: (environment) => environment.name === 'ssr',
              transform(code, id) {
                if (!SERVER.test(id.split('?')[0].replaceAll('\\', '/'))) return;
                added = true;
                return { code: `import ${JSON.stringify(START)};\n${code}`, map: null };
              },
              generateBundle() {
                if (!added) this.error('The daily cleanup of feedback notes isn’t in the server. See integrations/feedback-server.mjs.');
              },
            },
          ],
        },
      });
    },
  },
});
