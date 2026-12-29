import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import react from '@astrojs/react';
import { fileURLToPath } from 'node:url';
import catalog from './integrations/catalog.mjs';
import devPages from './integrations/dev-pages.mjs';
import feedbackServer from './integrations/feedback-server.mjs';
import photoFiles from './integrations/photo-files.mjs';

// CONTENT=samples makes the sample site. Without it, the site reads only data/, and that's the one that can go live.
const samples = process.env.CONTENT === 'samples';
const folder = fileURLToPath(new URL(samples ? '../../.samples' : '../../data', import.meta.url));

export default defineConfig({
  adapter: node({ mode: 'standalone' }),
  // /majors/geology/ goes to /majors/geology. Capital letters: src/pages/[...address].astro.
  trailingSlash: 'never',
  integrations: [react(), catalog({ folder }), photoFiles({ folder }), devPages({ on: samples }), feedbackServer()],
  // Each site has its own folder and its own memory of the content, so a sample can never end up in the live one
  outDir: samples ? './dist-samples' : './dist',
  cacheDir: samples ? './.astro/cache-samples' : './.astro/cache-live',
  vite: { resolve: { alias: { '@content': folder } }, define: { 'import.meta.env.SAMPLES': JSON.stringify(samples) } },
  // No accounts and no cookies, so the server keeps no visitor sessions
  session: false,
  // Astro's own toolbar would sit on top of the feedback bar
  devToolbar: { enabled: false },
});
