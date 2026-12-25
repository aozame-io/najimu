import { loadOnce, type PickerLanguage } from '#ui/internal';

/**
 * Loads the data of the emoji picker when a picker first shows: an app that draws none never loads it,
 * and one that does loads the list and the names of one language (English as well for the search).
 */
import { readEmoji, type Emoji } from './emojiList';

export type EmojiSet = {
  all: readonly Emoji[];
  /** One emoji for each version that not every device has: `<letter><emoji>`, with spaces between. */
  probes: string;
  /** The letters of those versions. */
  probed: string;
};

const NAMES: Record<PickerLanguage, () => Promise<{ NAMES: string }>> = {
  en: () => import('./emojiData/en'),
  ja: () => import('./emojiData/ja'),
  zh: () => import('./emojiData/zh'),
};

async function read(language: PickerLanguage): Promise<EmojiSet> {
  const languages: PickerLanguage[] = language === 'en' ? ['en'] : [language, 'en'];
  const [list, ...names] = await Promise.all([
    import('./emojiData/list'),
    ...languages.map((own) => NAMES[own]()),
  ]);
  return {
    all: readEmoji(
      list.GROUPS,
      names.map((own) => own.NAMES),
    ),
    probes: list.PROBES,
    probed: list.PROBES.split(' ')
      .map((probe) => probe.charAt(0))
      .join(''),
  };
}

/** The emoji with their names in a language, loaded once. */
export const loadEmoji = /* @__PURE__ */ loadOnce(read);
