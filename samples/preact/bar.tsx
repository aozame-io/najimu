/** @jsxImportSource preact */
/** The bar over each app: the way back to the samples, and the panel that changes the look of the app below. */
import { ChevronLeftIcon, CodeIcon, PaletteIcon } from '@najimu/icons/preact';
import {
  Button,
  ButtonLink,
  ChoiceCard,
  Choices,
  CodeBlock,
  ColorInput,
  ColorPlane,
  ColorPopover,
  ColorSlider,
  CopyButton,
  Drawer,
  FormField,
  Heading,
  Muted,
  SegmentedControl,
  Separator,
  Slider,
  Stack,
} from '@najimu/ui/preact';

import { codeOf } from '../shared/apps';
import { codeFor } from '../shared/code';
import { LOOK_IDS } from '../shared/looks';
import { RANGES, SPACE, type Changes, type Settings } from '../shared/settings';
import { APP, changeSettings } from '../shared/store';
import { BAR_TEXTS } from './bar.texts';
import { LanguageChoice, ThemeChoice } from './choices';
import { HOME_TEXTS } from './home/texts';
import { LookSample } from './lookSample';
import { useShown, useTexts, useTitle } from './shown';

import s from './bar.module.css';

const PANEL = 'change-the-look';
const ICON_STYLES = ['line', 'duotone', 'solid'] as const;

function Looks({ selected }: { selected: Settings['look'] }) {
  const t = useTexts(BAR_TEXTS);
  return (
    <Choices role="radiogroup" label={t.look}>
      {LOOK_IDS.map((id) => (
        <ChoiceCard
          key={id}
          type="radio"
          name="look"
          title={t.looks[id].title}
          icon={<LookSample id={id} />}
          checked={id === selected}
          // The changes were for the look before
          onChange={() => changeSettings({ look: id, changes: {} })}
        >
          {t.looks[id].text}
        </ChoiceCard>
      ))}
    </Choices>
  );
}

const PERCENT = (value: number): string => `${String(Math.round(value * 100))}%`;
const PX = (value: number): string => `${String(value)}px`;

function Numbers() {
  const t = useTexts(BAR_TEXTS);
  const { settings, look } = useShown();
  const { tokens } = look;
  const now = {
    radius: tokens.radius ?? 4,
    height: tokens.controlHeight ?? 28,
    size: tokens.fontSize ?? 14,
    space: (tokens.space ?? SPACE) / SPACE,
  };
  return (
    <>
      {(['radius', 'height', 'size', 'space'] as const).map((key) => (
        <FormField key={key} label={t.numbers[key]}>
          {({ id }) => (
            <Slider
              id={id}
              {...RANGES[key]}
              value={now[key]}
              format={key === 'space' ? PERCENT : PX}
              onChange={(value) =>
                changeSettings({ changes: { ...settings.changes, [key]: value } })
              }
            />
          )}
        </FormField>
      ))}
    </>
  );
}

function Own() {
  const t = useTexts(BAR_TEXTS);
  const { settings, look, theme } = useShown();
  const change = (changes: Changes): void =>
    changeSettings({ changes: { ...settings.changes, ...changes } });
  const { accent = '#5b5bd6', iconStyle = 'line' } = look.tokens;
  const isDark =
    theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  const color = typeof accent === 'string' ? accent : accent[isDark ? 'dark' : 'light'];
  return (
    <>
      <ColorPopover
        label={t.accent}
        value={color}
        onChange={(value) => change({ accent: value })}
        labelled
      >
        <ColorPlane />
        <ColorSlider channel="hue" />
        <ColorInput />
      </ColorPopover>
      <Numbers />
      <SegmentedControl
        label={t.icons}
        items={ICON_STYLES.map((id) => ({ id, title: t.iconStyles[id] }))}
        value={iconStyle}
        onChange={(icons) => change({ icons })}
      />
      <Button
        disabled={Object.keys(settings.changes).length === 0}
        onClick={() => changeSettings({ changes: {} })}
      >
        {t.reset}
      </Button>
    </>
  );
}

function Panel() {
  const t = useTexts(BAR_TEXTS);
  const { settings, look } = useShown();
  const code = codeFor(look);
  return (
    <Drawer id={PANEL} title={t.change} description={t.about}>
      <Stack gap="xl">
        <LanguageChoice />
        <ThemeChoice />
        <Looks selected={settings.look} />
        <Separator />
        <Own />
        <Separator />
        <Heading level={3}>{t.tokens}</Heading>
        <Muted>{t.tokensNote}</Muted>
        <CopyButton text={code} label={t.copy} />
        <CodeBlock label={t.tokens}>{code}</CodeBlock>
      </Stack>
    </Drawer>
  );
}

export function Bar() {
  const t = useTexts(BAR_TEXTS);
  const { apps, title } = useTexts(HOME_TEXTS);
  useTitle(APP === undefined ? title : apps[APP.id].title);
  const { settings } = useShown();
  return (
    <nav className={s['bar']} aria-label={t.samples}>
      <ButtonLink emphasis="quiet" href={`../?lang=${settings.lang}`}>
        <ChevronLeftIcon />
        {t.back}
      </ButtonLink>
      <span className={s['end']}>
        {APP === undefined ? null : (
          <ButtonLink emphasis="quiet" href={codeOf(APP)} aria-label={t.code}>
            <CodeIcon />
            <span className={s['wide']}>{t.code}</span>
          </ButtonLink>
        )}
        <Button emphasis="strong" opens={PANEL}>
          <PaletteIcon />
          {t.change}
        </Button>
      </span>
      <Panel />
    </nav>
  );
}
