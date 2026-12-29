import type { Tokens } from '@najimu/ui/preact';

/** How strong the paper is. `middle` is that of the tokens. */
export const PAPERS = {
  light: {
    bg: { light: '#fbfbfa', dark: '#1d1c19' },
    surface: { light: '#fefefd', dark: '#282723' },
  },
  middle: {},
  strong: {
    bg: { light: '#eeeeec', dark: '#100f0d' },
    surface: { light: '#fafaf9', dark: '#1b1a17' },
  },
} as const satisfies Record<string, Tokens>;
export type Paper = keyof typeof PAPERS;
