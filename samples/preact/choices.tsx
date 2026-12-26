/** @jsxImportSource preact */
import { SegmentedControl } from '@najimu/ui/preact';

import { LANGUAGES } from '../shared/language';
import { changeSettings } from '../shared/store';
import { BAR_TEXTS } from './bar.texts';
import { useShown, useTexts } from './shown';

const THEMES = ['light', 'dark', 'system'] as const;

export function LanguageChoice() {
  const t = useTexts(BAR_TEXTS);
  const { settings } = useShown();
  return (
    <SegmentedControl
      label={t.language}
      items={LANGUAGES}
      selected={settings.lang}
      onSelect={(lang) => changeSettings({ lang })}
    />
  );
}

export function ThemeChoice() {
  const t = useTexts(BAR_TEXTS);
  const { theme } = useShown();
  return (
    <SegmentedControl
      label={t.theme}
      items={THEMES.map((id) => ({ id, title: t.themes[id] }))}
      selected={theme}
      onSelect={(next) => changeSettings({ theme: next })}
    />
  );
}
