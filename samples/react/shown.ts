import { useSyncExternalStore } from 'react';

import type { Lang, Texts } from '../shared/language';
import { getShown, subscribe, type Shown } from '../shared/store';

/** What the bar over the app says: the language, the look and the theme. */
export const useShown = (): Shown => useSyncExternalStore(subscribe, getShown);

export const useLang = (): Lang => useShown().settings.lang;
/** The texts of an app in the language that is chosen. */
export const useTexts = <Text>(texts: Texts<Text>): Text => texts[useLang()];
