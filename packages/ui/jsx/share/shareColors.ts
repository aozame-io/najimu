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
  dark: { bg: '#171613', surface: '#21201d', border: '#41403c', text: '#ecebe9', muted: '#bfbeb9' },
} as const;
export const SHARE_ACCENTS = { light: '#1f1f1c', dark: '#e9e7e1' } as const;
