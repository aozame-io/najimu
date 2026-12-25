/** Any CSS color, for both themes or one for each. */
export type TokenColor = string | { light: string; dark: string };

export const inTheme = (color: TokenColor): string =>
  typeof color === 'string' ? color : `light-dark(${color.light}, ${color.dark})`;
