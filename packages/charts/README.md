# @najimu/charts

Charts in the look of [Najimu](https://github.com/aozame-io/najimu/tree/main/packages/ui), for
React, Preact and hono/jsx: a bar chart (side by side or stacked), a line chart, a donut
chart, a ranking, a scatter chart, a chart of what is
watched over time, a heatmap and a sparkline.

This is an early version: names and props can still change.

```sh
bun add @najimu/charts   # or npm i, pnpm add, yarn add
```

```tsx
import { BarChart } from '@najimu/charts/react';

const months = [
  { month: 'Jan', orders: 420, returns: 31 },
  { month: 'Feb', orders: 380, returns: 24 },
  { month: 'Mar', orders: 510, returns: 40 },
];

export function Orders() {
  return (
    <BarChart
      label="Orders and returns by month"
      data={months}
      x="month"
      series={[
        { key: 'orders', label: 'Orders' },
        { key: 'returns', label: 'Returns' },
      ]}
    />
  );
}
```

| Framework        | Import from             |
| ---------------- | ----------------------- |
| React 19         | `@najimu/charts/react`  |
| Preact 11        | `@najimu/charts/preact` |
| hono/jsx, hono 5 | `@najimu/charts/hono`   |

- **Small.** No chart library underneath and no canvas. The plot is HTML and CSS, with SVG only for
  lines, rings and points.
- **Drawn on a server as it is.** Nothing is measured in the browser: the chart is complete in the
  HTML and follows the width of its place. The numbers on hover are CSS, so a page that is only
  HTML, such as a report, has them without any script. Only a scatter chart needs the script of the page to say
  the numbers of a point.
- **Read without seeing it.** The numbers of each chart are there as text: a table under "Data table",
  or a list. Color is never the only sign: series are named in a legend.
- **In the colors of Najimu.** Text, lines and surfaces come from the tokens of `@najimu/theme`, in the
  light and the dark theme. A chart with one color takes the `accent` of `UiProvider`. The eight chart colors for several series are `--najimu-chart-1` to `--najimu-chart-8`; they
  stay apart for people who see colors differently. Numbers are written for the locale of
  `UiProvider`.

The styles come with the charts when a bundler builds the app. A page that hono/jsx draws on a
server without a bundler for CSS puts `<ChartStyles />` on the page once; a page without a build at
all links `@najimu/charts/styles.css` after `@najimu/core/styles.css`. A page that carries its CSS in
itself can take only that of its charts: `@najimu/charts/styles/barChart.css` for `BarChart`, and so on.

The guide is in [docs/charts.md](https://github.com/aozame-io/najimu/blob/main/docs/charts.md).

## What is not here

Maps, zooming and anything with two value axes. For those, take a chart library
and give it the colors of the tokens above.
