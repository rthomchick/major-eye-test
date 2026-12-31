// The private /dev pages. Only the sample site has them, so the live one never does.
// The review page is also there while someone works on the real content (“npm run review”), because that's what it's for. A build of the real
// content never has it, and scripts/check-live-build.ts makes sure.
const pages = {
  '/dev/components': '../src/dev/components.astro',
  '/dev/lenses': '../src/dev/lenses.astro',
  '/dev/states': '../src/dev/states.astro',
  '/dev/states/shared/[state]': '../src/dev/shared-state.astro',
  '/dev/states/home/[state]': '../src/dev/home-state.astro',
  '/dev/states/browse-majors/[state]': '../src/dev/browse-state.astro',
  '/dev/states/test/[state]': '../src/dev/test-state.astro',
  '/dev/states/test-result/[state]': '../src/dev/test-result-state.astro',
  '/dev/states/my-results/[state]': '../src/dev/my-results-state.astro',
  '/dev/states/not-found/[state]': '../src/dev/not-found-state.astro',
  '/dev/states/major/[state]': '../src/dev/major-state.astro',
  '/dev/states/how-it-works/[state]': '../src/dev/how-state.astro',
};

const REVIEW = ['/dev/review/[...id]', '../src/dev/review.astro'];

export default ({ on }) => ({
  name: 'dev-pages',
  hooks: {
    'astro:config:setup': ({ injectRoute, command }) => {
      const [pattern, file] = REVIEW;
      // Drawn again on every visit, so it always has the newest files
      if (on || command === 'dev') injectRoute({ pattern, entrypoint: new URL(file, import.meta.url), prerender: on });
      if (!on) return;
      for (const [pattern, file] of Object.entries(pages)) injectRoute({ pattern, entrypoint: new URL(file, import.meta.url), prerender: true });
    },
  },
});
