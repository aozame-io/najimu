/**
 * What a visitor chose, in the address of the page: `?look=neon&theme=dark&radius=4`. So a look can be sent to
 * somebody else as a link, and the samples keep nothing in the browser.
 */
import { langOf, type Lang } from './language';
import { LOOK_IDS, LOOKS, type LookData, type LookId, type Theme } from './looks';

const THEMES = ['light', 'dark', 'system'] as const;
const ICONS = ['line', 'duotone', 'solid'] as const;
export type Icons = (typeof ICONS)[number];

/** The space between components in px where nothing is set. `space` in the address is a factor of it. */
export const SPACE = 8;

/** The least and the most of each number that can be changed. */
export const RANGES = {
  radius: { min: 0, max: 24, step: 1 },
  height: { min: 24, max: 56, step: 2 },
  size: { min: 12, max: 20, step: 1 },
  space: { min: 0.5, max: 1.5, step: 0.05 },
} as const;
type NumberKey = keyof typeof RANGES;
const NUMBERS = ['radius', 'height', 'size', 'space'] as const satisfies readonly NumberKey[];

/** Left out is what the look says. */
export type Changes = Partial<Record<NumberKey, number>> & { accent?: string; icons?: Icons };
export type Settings = {
  look: LookId;
  /** Left out is the theme the look was drawn for. */
  theme?: Theme;
  lang: Lang;
  changes: Changes;
};

const oneOf = <T extends string>(all: readonly T[], value: string | null): T | undefined =>
  all.find((one) => one === value);

function numberIn(key: NumberKey, value: string | null): number | undefined {
  if (value === null || value.trim() === '') return undefined;
  const given = Number(value);
  const { min, max } = RANGES[key];
  return Number.isFinite(given) ? Math.min(max, Math.max(min, given)) : undefined;
}

/** `languages` are those of the browser, for a visitor who has not chosen one. */
export function readSettings(
  search: string,
  look: LookId,
  languages: readonly string[] = [],
): Settings {
  const query = new URLSearchParams(search);
  const theme = oneOf(THEMES, query.get('theme'));
  const icons = oneOf(ICONS, query.get('icons'));
  const accent = query.get('accent');
  const numbers = NUMBERS.flatMap((key) => {
    const value = numberIn(key, query.get(key));
    return value === undefined ? [] : [[key, value] as const];
  });
  return {
    look: oneOf(LOOK_IDS, query.get('look')) ?? look,
    lang:
      langOf(query.get('lang')) ?? languages.map(langOf).find((lang) => lang !== undefined) ?? 'en',
    ...(theme === undefined ? {} : { theme }),
    changes: {
      ...Object.fromEntries(numbers),
      ...(icons === undefined ? {} : { icons }),
      ...(accent !== null && /^#[\da-f]{6}$/iu.test(accent) ? { accent } : {}),
    },
  };
}

export function writeSettings({ look, theme, lang, changes }: Settings): string {
  const all = { look, theme, lang, ...changes };
  const given = Object.entries(all).filter(([, value]) => value !== undefined);
  return `?${new URLSearchParams(given.map(([key, value]) => [key, String(value)])).toString()}`;
}

/** The look with the changes of the visitor on top. */
export function changedLook({ look, changes }: Pick<Settings, 'look' | 'changes'>): LookData {
  const { tokens, theme } = LOOKS[look];
  const { accent, radius, height, size, space, icons } = changes;
  // A strength of its own would fill the icons in the style `line` too
  const { iconTone: _, ...others } = tokens;
  const kept = icons === undefined ? tokens : others;
  return {
    theme,
    tokens: {
      ...kept,
      ...(accent === undefined ? {} : { accent }),
      ...(radius === undefined ? {} : { radius }),
      ...(height === undefined ? {} : { controlHeight: height }),
      ...(size === undefined ? {} : { fontSize: size, headingSize: Math.round(size * 1.4) }),
      ...(space === undefined ? {} : { space: Math.round(space * SPACE * 10) / 10 }),
      ...(icons === undefined ? {} : { iconStyle: icons }),
    },
  };
}
