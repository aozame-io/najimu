/** @jsxImportSource hono/jsx */
/** All pages of the library as HTML. ../../build.ts takes the place of the server and writes each to a file. */
import type { JSX } from 'hono/jsx/jsx-runtime';

import { LANGUAGES } from '../../shared/language';
import { libraryPage } from '../../shared/links';
import { LOOK_IDS } from '../../shared/looks';
import { THANKS, type PageOptions } from './options';
import { EventsPage, Page, ThanksPage } from './page';

/** An element of hono/jsx is a string of HTML already. */
// oxlint-disable-next-line typescript/no-base-to-string -- hono/jsx writes the HTML in toString()
const documentOf = (page: JSX.Element): string => `<!doctype html>${String(page)}`;

const filesFor = (options: PageOptions): [string, string][] => {
  const { lang, look, theme } = options;
  const events = (
    <Page options={options}>
      <EventsPage options={options} />
    </Page>
  );
  const thanks = (
    <Page options={options}>
      <ThanksPage options={options} />
    </Page>
  );
  return [
    [libraryPage(lang, look, theme), documentOf(events)],
    [`${lang}/${THANKS}-${look}-${theme}.html`, documentOf(thanks)],
  ];
};

/** By the name of the file. */
export const pages = (): Map<string, string> =>
  new Map(
    LANGUAGES.flatMap(({ id: lang }) =>
      LOOK_IDS.flatMap((look) =>
        (['light', 'dark', 'system'] as const).flatMap((theme) => filesFor({ lang, look, theme })),
      ),
    ),
  );
