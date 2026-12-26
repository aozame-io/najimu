import { defineConfig } from '@soroe/soroe';

import { staticDirs } from '../staticDirs';

/** The same stories as ../soroe.config.ts, drawn with hono/jsx. Only ../packed.ts opens it. */
export default defineConfig({
  title: 'Najimu (hono)',
  renderer: 'hono',
  stories: ['../stories/**/*.stories.tsx'],
  addons: ['@soroe/soroe/addons/dark-mode', '@soroe/soroe/addons/i18n'],
  staticDirs: staticDirs('../../..'),
  features: { backgrounds: false },
});
