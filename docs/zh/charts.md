# 图表

`@najimu/charts` 用 Najimu 的外观绘制数字：柱状图（并排或堆叠）、折线图、环形图、排行、散点图、用于监控的时间序列图、热力图和迷你图。它是一个独立的包，
不用图表的应用不会带上它的任何内容。要把图表放在一个页面上并让用户排列，请看[仪表盘](./components/dashboards.md)。

```sh
bun add @najimu/charts @najimu/core
```

不安装 `@najimu/ui` 也能使用：用 `@najimu/core/react` 的 `UiProvider` 包住应用即可。使用 `@najimu/ui` 的应用已经有它了。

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

Preact 从 `@najimu/charts/preact` 导入，hono/jsx 从 `@najimu/charts/hono` 导入。图表从应用的 [`UiProvider`](./install.md)
读取语言和主题。

- **小。** 底层没有图表库，也不用 canvas。绘图区是 HTML 和 CSS，只有线、圆环和点使用 SVG。
- **HTML 即完整。** 不在浏览器中测量任何东西。服务器写出整个图表，图表跟随所在位置的宽度。悬停时显示的数字由 CSS 实现，
  因此只有 HTML 的页面（例如报告）不用脚本也能显示，用手指轻触时也一样。只有散点图和 `TimeSeriesChart` 需要页面的脚本才能显示数字。
- **看不见也能读。** 每个图表的数字都以文字形式存在于表格或列表中，系列的名称列在图例中。

## 数据 {#data}

`BarChart` 和 `LineChart` 接受相同的数据：横轴上每个位置一个对象，按顺序排列。`x` 是位置名称所在的键，`series` 的每一项指出一行数字的键。
某一行没有某个系列的数字，或者是 `null` 时，那里没有柱子，折线在那里断开。不会为它编造数字。

两者都接受这些属性：

<!-- props: ChartProps -->

`series` 的一项：

<!-- props: ChartSeries -->

### 数字的简短说明 {#a-few-words-about-a-number}

同样是 75%，共 4 个电话和共 400 个电话的意思不同。`note` 指出每个数字的简短说明所在的键。说明在悬停时和表格中显示在数字之后。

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

### 单独一根柱子的颜色 {#a-bar-of-another-color}

系列的 `rowColor` 指出单根柱子的颜色所在的键：已经结束的时期用灰色，或让要强调的一根使用别的颜色。`rowColors` 说明每种颜色的含义：
显示在图例、悬停时的数字旁和表格中。不使用时，请在名称或 `note` 里写明含义。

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

### 按下查看详情 {#more-of-one-place}

传入 `onOpen` 后，横轴上的每一处都可以按下，并会收到该行：可以打开页面或 `Dialog` 显示详情。<kbd>Tab</kbd> 键在图表上只停一次，之后用方向键移动。
`DonutChart` 也可以传入，会收到被按下的部分。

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

### 数据到达之前 {#numbers-that-are-on-their-way}

获取数据期间，给图表传入 `loading`。还没有任何行时，文字会显示在图表的位置上，高度相同，所以数据到达时周围不会移动。已有的行会保留，文字显示在下方。
`error` 说明什么没有获取到，传入 `onRetry` 后会显示重试按钮。`empty` 用于没有内容可显示的时候。

下面的 `DonutChart`、`BarList`、`ScatterChart` 和 `Heatmap` 也接受这四个属性。`Sparkline` 没有：请用它旁边的文字来说明。

## 柱状图 {#bars}

`BarChart` 比较数量。两个或更多系列在每组中并排。除上面的属性外，它还接受 `stacked`。

### 堆叠柱状图 {#stacked-bars}

使用 `stacked` 时，一行中的各系列是同一根柱子的各部分。柱子的高度是各系列之和；小于零的数字从零线向下。
在总和有意义时使用，例如按来源划分的订单。

使用 `stacked="share"` 时每根柱子一样高，各部分是占整体的比例。悬停时和表格中会同时显示数字和比例。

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

### 柱子上方的线 {#a-line-over-the-bars}

带有 `shape: 'line'` 的系列画成柱子上方的线：用于最近几天的平均值或计划值。它与柱子共用数值轴，因此应是同一类数字。
使用 `stacked` 时，它不计入柱子。图表不会自行计算平均值，请把它放进你的数据行。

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

## 折线图 {#lines}

`LineChart` 显示数字沿某个顺序（通常是时间）的变化。指针所在的位置会显示所有系列的数字。除上面的属性外，它还接受 `area`：
向下到零的浅色填充，最适合只有一个系列的情况。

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

大小不同的两种量（例如访问量和百分比的比率）要画成两个图表。数值轴有意只有一条：有两条时，线在哪里相交取决于轴的选取方式，
并不说明数字本身。

## 持续观察的数字 {#numbers-that-are-watched}

`TimeSeriesChart` 用于仪表盘上持续观察的内容：响应时间、请求数、处理器使用率。绘图区是一个时间段，行可以在其中的任何时间。
`LineChart` 则为每一行留一个位置，并在下方写出名称：报告中的日和月请用它。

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

- **某个时间的数字**显示在指针处，也可以用方向键查看。用手指时，沿绘图区移动即可读取。
- **按下图例中的名称**会隐藏该系列，数值轴随之变化。`stats` 在每个名称旁显示最新、最小、平均和最大的数字。
- **拖动可以选中一段**，`onZoom` 会给出它的两端。加载这一段，再作为 `from` 和 `to` 传回。用键盘时，<kbd>Shift</kbd> 加方向键选中，
  <kbd>Enter</kbd> 放大。并非所有人都能拖动，手指也不能放大：请在页面上同时提供选择时间段的方式。
- **`group` 相同的图表**会一起显示指针所在的时间，在一个图表中看到的峰值可以在其他图表中对照。
- **`shape`** 选择线、带填充的线或柱子。`stacked` 让系列逐层堆叠，`log` 使用对数数值轴。

行很多也没有问题：大约两千行以上时，图表只绘制屏幕上能分辨的部分。每一小段时间的最小值和最大值总会保留，因此只有一行的峰值也不会丢失。
表格在 120 行以内包含每一行；更多时，给出每个系列的最新、最小、平均和最大的数字。

时间的写法与[日期和时间](#days-and-times)相同：不带时区，这里还可以写秒。

<!-- props: TimeSeriesChartProps TimeSeries TimeEvent -->

### 一个数字及其级别 {#one-number-and-its-levels}

`Gauge` 显示最小值与最大值之间的一个数字。`levels` 说明从哪个数字起算是良好、偏高或过高：外侧的细弧线显示各级别，
级别名称写在数字下方，不只靠颜色表达。没有数字时传入 `null`，会显示短横线。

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

### 各种大小出现的次数 {#how-often-each-size-comes}

平均值会掩盖大多数响应很快、少数很慢的情况。`Histogram` 统计每种大小有多少个。用 `values` 传入全部数字；
如果服务器已经统计好，就传入 `bins`。各区间的大小可以不同，柱子的宽度都一样。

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

由 `bins` 得出的百分位数，假定区间内的数字均匀分布。区间越细，结果越准确。

<!-- props: HistogramProps HistogramBin -->

### 各类数字的分布 {#how-several-kinds-are-spread}

`BoxPlot` 比较几类数字各自的分布。把每一类的全部数字交给它，其余由图表算出。箱子包含中间一半的数字，其中的粗线是中位数，
中位数也写在每行末尾。细线延伸到距箱子不超过 1.5 倍箱长的数字，更远的数字各显示为一个点。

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

数字少于五个的类别没有箱子，因为箱子会给人超出已知信息的印象，所以每个数字各显示为一个点。某一类比其他类小得多时，加上 `log` 两者都能看清。

<!-- props: BoxPlotProps BoxPlotRow -->

### 什么时间处于什么状态 {#which-state-it-was-in}

`StateTimeline` 显示几项内容各自在什么时间处于什么状态。没有 `to` 的时间段持续到下一段开始。没有时间段的地方情况不明，
以斜线显示。时间的写法与其他图表相同：[墙上时钟显示的时间](#days-and-times)。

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

如果每分钟检查一次，请传入全部结果：连续相同的结果会合为一段。`share` 只计算情况已知的时间。

<!-- props: StateTimelineProps StateRow StateSpan TimelineState -->

### 一次查看许多主机 {#many-hosts-at-once}

`HostMap` 为许多同类内容各显示一个小方格，用来找出与众不同的少数几个：指针移上去会显示名称和数字。
级别越差，颜色越深，因此难以区分红色和绿色的人也能注意到。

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

### 哪个服务调用哪个 {#which-service-calls-which}

`ServiceMap` 按调用关系从左到右排列服务，位置自动决定。`tone` 为节点或连线加上颜色。颜色本身不足以表达，
请在 `note` 中写明它表示什么。调用形成回路时，返回的连线从下方经过。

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

图比所在位置宽时可以滚动。如果有几百个服务，请只传入所关注服务周围的部分。

<!-- props: ServiceMapProps ServiceNode ServiceLink -->

### 时间花在哪里 {#where-the-time-went}

`FlameGraph` 显示程序或请求的时间花在哪里：每个函数的宽度与 `value` 成比例，位于调用它的函数下方。`value` 也包含它所调用部分的时间。按下可以放大，
按上方的函数可以返回。用键盘时，方向键在树中移动，<kbd>Enter</kbd> 放大，<kbd>Esc</kbd> 返回。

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

要查找从多处调用的函数，请把搜索框的文字传给 `highlight`。宽度不足千分之一的函数在放大之前不会绘制。

<!-- props: FlameGraphProps FlameFrame -->

### 开始、结束、最高和最低 {#start-end-highest-and-lowest}

`Candlestick` 显示每个时间段内数字从哪里开始、在哪里结束、到过哪里。数字上涨时方框为空心。有些国家用绿色表示上涨，有些用红色：
可以用 `rising` 和 `falling` 选择颜色。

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

## 目标与上一期 {#a-goal-and-the-period-before}

没有可比较的对象，一个数字说明不了多少。`marks` 在柱状图或折线图中重要的数值处横穿画一条线，线上写着名称。数值轴会延伸到它，
所以还很远的目标也看得见。只有你自己指定的 `min` 或 `max` 会把它排除在外：这时不画线，但屏幕阅读器仍会读出。`dashed` 把系列的线画成虚线：用于不是当前测得的数据，如上周或预测。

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

### 当天发生的事 {#what-happened-on-a-day}

`events` 在柱状图或折线图的某一行标出发生的事，如发布或新价格。`at` 写该行 `x` 的值。竖线画在该位置，位于柱子后面，名称写在图的上方。位置不够的名称会被截断，
或只留下三角标记。完整的名称总会在悬停时与数值一起显示，表格里也有。行不在 `data` 中的事件不会显示。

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

## 整体的各个部分 {#parts-of-a-whole}

`DonutChart` 用圆环显示整体的各个部分，旁边写着每部分的数字和比例。它适合部分不多、总和有意义的情况。超过约六个时，请把小的合并为“其他”，
或者使用 `BarList`：长度比角度更容易比较。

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

### 按大小显示各部分 {#parts-by-their-size}

`Treemap` 适合几十个大小悬殊的部分，例如各文件夹占用的磁盘：每个区域的大小与数字成比例。同一 `group` 的内容相邻，颜色相同。
要比较两个几乎相同的部分，[`BarList`](#a-ranking) 更合适。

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

太小而放不下文字的区域，悬停时显示。屏幕阅读器会读出全部。

<!-- props: TreemapProps TreemapItem -->

### 每一步的减少 {#from-step-to-step}

`Funnel` 显示每一步有多少继续前进。两步之间显示上一步中继续前进的比例：要找出问题所在，先看这里。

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

### 什么增加了，什么减少了 {#what-made-it-more-or-less}

`Waterfall` 显示一个数字如何变成另一个数字：增加了什么，减少了什么。每根柱子从前一根结束的地方开始。最后一根的数字由 `start` 和 `changes` 算出，
因此总是与各项增减一致。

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

与较大的数字相比，很小的增减会看不清。这时柱子不从零开始，第一根和最后一根在截断处渐隐，请不要比较这两根的长度。传入 `min={0}` 则总是从零开始。
增加不一定是好事，可以用 `rising` 和 `falling` 更换颜色。每项增减都带有加号或减号。

<!-- props: WaterfallProps WaterfallChange -->

### 从哪里到哪里 {#from-where-to-where}

`Sankey` 显示在多个步骤中从哪里到哪里、数量多少。相同的名称总是同一个节点，层次由 `flows` 决定。流只能向前，
回到来处的流会抛出错误。像调用关系那样可能形成回路时，请使用 [`ServiceMap`](#which-service-calls-which)。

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

## 排行 {#a-ranking}

`BarList` 是名称和数字的列表，每一项下方有一根条形：按访问量排列的页面、按销售额排列的商品。长名称也放得下，名称还可以是 `Link`。
它按你给出的顺序显示，所以请先排序。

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

`note` 在名称后面放几个字，例如“共 40 个电话”，或放一个 `Badge`。没有数字的项目把 `value` 设为 `null`，会显示为“–”。

<!-- props: BarListProps BarListItem -->

## 点 {#points}

`ScatterChart` 是散点图，显示两个数量之间的关系：每个事物一个点，例如拉取请求的大小和合并前经过的小时数。它适合一百到一千个点，
用来看整体的形状，以及远离整体的点。`x` 和 `y` 各写一个键，并说明它衡量什么；`name` 是点的名称所在的键。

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

- 有 `group` 时，每一种点是一个系列，有自己的颜色。各系列轮流使用实心点和圆环，这样颜色不是唯一的标志；`shape` 可以为某个系列指定形状。
- `highlight` 让一部分点更大，并在图例和表格中说明它们有什么特别。
- `log` 把轴变成对数轴：相同的距离表示相同的倍数，而不是相同的差。它适合从很小到很大的数字，例如大小和时长。线画在 10 的幂上，
  轴较短时也画在它们的 2 倍和 5 倍处。零和负数在这种轴上没有位置：这些行只出现在表格中。
- 与柱状图和折线图的轴不同，这里的轴不一定包含零。需要时写 `min: 0`。

指针靠近一个点时，会显示它的名称和数字。点击会选中这个点，用手指轻触会选中最近的点，所以不必正好碰到它。使用键盘时，只用左右方向键（沿 `x`）
或只用上下方向键（沿 `y`）都能到达每一个点。<kbd>Esc</kbd> 取消选择。`onSelect` 用行中 `id` 的值告诉你选中了哪一个，
`selected` 让你自己决定选中哪一个。要按一下就打开什么，例如拉取请求的页面，请传入 `onOpen`：单击、点按或按
<kbd>Enter</kbd> 会打开这个点而不是选择它，方向键经过时不会打开。这些需要页面的脚本。没有脚本时，点和表格仍然都在。

### 日期和时间 {#days-and-times}

使用 `time: true` 时，`x` 是日期（`2026-12-22`）或时间（`2026-12-22T09:30`）的轴。轴在线上开始，也在线上结束，线画在整齐的时间上：
整点、零点、星期一、每月或每年的第一天。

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

时间与 [`Schedule`](./components/dates.md) 中一样，按墙上时钟显示的样子书写，不带时区。请先换算成读者所在地的时间，再交给图表。
传入带有时区的时间（例如大多数 API 返回的 `2026-12-22T09:30:00Z`）会抛出错误，以免点出现在错误的时间上。
下面的写法把它变成东京时间 `2026-12-22T18:30:00`：

```ts nocheck
const ended = new Date(at).toLocaleString('sv-SE', { timeZone: 'Asia/Tokyo' }).replace(' ', 'T');
```

时间为 `null` 或空文字的行没有点，只出现在表格中。

<!-- props: ScatterChartProps ScatterAxis ScatterTimeAxis ScatterSeries ScatterHighlight -->

## 用颜色显示两个维度 {#two-things-by-color}

`Heatmap` 显示两件事相交处的数字，例如订单的星期和小时。颜色越深，数字越大，共五级。它用来看规律。准确的数字在悬停时显示，表格中也有。
值为 `null` 的格子是虚线框：那里没有统计，这与零不同。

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

## 迷你图 {#sparkline}

`Sparkline` 是一行数字的形状，和一个词一样小。把它放在当前数字旁边，放在 [`Stat`](./components/data.md) 或表格单元格中。
它没有轴，也没有悬停显示，并且从最小值画到最大值，所以它显示的是方向而不是大小。在 `label` 中说明它显示什么：
屏幕阅读器只能得到这个。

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

## 数值轴 {#the-value-axis}

轴的起点和终点都在刻度线上，刻度线的间隔是 10 的幂的 1、2 或 5 倍：0、200、400、600。轴上有零，所以柱子的高度可以相互比较。
`min` 和 `max` 移动轴的两端，用于数字远离零的折线图，或者应该到 100% 的占比。

`format` 决定数字的写法。把 `Intl.NumberFormat` 的选项传给它，图表会按 `UiProvider` 的语言书写：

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

在轴上，一万以上的数字用简写（`$15K`）；悬停时和表格中写全。行很多时，轴下只写出部分名称，在窄的位置更少。

## 与所在位置同高 {#as-high-as-its-place}

图表的宽度与所在位置相同，高度是 `height` 的像素数。使用 `height="fill"` 时，高度也与所在位置相同，并随之变化：
可以用在用户[调整大小的小组件](./components/dashboards.md#a-dashboard-that-people-make-themselves)中，或较高内容的旁边。

- 所在的位置必须有自己的高度，否则没有可以填满的高度
- `LineChart`、`BarChart`、`TimeSeriesChart`、`ScatterChart`、`Histogram`、`CandlestickChart`、`Treemap`、`DonutChart` 和 `BarList` 都可以使用
- 加上 `table={false}`，表格的链接就不会占用较矮图表的空间。屏幕阅读器仍然可以读到表格

## 颜色 {#colors}

只有一种颜色的图表使用应用的主色，即 `UiProvider` 的 `accent`：只有一个系列的图表、`BarList`、`Sparkline`、`Heatmap`，以及地图的深浅。
有多个系列时，无论 `accent` 是什么颜色，都按顺序使用八种图表颜色：第一个系列是 1，第二个是 2。这个顺序的选择，使相邻的颜色对色觉不同的人也能区分开，
并且每种颜色在浅色和深色主题的表面上都足够清晰（3:1）。第九个系列回到第一种颜色，所以在那之前请把小的系列合并为“其他”。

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

指定之后，系列的颜色保持不变：`color: 3` 是第三种图表颜色，任何 CSS 颜色也可以，也可以写成 `{ light, dark }`。
当筛选可能去掉系列时请指定颜色，这样留下的系列不会被重新上色。要在所有地方更改颜色，请按相同顺序把 `chartColors` 传给 `UiProvider`。`'accent'` 是应用的主色：

```tsx nocheck
<UiProvider tokens={{ accent: '#0f7b4d', chartColors: ['accent', '#d9541e'] }}>…</UiProvider>
```

没有写的颜色保持不变。自己选择颜色时，请确认相邻的颜色能够区分：用主色代替第一种颜色后，它可能与第二种颜色接近。

在这里红色和绿色不表示坏和好。它们和其他系列一样，只是两个系列。

## 看不见图表时 {#without-seeing-the-chart}

- 柱状图、折线图、箱形图和热力图下方的“数据表”可以把数字展开为表格。屏幕阅读器读的是这个表格；绘图区对它们隐藏。`table={false}`
  去掉这个链接，但保留给屏幕阅读器的表格。
- `label` 是图表的名称，也是表格的标题。`xLabel` 是表格第一列的表头。
- 对屏幕阅读器来说，`DonutChart`、`BarList`、`Treemap`、`Funnel`、`Waterfall`、`Sankey`、`HostMap` 和 `ServiceMap` 是列表，每个数字都写了出来。`Gauge` 是仪表，`FlameGraph` 是树。
- 散点图的点同时也是一个列表，用方向键从一个点到下一个点。表格中有全部的点。
- `TimeSeriesChart` 是沿时间移动的滑块，会朗读该处的数字。`events` 的内容在表格之前朗读。
- `marks` 的名称和数字在表格之前朗读。柱状图和折线图的 `events` 也一样，并且在表格中写在行名称之后。
- 悬停时显示的数字与表格中的相同。指针不动时，按 <kbd>Esc</kbd> 可以收起它们。
- 用手指轻触一个位置，也会显示那里的数字。为此，图表会在轻触或点击时获得焦点。<kbd>Tab</kbd> 键不会停在它上面。
- 迷你图是一张图片：它的 `label` 说明它显示什么。

## 样式 {#styles}

用打包工具构建应用时，样式随图表一起带上，和 Najimu 的组件一样。有两种情况需要加一行：

- hono/jsx 在服务器上绘制、且没有处理 CSS 的打包工具的页面，在 `UiProvider` 内放一次 `<ChartStyles />`。它接受严格的
  Content-Security-Policy 所需的 `nonce`。
- 完全不构建的页面，在 `@najimu/core/styles.css` 之后链接 `@najimu/charts/styles.css`。

<!-- props: ChartStylesProps -->

### 只取部分图表的样式 {#only-the-styles-of-some-charts}

`styles.css` 包含所有图表的样式。如果页面把 CSS 写在自身里，例如单个 HTML 文件的报告，可以只取页面上那些图表的样式。
每种图表有一个文件，文件名是组件名，首字母小写：`BarChart` 对应 `@najimu/charts/styles/barChart.css`，
`TimeSeriesChart` 对应 `@najimu/charts/styles/timeSeriesChart.css`。

```ts file=src/reportStyles.ts
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const files = ['core/styles.css', 'charts/styles/barChart.css', 'charts/styles/barList.css'];
const css = await Promise.all(
  files.map((file) => readFile(fileURLToPath(import.meta.resolve(`@najimu/${file}`)), 'utf8')),
);
export const style = `<style>${css.join('\n')}</style>`;
```

- **一个文件就足够显示对应的图表。** 图例、表格、图表颜色等与其他图表共用的样式也在其中。
- **多个文件可以按任意顺序放在一起。** 共用的样式会重复出现，但图表的外观不变，压缩后重复的部分大多会消失。
  如果一个页面上有很多种图表，`styles.css` 可能反而更小，请比较两者的大小。
- `@najimu/core/styles.css` 也要放一次，其中有所有图表都使用的 `--najimu-` 变量。
- **用打包工具构建的应用不要使用这些文件。** 图表会自己带上样式，再加这些文件就会重复。

## 打印到纸上 {#on-paper}

即使浏览器不打印背景，柱子、颜色和图例的标记也会出现在纸上。图表不会被分到两页。
收起的表格的链接不会打印；要同时打印数字，请先展开表格。

## 这里没有的 {#what-is-not-here}

任何有两条数值轴的图表。这类图表请使用图表库，并把上面的图表颜色交给它。
世界地图在 [`@najimu/maps`](./maps.md) 中。

<!-- translated from: 8fa83e3b25fa -->
