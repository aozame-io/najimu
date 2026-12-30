# 仪表盘（Dashboards）

除 `@najimu/ui` 外，本页的代码还需要 `@najimu/dashboard`、`@najimu/charts`。请看[软件包](../install.md#packages)。

仪表盘是由小组件组成的页面：人们每天查看的数字、图表和列表。`Dashboard` 把它们并排放置，并让用户自己排列。可以放在上面的内容：

- 一个数字及其变化：[`Stat`](./data.md)，配上[迷你图](../charts.md#sparkline)
- 随时间变化的数字，与目标或上一期比较：[`LineChart` 和 `BarChart`](../charts.md#a-goal-and-the-period-before)
- 整体的各个部分：[`DonutChart`](../charts.md#parts-of-a-whole)，有几十个时用 [`Treemap`](../charts.md#parts-by-their-size)
- 哪些最多：[`BarList`](../charts.md#a-ranking)
- 响应时间等持续观察的数字：[`TimeSeriesChart`](../charts.md#numbers-that-are-watched)
- 处理器使用率这样的一个数字及其级别：[`Gauge`](../charts.md#one-number-and-its-levels)
- 各种大小出现的次数：[`Histogram`](../charts.md#how-often-each-size-comes)
- 服务何时正常或停止：[`StateTimeline`](../charts.md#which-state-it-was-in)
- 许多主机：[`HostMap`](../charts.md#many-hosts-at-once)
- 每一步的减少：[`Funnel`](../charts.md#from-step-to-step)
- 哪个服务调用哪个：[`ServiceMap`](../charts.md#which-service-calls-which)
- 时间花在哪里：[`FlameGraph`](../charts.md#where-the-time-went)
- 从哪里到哪里：[`Sankey`](../charts.md#from-where-to-where)
- 什么时候忙：[`Heatmap`](../charts.md#two-things-by-color)
- 服务写出的日志，以及其中一个请求：[`LogView`](#logs-and-a-search-for-them) 和 [`TraceView`](#the-parts-of-one-request)
- 出了什么问题：[`AlertList`](#what-is-wrong-and-the-goal)；还可以出多少错：[`ServiceGoal`](#what-is-wrong-and-the-goal)
- 最近一小时或其他时间：[`TimeRangePicker`](#the-time-that-all-of-it-shows)
- 所有小组件显示的时间段：[带 `presets` 的 `DateRangePicker`](./dates.md#periods-with-one-press)

图表在单独的包 `@najimu/charts` 中。`Dashboard` 本身不需要它。

```tsx file=src/Overview.tsx live=640
import { BarList, DonutChart } from '@najimu/charts/react';
import { Dashboard, type DashboardItem } from '@najimu/dashboard/react';
import { Button, Empty, Stack, Stat } from '@najimu/ui/react';
import { useState } from 'react';

const FIRST: DashboardItem[] = [
  { id: 'orders', title: 'Orders', titleHidden: true },
  { id: 'returns', title: 'Returns', titleHidden: true },
  { id: 'sources', title: 'Where orders come from', width: 2, height: 2 },
  { id: 'pages', title: 'Pages by visits', width: 2 },
];

function show({ id }: DashboardItem) {
  if (id === 'orders')
    return (
      <Stat label="Orders" value="1,204" change="+8% on last week" trend="up" tone="success" />
    );
  if (id === 'returns')
    return <Stat label="Returns" value="31" change="−4 on last week" trend="down" tone="success" />;
  if (id === 'sources')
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
  return (
    <BarList
      label="Pages by visits"
      items={[
        { label: 'Home', value: 4210 },
        { label: 'House blend', value: 1890 },
        { label: 'Delivery and returns', value: 640 },
      ]}
    />
  );
}

export default function Overview() {
  const [items, setItems] = useState(FIRST);
  const [editing, setEditing] = useState(false);
  return (
    <Stack>
      <Button onClick={() => setEditing(!editing)}>{editing ? 'Done' : 'Arrange'}</Button>
      <Dashboard
        label="Overview"
        items={items}
        editing={editing}
        onChange={setItems}
        empty={
          <Empty
            title="No widgets"
            actions={<Button onClick={() => setItems(FIRST)}>Start over</Button>}
          />
        }
      >
        {show}
      </Dashboard>
    </Stack>
  );
}
```

空间足够时有四列，较窄时两列，手机上一列。这取决于仪表盘的宽度，而不是窗口的宽度，所以放在侧边栏旁边也合适。`width` 和 `height`
表示小组件占几列、几行。行高会随内容增加，所以内容不会被截断。

<!-- props: Dashboard DashboardItem -->

## 排列小组件 {#arranging-the-widgets}

在 `editing` 期间，每个小组件都有一个手柄、一个移除按钮和一个用来调整大小的角：

- **用鼠标或手指**：拖动手柄移动小组件，拖动角调整大小。按 <kbd>Esc</kbd> 取消
- **用键盘**：在手柄上按方向键移动小组件，在角上按方向键调整大小
- **只用点按**：按一下手柄，会出现作用相同的按钮，供既不能拖动也不能使用键盘的人使用

屏幕阅读器会读出小组件现在的位置和大小。只有一列时没有可调整的大小，所以不显示角。

小组件拥有的是顺序，而不是网格上的位置。这样，同一种排列在四列、两列和手机上都适用，并且按看到的顺序朗读。代价是较大的小组件旁边可能留有空位：
不能把小组件放在右边而让左边空着。需要这样做时，请用 [`WidgetDashboard`](#a-dashboard-that-people-make-themselves)。

`Dashboard` 没有开始编辑或添加小组件的按钮。它们属于你的页面：一个切换 `editing` 的 `Button`，和一个列出尚未放上的小组件的 `Menu`。

## 由用户自己组合的仪表盘 {#a-dashboard-that-people-make-themselves}

`WidgetDashboard` 用于每个人自己组合的监控和报表页面。你只需写一次应用有哪些小组件，用户就可以从列表中选取，放到任意位置，调整大小，并更改显示的内容。
如果页面上的小组件是固定的，只需要改变顺序，用 `Dashboard` 更简单。

```tsx file=src/MyDashboard.tsx live=720
import { BarList, LineChart } from '@najimu/charts/react';
import { WidgetDashboard, type DashboardWidget, type WidgetPlace } from '@najimu/dashboard/react';
import { Button, Stack, Stat } from '@najimu/ui/react';
import { useState } from 'react';

const DAYS = [
  { day: 'Mon', orders: 120 },
  { day: 'Tue', orders: 98 },
  { day: 'Wed', orders: 143 },
  { day: 'Thu', orders: 131 },
  { day: 'Fri', orders: 170 },
];
const PAGES = [
  { label: 'Home', value: 4210 },
  { label: 'House blend', value: 1890 },
  { label: 'Delivery', value: 640 },
];

const WIDGETS: Record<string, DashboardWidget> = {
  orders: {
    title: 'Orders',
    description: 'One number',
    titleHidden: true,
    width: 14,
    height: 7,
    fields: [{ type: 'switch', key: 'change', label: 'Compare with last week', initial: true }],
    draw: ({ settings, title }) => (
      <Stat label={title} value="1,204" change={settings['change'] ? '+8%' : undefined} />
    ),
  },
  days: {
    title: 'Orders by day',
    description: 'A line chart',
    width: 27,
    height: 13,
    draw: ({ title }) => (
      <LineChart
        label={title}
        data={DAYS}
        x="day"
        series={[{ key: 'orders', label: 'Orders' }]}
        height="fill"
        table={false}
      />
    ),
  },
  pages: {
    title: 'Pages by visits',
    description: 'A ranking',
    width: 21,
    height: 10,
    fields: [{ type: 'number', key: 'count', label: 'How many', initial: 3, min: 1, max: 3 }],
    draw: ({ settings, title }) => (
      <BarList label={title} height="fill" items={PAGES.slice(0, Number(settings['count']))} />
    ),
  },
};

const FIRST: WidgetPlace[] = [
  { id: 'orders', widget: 'orders', column: 1, row: 1 },
  { id: 'days', widget: 'days', column: 1, row: 9 },
];

export default function MyDashboard() {
  const [items, setItems] = useState(FIRST);
  const [editing, setEditing] = useState(true);
  return (
    <Stack>
      <Button onClick={() => setEditing(!editing)}>{editing ? 'Done' : 'Edit'}</Button>
      <WidgetDashboard
        label="My dashboard"
        widgets={WIDGETS}
        items={items}
        editing={editing}
        onChange={setItems}
      />
    </Stack>
  );
}
```

在 `editing` 期间：

- **添加**：把列表中的卡片拖到想放的位置。移到仪表盘上时，卡片会变成小组件。点按卡片时，会放到第一个空位。同一个小组件可以放多个
- **移动和调整大小**：拖动小组件来移动，拖动任意一条边或一个角来调整大小。放到另一个小组件上时，两者交换位置。小组件之间总会留出一点空隙。变大时挡住位置的小组件会下移。在仪表盘外松开时，会放到最近的边缘。按 <kbd>Esc</kbd> 取消
- **更改显示的内容**：点按小组件，会打开一个面板，其中有标题、你的 `fields`、位置和大小。点按面板中的“复制一份”，会再添加一个设置相同的小组件。移除按钮也在那里
- **用键盘**：在小组件上按方向键移动，在角上按方向键调整大小。<kbd>Enter</kbd> 打开面板，<kbd>Delete</kbd> 移除
- **撤销**：点按仪表盘上方的“撤销”，或按 <kbd>Ctrl</kbd>+<kbd>Z</kbd>（<kbd>⌘</kbd>+<kbd>Z</kbd>），回到上一步。“重做”会再做一次。连续输入的文字算一步，在 `editing` 结束之前都可以撤销。结束之后，排列可能已经保存，所以不能再撤销

列表和面板都可以拖动边缘来改变宽度，也可以关闭。
在手机上，两者都覆盖在仪表盘上。列表一开始是关闭的，从中拖出小组件时会让开，添加之后会关闭。
给 `remember` 一个名称，浏览器就会记住宽度。

### 你的小组件 {#your-widgets}

每个小组件有标题、列表中的简短说明和 `draw`。`draw` 可以返回任何组件：Najimu 的组件，或自己加载数据的组件。列表中的图片就是缩小的小组件本身。
如果绘制它需要发出请求，请给它 `picture`。
`group` 相同的小组件在列表中排在一起。超过 12 个时，列表可以搜索。

- `fields` 是用户可以设置的项目。每一项在面板中有一个控件，它的值在 `draw` 的 `settings` 中。`text`、`number`、`switch` 和 `select` 不够用时，`editor` 可以在下方放置你自己的控件
- `settings` 只能存放文字、数字和开关。数组和对象放在 `data` 中：`draw` 和 `editor` 都会收到它，`editor` 用 `onChange(settings, data)` 一次更改两者。初始值写在小组件的 `data` 中。它与位置一起保存，所以必须能写成 JSON；应用更新之后，也会收到旧版本保存的值
- `minSize` 和 `maxSize` 是最小和最大的大小，以圆点的间距计算。两者相同时，不能调整大小
- `grows` 用于表格等每天长度不同的内容。高度随内容增加，最多到 `maxSize`，下方的小组件会让出位置。这只是显示方式，不会保存；`editing` 期间显示用户设定的大小
- 小组件的大小由用户决定。因此请给图表和 `BarList` 加上 [`height="fill"`](../charts.md#as-high-as-its-place)

### 从 `Dashboard` 迁移 {#from-a-dashboard}

用 [`Dashboard`](#arranging-the-widgets) 保存的宽和高是列数和行数，而 `WidgetDashboard` 用的是圆点的数量。这样改写后，顺序不变，一列的宽度为 15。

```ts file=src/fromDashboard.ts
import type { DashboardItem, WidgetPlace } from '@najimu/dashboard/react';

export function widgetsFrom(items: readonly DashboardItem[]): WidgetPlace[] {
  let [column, row, below] = [1, 1, 1];
  return items.map(({ id, width = 1, height = 1 }) => {
    const size = { width: width * 15, height: height * 10 };
    // No room in this row: on to the next one
    if (column + size.width > 61) [column, row] = [1, below];
    const place = { id, widget: id, column, row, ...size };
    column += size.width;
    below = Math.max(below, row + size.height);
    return place;
  });
}
```

`widget` 是 `widgets` 中的名称。这个例子使用原来的 `id`。

### 变小后显示得更少 {#a-small-widget-shows-less}

小组件变小时，里面显示的内容会减少，这样就不需要滚动：

- `Stat` 先去掉 `hint` 和 `change`，然后缩小数字，最后变成一行
- 使用 `height="fill"` 的图表先去掉图例，再去掉坐标轴的数字。`BarList` 只显示放得下的行
- 你自己的组件也可以用 CSS 做到：`@container najimu-widget (max-height: 6em)`

没有可以再减少的内容时，小组件不会再变小。

### 决定圆点的间距，而不是列数 {#dots-instead-of-columns}

没有固定的列数。在 `editing` 期间会显示圆点，小组件的每条边都在圆点上。小组件每次移动 16 px，两个小组件之间至少相隔 8 px。仪表盘越宽，圆点越多。
位置和大小以这个间距计算。
`cells={{ width: 160, height: 140 }}` 会让间距更大：排列更快，可选的大小更少。

当仪表盘太窄、无法按原样显示时，小组件按阅读顺序依次排列，在手机上排成一列。此时高度随内容增加，最多到 `maxSize`。这只是显示方式，不会保存，所以空间恢复后它们会回到原来的位置。
在 `editing` 期间，排列始终不变，列会变窄。打开列表时也一样：添加的小组件可以一直放到与关闭列表时相同的右端。只有在较小的仪表盘上打开列表时，才可以横向滚动。

### 保存 {#saving-it}

`onChange` 给出的是普通数据：哪个小组件、列和行、大小，以及用户更改过的标题和设置。请原样保存，下次作为 `items` 传回。
应用中已不存在的小组件不会显示；没有 `column` 和 `row` 的小组件会放到第一个空位。位置以圆点的间距计算，所以以后更改 `cells` 时，也要修改已保存的位置。

<!-- props: WidgetDashboardProps DashboardWidget WidgetPlace WidgetCells WidgetDraw WidgetEdit -->

## 放大小组件 {#a-widget-over-the-whole-page}

使用 `enlargeable` 后，每个小组件都有放大到整个页面的按钮。此时 `children` 还会收到 `isLarge`，因此图表可以更高：
`(item, { isLarge }) => <LineChart height={isLarge ? 480 : 200} … />`。`description` 是标题下方的简短说明，例如统计的是什么。

## 保存排列 {#saving-the-arrangement}

`onChange` 会按新的顺序给出全部小组件。请只保存 id、宽度和高度。标题属于你的应用：它们随语言变化，而且更新之后某个小组件可能已不存在。

```tsx file=src/savedWidgets.ts
import type { DashboardItem } from '@najimu/dashboard/react';

const KEY = 'overview';

export function save(items: readonly DashboardItem[]) {
  const places = items.map(({ id, width, height }) => ({ id, width, height }));
  localStorage.setItem(KEY, JSON.stringify(places));
}

/** `all` is every widget the app has, by its id. */
export function restore(all: ReadonlyMap<string, DashboardItem>, first: DashboardItem[]) {
  const saved = localStorage.getItem(KEY);
  if (saved === null) return first;
  const places = JSON.parse(saved) as Pick<DashboardItem, 'id' | 'width' | 'height'>[];
  return places.flatMap((place) => {
    const known = all.get(place.id);
    return known === undefined ? [] : [{ ...known, ...place }];
  });
}
```

## 等待或失败的小组件 {#a-widget-that-waits-or-fails}

每个小组件加载自己的数据。等待时在其中放 `Skeleton`，失败时放 `LoadError`，它的 `onRetry` 可以重试。这样一个缓慢的数字不会拖住其他小组件。请看[反馈](./feedback.md#waiting)。

## 整个页面显示的时间（TimeRangePicker） {#the-time-that-all-of-it-shows}

`TimeRangePicker` 选择整个仪表盘的时间：截至现在的一段时间，或从某一时间到另一时间。`RefreshButton` 在按下时或自动重新获取数字。

```tsx file=src/Watched.tsx live=420
import { TimeSeriesChart } from '@najimu/charts/react';
import {
  RefreshButton,
  TimeRangePicker,
  timeRangeOf,
  type TimeRange,
} from '@najimu/dashboard/react';
import { Stack } from '@najimu/ui/react';
import { useState } from 'react';

/** Stands for the server of the app: 60 numbers between both ends. */
function requestsBetween(from: string, to: string) {
  const start = Date.parse(`${from}Z`);
  const step = (Date.parse(`${to}Z`) - start) / 60;
  return Array.from({ length: 61 }, (_, i) => ({
    at: new Date(start + step * i).toISOString().slice(0, 19),
    requests: 120 + Math.round(40 * Math.sin(i / 6) + 9 * Math.cos(i * 2)),
  }));
}

export default function Watched() {
  const [range, setRange] = useState<TimeRange>({ last: 'PT1H' });
  const [now, setNow] = useState(() => new Date());
  const { from, to } = timeRangeOf(range, { now });
  return (
    <Stack>
      <Stack row align="center">
        <TimeRangePicker
          value={range}
          onChange={(next) => {
            setRange(next);
            setNow(new Date());
          }}
        />
        <RefreshButton onRefresh={() => setNow(new Date())} defaultValue="PT30S" />
      </Stack>
      <TimeSeriesChart
        label="Requests a second"
        data={requestsBetween(from, to)}
        x="at"
        series={[{ key: 'requests', label: 'Requests' }]}
      />
    </Stack>
  );
}
```

请按选择时的形式保存 `TimeRange`，放进页面地址时也一样：“最近一小时”明天打开仍是最近一小时。`timeRangeOf` 给出两端，交给图表和服务器。
时间是墙上时钟显示的时间，不带时区。查看的人在不同地方时，请给两者都传入 `timeZone`。

`loading` 期间 `RefreshButton` 不会再次请求，因此不会重复询问缓慢的服务器。没有人看页面时它也会休息。
按整天选择时（例如报告），请使用 [`DateRangePicker`](./dates.md#periods-with-one-press)。

<!-- props: TimeRangePicker RefreshButton -->

## 日志及其搜索（LogView、QueryField） {#logs-and-a-search-for-them}

`LogView` 显示服务写出的行，`QueryField` 用来查询它们。

```tsx file=src/ShopLogs.tsx live=420
import { LogView, QueryField, parseQuery, type LogLine } from '@najimu/dashboard/react';
import { Stack } from '@najimu/ui/react';
import { useState } from 'react';

const KEYS = [
  { key: 'service', label: 'Name of the service', values: ['web', 'orders', 'payments'] },
  { key: 'level', label: 'How serious it is', values: ['info', 'warn', 'error'] },
];

const LINES: LogLine[] = [
  {
    id: '1',
    at: '2026-12-22T09:30:01.120',
    level: 'info',
    text: 'GET /products 200',
    fields: { service: 'web' },
  },
  {
    id: '2',
    at: '2026-12-22T09:30:02.480',
    level: 'warn',
    text: 'Stock is slow to answer',
    fields: { service: 'orders' },
  },
  {
    id: '3',
    at: '2026-12-22T09:30:03.015',
    level: 'error',
    text: 'The bank did not answer',
    fields: { service: 'payments' },
  },
];

/** Stands for the server of the app. */
function search(query: string) {
  return LINES.filter((line) =>
    parseQuery(query).every(({ key, value, not }) => {
      const found =
        key === undefined
          ? line.text.toLowerCase().includes(value.toLowerCase())
          : String(key === 'level' ? line.level : line.fields?.[key]) === value;
      return found !== not;
    }),
  );
}

export default function ShopLogs() {
  const [query, setQuery] = useState('');
  const [asked, setAsked] = useState('');
  return (
    <Stack>
      <QueryField
        aria-label="Search the logs"
        placeholder="service:web -level:info"
        keys={KEYS}
        value={query}
        onChange={setQuery}
        onSubmit={setAsked}
      />
      <LogView
        label="Logs of the shop"
        lines={search(asked)}
        empty="No line has this in it"
        onFind={(key, value) => {
          setQuery(`${key}:${value}`);
          setAsked(`${key}:${value}`);
        }}
      />
    </Stack>
  );
}
```

搜索由应用完成。`QueryField` 只提示您给出的键和值，并在按 Enter 时调用 `onSubmit`。`parseQuery` 把文字拆成各项：`key`、`operator`、`value`，
以及前面有 `-` 时的 `not`。请勿把文字原样放进数据库查询。

`fields` 是该行的其他信息，展开时显示。传入 `onFind` 后，每一项都有按钮，用来查找相同的值。使用 `follow` 时会保持在最新的行，直到读者滚动离开。
所有行都在页面上，因此浏览器的搜索能找到它们：请最多显示几千行，并让用户缩短时间范围。

<!-- props: LogView QueryField LogLine QueryKey -->

<!-- props: QueryTerm -->

## 一个请求的组成（TraceView） {#the-parts-of-one-request}

`TraceView` 显示一个请求由哪些处理组成、各花了多长时间。让其他处理等待的那一个会很显眼。

```tsx file=src/Checkout.tsx live=260
import { TraceView, type TraceSpan } from '@najimu/dashboard/react';
import { useState } from 'react';

const SPANS: TraceSpan[] = [
  { id: 'a', name: 'POST /checkout', service: 'web', start: 0, duration: 820 },
  { id: 'b', parent: 'a', name: 'createOrder', service: 'orders', start: 20, duration: 210 },
  { id: 'c', parent: 'b', name: 'INSERT orders', service: 'database', start: 90, duration: 118 },
  {
    id: 'd',
    parent: 'a',
    name: 'charge',
    service: 'payments',
    start: 240,
    duration: 560,
    error: 'no answer',
  },
];

export default function Checkout() {
  const [selected, setSelected] = useState<string>();
  return (
    <TraceView label="POST /checkout" spans={SPANS} selected={selected} onSelect={setSelected} />
  );
}
```

`start` 和 `duration` 以毫秒为单位。`start` 可以从任何时刻算起，例如纪元：最早的一个在轴上为 0。
`parent` 尚未到达的处理显示在最上层，因此不完整的追踪也能阅读。要汇总许多请求，请使用 [`FlameGraph`](../charts.md#where-the-time-went)。

<!-- props: TraceView TraceSpan -->

## 出了什么问题，以及目标（AlertList、ServiceGoal） {#what-is-wrong-and-the-goal}

`AlertList` 显示问题，需要处理的排在前面。`ServiceGoal` 显示服务达成目标（SLO）的情况，以及在未达成之前还可以出多少错。

```tsx file=src/Health.tsx live=360
import { AlertList, ServiceGoal } from '@najimu/dashboard/react';
import { Button, Card, Empty, Stack } from '@najimu/ui/react';
import { useState } from 'react';

export default function Health() {
  const [isSilenced, setSilenced] = useState(false);
  return (
    <Stack>
      <Card>
        <ServiceGoal label="Payments go through" target={0.999} actual={0.9995} period="30 days" />
      </Card>
      <AlertList
        label="Alerts of the shop"
        empty={<Empty>Nothing is wrong</Empty>}
        items={[
          { id: 'disk', title: 'The disk is nearly full', state: 'resolved', time: '40 minutes' },
          {
            id: 'pay',
            title: 'Many payments fail',
            state: isSilenced ? 'silenced' : 'firing',
            time: '12 minutes',
            detail: '6.2% of 5%',
            href: '/alerts/pay',
            actions: (
              <Button size="s" onClick={() => setSilenced((is) => !is)}>
                {isSilenced ? 'Alert again' : 'Silence'}
              </Button>
            ),
          },
        ]}
      />
    </Stack>
  );
}
```

状态有 `firing`（触发中）、`pending`（观察中）、`silenced`（已静默）和 `resolved`（已解决）。有新警报时列表本身不会通知，请使用 [`toast`](./feedback.md)。

`target` 和 `actual` 是比例而不是百分比：99.9% 写成 `0.999`。数字不会向上取整，因此 99.89% 不会看起来像达成了 99.9%。

<!-- props: AlertList ServiceGoal AlertItem -->

## 可以复制的完整页面 {#a-whole-page-to-copy}

Najimu 的目录中，“Examples / Shop overview”是一个完成的页面：顶部是时间段，下面是八个小组件，还可以添加、撤销和恢复最初的排列。
它的源代码在 `apps/catalog/stories/screens/shop` 中。

<!-- translated from: e034ae788f9f -->
