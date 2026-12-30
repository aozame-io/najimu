import { useEffect, useState } from 'preact/hooks';

import type { Lang, Texts } from '../shared/language';
import { getShown, subscribe, type Shown } from '../shared/store';

/** What the bar over the app says: the language, the look and the theme. */
export function useShown(): Shown {
  const [shown, setShown] = useState(getShown);
  useEffect(() => subscribe(() => setShown(getShown())), []);
  return shown;
}

export const useLang = (): Lang => useShown().settings.lang;
/** The texts of an app in the language that is chosen. */
export const useTexts = <Text>(texts: Texts<Text>): Text => texts[useLang()];

/** The title of the page follows the language too. */
export function useTitle(title: string): void {
  useEffect(() => {
    document.title = `${title} – Najimu`;
  }, [title]);
}
