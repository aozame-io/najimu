/** What happened at the rows of a chart. */
import { nameOf, type ChartColor, type ChartRow } from './data';

/** Something that happened at a row, as a line at its place: a release, a new price. */
export type ChartEvent = {
  /** The row: its value under `x`. An event of no row is left out. */
  at: string | number;
  /** What it was, in a few words. */
  label: string;
  /** Left out, the color of the text. */
  color?: ChartColor;
};

/** What happened at each row. */
export const eventsOf = (
  data: readonly ChartRow[],
  x: string,
  events: readonly ChartEvent[],
): ChartEvent[][] => data.map((row) => events.filter(({ at }) => String(at) === nameOf(row, x)));

/** What happened at one row, as one text. */
export const labelsOf = (events: readonly ChartEvent[]): string =>
  events.map(({ label }) => label).join(', ');
