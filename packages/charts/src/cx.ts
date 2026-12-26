/** Class names joined; what is not a name is left out. */
export function cx(...names: (string | false | undefined)[]): string | undefined {
  const set = names.filter((name) => typeof name === 'string' && name !== '');
  return set.length === 0 ? undefined : set.join(' ');
}

/** A style with CSS variables in it: the types of the frameworks know only the properties of CSS. */
export const styleOf = (style: Record<string, string>): Record<string, string> => style;

/**
 * The color of a series as a style. The chart has that of the first (`frame.tsx`), and what is in it
 * takes it from there: written at each bar and each row, it would be a good part of a long chart.
 */
export const markOf = (color: string, at: number): Record<string, string> | undefined =>
  at === 0 ? undefined : { '--mark': color };
