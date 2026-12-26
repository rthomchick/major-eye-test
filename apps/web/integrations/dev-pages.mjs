// The private /dev pages. They work in "npm run dev". A build leaves them out, unless DEV_PAGES=1 asks for them,
// so the live site never has them.
const pages = { '/dev/components': '../src/dev/components.astro' };

export default () => ({
  name: 'dev-pages',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command === 'build' && process.env.DEV_PAGES !== '1') return;
      for (const [pattern, file] of Object.entries(pages)) injectRoute({ pattern, entrypoint: new URL(file, import.meta.url), prerender: true });
    },
  },
});
