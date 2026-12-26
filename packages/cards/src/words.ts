/** What the components of this package say themselves, beside the words of `@najimu/ui`. */
import { wordsOf } from '#core/internal';
import { en as enUi, type Words as UiWords } from '#ui';

import { enCards, jaCards, zhHansCards, type CardWords } from './wordsCards';

type OwnWords = CardWords;
export type Words = UiWords & OwnWords;

const en: Words = { ...enUi, ...enCards };

/** In the language of the app. */
export const useWords = /* @__PURE__ */ wordsOf(en);

/** The words of this package in Japanese: `words={{ ja: [ja, cardsJa] }}` on the provider. */
export const cardsJa: OwnWords = { ...jaCards };
/** The words of this package in Simplified Chinese. */
export const cardsZhHans: OwnWords = { ...zhHansCards };
