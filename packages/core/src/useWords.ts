import { useContext } from '#jsx';

import { WordsContext } from './context';
import type { GivenWords } from './words';

/**
 * Makes the hook with which the components of a package read their words. `en` are all words of the
 * package: they come in for what the app did not give in its language.
 */
export function wordsOf<Words extends object>(en: Words): () => Words {
  // The same object as before, so that nothing is drawn again for it
  const whole = new WeakMap<GivenWords, Words>();
  return function useWords() {
    const given = useContext(WordsContext);
    if (given === undefined) return en;
    const words = whole.get(given) ?? { ...en, ...given };
    whole.set(given, words);
    return words;
  };
}
