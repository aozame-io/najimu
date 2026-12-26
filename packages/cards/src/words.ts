/** What the components of this package say themselves, beside the words of `@najimu/ui`. */
import { jaCards, zhHansCards, type CardWords } from './wordsCards';

type OwnWords = CardWords;

/** The words of this package in Japanese: `words={{ ja: [ja, cardsJa] }}` on the provider. */
export const cardsJa: OwnWords = { ...jaCards };
/** The words of this package in Simplified Chinese. */
export const cardsZhHans: OwnWords = { ...zhHansCards };
