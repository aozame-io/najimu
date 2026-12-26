/** What the components read of the provider, which is that of `@najimu/core`. Their words: ../words/words.ts. */
import { createContext } from '#jsx';

export { useLocale } from '#core';
export { localeTag, useGivenLocale } from '#core/internal';

/** Set by an `AppLayout` whose pages are folded to a row of icons: a `NavList` in it is `compact`. */
export const NavCompactContext = /* @__PURE__ */ createContext(false);
