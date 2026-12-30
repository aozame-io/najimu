/** What a number means: from where on it is good, or too much. */
import { colorOf, type ChartColor } from './data';

/** Good, on the way to bad, bad, or nothing to say of. The colors are those of the app. */
export type ChartTone = 'neutral' | 'success' | 'warning' | 'danger';

export type ChartLevel = {
  /** The least number of this level. It goes up to the next one. */
  from: number;
  /** What it means, in a word or two: `High`. The color does not say it alone. */
  label: string;
  tone: ChartTone;
};

export const toneColor = (tone: ChartTone): string =>
  tone === 'neutral' ? 'var(--najimu-text-muted)' : `var(--najimu-${tone})`;

/** The color of something with a tone or a color of its own. */
export const meantColor = (
  { tone, color }: { tone?: ChartTone; color?: ChartColor },
  at: number,
): string => (tone === undefined ? colorOf(color, at) : toneColor(tone));

/** The levels from the lowest to the highest, whatever their order was. */
export const inLevels = (levels: readonly ChartLevel[]): ChartLevel[] =>
  levels.toSorted((a, b) => a.from - b.from);

/** The level that a number is in. Below the first there is none. */
export const levelOf = (levels: readonly ChartLevel[], value: number): ChartLevel | undefined =>
  levels.findLast(({ from }) => value >= from);
