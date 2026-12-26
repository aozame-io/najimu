/** What the components read of the provider, which is that of `@najimu/core`. */
import { wordsOf } from '#core/internal';
import { createContext } from '#jsx';

import { en } from './words';

export { useLocale } from '#core';
export { localeTag, useGivenLocale } from '#core/internal';

/** The words the components say themselves, in the language of the app. */
export const useWords = /* @__PURE__ */ wordsOf(en);

/** Set by an `AppLayout` whose pages are folded to a row of icons: a `NavList` in it is `compact`. */
export const NavCompactContext = /* @__PURE__ */ createContext(false);
