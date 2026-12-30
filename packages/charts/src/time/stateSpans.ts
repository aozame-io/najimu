/** The spans of a state timeline, within its period. */
import type { Scale } from '../shared/scale';
import type { StateSpan } from './stateTimeline';
import { timeIn } from './times';

export type Spent = { from: number; to: number; state: string };

/**
 * The spans in the period, in their order. One without an end goes on to the next. Those of the same
 * state that follow each other without a gap are one: ten thousand checks that were all well are one bar.
 */
export function spansOf(given: readonly StateSpan[], { min, max }: Scale): Spent[] {
  const spans = given
    .flatMap(({ from, to, state }) => {
      const start = timeIn('StateTimeline', from);
      return start === null ? [] : [{ from: start, to: timeIn('StateTimeline', to), state }];
    })
    .toSorted((a, b) => a.from - b.from);
  const joined: Spent[] = [];
  spans.forEach(({ from, to, state }, at) => {
    const start = Math.max(min, from);
    const end = Math.min(max, to ?? spans[at + 1]?.from ?? max);
    if (end <= start) return;
    const last = joined.at(-1);
    if (last?.state === state && last.to >= start) last.to = Math.max(last.to, end);
    else joined.push({ from: start, to: end, state });
  });
  return joined;
}

/** How much of the time that is known was spent in a state. `null` when nothing is known. */
export function shareOfState(spans: readonly Spent[], state: string): number | null {
  const lengthOf = (some: readonly Spent[]): number =>
    some.reduce((sum, { from, to }) => sum + to - from, 0);
  const all = lengthOf(spans);
  return all === 0 ? null : lengthOf(spans.filter((span) => span.state === state)) / all;
}
