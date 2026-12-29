import type { Tokens } from '@najimu/ui/preact';

/** How strong the paper is. `middle` is that of the tokens. */
export const PAPERS = {
  light: {
    bg: { light: '#f4f2ed', dark: '#1d1c19' },
    surface: { light: '#fdfcfa', dark: '#282723' },
  },
  middle: {},
  strong: {
    bg: { light: '#e2ddd2', dark: '#100f0d' },
    surface: { light: '#f4f0e7', dark: '#1b1a17' },
  },
} as const satisfies Record<string, Tokens>;
export type Paper = keyof typeof PAPERS;
