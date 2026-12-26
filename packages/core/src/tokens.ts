/** The app's own look: what `UiProvider` gets as `tokens`, as the CSS variables of the design system. */

import { inTheme, type TokenColor } from './color';

type ColorName =
  | 'bg'
  | 'surface'
  | 'surfaceHover'
  | 'border'
  | 'inputBorder'
  | 'text'
  | 'textMuted'
  | 'accent'
  | 'accentText'
  | 'accentSoft'
  | 'onAccent'
  | 'danger'
  | 'dangerSoft'
  | 'onDanger'
  | 'success'
  | 'successSoft'
  | 'warning'
  | 'warningSoft';

export type Tokens = Partial<Record<ColorName, TokenColor>> & {
  /** The corners of buttons and fields in px. Boxes around them get one and a half of it. */
  radius?: number;
  font?: string;
  /** For code and values. */
  fontMono?: string;
  /** The line width of the icons of `@najimu/icons`, on their grid of 16. */
  iconStroke?: number;
  /**
   * `solid` fills the icons, `duotone` fills them lightly behind their lines, `line` is the default.
   * For the icons of `@najimu/icons` and those inside the components.
   */
  iconStyle?: 'line' | 'solid' | 'duotone';
  /** How strongly the icons are filled, from 0 to 1, for another strength than `duotone` has (0.2). */
  iconTone?: number;
  /** `sharp` gives the icons square ends and pointed corners. */
  iconCorners?: 'round' | 'sharp';
  /** The height of buttons and fields in px, else 28. Those with another `size` go by it. */
  controlHeight?: number;
  /** The size of the text in px, else 14. */
  fontSize?: number;
};

/** The variables by name: `--najimu-accent`. */
export type TokenStyle = Readonly<Record<string, string>>;

/**
 * Black or white, whichever has more contrast on the color. Both have the same where the luminance is
 * 0.179, so one of them always has 4.5:1 (WCAG 1.4.3).
 */
const LIGHT_OR_DARK = 'clamp(0, (0.179 - (0.2126 * r + 0.7152 * g + 0.0722 * b)) * 1e6, 1)';
const on = (name: string): string =>
  `color(from var(--najimu-${name}) srgb-linear ${LIGHT_OR_DARK} ${LIGHT_OR_DARK} ${LIGHT_OR_DARK})`;

/**
 * The accent as a text, dark or light enough for 4.5:1, also on the pale accent and where the app has backgrounds
 * with a color of their own: the bit of the text color in it is what fits those. The same as in look.module.css.
 */
const ACCENT_TEXT =
  'color-mix(in srgb, oklch(from var(--najimu-accent) var(--najimu-accent-lightness) c h) 80%, var(--najimu-text))';

/** The accent of what has only its color, such as a slider: 3:1 on every surface. As in look.module.css. */
const ACCENT_MARK = 'oklch(from var(--najimu-accent) var(--najimu-accent-mark-lightness) c h)';

const px = (length: number): string => `${String(length)}px`;

const softOf = (name: string): string =>
  `color-mix(in srgb, var(--najimu-${name}) 12%, transparent)`;

const variable = (name: string): string =>
  `--najimu-${name.replaceAll(/[A-Z]/gu, (letter) => `-${letter.toLowerCase()}`)}`;

/** What belongs to a color comes with it, unless the app gives it too. */
export function tokenStyle(tokens: Tokens): TokenStyle {
  const { radius, controlHeight, fontSize, iconCorners, iconStyle, ...given } = tokens;
  const style: Record<string, string> = {};
  (['accent', 'danger', 'success', 'warning'] as const).forEach((name) => {
    if (given[name] !== undefined) style[`--najimu-${name}-soft`] = softOf(name);
  });
  (['accent', 'danger'] as const).forEach((name) => {
    if (given[name] !== undefined) style[`--najimu-on-${name}`] = on(name);
  });
  if (given.accent !== undefined) {
    style['--najimu-accent-text'] = ACCENT_TEXT;
    style['--najimu-accent-mark'] = ACCENT_MARK;
    style['--najimu-on-accent-mark'] = on('accent-mark');
    style['--najimu-switch-knob'] = 'var(--najimu-surface)';
  }
  Object.entries(given).forEach(([name, value]) => {
    style[variable(name)] = typeof value === 'number' ? String(value) : inTheme(value);
  });
  if (iconStyle !== undefined) {
    style['--najimu-icon-solid'] = iconStyle === 'solid' ? '1' : '0';
    // A strength of its own (`iconTone`) is already there
    style['--najimu-icon-tone'] ??= iconStyle === 'duotone' ? '0.2' : '0';
  }
  if (iconCorners !== undefined) {
    style['--najimu-icon-cap'] = iconCorners === 'sharp' ? 'square' : 'round';
    style['--najimu-icon-join'] = iconCorners === 'sharp' ? 'miter' : 'round';
  }
  if (radius !== undefined) {
    style['--najimu-radius-s'] = px(radius);
    style['--najimu-radius-input'] = px(radius);
    style['--najimu-radius-m'] = px(radius * 1.5);
  }
  if (controlHeight !== undefined) {
    // Not under 24px, to be hit (WCAG 2.5.8)
    style['--najimu-control-s'] = px(Math.max(24, controlHeight - 4));
    style['--najimu-control-m'] = px(controlHeight);
    style['--najimu-control-l'] = px(controlHeight + 4);
    style['--najimu-control-xl'] = px(controlHeight + 12);
  }
  if (fontSize !== undefined) {
    style['--najimu-text-s'] = px(Math.max(12, fontSize - 2));
    style['--najimu-text-m'] = px(fontSize);
    style['--najimu-text-l'] = px(fontSize + 2);
  }
  return style;
}
