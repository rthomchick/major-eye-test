import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import react from '@astrojs/react';
import devPages from './integrations/dev-pages.mjs';

export default defineConfig({
  adapter: node({ mode: 'standalone' }),
  integrations: [react(), devPages()],
  // No accounts and no cookies, so the server keeps no visitor sessions
  session: false,
  // Astro's own toolbar would sit on top of the feedback bar
  devToolbar: { enabled: false },
});
