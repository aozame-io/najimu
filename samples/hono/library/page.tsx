/** @jsxImportSource hono/jsx */
/**
 * The pages of a library, as a server sends them: HTML and CSS, and no script. The dialogs, the answers and the
 * check of the form are the browser's own.
 */
import { CalendarIcon, MapPinIcon } from '@najimu/icons/hono';
import {
  Accordion,
  AppLayout,
  Badge,
  Button,
  ButtonLink,
  Card,
  Dialog,
  DialogActions,
  Disclosure,
  FormField,
  Grid,
  Heading,
  ja,
  Muted,
  Select,
  Stack,
  Table,
  TextField,
  UiProvider,
  zhHans,
} from '@najimu/ui/hono';
import type { Child } from 'hono/jsx';

import { localeOf, type Lang } from '../../shared/language';
import { LOOKS, variablesOf } from '../../shared/looks';
import { Bar } from './bar';
import { THANKS, type PageOptions } from './options';
import { LIBRARY_TEXTS, type EventId } from './texts';

const EVENTS: readonly { id: EventId; free: number }[] = [
  { id: 'stories', free: 4 },
  { id: 'repair', free: 7 },
  { id: 'poems', free: 0 },
  { id: 'maps', free: 12 },
];

function JoinDialog({ id, options }: { id: EventId; options: PageOptions }) {
  const t = LIBRARY_TEXTS[options.lang];
  return (
    <Dialog id={`join-${id}`} title={t.joinOf(t.events[id].title)} description={t.events[id].when}>
      {/* The fields have no `name`, so the browser puts nothing into the address */}
      <form action={`${THANKS}-${options.look}-${options.theme}.html`}>
        <Stack>
          <FormField id={`name-${id}`} label={t.name} required={t.required}>
            {(control) => <TextField {...control} autocomplete="name" />}
          </FormField>
          <FormField id={`seats-${id}`} label={t.seatsWanted}>
            {(control) => (
              <Select {...control}>
                <option>1</option>
                <option>2</option>
                <option>3</option>
              </Select>
            )}
          </FormField>
          <Muted>{t.note}</Muted>
          <DialogActions>
            <Button closes={`join-${id}`}>{t.cancel}</Button>
            <Button type="submit" tone="primary">
              {t.send}
            </Button>
          </DialogActions>
        </Stack>
      </form>
    </Dialog>
  );
}

function Events({ options }: { options: PageOptions }) {
  const t = LIBRARY_TEXTS[options.lang];
  return (
    <Grid column="l">
      {EVENTS.map(({ id, free }) => {
        const { title, when, where, about } = t.events[id];
        return (
          <Card
            key={id}
            title={title}
            level={2}
            actions={
              <Badge tone={free === 0 ? 'neutral' : 'success'}>
                {free === 0 ? t.full : t.seats(free)}
              </Badge>
            }
          >
            <Stack>
              <Stack row gap="s">
                <CalendarIcon />
                {when}
              </Stack>
              <Stack row gap="s">
                <MapPinIcon />
                {where}
              </Stack>
              <p class="sample-text">{about}</p>
              {free === 0 ? null : (
                <>
                  <Button opens={`join-${id}`} aria-label={t.joinOf(title)}>
                    {t.join}
                  </Button>
                  <JoinDialog id={id} options={options} />
                </>
              )}
            </Stack>
          </Card>
        );
      })}
    </Grid>
  );
}

function Hours({ lang }: { lang: Lang }) {
  const t = LIBRARY_TEXTS[lang];
  return (
    <Table label={t.hours}>
      <thead>
        <tr>
          <th scope="col">{t.day}</th>
          <th scope="col">{t.open}</th>
        </tr>
      </thead>
      <tbody>
        {t.days.map(({ day, open }) => (
          <tr key={day}>
            <th scope="row">{day}</th>
            <td>{open}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

export function EventsPage({ options }: { options: PageOptions }) {
  const t = LIBRARY_TEXTS[options.lang];
  return (
    <Stack gap="xl">
      <Stack gap="s">
        <Heading level={1}>{t.heading}</Heading>
        <Muted>{t.intro}</Muted>
      </Stack>
      <Events options={options} />
      <Heading level={2}>{t.hours}</Heading>
      <Hours lang={options.lang} />
      <Heading level={2}>{t.questions}</Heading>
      <Accordion>
        {t.answers.map(({ ask, answer }) => (
          <Disclosure key={ask} title={ask} level={3} name="questions">
            {answer}
          </Disclosure>
        ))}
      </Accordion>
      <Muted>{t.made}</Muted>
    </Stack>
  );
}

export function ThanksPage({ options: { lang, look, theme } }: { options: PageOptions }) {
  const t = LIBRARY_TEXTS[lang];
  return (
    <Stack gap="xl">
      <Heading level={1}>{t.thanks}</Heading>
      <p class="sample-text">{t.thanksText}</p>
      <ButtonLink tone="primary" href={`${look}-${theme}.html`}>
        {t.toEvents}
      </ButtonLink>
    </Stack>
  );
}

export function Page({ options, children }: { options: PageOptions; children: Child }) {
  const { lang, look, theme } = options;
  const t = LIBRARY_TEXTS[lang];
  const data = LOOKS[look];
  return (
    <html lang={localeOf(lang)} data-najimu-theme={theme}>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{`${t.heading} – ${t.title}`}</title>
        <link rel="stylesheet" href="../../../fonts/ja.css" />
        <link rel="stylesheet" href="../styles.css" />
      </head>
      <body>
        {/* The styles are in a file of their own, as many pages share them. Else `UiProvider` writes them */}
        <UiProvider
          locale={localeOf(lang)}
          words={{ ja, 'zh-Hans': zhHans }}
          theme={theme}
          tokens={data.tokens}
          styles={false}
        >
          <div style={variablesOf(data)}>
            <Bar options={options} />
            <AppLayout title={t.title}>{children}</AppLayout>
          </div>
        </UiProvider>
      </body>
    </html>
  );
}
