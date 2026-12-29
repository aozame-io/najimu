/**
 * The colors of Najimu as they are: what draws the picture may know no CSS variables. The test keeps them
 * the same as the tokens.
 */
export const SHARE_COLORS = {
  light: {
    bg: '#f7f7f6',
    surface: '#fefefd',
    border: '#dededb',
    text: '#201f1b',
    muted: '#464643',
  },
  dark: { bg: '#0f1012', surface: '#1a1b1e', border: '#3b3d42', text: '#ebecee', muted: '#bbbdc2' },
} as const;
export const SHARE_ACCENTS = { light: '#1f1f1c', dark: '#e7e8eb' } as const;
