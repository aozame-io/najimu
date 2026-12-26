/**
 * The six looks. Each is only data: the `tokens` that `UiProvider` takes, and for the rest (spaces, shadows, how
 * bold) the public CSS variables of Najimu. No class of a component is touched anywhere.
 */
import type { Tokens } from '@najimu/core/preact';

export type LookId = 'latte' | 'console' | 'sea' | 'neon' | 'pop' | 'paper';
export type Theme = 'light' | 'dark' | 'system';
type Variables = Readonly<Record<`--najimu-${string}`, string>>;

export type LookData = {
  tokens: Tokens;
  /** The spaces between things, as a factor. */
  space: number;
  /** What `tokens` has no name for. */
  variables: Variables;
  /** The theme it was drawn for. The other one works too. */
  theme: Theme;
};

/** Each app also has text in Japanese and Chinese, so every font names one for them. */
const CJK =
  '"Noto Sans JP Variable", "Hiragino Sans", "Noto Sans CJK JP", "PingFang SC", "Yu Gothic"';
const ROUND = `ui-rounded, "Hiragino Maru Gothic ProN", "Arial Rounded MT Bold", "Nunito", ${CJK}, sans-serif`;
const SERIF =
  'ui-serif, "Iowan Old Style", Palatino, Georgia, "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif JP", "Noto Serif CJK JP", "Songti SC", serif';
const MONO = `ui-monospace, "SFMono-Regular", Menlo, Consolas, "DejaVu Sans Mono", ${CJK}, monospace`;

export const LOOKS: Readonly<Record<LookId, LookData>> = {
  latte: {
    theme: 'light',
    space: 1.25,
    tokens: {
      bg: { light: '#f8f0e3', dark: '#1d1511' },
      surface: { light: '#fffcf6', dark: '#2a1f18' },
      surfaceHover: { light: '#f3e8d6', dark: '#35281f' },
      border: { light: '#e3d4bc', dark: '#4a392d' },
      inputBorder: { light: '#957a5c', dark: '#a08770' },
      text: { light: '#3a2a1c', dark: '#f3e7d8' },
      textMuted: { light: '#6f5943', dark: '#c3ad95' },
      accent: { light: '#8a4b1f', dark: '#e3a870' },
      radius: 14,
      controlHeight: 40,
      fontSize: 16,
      font: ROUND,
      iconStroke: 1.5,
    },
    variables: {
      '--najimu-shadow-s': '0 1px 2px rgb(90 50 20 / 15%)',
      '--najimu-shadow-m': '0 10px 30px rgb(90 50 20 / 18%)',
    },
  },
  console: {
    theme: 'dark',
    space: 0.75,
    tokens: {
      bg: { light: '#eef2ef', dark: '#070b09' },
      surface: { light: '#ffffff', dark: '#0e1512' },
      surfaceHover: { light: '#e3eae5', dark: '#17211c' },
      border: { light: '#c3cfc7', dark: '#26382f' },
      inputBorder: { light: '#66776c', dark: '#5f7a6c' },
      text: { light: '#101a14', dark: '#d3e8db' },
      textMuted: { light: '#4a5a50', dark: '#8fab9c' },
      accent: { light: '#0b7a3e', dark: '#3ddc84' },
      radius: 0,
      controlHeight: 26,
      fontSize: 13,
      font: MONO,
      fontMono: MONO,
      iconCorners: 'sharp',
      iconStroke: 1.2,
    },
    variables: {
      '--najimu-shadow-s': 'none',
      '--najimu-shadow-m': '0 0 0 1px var(--najimu-accent)',
    },
  },
  sea: {
    theme: 'light',
    space: 1.1,
    tokens: {
      bg: { light: '#e9f5f9', dark: '#08202a' },
      surface: { light: '#ffffff', dark: '#0f2c38' },
      surfaceHover: { light: '#dceef4', dark: '#173a48' },
      border: { light: '#c4dee7', dark: '#24505f' },
      inputBorder: { light: '#5d8593', dark: '#6f9aa9' },
      text: { light: '#0e2f3b', dark: '#dceff5' },
      textMuted: { light: '#44636f', dark: '#9cbeca' },
      accent: { light: '#0b7285', dark: '#5cc8de' },
      radius: 9,
      controlHeight: 34,
      fontSize: 15,
      iconStyle: 'duotone',
      iconTone: 0.3,
    },
    variables: { '--najimu-shadow-m': '0 14px 40px rgb(8 60 80 / 20%)' },
  },
  neon: {
    theme: 'dark',
    space: 1.1,
    tokens: {
      bg: { light: '#f9f1ff', dark: '#130922' },
      surface: { light: '#ffffff', dark: '#1f1236' },
      surfaceHover: { light: '#f0e2fc', dark: '#2c1a4b' },
      border: { light: '#dfcaf3', dark: '#432b6e' },
      inputBorder: { light: '#8c69b0', dark: '#8f73c0' },
      text: { light: '#2a1245', dark: '#f3e9ff' },
      textMuted: { light: '#634582', dark: '#bda7df' },
      accent: { light: '#b0187f', dark: '#ff6ac8' },
      radius: 18,
      controlHeight: 36,
      fontSize: 15,
      iconStyle: 'solid',
    },
    variables: {
      '--najimu-shadow-s': '0 0 8px color-mix(in srgb, var(--najimu-accent) 40%, transparent)',
      '--najimu-shadow-m': '0 0 32px color-mix(in srgb, var(--najimu-accent) 35%, transparent)',
    },
  },
  pop: {
    theme: 'light',
    space: 1.25,
    tokens: {
      bg: { light: '#fff2bf', dark: '#1b1a2e' },
      surface: { light: '#ffffff', dark: '#27264a' },
      surfaceHover: { light: '#fff8dc', dark: '#35346a' },
      border: { light: '#e0b84a', dark: '#5f5c96' },
      inputBorder: { light: '#1f1b16', dark: '#ffe45c' },
      text: { light: '#1f1b16', dark: '#fffbe6' },
      textMuted: { light: '#574f42', dark: '#cfcaea' },
      accent: { light: '#d6245f', dark: '#ffd93d' },
      radius: 20,
      controlHeight: 48,
      fontSize: 18,
      font: ROUND,
      iconStroke: 1.8,
    },
    variables: {
      '--najimu-weight-medium': '800',
      '--najimu-weight-bold': '800',
      '--najimu-shadow-s': '3px 3px 0 var(--najimu-text)',
      '--najimu-shadow-m': '6px 6px 0 var(--najimu-text)',
    },
  },
  paper: {
    theme: 'light',
    space: 1.1,
    tokens: {
      bg: { light: '#f5f0e4', dark: '#191613' },
      surface: { light: '#fffdf6', dark: '#221e1a' },
      surfaceHover: { light: '#ece5d5', dark: '#302a24' },
      border: { light: '#d3c8b2', dark: '#473f35' },
      inputBorder: { light: '#857861', dark: '#94866f' },
      text: { light: '#231f1a', dark: '#ece4d6' },
      textMuted: { light: '#5f5749', dark: '#b8ad9a' },
      accent: { light: '#8c1d18', dark: '#e79386' },
      radius: 2,
      controlHeight: 36,
      fontSize: 17,
      font: SERIF,
      iconStroke: 1,
    },
    variables: {
      '--najimu-shadow-s': 'none',
      '--najimu-shadow-m': '0 4px 16px rgb(40 30 10 / 20%)',
    },
  },
};

export const LOOK_IDS = Object.keys(LOOKS).filter((id): id is LookId => id in LOOKS);

/** The spaces of the design system in px. */
const SPACES = { '2xs': 2, xs: 4, s: 6, m: 8, l: 12, xl: 16, '2xl': 24, '3xl': 32 };

/** `tokens` has no spaces and no large text sizes: they are set through the public variables. */
export function variablesOf({ tokens, space, variables }: LookData): Variables {
  const { fontSize = 14 } = tokens;
  return {
    ...Object.fromEntries(
      Object.entries(SPACES).map(([name, px]) => [
        `--najimu-space-${name}`,
        `${String(Math.round(px * space * 10) / 10)}px`,
      ]),
    ),
    '--najimu-text-xl': `${String(Math.round(fontSize * 1.4))}px`,
    '--najimu-text-2xl': `${String(Math.round(fontSize * 2.1))}px`,
    ...variables,
  };
}
