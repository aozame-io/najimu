import { defineConfig } from '@soroe/soroe';

import { staticDirs } from '../staticDirs';

/** The same stories as ../soroe.config.ts, drawn with React. The tests in e2e/ open it, and ../packed.ts. */
export default defineConfig({
  title: 'Najimu (React)',
  renderer: 'react',
  stories: ['../stories/**/*.stories.tsx'],
  addons: ['@soroe/soroe/addons/dark-mode', '@soroe/soroe/addons/i18n'],
  staticDirs: staticDirs('../../..'),
  features: { backgrounds: false },
});
