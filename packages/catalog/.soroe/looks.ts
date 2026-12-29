import { create, type ThemeVars } from '@soroe/soroe/theming';

import { logoWithName } from '../../../site/logo';

/** The catalog around the components wears the same colors: those of packages/theme/src/tokens. */
const COLORS = {
  light: {
    ground: '#f7f7f5',
    surface: '#ffffff',
    hover: '#efeeec',
    border: '#dfdedb',
    line: '#84837f',
    text: '#201f1b',
    muted: '#4e4d49',
    accent: '#1f1f1c',
    onAccent: '#ffffff',
  },
  dark: {
    ground: '#0f1012',
    surface: '#1a1b1e',
    hover: '#292a2e',
    border: '#3b3d42',
    line: '#84837f',
    text: '#ebecee',
    muted: '#bbbdc2',
    accent: '#e7e8eb',
    onAccent: '#0c0d0f',
  },
};

const look = (base: 'light' | 'dark'): ThemeVars => {
  const c = COLORS[base];
  return create({
    base,
    brandTitle: 'Najimu',
    brandImage: logoWithName(c.accent),
    colorPrimary: c.accent,
    colorSecondary: c.accent,
    appBg: c.ground,
    appContentBg: c.surface,
    appHoverBg: c.hover,
    appPreviewBg: c.surface,
    appBorderColor: c.border,
    textColor: c.text,
    textInverseColor: c.onAccent,
    textMutedColor: c.muted,
    barTextColor: c.muted,
    barHoverColor: c.text,
    barSelectedColor: c.accent,
    barBg: c.surface,
    buttonBg: c.surface,
    buttonBorder: c.border,
    booleanBg: c.line,
    booleanSelectedBg: c.accent,
    inputBg: c.surface,
    inputBorder: c.line,
    inputTextColor: c.text,
  });
};

export const LOOKS = { light: look('light'), dark: look('dark') };
