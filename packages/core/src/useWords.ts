import { useContext } from '#jsx';

import { LocaleContext, WordsContext } from './context';
import type { GivenWords } from './words';

/** All of these objects in one: `[A, B]` → `A & B`. */
type Together<Parts extends readonly object[]> = Parts extends readonly [
  infer First,
  ...infer Rest extends readonly object[],
]
  ? First & Together<Rest>
  : object;

const told = new Set<string>();
/** Once for a language: dates in it and words in English are easy to miss, and hard to explain. */
function tellNoWords(locale: string, word: string | undefined): void {
  const { language } = new Intl.Locale(locale);
  if (language === 'en' || told.has(language)) return;
  told.add(language);
  console.warn(
    `[Najimu] locale="${locale}" has no words for \`${word ?? ''}\`, so it is in English. Give them to UiProvider, such as words={{ ja }}: https://aozame-io.github.io/najimu/languages#words`,
  );
}

/**
 * Makes the hook with which a component reads its words. `parts` are the English ones that it needs, and
 * no others, as all of them go into the app: they come in for what the app did not give in its language.
 * They are not one object made with `...`, which a bundler would keep for an unused component beside this one.
 */
export function wordsOf<const Parts extends readonly object[]>(
  ...parts: Parts
): () => Together<Parts> {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- 渡した全部を1つにした型は、上の Together が言う
  const en = Object.assign({}, ...parts) as Together<Parts>;
  // The same object as before, so that nothing is drawn again for it
  const whole = new WeakMap<GivenWords, Together<Parts>>();
  return function useWords() {
    const given = useContext(WordsContext);
    const locale = useContext(LocaleContext);
    try {
      // Bundlers put the value here, and leave all of it out of what they build for production
      if (process.env.NODE_ENV === 'development' && locale !== undefined) {
        const names = Object.keys(en);
        if (given === undefined || !names.some((name) => name in given))
          tellNoWords(locale, names[0]);
      }
    } catch {
      // Without a bundler there is no `process`
    }
    if (given === undefined) return en;
    const words = whole.get(given) ?? { ...en, ...given };
    whole.set(given, words);
    return words;
  };
}
