# Charts

`@najimu/charts` draws numbers in the look of Najimu: a bar chart, side by side or stacked, a line chart, a
donut chart, a ranking, a scatter chart, a chart of what is watched over time, a heatmap and a sparkline. It is a package of its own, so an app without charts carries none of
it. To put charts on one page and let people arrange them, see [Dashboards](./components/dashboards.md).

```sh
bun add @najimu/charts @najimu/core
```

It works without `@najimu/ui`: give your app the `UiProvider` of `@najimu/core/react`. An app with `@najimu/ui` has it already.

```tsx file=src/Orders.tsx live=330
import { BarChart } from '@najimu/charts/react';

const months = [
  { month: 'Jan', orders: 420, returns: 31 },
  { month: 'Feb', orders: 380, returns: 24 },
  { month: 'Mar', orders: 510, returns: 40 },
  { month: 'Apr', orders: 560, returns: 38 },
  { month: 'May', orders: 610, returns: 52 },
  { month: 'Jun', orders: 590, returns: 47 },
];

export default function Orders() {
  return (
    <BarChart
      label="Orders and returns by month"
      data={months}
      x="month"
      xLabel="Month"
      series={[
        { key: 'orders', label: 'Orders' },
        { key: 'returns', label: 'Returns' },
      ]}
    />
  );
}
```

For Preact import from `@najimu/charts/preact`, for hono/jsx from `@najimu/charts/hono`. The charts read the locale and
the theme from the [`UiProvider`](./install.md) of your app.

- **Small.** There is no chart library underneath and no canvas. The plot is HTML and CSS, with SVG only for lines,
  rings and points.
- **Complete in the HTML.** Nothing is measured in the browser. A server writes the whole chart, and it follows the
  width of its place. The numbers on hover are CSS, so a page that is only HTML, such as a report, shows them
  without any script, also when a finger taps. Only a scatter chart and a `TimeSeriesChart` need the script of the page to say theirs.
- **Read without seeing it.** The numbers of every chart are there as text, in a table or in a list, and series are named
  in a legend.

## Data

`BarChart` and `LineChart` take the same data: one object for each place along the horizontal axis, in order. `x` is the key of its
name, and each entry of `series` names the key of one row of numbers. A row without a number for a series, or with
`null`, has no bar there and leaves a gap in the line. Nothing is made up for it.

Both take these props:

<!-- props: ChartProps -->

An entry of `series`:

<!-- props: ChartSeries -->

### A few words about a number

A share of 75% says something else when it is of 4 calls than when it is of 400. `note` names the key of a few words about each number of
a series. They show after the number, on hover and in the table, for all series that have one.

```tsx file=src/Answered.tsx live=330
import { BarChart } from '@najimu/charts/react';

const days = [
  { day: 'Mon', share: 0.92, calls: 'of 38 calls' },
  { day: 'Tue', share: 0.88, calls: 'of 41 calls' },
  { day: 'Wed', share: 0.95, calls: 'of 40 calls' },
  { day: 'Thu', share: 0.75, calls: 'of 4 calls' },
];

export default function Answered() {
  return (
    <BarChart
      label="Calls answered in time"
      data={days}
      x="day"
      max={1}
      format={{ style: 'percent' }}
      series={[{ key: 'share', label: 'In time', note: 'calls' }]}
    />
  );
}
```

### A bar of another color

`rowColor` of a series names the key of a color for single bars: a grey for what is over, or a color for the one that is meant. `rowColors` says
what each color means: the words are in the legend, and after the number on hover and in the table. Without it, say the meaning in the names or in a `note`.

```tsx file=src/LastYear.tsx live=330
import { BarChart } from '@najimu/charts/react';

const OLD = 'var(--najimu-text-muted)';
const quarters = [
  { quarter: 'Q3 2025', orders: 620, color: OLD },
  { quarter: 'Q4 2025', orders: 710, color: OLD },
  { quarter: 'Q1 2026', orders: 690 },
  { quarter: 'Q2 2026', orders: 840 },
];

export default function LastYear() {
  return (
    <BarChart
      label="Orders by quarter"
      data={quarters}
      x="quarter"
      series={[
        {
          key: 'orders',
          label: 'Orders',
          rowColor: 'color',
          rowColors: [{ color: OLD, label: 'Last year' }],
        },
      ]}
    />
  );
}
```

### More of one place

With `onOpen`, each place along the axis can be pressed, and you get its row: open a page or a `Dialog` with more of it. The <kbd>Tab</kbd> key
stops once at the chart, and the arrow keys go on from there. `DonutChart` takes it too, and gives you the part.

```tsx file=src/MonthOrders.tsx live=360
import { BarChart } from '@najimu/charts/react';
import { useState } from 'react';

const months = [
  { month: 'Jan', orders: 420 },
  { month: 'Feb', orders: 380 },
  { month: 'Mar', orders: 510 },
];

export default function MonthOrders() {
  const [opened, setOpened] = useState('');
  return (
    <>
      <BarChart
        label="Orders by month"
        data={months}
        x="month"
        series={[{ key: 'orders', label: 'Orders' }]}
        onOpen={(row) => setOpened(String(row['month']))}
      />
      <p>{opened === '' ? 'Press a month' : `The orders of ${opened}`}</p>
    </>
  );
}
```

### Numbers that are on their way

While the numbers are fetched, give the chart `loading`. With no rows yet, the words take the place of the plot and are as high as it, so nothing
moves when the numbers come. Rows that are already there stay, and the words go below them. `error` says what did not come, with a button for
`onRetry`, and `empty` is for when there is nothing to show.

`DonutChart`, `BarList`, `ScatterChart` and `Heatmap` below take the same four. A `Sparkline` does not: it stands beside words that say it.

## Bars

`BarChart` compares amounts. Two or more series stand side by side in each group. Besides the props above it takes
`stacked`.

### Stacked bars

With `stacked`, the series of a row are parts of one bar. The height of a bar is the sum of its series; numbers below
zero go down from the zero line. Use it when the sum means something, such as orders by where they came from.

With `stacked="share"` every bar is as high, and the parts are shares of the whole. The number and its share both show on hover and in the table.

```tsx file=src/Sources.tsx live=330
import { BarChart } from '@najimu/charts/react';

const months = [
  { month: 'Jan', online: 240, store: 130, phone: 50 },
  { month: 'Feb', online: 230, store: 110, phone: 40 },
  { month: 'Mar', online: 320, store: 150, phone: 40 },
  { month: 'Apr', online: 370, store: 150, phone: 40 },
];

export default function Sources() {
  return (
    <BarChart
      label="Orders by month and by where they came from"
      data={months}
      x="month"
      stacked
      series={[
        { key: 'online', label: 'Online' },
        { key: 'store', label: 'Store' },
        { key: 'phone', label: 'Phone' },
      ]}
    />
  );
}
```

### A line over the bars

A series with `shape: 'line'` is a line over the bars: the mean of the last days, or a plan. It has the same value axis as the bars, so its numbers are of the same
kind. With `stacked` it is no part of the bar. The chart does not work out a mean itself: put it in your rows.

```tsx file=src/DailyOrders.tsx live=330
import { BarChart } from '@najimu/charts/react';

const counts = [4, 7, 3, 9, 12, 1, 0, 6, 8, 11, 5, 9, 2, 1];
const days = counts.map((orders, at) => {
  const week = counts.slice(at - 6, at + 1);
  return {
    day: `12/${at + 1}`,
    orders,
    // The first days have no whole week before them
    mean: at < 6 ? null : week.reduce((sum, count) => sum + count, 0) / 7,
  };
});

export default function DailyOrders() {
  return (
    <BarChart
      label="Orders by day"
      data={days}
      x="day"
      format={{ maximumFractionDigits: 1 }}
      series={[
        { key: 'orders', label: 'Orders' },
        { key: 'mean', label: 'Mean of 7 days', shape: 'line' },
      ]}
    />
  );
}
```

## Lines

`LineChart` shows how numbers change along an order, most often time. The numbers of all series show for the place
the pointer is at. Besides the props above it takes `area`: a light fill down to zero, which is best with one
series.

```tsx file=src/Visits.tsx live=330
import { LineChart } from '@najimu/charts/react';

const days = [
  { day: 'Mon', visits: 1240, signups: 96 },
  { day: 'Tue', visits: 1310, signups: 110 },
  { day: 'Wed', visits: 1180, signups: 92 },
  { day: 'Thu', visits: null, signups: null },
  { day: 'Fri', visits: 1420, signups: 131 },
  { day: 'Sat', visits: 980, signups: 70 },
  { day: 'Sun', visits: 1020, signups: 74 },
];

export default function Visits() {
  return (
    <LineChart
      label="Visits and sign-ups by day"
      data={days}
      x="day"
      series={[
        { key: 'visits', label: 'Visits' },
        { key: 'signups', label: 'Sign-ups' },
      ]}
    />
  );
}
```

Two measures of different size, such as visits and a rate in percent, are two charts. There is one value axis, on
purpose: with two, where the lines cross depends on how the axes were chosen and says nothing about the numbers.

## Numbers that are watched

`TimeSeriesChart` is for what a dashboard watches: response times, requests, processors in use. The plot is a period of time, and a row can be
at any time in it. `LineChart` has one place for each row instead, and writes its name below: take that one for days and months in a report.

```tsx file=src/Latency.tsx live=420
import { TimeSeriesChart, type TimeSpan } from '@najimu/charts/react';
import { useState } from 'react';

const rows = Array.from({ length: 60 }, (_, minute) => {
  const slow = minute > 34 && minute < 46 ? 240 : 0;
  return {
    at: `2026-12-22T09:${String(minute).padStart(2, '0')}`,
    p50: 48 + (minute % 7) * 2 + slow / 4,
    p95: 130 + (minute % 5) * 9 + slow,
  };
});

export default function Latency() {
  const [span, setSpan] = useState<TimeSpan>();
  return (
    <>
      <TimeSeriesChart
        label="Response time"
        data={rows}
        x="at"
        series={[
          { key: 'p50', label: 'p50' },
          { key: 'p95', label: 'p95' },
        ]}
        format={{ style: 'unit', unit: 'millisecond' }}
        marks={[{ value: 300, label: 'Alert', color: 8 }]}
        events={[{ at: '2026-12-22T09:33', label: 'Release 4.2' }]}
        stats={['last', 'mean', 'max']}
        onZoom={setSpan}
        {...span}
      />
      <button type="button" disabled={span === undefined} onClick={() => setSpan(undefined)}>
        Show all
      </button>
    </>
  );
}
```

- **The numbers of a time** show at the pointer, and with the arrow keys. A finger reads them by moving along the plot.
- **A press on a name** in the legend hides that series, and the value axis follows. `stats` puts the last, the smallest, the mean and the
  largest number beside each name.
- **A drag marks a part**, and `onZoom` gives you its ends. Load that part and give it back as `from` and `to`. With the keyboard, <kbd>Shift</kbd>
  and the arrow keys mark it, and <kbd>Enter</kbd> zooms. A drag is not for everyone, and a finger does not zoom at all: also offer the
  period as a choice on your page.
- **Charts of the same `group`** show the time under the pointer together, so that a peak in one can be looked up in the others.
- **`shape`** draws lines, lines with a fill, or bars. `stacked` puts the series on top of each other, and `log` makes the value axis logarithmic.

Many rows are no problem: from about two thousand on, the chart draws only what can be told apart on the screen. The smallest and the largest number of each
part are always among it, so a peak of a single row is never lost. The table has each row up to 120 of them. With more, it says the last,
smallest, mean and largest number of each series.

Times are written as in [Days and times](#days-and-times): without a time zone, and here also with seconds.

<!-- props: TimeSeriesChartProps TimeSeries TimeEvent -->

### One number and its levels

`Gauge` shows one number between the least and the most it can be. `levels` say from where on it is good, high or too high: the thin arc around it
shows them, and the word of the level is below the number, so that the color does not say it alone. Without a number, `null`, a dash stands there.

```tsx file=src/Processor.tsx live=220
import { Gauge } from '@najimu/charts/react';

export default function Processor() {
  return (
    <Gauge
      label="Processor in use"
      value={0.74}
      max={1}
      format={{ style: 'percent' }}
      levels={[
        { from: 0, label: 'Fine', tone: 'success' },
        { from: 0.7, label: 'High', tone: 'warning' },
        { from: 0.9, label: 'Too high', tone: 'danger' },
      ]}
    />
  );
}
```

<!-- props: GaugeProps ChartLevel -->

### How often each size comes

An average hides that most answers are fast and a few very slow. `Histogram` counts how many there are of each size. Give it all the numbers as `values`,
or, when a server has counted them already, `bins`. The bins need not be of the same size: each has a bar as wide as the others.

```tsx file=src/ResponseTimes.tsx live=300
import { Histogram } from '@najimu/charts/react';

const bins = [
  { from: 0, to: 25, count: 600 },
  { from: 25, to: 50, count: 910 },
  { from: 50, to: 100, count: 640 },
  { from: 100, to: 250, count: 210 },
  { from: 250, to: 500, count: 75 },
];

export default function ResponseTimes() {
  return (
    <Histogram
      label="Response time"
      bins={bins}
      percentiles={[0.5, 0.95]}
      format={{ style: 'unit', unit: 'millisecond', maximumFractionDigits: 0 }}
      countLabel="Requests"
      xLabel="Response time"
    />
  );
}
```

From `bins`, a percentile is worked out as if the numbers of a bin were spread evenly in it. It is as exact as the bins are fine.

<!-- props: HistogramProps HistogramBin -->

### How several kinds are spread

`BoxPlot` compares how the numbers of several kinds are spread. Give it all the numbers of each kind; it works out the rest. The box holds the middle half of them, and the thick line in it is the
median, which also stands at the end of the row. The thin lines reach the numbers that are at most 1.5 boxes away, and each number farther away is a point.

```tsx file=src/MergeTimes.tsx live=260
import { BoxPlot } from '@najimu/charts/react';

const rows = [
  { label: 'Features', values: [3, 5, 6, 8, 9, 11, 12, 14, 15, 18, 22, 26, 41] },
  { label: 'Fixes', values: [0.5, 0.8, 1, 1.2, 1.5, 2, 2.2, 3, 3.5, 4, 6, 13, 19] },
  { label: 'Documents', values: [1, 2, 2.5, 4, 5, 6, 7.5, 9, 9, 12] },
];

export default function MergeTimes() {
  return (
    <BoxPlot
      label="Hours until it was merged"
      rows={rows}
      format={{ style: 'unit', unit: 'hour', maximumFractionDigits: 1 }}
      xLabel="Kind"
    />
  );
}
```

A kind with fewer than five numbers has no box, which would say more than is known: each of its numbers is a point. When one kind is far smaller than another, `log` makes room for both.

<!-- props: BoxPlotProps BoxPlotRow -->

### Which state it was in

`StateTimeline` shows when each of several things was in which state. A span without a `to` goes on until the next one starts. Where no span is, nothing is known, and that
part is hatched. The times are written as everywhere in the charts: [as a clock on the wall shows them](#days-and-times).

```tsx file=src/Services.tsx live=220
import { StateTimeline } from '@najimu/charts/react';

export default function Services() {
  return (
    <StateTimeline
      label="Services today"
      from="2026-12-22T00:00"
      to="2026-12-23T00:00"
      share="up"
      states={[
        { key: 'up', label: 'Up', tone: 'success' },
        { key: 'down', label: 'Down', tone: 'danger' },
      ]}
      rows={[
        {
          label: 'Payments',
          spans: [
            { from: '2026-12-22T00:00', state: 'up' },
            { from: '2026-12-22T10:25', state: 'down' },
            { from: '2026-12-22T11:40', state: 'up' },
          ],
        },
        { label: 'Search', spans: [{ from: '2026-12-22T00:00', state: 'up' }] },
      ]}
    />
  );
}
```

With one check a minute, give all of them: equal ones that follow each other become one span. `share` counts only the time of which something is known.

<!-- props: StateTimelineProps StateRow StateSpan TimelineState -->

### Many hosts at once

`HostMap` has a small field for each of many equal things. It is for finding the few that are not as the others: the name and the number show at the pointer. The worse the
level, the stronger its color, so those stand out also for people who see red and green alike.

```tsx file=src/Hosts.tsx live=220
import { HostMap } from '@najimu/charts/react';

const hosts = Array.from({ length: 40 }, (_, at) => ({
  label: `web-${at + 1}`,
  value: at === 12 ? null : ((at * 37) % 100) / 100,
}));

export default function Hosts() {
  return (
    <HostMap
      label="Processor in use by host"
      groups={[{ label: 'Tokyo', items: hosts }]}
      levels={[
        { from: 0, label: 'Fine', tone: 'success' },
        { from: 0.7, label: 'High', tone: 'warning' },
        { from: 0.9, label: 'Too high', tone: 'danger' },
      ]}
      format={{ style: 'percent' }}
    />
  );
}
```

<!-- props: HostMapProps HostMapGroup HostMapItem -->

### Which service calls which

`ServiceMap` puts services from left to right by who calls whom, and finds the places itself. A `tone` gives a node or a line its color. Say in `note` what it means,
as the color does not say it alone. A line that leads back, as in a circle of calls, goes below.

```tsx file=src/ServiceCalls.tsx live=200
import { ServiceMap } from '@najimu/charts/react';

export default function ServiceCalls() {
  return (
    <ServiceMap
      label="Services of the shop"
      nodes={[
        { key: 'web', label: 'Website', note: '840 a minute', tone: 'success' },
        { key: 'pay', label: 'Payments', note: '6% failed', tone: 'danger' },
        { key: 'orders', label: 'Orders', note: '96 a minute', tone: 'success' },
        { key: 'bank', label: 'Bank', note: '1.8 s', tone: 'danger' },
      ]}
      links={[
        { from: 'web', to: 'pay', note: '6%', tone: 'danger' },
        { from: 'web', to: 'orders' },
        { from: 'pay', to: 'bank' },
      ]}
    />
  );
}
```

A map that is wider than its place is scrolled. For a few hundred services, show the ones around the service that matters.

<!-- props: ServiceMapProps ServiceNode ServiceLink -->

### Where the time went

`FlameGraph` shows what a program or a request spent its time on: each function is as wide as its `value`, below the one that called it. The `value` holds what it called too. A press
zooms in, and a press on a frame above goes back. With the keyboard, the arrows go through the tree, <kbd>Enter</kbd> zooms in and <kbd>Esc</kbd> goes back.

```tsx file=src/Profile.tsx live=180
import { FlameGraph } from '@najimu/charts/react';

const root = {
  label: 'GET /orders',
  value: 412,
  children: [
    { label: 'authenticate', value: 38 },
    {
      label: 'listOrders',
      value: 296,
      children: [
        { label: 'query', value: 214 },
        { label: 'withPrices', value: 74 },
      ],
    },
    { label: 'render', value: 70 },
  ],
};

export default function Profile() {
  return (
    <FlameGraph label="One request" root={root} format={{ style: 'unit', unit: 'millisecond' }} />
  );
}
```

Give the text of a search field as `highlight` to find a function that is called from several places. Frames that take less than a thousandth of the width are left out until you zoom in.

<!-- props: FlameGraphProps FlameFrame -->

### Start, end, highest and lowest

`Candlestick` shows for each span of time where a number started and ended, and how far it went. A body is hollow when the number rose. What rises is green in some countries and
red in others: `rising` and `falling` take a color.

```tsx file=src/Price.tsx live=300
import { Candlestick } from '@najimu/charts/react';

export default function Price() {
  return (
    <Candlestick
      label="Price of the share"
      xLabel="Day"
      data={[
        { label: 'Mon', open: 1480, high: 1512, low: 1471, close: 1503 },
        { label: 'Tue', open: 1503, high: 1509, low: 1466, close: 1474 },
        { label: 'Wed', open: 1474, high: 1498, low: 1470, close: 1495 },
        { label: 'Thu', open: 1495, high: 1541, low: 1490, close: 1536 },
      ]}
    />
  );
}
```

<!-- props: CandlestickProps Candle -->

## A goal and the period before

A number says little without another one to compare it with. `marks` draws a line across a bar or line chart at a number that
matters, with its name on it. The value axis reaches it, so a goal that is still far away is seen too. Only a `min` or
`max` of your own can leave it out: then there is no line, and screen readers still hear it. `dashed`
draws the line of a series broken: for what is not measured now, such as last week or a forecast.

```tsx file=src/Goal.tsx live=330
import { LineChart } from '@najimu/charts/react';

const days = [
  { day: 'Mon', now: 1820, before: 1610 },
  { day: 'Tue', now: 1930, before: 1700 },
  { day: 'Wed', now: 1760, before: 1840 },
  { day: 'Thu', now: 2140, before: 1790 },
  { day: 'Fri', now: 2380, before: 2050 },
];

export default function Goal() {
  return (
    <LineChart
      label="Revenue by day, against last week"
      data={days}
      x="day"
      format={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
      series={[
        { key: 'now', label: 'This week' },
        { key: 'before', label: 'Last week', dashed: true },
      ]}
      marks={[{ value: 2000, label: 'Goal' }]}
    />
  );
}
```

<!-- props: ChartMark -->

### What happened on a day

`events` says what happened at a row of a bar or line chart: a release, a new price. `at` is the value of that row under
`x`. A line goes down at its place, behind the bars, with the name above the plot. A name without enough room is cut, or only its
flag stays. The whole name is always with the numbers on hover, and in the table. An event whose row is not in `data` is left out.

```tsx file=src/Releases.tsx live=330
import { BarChart } from '@najimu/charts/react';

const days = [
  { day: 'Dec 1', tasks: 18 },
  { day: 'Dec 2', tasks: 21 },
  { day: 'Dec 3', tasks: 17 },
  { day: 'Dec 4', tasks: 26 },
  { day: 'Dec 5', tasks: 31 },
  { day: 'Dec 6', tasks: 29 },
  { day: 'Dec 7', tasks: 34 },
];

export default function Releases() {
  return (
    <BarChart
      label="Tasks done by day"
      data={days}
      x="day"
      series={[{ key: 'tasks', label: 'Tasks' }]}
      events={[
        { at: 'Dec 4', label: 'New tool' },
        { at: 'Dec 7', label: 'Release 2.0' },
      ]}
    />
  );
}
```

<!-- props: ChartEvent -->

## Parts of a whole

`DonutChart` shows the parts of a whole as a ring, with the number and the share of each part beside it. It is for a few parts
whose sum means something. With more than about six, put the small ones together as "Other", or take a `BarList`:
lengths are easier to compare than angles.

```tsx file=src/Share.tsx live=260
import { DonutChart } from '@najimu/charts/react';

export default function Share() {
  return (
    <DonutChart
      label="Orders by where they came from"
      totalLabel="Orders"
      items={[
        { label: 'Online', value: 802 },
        { label: 'Store', value: 310 },
        { label: 'Phone', value: 92 },
      ]}
    />
  );
}
```

<!-- props: DonutChartProps -->

### Parts by their size

`Treemap` is for dozens of parts of very different size, such as the disk by folder: each is a field as large as its number. Those of a `group` are beside each other in one color.
To compare two parts that are nearly the same, a [`BarList`](#a-ranking) is better.

```tsx file=src/Disk.tsx live=340
import { Treemap } from '@najimu/charts/react';

export default function Disk() {
  return (
    <Treemap
      label="Disk in use"
      format={{ style: 'unit', unit: 'gigabyte' }}
      items={[
        { label: 'photos', value: 412, group: 'Files' },
        { label: 'films', value: 268, group: 'Files' },
        { label: 'orders', value: 230, group: 'Database' },
        { label: 'events', value: 145, group: 'Database' },
        { label: 'access.log', value: 96, group: 'Logs' },
      ]}
    />
  );
}
```

A field that is too small for its words says them on hover, and screen readers read all of them.

<!-- props: TreemapProps TreemapItem -->

### From step to step

`Funnel` shows how many go on from step to step. Between two steps stands how many of the one before went on: that is where to look for what goes wrong.

```tsx file=src/Checkout.tsx live=240
import { Funnel } from '@najimu/charts/react';

export default function Checkout() {
  return (
    <Funnel
      label="From the visit to the order"
      items={[
        { label: 'Visited the shop', value: 12480 },
        { label: 'Put it in the cart', value: 1864 },
        { label: 'Paid', value: 968 },
      ]}
    />
  );
}
```

<!-- props: FunnelProps ChartItem -->

### What made it more or less

`Waterfall` shows how one number became another: what was added and what was taken away. Each bar begins where the one before ended. The last one is worked out from `start` and the `changes`,
so it always fits them.

```tsx file=src/SizeChanges.tsx live=280
import { Waterfall } from '@najimu/charts/react';

export default function SizeChanges() {
  return (
    <Waterfall
      label="Size of the files"
      start={{ label: 'Last week', value: 182.4 }}
      changes={[
        { label: 'packages/charts', value: 6.2 },
        { label: 'packages/ui', value: 3.1 },
        { label: 'packages/icons', value: -5.5 },
        { label: 'Others', value: 0.6 },
      ]}
      end="This week"
      format={{ style: 'unit', unit: 'kilobyte', maximumFractionDigits: 1 }}
    />
  );
}
```

Next to a large number, small changes could not be seen. The bars then do not start at zero, and the first and the last fade out where they are cut off, so do not compare their lengths. With
`min={0}` they always start at zero. More is not always better: `rising` and `falling` take other colors, and a plus or a minus stands at every change.

<!-- props: WaterfallProps WaterfallChange -->

### From where to where

`Sankey` shows how much goes from where to where over several steps. The same name is always the same node, and the layers follow from the `flows`. A flow only goes on: one that leads back
to where it came from throws an error. For what calls what, with circles, take a [`ServiceMap`](#which-service-calls-which).

```tsx file=src/Journeys.tsx live=360
import { Sankey } from '@najimu/charts/react';

export default function Journeys() {
  return (
    <Sankey
      label="Visits to the shop"
      flows={[
        { from: 'Search engine', to: 'Product page', value: 4100 },
        { from: 'Newsletter', to: 'Product page', value: 1500 },
        { from: 'Product page', to: 'Cart', value: 1900 },
        { from: 'Product page', to: 'Went away', value: 3700 },
      ]}
    />
  );
}
```

<!-- props: SankeyProps SankeyFlow -->

## A ranking

`BarList` is a list of names with their numbers and a bar below each: pages by visits, products by sales. Long names have
room, and a name can be a `Link`. It shows the items in the order you give them, so sort them first.

```tsx file=src/Pages.tsx live=260
import { BarList } from '@najimu/charts/react';
import { Link } from '@najimu/ui/react';

export default function Pages() {
  return (
    <BarList
      label="Pages by visits"
      items={[
        { label: <Link href="#home">Home</Link>, value: 4210 },
        { label: <Link href="#blend">House blend, 200 g</Link>, value: 1890 },
        { label: <Link href="#returns">Delivery and returns</Link>, value: 640 },
        { label: <Link href="#about">About us</Link>, value: 215 },
      ]}
    />
  );
}
```

`note` puts a few words after a name, such as `of 40 calls`, or a `Badge`. A `value` of `null` is written as a dash, for what has no number.

<!-- props: BarListProps BarListItem -->

## Points

`ScatterChart` shows how two measures go together: one point for each thing, such as the size of a pull request and the
hours until it was merged. It is for a hundred to a thousand points, where the shape of the cloud matters, and the points
far away from it. `x` and `y` each name a key and say what it measures; `name` is the key of the name of a point.

```tsx file=src/Merged.tsx live=390
import { ScatterChart } from '@najimu/charts/react';

const pulls = [
  { name: 'Fix a typo', lines: 2, hours: 0.4, kind: 'fix' },
  { name: 'Round the totals', lines: 14, hours: 1.2, kind: 'fix' },
  { name: 'Retry the upload', lines: 38, hours: 30, kind: 'fix' },
  { name: 'Close the menu', lines: 9, hours: 3.5, kind: 'fix' },
  { name: 'Dark theme', lines: 640, hours: 52, kind: 'feature' },
  { name: 'Export as CSV', lines: 210, hours: 9, kind: 'feature' },
  { name: 'Sign in with a code', lines: 1250, hours: 71, kind: 'feature' },
  { name: 'Sort the table', lines: 96, hours: 5, kind: 'feature' },
  { name: 'Search in names', lines: 170, hours: 16, kind: 'feature' },
];

export default function Merged() {
  return (
    <ScatterChart
      label="Pull requests by size and time to merge"
      data={pulls}
      name="name"
      nameLabel="Pull request"
      x={{ key: 'lines', label: 'Lines changed', log: true }}
      y={{ key: 'hours', label: 'Hours until merged', log: true }}
      group="kind"
      series={[
        { key: 'feature', label: 'Feature' },
        { key: 'fix', label: 'Fix' },
      ]}
      highlight={{ label: 'More than a day', when: (row) => Number(row['hours']) > 24 }}
      marks={[{ value: 24, label: 'One day' }]}
    />
  );
}
```

- With `group`, each kind of point is a series with its color. The series take turns between filled dots and rings, so
  that the color is not the only sign; `shape` says it for one series.
- `highlight` makes some points larger, and says in the legend and in the table what is special about them.
- `log` makes an axis logarithmic: the same distance is the same factor, not the same amount. It is for numbers from very
  small to very large, such as sizes and durations. The lines are at powers of ten, and at 2 and 5 times them on a short
  axis. Zero and what is below it have no place on such an axis: these rows are only in the table.
- Unlike the axis of bars and lines, the axes here do not have to have zero on them. Say `min: 0` to have it.

Near a point, the pointer shows its name and its numbers. A click chooses the point, and a tap chooses the nearest one, so
nobody has to hit it. With the keyboard, every point is reached with the left and right arrows alone, which go along `x`,
and with up and down alone, which go along `y`. <kbd>Esc</kbd> lets the point go. `onSelect` tells you which one is chosen, by
what is under `id` in its row, and `selected` lets you choose it yourself. To open something with a press, such as
the page of a pull request, give it `onOpen`: a click, a tap or <kbd>Enter</kbd> then opens the point instead of choosing it, and the arrow keys do not
open anything on their way. All of this needs the script of the page. Without it,
the points and the table are there all the same.

### Days and times

With `time: true`, `x` is an axis of days, `2026-12-22`, or of times, `2026-12-22T09:30`. The axis starts and ends on a line, and the lines
are at round times: whole hours, midnights, Mondays, the first days of months or years.

```tsx file=src/Builds.tsx live=390
import { ScatterChart } from '@najimu/charts/react';

const builds = [
  { name: '#411', ended: '2026-12-21T09:40', minutes: 6.2 },
  { name: '#412', ended: '2026-12-21T16:05', minutes: 7.1 },
  { name: '#413', ended: '2026-12-22T11:20', minutes: 6.4 },
  { name: '#414', ended: '2026-12-23T10:15', minutes: 12.8 },
  { name: '#415', ended: '2026-12-23T18:30', minutes: 6.9 },
  { name: '#416', ended: '2026-12-25T14:00', minutes: 5.8 },
];

export default function Builds() {
  return (
    <ScatterChart
      label="Builds by when they ended and how long they took"
      data={builds}
      name="name"
      nameLabel="Build"
      x={{ key: 'ended', label: 'Ended', time: true }}
      y={{ key: 'minutes', label: 'Minutes', min: 0 }}
    />
  );
}
```

A time is what a clock on the wall shows, without a time zone, as in [`Schedule`](./components/dates.md). Turn the times into those
of your readers before you give them to the chart. A time with a time zone, such as the `2026-12-22T09:30:00Z` of most APIs, throws an error,
so that no point stands at a wrong time. This makes `2026-12-22T18:30:00` of it, the time in Tokyo:

```ts nocheck
const ended = new Date(at).toLocaleString('sv-SE', { timeZone: 'Asia/Tokyo' }).replace(' ', 'T');
```

A row without a time, `null` or an empty text, has no point and is only in the table.

<!-- props: ScatterChartProps ScatterAxis ScatterTimeAxis ScatterSeries ScatterHighlight -->

## Two things by color

`Heatmap` shows where two things meet, such as the weekday and the hour of orders. The stronger the color, the larger the
number, in five steps. It is for patterns. The exact number shows on hover and is in the table. A field with `null` is
dashed: nothing was counted there, which is not the same as zero.

```tsx file=src/Busy.tsx live=300
import { Heatmap } from '@najimu/charts/react';

const hours = ['9', '10', '11', '12', '13', '14', '15', '16'];

export default function Busy() {
  return (
    <Heatmap
      label="Orders by weekday and hour"
      rowLabel="Weekday"
      columns={hours}
      rows={[
        { label: 'Mon', values: [4, 9, 21, 38, 30, 12, 8, 6] },
        { label: 'Tue', values: [5, 11, 24, 41, 33, 15, 9, 7] },
        { label: 'Wed', values: [3, 8, 19, 35, 28, 11, 7, 5] },
        { label: 'Thu', values: [6, 12, 26, 44, 36, 16, 10, 8] },
        { label: 'Fri', values: [8, 15, 31, 52, 43, 22, 14, null] },
      ]}
    />
  );
}
```

<!-- props: HeatmapProps HeatmapRow -->

## Sparkline

`Sparkline` is the shape of a row of numbers, as small as a word. Put it beside the number of now, in a
[`Stat`](./components/data.md) or a table cell. It has no axis and no hover, and it goes from its smallest value to
its largest, so it shows the direction and not the size. Say in `label` what it shows: that is all screen readers get.

```tsx file=src/Week.tsx live
import { Sparkline } from '@najimu/charts/react';
import { Card, Stat } from '@najimu/ui/react';

const weeks = [120, 132, 128, 141, 150, 147, 139, 158, 163, 160, 171, 176];

export default function Week() {
  return (
    <Card>
      <Stat
        label="Orders this week"
        value="176"
        change="5 more than last week"
        trend="up"
        tone="success"
        hint={<Sparkline label="Orders in the last 12 weeks: up from 120 to 176" values={weeks} />}
      />
    </Card>
  );
}
```

<!-- props: SparklineProps -->

## The value axis

The axis starts and ends on a line, and the lines are 1, 2 or 5 times a power of ten apart: 0, 200, 400, 600. It has
zero on it, so the heights of bars can be compared. `min` and `max` move its ends, for a line chart of numbers that
are far from zero, or for a share that should go up to 100%.

`format` says how the numbers are written. Give it the options of `Intl.NumberFormat`, and the chart writes them for
the locale of `UiProvider`:

```tsx file=src/Profit.tsx live=330
import { BarChart } from '@najimu/charts/react';

const quarters = [
  { quarter: 'Q1', profit: 12_400 },
  { quarter: 'Q2', profit: -3200 },
  { quarter: 'Q3', profit: 8100 },
  { quarter: 'Q4', profit: -900 },
];

export default function Profit() {
  return (
    <BarChart
      label="Profit by quarter"
      data={quarters}
      x="quarter"
      series={[{ key: 'profit', label: 'Profit', color: 3 }]}
      format={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
    />
  );
}
```

Along the axis, numbers from ten thousand are written short (`$15K`); on hover and in the table they are written in
full. With many rows only some names are written under the axis, and fewer still in a narrow place.

## As high as its place

A chart is as wide as its place, and as high as its `height` in pixels. With `height="fill"` it is as high as its place too, and changes with
it: in a widget that people [resize](./components/dashboards.md#a-dashboard-that-people-make-themselves), or beside something higher.

- What it is in has to have a height of its own. Else there is nothing to fill
- `LineChart`, `BarChart`, `TimeSeriesChart`, `ScatterChart`, `Histogram`, `CandlestickChart`, `Treemap`, `DonutChart` and `BarList` have it
- With `table={false}` the link to the table does not take room from a low chart. Screen readers still get the table

## Colors

A chart with one color takes the main color of your app, the `accent` of `UiProvider`: one series, `BarList`,
`Sparkline`, `Heatmap`, and the shading of a map. Several series take the eight chart colors in order, whatever your `accent` is: the first series is 1, the second 2. The order is chosen so that
neighbors stay apart for people who see colors differently, and each color is clear enough on the surface of the
light and of the dark theme (3:1). A ninth series starts again at the first, so put the small ones together as
"Other" before that.

| Token              | Light     | Dark      |
| ------------------ | --------- | --------- |
| `--najimu-chart-1` | `#5b5bd6` | `#8f8ff0` |
| `--najimu-chart-2` | `#d9541e` | `#e76624` |
| `--najimu-chart-3` | `#00907a` | `#00a888` |
| `--najimu-chart-4` | `#a87400` | `#d28e05` |
| `--najimu-chart-5` | `#d6478a` | `#e24d8b` |
| `--najimu-chart-6` | `#008a17` | `#0aac23` |
| `--najimu-chart-7` | `#257de0` | `#338ced` |
| `--najimu-chart-8` | `#e03a3c` | `#eb6263` |

A series keeps its color when you say it: `color: 3` is the third chart color, and any CSS color works too, also as
`{ light, dark }`. Say it when a filter can take series away, so that the ones that stay are not painted anew. To
change a color everywhere, give `UiProvider` your `chartColors`, in the same order. `'accent'` is the main color of your app:

```tsx nocheck
<UiProvider tokens={{ accent: '#0f7b4d', chartColors: ['accent', '#d9541e'] }}>…</UiProvider>
```

Colors you leave out stay as they are. When you choose your own, check that neighbors can be told apart: the accent in place of the first color may be
close to the second one.

Red and green do not mean bad and good here. They are two series like the others.

## Without seeing the chart

- Under a bar chart, a line chart, a box plot and a heatmap, "Data table" opens the numbers as a table. That table is what screen readers read; the plot is
  hidden from them. `table={false}` takes the link away and keeps the table for screen readers.
- `label` is the name of the chart and the caption of the table. `xLabel` is the heading of its first column.
- `DonutChart`, `BarList`, `Treemap`, `Funnel`, `Waterfall`, `Sankey`, `HostMap` and `ServiceMap` are lists for screen readers, with every number written out. A `Gauge` is a meter, and a `FlameGraph` a tree.
- The points of a scatter chart are also a list, where the arrow keys go from one to the next. The table has all of them.
- A `TimeSeriesChart` is a slider along the time that says the numbers there. What happened, its `events`, is read before the table.
- The names and numbers of `marks` are read before the table. So are the `events` of a bar or line chart, which are in the table too, after the name of their row.
- The numbers on hover are the same as in the table. <kbd>Esc</kbd> puts them away while the pointer stays.
- A tap on a place shows its numbers too. For that the chart takes the focus of a tap or a click. It is no stop for the <kbd>Tab</kbd> key.
- A sparkline is one picture: its `label` says what it shows.

## Styles

The styles come with the charts when a bundler builds your app, as for the components of Najimu. Two cases need
one line:

- A page that hono/jsx draws on a server without a bundler for CSS puts `<ChartStyles />` on the page once, inside
  `UiProvider`. It takes the `nonce` of a strict Content-Security-Policy.
- A page without a build at all links `@najimu/charts/styles.css` after `@najimu/core/styles.css`.

<!-- props: ChartStylesProps -->

### Only the styles of some charts

`styles.css` has the styles of every chart. A page that carries its CSS in itself, such as a report in one HTML file, can take only those of the
charts on it. Each chart has a file with the name of the component and a small first letter: `@najimu/charts/styles/barChart.css` for
`BarChart`, `@najimu/charts/styles/timeSeriesChart.css` for `TimeSeriesChart`.

```ts file=src/reportStyles.ts
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const files = ['core/styles.css', 'charts/styles/barChart.css', 'charts/styles/barList.css'];
const css = await Promise.all(
  files.map((file) => readFile(fileURLToPath(import.meta.resolve(`@najimu/${file}`)), 'utf8')),
);
export const style = `<style>${css.join('\n')}</style>`;
```

- **Each file is enough for its chart.** What it shares with others, such as the legend, the table and the chart colors, is in it.
- **They go together in any order.** What they share is then there more than once. That changes nothing in how the charts look, and
  compression takes most of it away again. With many different charts on a page, `styles.css` can be the smaller one: compare the two.
- `@najimu/core/styles.css` goes along once. It has the `--najimu-` variables that all of them use.
- **Not in an app that a bundler builds.** There the charts bring their styles themselves, and these files would add them a second time.

## On paper

The bars, the colors and the marks of the legend are printed also where the browser leaves out backgrounds. A chart is not cut in two between pages, and
the link to a table that is closed is left out: open the table to print its numbers too.

## What is not here

Anything with two value axes. For that, take a chart library and give it
the chart colors above. A map of the world is in [`@najimu/maps`](./maps.md).
