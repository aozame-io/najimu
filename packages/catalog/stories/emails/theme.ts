/**
 * The colors, sizes and fonts of the mails. A mail program reads no CSS variables, so these are the
 * tokens of Najimu as plain values, written into each `style`. The test beside the catalog
 * (tests/emails.test.ts) compares them with the tokens.
 */
export type EmailColors = {
  /** Around the card: `--najimu-bg` */
  bg: string;
  /** The card: `--najimu-surface` */
  surface: string;
  /** The box of a code or of the facts: `--najimu-surface-hover` */
  box: string;
  /** `--najimu-border` */
  border: string;
  /** `--najimu-text` */
  text: string;
  /** `--najimu-text-muted` */
  muted: string;
  /** The button and the links: `--najimu-accent` */
  accent: string;
  /** The text on the button: `--najimu-on-accent` */
  onAccent: string;
  /** The text of a warning: `--najimu-warning` */
  warning: string;
  /** The box of a warning: `--najimu-warning-soft` */
  warningSoft: string;
};

export const LIGHT: EmailColors = {
  bg: '#f7f7f6',
  surface: '#fefefd',
  box: '#ebebe9',
  border: '#dededb',
  text: '#201f1b',
  muted: '#4a4a47',
  accent: '#1f1f1c',
  onAccent: '#ffffff',
  warning: '#6c470e',
  warningSoft: '#fcecd9',
};

/** For mail programs that follow `prefers-color-scheme`. The others keep the light colors or turn them around by themselves. */
export const DARK: EmailColors = {
  bg: '#171613',
  surface: '#21201d',
  box: '#2f2e2a',
  border: '#41403c',
  text: '#ecebe9',
  muted: '#bfbeb9',
  accent: '#e9e7e1',
  onAccent: '#100f0d',
  warning: '#e0be94',
  warningSoft: '#402f1b',
};

/** `--najimu-text-*`, `--najimu-space-*` and `--najimu-radius-m`, in px. */
export const SIZES = {
  textS: 14,
  textM: 16,
  textL: 18,
  textXl: 26,
  spaceM: 8,
  spaceL: 12,
  spaceXl: 16,
  space2xl: 24,
  space3xl: 32,
  /** All corners. A program that draws no round corners shows the same boxes with square ones. */
  radius: 10,
  /** The card around the mail: twice that, as it holds boxes with round corners itself. */
  radiusCard: 20,
  /** The widest the card gets. Narrower windows get all of their width. */
  width: 560,
} as const;

/**
 * `--najimu-font` without the web font: most mail programs load none. Japanese and Chinese name
 * their own fonts, as the same character has another shape in each.
 */
const FONTS: Readonly<Record<string, string>> = {
  ja: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Hiragino Sans', 'Noto Sans JP', Meiryo, sans-serif",
  zh: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif",
};
const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export const fontOf = (lang: string): string => FONTS[lang.slice(0, 2)] ?? FONT;

/** `--najimu-font-mono` without the web font, for a code to type in. */
export const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Courier New', monospace";
