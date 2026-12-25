/**
 * The words the components say themselves, such as the name of a button with only an icon. Each package
 * has its own, in English and as objects of other languages that an app gives to the provider:
 * `words={{ ja: [ja, chatJa] }}`. An app carries only the ones it names.
 */

/** Words of one language, by their names. No two packages use a name for different things. */
export type GivenWords = object;

/**
 * The words of each language, by its tag: `ja`, `zh-Hans`, `pt-BR`. One for each package, or only one.
 * What is left out stays English.
 */
export type WordsByLanguage = Partial<Record<string, GivenWords | readonly GivenWords[]>>;

const isList = (words: GivenWords | readonly GivenWords[]): words is readonly GivenWords[] =>
  Array.isArray(words);
const listOf = (words: GivenWords | readonly GivenWords[] | undefined): readonly GivenWords[] => {
  if (words === undefined) return [];
  return isList(words) ? words : [words];
};

const joined = new WeakMap<GivenWords, WeakMap<GivenWords, GivenWords>>();
/** The same object as before for the same two, so that nothing is drawn again for it. */
function join(first: GivenWords, second: GivenWords): GivenWords {
  const known = joined.get(first) ?? new WeakMap<GivenWords, GivenWords>();
  joined.set(first, known);
  const words = known.get(second) ?? { ...first, ...second };
  known.set(second, words);
  return words;
}

/** The words of a provider inside, on top of those of the one around it. */
export function addWords(
  outer: WordsByLanguage | undefined,
  own: WordsByLanguage | undefined,
): WordsByLanguage | undefined {
  if (outer === undefined || own === undefined) return own ?? outer;
  return {
    ...outer,
    ...Object.fromEntries(
      Object.entries(own).map(([tag, words]) => [tag, [...listOf(outer[tag]), ...listOf(words)]]),
    ),
  };
}

/** What was given for a locale: `zh-CN` finds `zh-CN`, `zh-Hans` or `zh`, in this order. */
export function wordsFor(
  locale: string | undefined,
  all: WordsByLanguage | undefined,
): GivenWords | undefined {
  if (locale === undefined || all === undefined) return undefined;
  const { baseName, language, script } = new Intl.Locale(locale).maximize();
  const { region = '' } = new Intl.Locale(baseName);
  const [first, ...others] = listOf(
    all[new Intl.Locale(locale).baseName] ??
      all[`${language}-${region}`] ??
      all[`${language}-${script ?? ''}`] ??
      all[language],
  );
  return first === undefined ? undefined : others.reduce(join, first);
}
