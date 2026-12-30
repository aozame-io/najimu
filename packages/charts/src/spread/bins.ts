/** Numbers counted by how large they are, for the histogram. */
import { leastOf, mostOf } from '../shared/data';
import { scaleOf } from '../shared/scale';

export type HistogramBin = {
  /** Where it starts. A number that is just that is in it. */
  from: number;
  /** Where it ends, and the next one starts. */
  to: number;
  /** How many there are. */
  count: number;
};

/** Counts the numbers in about `count` bins between round numbers, all of the same size. */
export function binsOf(values: readonly number[], count: number): HistogramBin[] {
  const known = values.filter((value) => Number.isFinite(value));
  if (known.length === 0) return [];
  const { ticks } = scaleOf(leastOf(known), mostOf(known), count);
  const first = ticks[0] ?? 0;
  const size = (ticks[1] ?? first + 1) - first;
  const counts = ticks.slice(1).map(() => 0);
  known.forEach((value) => {
    // The largest number is on the last line, and belongs to the bin before it
    const at = Math.min(counts.length - 1, Math.floor((value - first) / size + 1e-9));
    counts[at] = (counts[at] ?? 0) + 1;
  });
  return counts.map((many, at) => ({
    from: ticks[at] ?? first,
    to: ticks[at + 1] ?? first,
    count: many,
  }));
}

/** The number that this share of all is not above, from the numbers themselves. */
export function percentileOf(values: readonly number[], share: number): number | null {
  const known = values.filter((value) => Number.isFinite(value)).toSorted((a, b) => a - b);
  if (known.length === 0) return null;
  const place = Math.min(1, Math.max(0, share)) * (known.length - 1);
  const [low, high] = [known[Math.floor(place)] ?? 0, known[Math.ceil(place)] ?? 0];
  return low + (high - low) * (place - Math.floor(place));
}

/** The same from bins alone, as if the numbers of a bin were spread evenly in it. */
export function percentileInBins(bins: readonly HistogramBin[], share: number): number | null {
  const all = bins.reduce((sum, { count }) => sum + Math.max(0, count), 0);
  if (all === 0) return null;
  const wanted = Math.min(1, Math.max(0, share)) * all;
  let before = 0;
  const bin = bins.find(({ count }) => {
    if (count > 0 && before + count >= wanted) return true;
    before += Math.max(0, count);
    return false;
  });
  return bin === undefined
    ? null
    : bin.from + ((bin.to - bin.from) * (wanted - before)) / bin.count;
}

/** Where a number is among the bins, in percent from the left. Each bin is as wide, whatever it holds. */
export function placeInBins(bins: readonly HistogramBin[], value: number): number {
  const at = bins.findLastIndex(({ from }) => value >= from);
  const bin = bins[at];
  if (bin === undefined) return 0;
  const part = bin.to > bin.from ? Math.min(1, (value - bin.from) / (bin.to - bin.from)) : 0;
  return Number((((at + part) / bins.length) * 100).toFixed(2));
}
