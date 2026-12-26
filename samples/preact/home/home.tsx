/** @jsxImportSource preact */
/** The list of the samples. Each card is drawn in the look of its app: a `UiProvider` inside another one. */
import {
  AppLayout,
  Badge,
  ButtonLink,
  Heading,
  Link,
  Muted,
  Stack,
  UiProvider,
} from '@najimu/ui/preact';

import { APPS, type App } from '../../shared/apps';
import { hrefFromHome } from '../../shared/links';
import { LOOKS, variablesOf } from '../../shared/looks';
import { BAR_TEXTS } from '../bar.texts';
import { LanguageChoice, ThemeChoice } from '../choices';
import { useShown, useTexts, useTitle } from '../shown';
import { HOME_TEXTS } from './texts';

import s from './home.module.css';

function AppCard({ app }: { app: App }) {
  const t = useTexts(HOME_TEXTS);
  const bar = useTexts(BAR_TEXTS);
  const { settings } = useShown();
  const { title, text } = t.apps[app.id];
  const look = LOOKS[app.look];
  return (
    <li>
      <UiProvider tokens={look.tokens} theme={settings.theme ?? look.theme}>
        <div className={s['card']} style={variablesOf(look)}>
          <Stack>
            <Stack row gap="s">
              <Badge tone="accent">{bar.looks[app.look].title}</Badge>
              <Badge>{app.framework}</Badge>
            </Stack>
            <Heading level={2}>{title}</Heading>
            <Muted>{text}</Muted>
            <ButtonLink
              tone="primary"
              href={hrefFromHome(app.id, app.look, settings)}
              aria-label={t.openOf(title)}
            >
              {t.open}
            </ButtonLink>
          </Stack>
        </div>
      </UiProvider>
    </li>
  );
}

export function Home() {
  const t = useTexts(HOME_TEXTS);
  useTitle(t.title);
  const { settings } = useShown();
  const guide = settings.lang === 'en' ? '../theming' : `../${settings.lang}/theming`;
  return (
    <AppLayout title="Najimu" actions={<LanguageChoice />}>
      <Stack gap="xl">
        <Stack gap="s">
          <Heading level={1}>{t.title}</Heading>
          <p className={s['text']}>{t.intro}</p>
        </Stack>
        <ThemeChoice />
        <ul className={s['apps']}>
          {APPS.map((app) => (
            <AppCard key={app.id} app={app} />
          ))}
        </ul>
        <Stack gap="s">
          <Heading level={2}>{t.looks}</Heading>
          <p className={s['text']}>{t.looksText}</p>
          <Link href={guide}>{t.guide}</Link>
          <Muted>{t.made}</Muted>
        </Stack>
      </Stack>
    </AppLayout>
  );
}
