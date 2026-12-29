// The private /dev pages. Only the sample site has them, so the live one never does.
const pages = {
  '/dev/components': '../src/dev/components.astro',
  '/dev/lenses': '../src/dev/lenses.astro',
  '/dev/states': '../src/dev/states.astro',
  '/dev/states/shared/[state]': '../src/dev/shared-state.astro',
  '/dev/states/home/[state]': '../src/dev/home-state.astro',
  '/dev/states/browse-majors/[state]': '../src/dev/browse-state.astro',
  '/dev/states/test/[state]': '../src/dev/test-state.astro',
  '/dev/states/major/[state]': '../src/dev/major-state.astro',
  '/dev/states/how-it-works/[state]': '../src/dev/how-state.astro',
};

export default ({ on }) => ({
  name: 'dev-pages',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      if (!on) return;
      for (const [pattern, file] of Object.entries(pages)) injectRoute({ pattern, entrypoint: new URL(file, import.meta.url), prerender: true });
      // Stands in for Test result until that page is built. Its builder takes this line out, with dev/scoring-check.astro and ScoringCheck.tsx.
      injectRoute({ pattern: '/my-results/[test]', entrypoint: new URL('../src/dev/scoring-check.astro', import.meta.url), prerender: false });
    },
  },
});
