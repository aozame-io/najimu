import { create, type ThemeVars } from '@soroe/soroe/theming';

import { logoWithName } from '../../../site/logo';

/** The catalog around the components wears the same colors: those of packages/theme/src/tokens. */
const COLORS = {
  light: {
    ground: '#ece9e2',
    surface: '#f9f7f3',
    hover: '#e2dfd7',
    border: '#d3d0c7',
    line: '#84837f',
    text: '#201f1b',
    muted: '#454440',
    accent: '#1f1f1c',
    onAccent: '#ffffff',
  },
  dark: {
    ground: '#171613',
    surface: '#21201d',
    hover: '#2f2e2a',
    border: '#41403c',
    line: '#84837f',
    text: '#ecebe9',
    muted: '#bfbeb9',
    accent: '#e9e7e1',
    onAccent: '#100f0d',
  },
};

const look = (base: 'light' | 'dark'): ThemeVars => {
  const c = COLORS[base];
  return create({
    base,
    // As large as the text of the components
    fontSize: 16,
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
