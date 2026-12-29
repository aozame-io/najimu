import { defineConfig } from '@soroe/soroe';

import { FAVICON } from '../../site/logo';
import { ORDER } from './order';
import { staticDirs } from './staticDirs';

/**
 * The JSX components of the design system, drawn with Preact (`mise run dev:catalog`). The site
 * publishes this catalog as `catalog/`.
 */
export default defineConfig({
  title: 'Najimu',
  renderer: 'preact',
  stories: ['stories/**/*.stories.tsx'],
  // Not docs/ja/ and docs/zh/: the English pages show those
  docs: ['docs/*.mdx'],
  addons: [
    '@soroe/addon-a11y',
    '@soroe/addon-mdx',
    '@soroe/soroe/addons/dark-mode',
    '@soroe/soroe/addons/i18n',
    '@soroe/soroe/addons/pseudo-states',
    '@soroe/soroe/addons/devtools',
  ],
  staticDirs: staticDirs('../..'),
  // In the page from the start: not every browser looks again at an icon that a script changes later
  managerHead: `<script>document.querySelectorAll('link[rel~="icon"]').forEach((link) => link.remove())</script>
<link rel="icon" href="${FAVICON}">`,
  // The stories paint their own background, light or dark as the UI is
  features: { backgrounds: false },
  storySort: { order: ORDER },
});
