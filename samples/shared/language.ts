/** The three languages of the samples. */
export const LANGUAGES = [
  { id: 'en', title: 'English', locale: 'en-US' },
  { id: 'ja', title: '日本語', locale: 'ja-JP' },
  { id: 'zh', title: '简体中文', locale: 'zh-CN' },
] as const;

export type Lang = (typeof LANGUAGES)[number]['id'];

/** A text in each of them. */
export type Texts<Text> = Readonly<Record<Lang, Text>>;

export const localeOf = (lang: Lang): string =>
  LANGUAGES.find(({ id }) => id === lang)?.locale ?? 'en-US';

/** `ja-JP` and `ja` are `ja`. What we have no text for is left out. */
export const langOf = (tag: string | null | undefined): Lang | undefined =>
  LANGUAGES.find(({ id }) => id === tag?.slice(0, 2).toLowerCase())?.id;
