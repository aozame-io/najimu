# Dashboards

Beside `@najimu/ui`, the code on this page needs `@najimu/dashboard` and `@najimu/charts`; see [Packages](../install.md#packages).

A dashboard is a page of widgets: numbers, charts and lists that people look at every day. `Dashboard` puts them side by side and
lets people arrange them. What goes on it:

- One number and how it changed: [`Stat`](./data.md), with a [`Sparkline`](../charts.md#sparkline)
- Numbers over time, against a goal or against the period before: [`LineChart` and `BarChart`](../charts.md#a-goal-and-the-period-before)
- Numbers that are watched, such as response times: [`TimeSeriesChart`](../charts.md#numbers-that-are-watched)
- One number and its levels, such as a processor in use: [`Gauge`](../charts.md#one-number-and-its-levels)
- How often each size comes: [`Histogram`](../charts.md#how-often-each-size-comes)
- When a service was up or down: [`StateTimeline`](../charts.md#which-state-it-was-in)
- Many hosts at once: [`HostMap`](../charts.md#many-hosts-at-once)
- How many go on from step to step: [`Funnel`](../charts.md#from-step-to-step)
- Which service calls which: [`ServiceMap`](../charts.md#which-service-calls-which)
- Where the time went: [`FlameGraph`](../charts.md#where-the-time-went)
- From where to where: [`Sankey`](../charts.md#from-where-to-where)
- The parts of a whole: [`DonutChart`](../charts.md#parts-of-a-whole), or [`Treemap`](../charts.md#parts-by-their-size) for dozens of them
- What there is most of: [`BarList`](../charts.md#a-ranking)
- When it is busy: [`Heatmap`](../charts.md#two-things-by-color)
- What a service writes, and one of its requests: [`LogView`](#logs-and-a-search-for-them) and [`TraceView`](#the-parts-of-one-request)
- What is wrong: [`AlertList`](#what-is-wrong-and-the-goal), and how much may still go wrong: [`ServiceGoal`](#what-is-wrong-and-the-goal)
- The last hour, or any other time: [`TimeRangePicker`](#the-time-that-all-of-it-shows)
- The period all of them show: [`DateRangePicker` with `presets`](./dates.md#periods-with-one-press)

The charts are in a package of their own, `@najimu/charts`. `Dashboard` does not need it.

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

There are four columns where there is room, two in a narrower place and one on a phone. That depends on the width of the
dashboard and not of the window, so it also fits beside a sidebar. `width` and `height` say how many columns and rows a widget
takes. A row grows with what is in it, so nothing is cut off.

<!-- props: Dashboard DashboardItem -->

## Arranging the widgets

While `editing`, each widget has a handle, a button to remove it and a corner to resize it:

- **With a mouse or a finger**, drag the handle to move the widget and the corner to resize it. <kbd>Esc</kbd> cancels
- **With the keyboard**, the arrow keys on the handle move the widget, and on the corner they resize it
- **With single presses**, a press on the handle opens buttons that do the same. They are for people who can neither drag nor use a keyboard

Screen readers hear where the widget is now and how large it is. In one column there is nothing to resize, so the corner is not there.

A widget has a place in the order and not a position on a grid. That way the same arrangement works in four columns, in two and on a
phone, and it is read in the order in which it is seen. The price is that a space can stay empty beside a large widget: nobody can put
a widget to the right with nothing to its left. For that, there is [`WidgetDashboard`](#a-dashboard-that-people-make-themselves).

`Dashboard` has no button to start editing or to add a widget. Those belong to your page: a `Button` that turns `editing` on, and a
`Menu` of the widgets that are not there yet.

## A dashboard that people make themselves

`WidgetDashboard` is for monitoring and for reports that each person puts together. You say once which widgets your app has, and people take
them from a list, put them in any place, make them any size and change what they show. For a page whose widgets are given, and where only
their order matters, `Dashboard` is simpler.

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

While `editing`:

- **To add a widget**, drag its card from the list to where it should go: over the dashboard, the card turns into the widget. Or press the card: it then gets the first room there is. The same widget can be there several times
- **To move and to resize it**, drag the widget, and any of its edges and corners. Over another widget, the two change places. Between two widgets there is always a little room, and one that gets larger pushes those below it down. Let go beside the dashboard, a widget goes to the nearest edge. <kbd>Esc</kbd> cancels
- **To change what it shows**, press it. A panel opens with its title, your `fields`, its place and its size. There, `Duplicate` adds one more with the same settings, and another button removes it
- **With the keyboard**, the arrow keys on a widget move it, and on its corner they resize it. <kbd>Enter</kbd> opens its panel, and <kbd>Delete</kbd> removes it
- **To take something back**, press `Undo` above the dashboard, or <kbd>Ctrl</kbd>+<kbd>Z</kbd> (<kbd>⌘</kbd>+<kbd>Z</kbd>). `Redo` does it again. What is typed in one go is one step, and the steps are kept until `editing` ends. After that they are gone, as what was arranged may be saved by then

The list and the panel can be made wider by their edge, and closed. On a phone both are over the dashboard:
the list is closed at first, makes way for what is dragged out of it, and closes once a widget was added. Give `remember` a name, and the browser keeps their width.

### Your widgets

A widget has a title, a few words for the list, and `draw`, which can return any component: one of Najimu, or your own that loads its data.
Its picture in the list is the widget itself, small. Give it a `picture` when drawing it costs a request.
Widgets with the same `group` are together in the list, and with more than 12 of them it can be searched.

- `fields` are what people can set. For each you get a control in the panel, and its value in `settings` of `draw`. When `text`, `number`, `switch` and `select` are not enough, `editor` puts your own controls below them
- `settings` hold texts, numbers and switches. For lists and objects there is `data`: `draw` and `editor` get it, and `editor` changes both with `onChange(settings, data)`. The `data` of the widget is what it starts with. It is saved with the place, so it has to be possible to write it as JSON, and a new version of your app has to read what an old one saved
- `minSize` and `maxSize` are the least and the most it can be, in steps. The same in both, and it cannot be resized
- `grows` is for what is longer on some days, such as a table. It gets as high as what is in it, up to its `maxSize`, and the widgets below make way. That is only shown and not saved, and `editing` shows the size that the user gave it
- A widget has the size that the user gave it. So give a chart or a `BarList` [`height="fill"`](../charts.md#as-high-as-its-place)

### From a `Dashboard`

What was saved with a [`Dashboard`](#arranging-the-widgets) counts in columns and rows, and here it counts in steps. This keeps the order, and makes a column 15 steps wide:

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

`widget` is the name of the widget in `widgets`: here that is the `id` it had.

### A small widget shows less

When a widget gets smaller, what is in it shows less, so that nothing has to be scrolled:

- `Stat` leaves out `hint` and `change`, then writes the number smaller, and at last has one line
- Charts with `height="fill"` leave out their legend, then the numbers along the axes. A `BarList` shows as many rows as fit
- Your own components can do the same with CSS: `@container najimu-widget (max-height: 6em)`

When nothing more can go, the widget gets no smaller.

### Dots instead of columns

There is no fixed number of columns. While `editing`, the dashboard has dots, and every side of a widget is on them. A widget moves in steps of 16 px, and there are always 8 px between two of them. The wider the
dashboard, the more of them there are. Places and sizes count in these steps.
`cells={{ width: 160, height: 140 }}` makes larger ones: that is quicker to arrange, and gives fewer sizes.

Where the dashboard is too narrow for what was arranged, the widgets follow each other in the order in which they are read, on a phone one below
the other, each as high as what is in it, up to its `maxSize`. That is only shown and not saved, so they come back to their places with the room. While `editing`, the arrangement always stays, and
its columns get narrower. So it does while the list is open: a widget that is added beside it can go as far to the end as without it. Only beside the open list is a small dashboard scrolled to the side.

### Saving it

`onChange` gives you plain data: which widget, its column and row, its size, and its title and settings if the user changed them. Save it as it is, and
hand it back as `items`. A widget that your app no longer has is left out, and one without a `column` and a `row` gets the first room there is. Places count in steps, so
change the saved ones too if you change `cells` later.

<!-- props: WidgetDashboardProps DashboardWidget WidgetPlace WidgetCells WidgetDraw WidgetEdit -->

## A widget over the whole page

With `enlargeable`, each widget has a button that shows it over the whole page. `children` is then called with `isLarge` as well, so a
chart can be higher there: `(item, { isLarge }) => <LineChart height={isLarge ? 480 : 200} … />`. `description` of an item is a few words
below its title, such as what is counted.

## Saving the arrangement

`onChange` gives you all widgets in their new order. Save only the id, the width and the height. The titles belong to your app: they
change with the language, and a widget can be gone after an update.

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

## A widget that waits or fails

Each widget loads its own data. Put a `Skeleton` in it while it waits and a `LoadError` when it fails, whose `onRetry` tries again.
That way one slow number does not hold back the others. See [Feedback](./feedback.md#waiting).

## The time that all of it shows (TimeRangePicker) {#the-time-that-all-of-it-shows}

`TimeRangePicker` chooses the time of a whole dashboard: the last while up to now, or from one time to another. `RefreshButton`
fetches the numbers again, for a press or by itself.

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

Keep the `TimeRange` as it was chosen, in the address of the page too: "the last hour" stays the last hour tomorrow. `timeRangeOf`
gives both ends, for the charts and for the server. The times are those of a clock on the wall, without a zone. Give `timeZone` to
both when the people who look are in several places.

While `loading`, `RefreshButton` asks for nothing more, so a slow server is not asked twice. It also rests while nobody sees the page.
For whole days, such as in a report, use [`DateRangePicker`](./dates.md#periods-with-one-press).

<!-- props: TimeRangePicker RefreshButton -->

## Logs and a search for them (LogView, QueryField) {#logs-and-a-search-for-them}

`LogView` shows the lines that a service writes, and `QueryField` asks for them.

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

The app does the search. `QueryField` only suggests the keys and values you give it, and calls `onSubmit` for Enter. `parseQuery` takes the
text apart into terms: `key`, `operator`, `value`, and `not` for a `-` before it. Never put the text into a query of a database as it is.

`fields` are what else is known of a line. They show when it is opened, and with `onFind` each has a button to look for the same value.
With `follow` it stays at the newest line until the reader scrolls away. All lines are on the page, so the search of the browser finds
them: show some thousand at most, and let people ask for a shorter time.

<!-- props: LogView QueryField LogLine QueryKey -->

<!-- props: QueryTerm -->

## The parts of one request (TraceView) {#the-parts-of-one-request}

`TraceView` shows what a request was made of, and how long each part took. The long one that the others waited for stands out.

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

`start` and `duration` are in milliseconds. `start` can count from anything, such as the epoch: the earliest one is 0 on the axis.
A span whose `parent` is not there is shown at the top, so a trace that is not complete yet can be read too. To add up many requests, use
a [`FlameGraph`](../charts.md#where-the-time-went).

<!-- props: TraceView TraceSpan -->

## What is wrong, and the goal (AlertList, ServiceGoal) {#what-is-wrong-and-the-goal}

`AlertList` shows what is wrong, with what needs someone first. `ServiceGoal` shows how well a service keeps to its goal (an SLO), and
how much may still go wrong until it is missed.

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

The states are `firing`, `pending`, `silenced` and `resolved`. The list says nothing by itself when an alert comes: for that, use a
[`toast`](./feedback.md).

`target` and `actual` are shares, not percentages: `0.999` is 99.9%. The number is never rounded up, so 99.89% does not look like a goal
of 99.9% that was kept.

<!-- props: AlertList ServiceGoal AlertItem -->

## A whole page to copy

The catalog of Najimu has a finished page under "Examples / Shop overview": the period on top, eight widgets, adding, undoing and
starting over. Its source is in `apps/catalog/stories/screens/shop`.
