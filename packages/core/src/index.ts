/** What all packages of Najimu share: the language, the theme and the look of an app. */
export type { TokenColor } from './color';
export { useLocale, useUi, type ImageDecode, type Theme, type Ui } from './context';
export { UiProvider, type UiProviderProps } from './provider';
export type { Tokens } from './tokens';
export type { GivenWords, WordsByLanguage } from './words';
