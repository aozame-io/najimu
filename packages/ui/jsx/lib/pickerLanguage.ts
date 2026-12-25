/** The languages that the names and the search words of the emoji and the icon picker come in. */
export type PickerLanguage = 'en' | 'ja' | 'zh';

/** The language of the names for a locale: `ja-JP` is `ja`, `zh-Hant-TW` is `zh`. */
export function pickerLanguage(locale: string): PickerLanguage {
  const language = locale.toLowerCase().split(/[-_]/u)[0] ?? '';
  return language === 'ja' || language === 'zh' ? language : 'en';
}
