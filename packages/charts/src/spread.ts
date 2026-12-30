/** How numbers are spread, for the box plot. */
import { percentileOf } from './bins';

export type Spread = {
  count: number;
  least: number;
  /** A quarter of the numbers is not above `low`, half not above `middle`, three quarters not above `high`. */
  low: number;
  middle: number;
  high: number;
  most: number;
  /** The ends of the lines: the numbers farthest from the box that are no more than `REACH` boxes away from it. */
  from: number;
  to: number;
  /** Those that are farther away, from the smallest to the largest. */
  far: number[];
};

/** As Tukey drew it: 1.5 times as far as the box is long. */
const REACH = 1.5;

/** Numbers that are not finite are left out. Without any, there is no spread. */
export function spreadOf(values: readonly number[]): Spread | null {
  const known = values.filter((value) => Number.isFinite(value)).toSorted((a, b) => a - b);
  const [least, most] = [known[0], known.at(-1)];
  const [low, middle, high] = [0.25, 0.5, 0.75].map((share) => percentileOf(known, share) ?? 0);
  if (least === undefined || most === undefined) return null;
  if (low === undefined || middle === undefined || high === undefined) return null;
  const reach = (high - low) * REACH;
  const isNear = (value: number): boolean => value >= low - reach && value <= high + reach;
  const near = known.filter(isNear);
  return {
    count: known.length,
    least,
    low,
    middle,
    high,
    most,
    // The numbers beside the box may all be far from it: then there is no line, and not one into the box
    from: Math.min(low, near[0] ?? low),
    to: Math.max(high, near.at(-1) ?? high),
    far: known.filter((value) => !isNear(value)),
  };
}
