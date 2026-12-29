import { addons } from '@soroe/soroe/manager';
import { create } from '@soroe/soroe/theming';

import { languageOf } from '../stories/language';
import { NAMES, TITLES } from '../texts/labels';
import { browserLanguage } from '../texts/locales';

/** The language of the last visit, for a reader who chose another one than the browser's. */
const KEY = 'najimu-catalog-language';

let globals = (): Record<string, unknown> => ({});

function remembered(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    // A browser that keeps nothing
    return null;
  }
}

let last = remembered();

/**
 * The language of the sidebar. The components' language is known when the canvas has loaded (a link
 * that names one says it at once): until then it is the one the catalog is about to choose, so that
 * the sidebar is not in English for a moment.
 */
function language(): string {
  if (typeof globals()['locale'] !== 'string') return last ?? browserLanguage(navigator.languages);
  const known = languageOf(globals());
  if (known !== last) {
    last = known;
    try {
      localStorage.setItem(KEY, known);
    } catch {
      // A browser that keeps nothing
    }
  }
  return known;
}

/** The catalog around the components: the paper and the ink of Najimu, and text as large as theirs. */
const theme = {
  light: create({
    base: 'light',
    fontSize: 16,
    appBg: '#ece9e2',
    appContentBg: '#f9f7f3',
    appPreviewBg: '#ece9e2',
    appHoverBg: '#e2dfd7',
    appBorderColor: '#d3d0c7',
    barBg: '#f9f7f3',
    textMutedColor: '#454440',
    colorSecondary: '#1f1f1c',
    barSelectedColor: '#1f1f1c',
    booleanSelectedBg: '#1f1f1c',
  }),
  dark: create({
    base: 'dark',
    fontSize: 16,
    colorSecondary: '#e9e7e1',
    textInverseColor: '#100f0d',
    barSelectedColor: '#e9e7e1',
    booleanSelectedBg: '#e9e7e1',
  }),
};

addons.setConfig({
  theme,
  // A first visit shows the components in the reader's language: the samples are translated too
  componentLocale: 'browser',
  sidebar: {
    renderLabel: ({ name, type }) => {
      const words = type === 'story' || type === 'docs' ? NAMES : TITLES;
      const now = language();
      // A page alone, such as "Tokens", has the title as its name
      return words[now]?.[name] ?? TITLES[now]?.[name];
    },
  },
});
addons.register('ui-catalog/labels', (api) => {
  globals = () => api.getGlobals();
});
