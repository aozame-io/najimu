/** What the time series chart takes. */
import type { ChartHeight } from '../shared/cx';
import type { ChartColor, ChartFormat, ChartMark, ChartRow } from '../shared/data';
import type { StateProps } from '../shared/state';

export type TimeSeries = {
  /** The key of its numbers in each row of `data`. */
  key: string;
  /** Its name, for the legend, the numbers at the pointer and the table. */
  label: string;
  /** Left out, the series take the chart colors in order: the first is 1, the second 2. */
  color?: ChartColor;
  /** A broken line: for what is not measured now, such as the week before or a forecast. */
  dashed?: boolean;
};

/** A part of the time, from one time to a later one, written as in `data`. */
export type TimeSpan = { from: string; to: string };

/** Something that happened, as a line at its time: a release, an alert. */
export type TimeEvent = {
  /** When it was, written as in `data`. */
  at: string;
  /** When it was over. Given, the time between is shaded: an incident, a maintenance. */
  to?: string;
  /** What it was, in a few words. */
  label: string;
  /** Left out, the color of the text. */
  color?: ChartColor;
};

/** What is said of all numbers of a series together. */
export type TimeStat = 'last' | 'min' | 'mean' | 'max';

export type TimeSeriesChartProps = StateProps & {
  /** What the chart shows, in a few words: its name for screen readers, and the caption of its table. */
  label: string;
  /** One row for each time that was measured. */
  data: readonly ChartRow[];
  /** The key of the time of a row: `2026-12-22T09:30:15` as a clock on the wall shows it. One with a time zone, such as a `Z` at its end, throws an error. */
  x: string;
  /** What is drawn: for each series the key of its numbers, and its name. */
  series: readonly TimeSeries[];
  /** The time where the plot starts, also when nothing was measured then. Left out, the first in `data`. */
  from?: string;
  /** The time where the plot ends. Left out, the last in `data`. */
  to?: string;
  /** Lines, lines with a light fill below, or a bar for each row. Bars of several series are always on top of each other. */
  shape?: 'line' | 'area' | 'bar';
  /** The series are parts of one sum, on top of each other. For numbers from zero up. */
  stacked?: boolean;
  /** A logarithmic value axis, for numbers from very small to very large. Those not above zero are gaps. Not with `stacked` or bars. */
  log?: boolean;
  /** How numbers are written: options of `Intl.NumberFormat`, or a function. */
  format?: ChartFormat;
  /** Where the value axis starts. Left out, at zero, or below it when there are negative numbers. */
  min?: number;
  /** Where the value axis ends. Left out, at a round number above the largest value. */
  max?: number;
  /** Lines across the plot at a number that matters, such as the one that sets off an alert. */
  marks?: readonly ChartMark[];
  /** What happened meanwhile: releases, incidents. */
  events?: readonly TimeEvent[];
  /** Charts of the page with the same `group` show the time under the pointer together. */
  group?: string;
  /**
   * Called with the part of the time that the user has marked: by dragging over the plot, or with
   * Shift and the arrow keys, then Enter. Load that part, and give it back as `from` and `to`.
   */
  onZoom?: (span: TimeSpan) => void;
  /** Numbers of each whole series beside its name, in this order. The legend is then a small table. */
  stats?: readonly TimeStat[];
  /** The names of the series below the plot, which also hide and show them. Left out, they are there when there are two or more, or `stats`. */
  legend?: boolean;
  /**
   * The height of the plot in pixels, without the legend and the times. Left out, 200.
   * `fill` takes the height of what the chart is in, which has to have one, as a widget of a dashboard does.
   */
  height?: ChartHeight;
  /** `false` takes away the link that opens the numbers as a table. Screen readers get the table either way. */
  table?: boolean;
  /** The heading of the first column of the table. Left out: "Time", in the language of the app. */
  xLabel?: string;
  /** The words of the link to the table. Left out: "Data table", in English, Japanese or Chinese. */
  tableLabel?: string;
  /** A locale for the numbers and times, such as `de-DE`. Left out, that of `UiProvider`, then of the page. */
  locale?: string;
  /** For its place on the page, such as the width. */
  className?: string | undefined;
};
