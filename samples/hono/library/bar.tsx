/** @jsxImportSource hono/jsx */
/** The bar over the library: the same choices as in the other samples, as links to pages that are drawn already. */
import { ChevronLeftIcon, CodeIcon, PaletteIcon } from '@najimu/icons/hono';
import { Button, ButtonLink, Drawer, Heading, NavList, Stack } from '@najimu/ui/hono';

import { APPS, codeOf } from '../../shared/apps';
import { LANGUAGES } from '../../shared/language';
import { libraryPage } from '../../shared/links';
import { LOOK_IDS } from '../../shared/looks';
import type { PageOptions } from './options';
import { LIBRARY_TEXTS } from './texts';

const PANEL = 'change-the-look';

export function Bar({ options }: { options: PageOptions }) {
  const { lang, look, theme } = options;
  const t = LIBRARY_TEXTS[lang];
  const app = APPS.find(({ id }) => id === 'library');
  const to = (change: Partial<PageOptions>): string => {
    const next = { ...options, ...change };
    return `../${libraryPage(next.lang, next.look, next.theme)}`;
  };
  return (
    <nav class="sample-bar" aria-label={t.samples}>
      <ButtonLink emphasis="quiet" href={`../../?lang=${lang}`}>
        <ChevronLeftIcon />
        {t.back}
      </ButtonLink>
      <span>
        {app === undefined ? null : (
          <ButtonLink emphasis="quiet" href={codeOf(app)} aria-label={t.code}>
            <CodeIcon />
            <span class="sample-wide">{t.code}</span>
          </ButtonLink>
        )}
        <Button emphasis="strong" opens={PANEL}>
          <PaletteIcon />
          {t.look}
        </Button>
      </span>
      <Drawer id={PANEL} title={t.look}>
        <Stack>
          <NavList
            label={t.look}
            items={LOOK_IDS.map((id) => ({
              title: t.looks[id],
              href: to({ look: id }),
              current: id === look,
            }))}
          />
          <Heading level={3}>{t.theme}</Heading>
          <NavList
            label={t.theme}
            items={(['light', 'dark', 'system'] as const).map((id) => ({
              title: t.themes[id],
              href: to({ theme: id }),
              current: id === theme,
            }))}
          />
          <Heading level={3}>{t.language}</Heading>
          <NavList
            label={t.language}
            items={LANGUAGES.map(({ id, title }) => ({
              title,
              href: to({ lang: id }),
              current: id === lang,
            }))}
          />
        </Stack>
      </Drawer>
    </nav>
  );
}
