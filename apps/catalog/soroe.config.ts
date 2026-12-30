import { defineConfig } from '@soroe/soroe';

import { FAVICON } from '../../site/logo';
import { ORDER } from './order';
import { staticDirs } from './staticDirs';

/**
 * The page that is shown lies on thin ink, as in our `Sidebar`. The theme has only the accent for it, and
 * solid ink there draws the eye away from the components.
 */
const SELECTED = `<style>
  :root [class*='leaf_'][class*='is-selected_'] {
    font-weight: 700;
    color: var(--soroe-text);
    background: color-mix(in srgb, var(--soroe-text) 18%, transparent);
  }
</style>`;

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
  favicon: FAVICON,
  managerHead: SELECTED,
  // The stories paint their own background, light or dark as the UI is
  features: { backgrounds: false },
  storySort: { order: ORDER },
});
