/** The addresses of the samples, from the page that is open. */
import type { AppId } from './apps';
import type { Lang } from './language';
import { LOOKS, type LookId, type Theme } from './looks';
import { writeSettings, type Settings } from './settings';

/** The pages of the library are files without a script, one for each language, look and theme. */
export const libraryPage = (lang: Lang, look: LookId, theme: Theme): string =>
  `${lang}/${look}-${theme}.html`;

/** The way from the list of the samples to an app: in the app's own look, and in the language and theme of the visitor. */
export function hrefFromHome(id: AppId, look: LookId, { lang, theme }: Settings): string {
  return id === 'library'
    ? `library/${libraryPage(lang, look, theme ?? LOOKS[look].theme)}`
    : `${id}/${writeSettings({ look, lang, ...(theme === undefined ? {} : { theme }), changes: {} })}`;
}
