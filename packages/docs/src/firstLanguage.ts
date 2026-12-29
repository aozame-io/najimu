/**
 * Opens the pages in the language of the browser for a person who is here for the first time. For the `<head>` of the
 * pages of the original.
 *
 * - Who chose a language in the menu keeps it: the menu writes it to `localStorage`
 * - A page that names its language, such as `/ja/`, is not given this script and stays as it is
 */
import type { Docs } from './config';

type Page = {
  location: Pick<Location, 'origin' | 'pathname' | 'search' | 'hash' | 'replace'>;
  document: Pick<Document, 'referrer'>;
  navigator: Pick<Navigator, 'languages'>;
  localStorage: Pick<Storage, 'getItem' | 'setItem'>;
};

/** It goes into the page as text, so it can use nothing from outside. `root` stands for the original. */
export function openFirstLanguage(
  page: Page,
  base: string,
  codes: readonly string[],
  key: string,
  original: string,
): void {
  const { origin, pathname, search, hash } = page.location;
  const path = pathname.slice(base.length);
  const from = page.document.referrer.split(/[?#]/u, 1)[0];
  // The original was opened from a translated page in a new tab, which is a choice too
  const choseOriginal = codes.some((code) => from === `${origin}${base}${code}/${path}`);
  let chosen: string | null = null;
  try {
    if (choseOriginal) page.localStorage.setItem(key, 'root');
    chosen = page.localStorage.getItem(key);
  } catch {
    // The browser keeps nothing, so its language decides every time
  }
  if (choseOriginal) return;
  const match = (tag: string): string | undefined => {
    const [language = '', ...rest] = tag.toLowerCase().split('-');
    if (language === original) return 'root';
    // The only Chinese is the simplified one, which is not for those who read the traditional one
    const traditional = rest.some((part) => ['hant', 'tw', 'hk', 'mo'].includes(part));
    if (language === 'zh' && traditional && !rest.includes('hans')) return undefined;
    return codes.includes(language) ? language : undefined;
  };
  const wanted = chosen ?? page.navigator.languages.map(match).find((code) => code !== undefined);
  if (wanted === undefined || !codes.includes(wanted)) return;
  // Replaced, so that the back button does not lead to the page that sends one on again
  page.location.replace(`${base}${wanted}/${path}${search}${hash}`);
}

/** `base` is the path of this build: `/docs/alpha/`. */
export function firstLanguageScript(docs: Docs, base: string): string {
  const { storage, original, translations } = docs;
  const [language] = original.lang.toLowerCase().split('-');
  const given = [base, Object.keys(translations), storage.language, language];
  return `(${openFirstLanguage.toString()})(window,${given.map((value) => JSON.stringify(value)).join(',')})`;
}
