import { defineConfig } from '@soroe/soroe';

/** The same stories as ../soroe.config.ts, drawn with React. Only the tests in e2e/ open it. */
export default defineConfig({
  title: 'Najimu (React)',
  renderer: 'react',
  stories: ['../stories/**/*.stories.tsx'],
  addons: ['@soroe/soroe/addons/dark-mode', '@soroe/soroe/addons/i18n'],
  features: { backgrounds: false },
});
