# ダッシュボード（Dashboards）

このページのコードには、`@najimu/ui` のほかに `@najimu/dashboard` と `@najimu/charts` も要ります。[パッケージ](../install.md#packages)を見てください。

ダッシュボードは、毎日見る数、チャート、一覧をウィジェットとして並べたページです。`Dashboard` はウィジェットを横に並べ、使う人が自分で配置を変えられるようにします。
載せるものは次の部品で作れます。

- 1 つの数とその変化: [`Stat`](./data.md) と[スパークライン](../charts.md#sparkline)
- 時間に沿った数。目標や前の期間とも比べられます: [`LineChart` と `BarChart`](../charts.md#a-goal-and-the-period-before)
- 全体の内訳: [`DonutChart`](../charts.md#parts-of-a-whole)。何十個もあるなら [`Treemap`](../charts.md#parts-by-their-size)
- 何が多いか: [`BarList`](../charts.md#a-ranking)
- 応答時間のような監視する数: [`TimeSeriesChart`](../charts.md#numbers-that-are-watched)
- CPU 使用率のような 1 つの数と段階: [`Gauge`](../charts.md#one-number-and-its-levels)
- 大きさごとの個数: [`Histogram`](../charts.md#how-often-each-size-comes)
- サービスがいつ動いていたか: [`StateTimeline`](../charts.md#which-state-it-was-in)
- たくさんのホスト: [`HostMap`](../charts.md#many-hosts-at-once)
- 段階ごとの減り方: [`Funnel`](../charts.md#from-step-to-step)
- どのサービスがどれを呼ぶか: [`ServiceMap`](../charts.md#which-service-calls-which)
- 時間を使った所: [`FlameGraph`](../charts.md#where-the-time-went)
- どこからどこへ: [`Sankey`](../charts.md#from-where-to-where)
- いつ混むか: [`Heatmap`](../charts.md#two-things-by-color)
- サービスのログと、1 つのリクエストの中身: [`LogView`](#logs-and-a-search-for-them) と [`TraceView`](#the-parts-of-one-request)
- 起きている問題: [`AlertList`](#what-is-wrong-and-the-goal)。あとどれだけ失敗してよいか: [`ServiceGoal`](#what-is-wrong-and-the-goal)
- 過去 1 時間などの期間: [`TimeRangePicker`](#the-time-that-all-of-it-shows)
- 全部のウィジェットが表す期間: [`presets` を付けた `DateRangePicker`](./dates.md#periods-with-one-press)

チャートは `@najimu/charts` という別のパッケージにあります。`Dashboard` だけなら要りません。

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

列の数は、広い場所では 4 つ、狭い場所では 2 つ、スマートフォンでは 1 つです。ウィンドウではなくダッシュボードの幅で決まるので、サイドバーの横に置いても収まります。
`width` と `height` には、ウィジェットが使う列と行の数を書きます。行は中身に合わせて高くなるので、中身は切れません。

<!-- props: Dashboard DashboardItem -->

## ウィジェットの配置を変える {#arranging-the-widgets}

`editing` の間は、どのウィジェットにも、つまみ、外すボタン、大きさを変える隅が付きます。操作のしかたは 3 つあります。

- **マウスか指**: つまみをドラッグすると動き、隅をドラッグすると大きさが変わります。<kbd>Esc</kbd> で取り消します
- **キーボード**: つまみの上の矢印キーで動き、隅の上の矢印キーで大きさが変わります
- **押すだけ**: つまみを押すと、同じことができるボタンが出ます。ドラッグもキーボードも使えない人のためのものです

スクリーンリーダーには、ウィジェットの今の位置と大きさが伝わります。1 列のときは大きさを変えられないので、隅は出ません。

ウィジェットが持つのは並び順で、格子の上の位置ではありません。そのため、同じ配置が 4 列でも 2 列でもスマートフォンでも使え、見える順のとおりに読み上げられます。
その代わり、大きいウィジェットの横に空きが残ることがあります。左を空けたまま右に置くこともできません。
どちらも、[`WidgetDashboard`](#a-dashboard-that-people-make-themselves) ならできます。

編集を始めるボタンとウィジェットを足すボタンは `Dashboard` に入っていません。どちらもページの側に置きます。`editing` を切り替える `Button` と、まだ載っていない
ウィジェットを並べた `Menu` で作れます。

## 使う人が自分で組むダッシュボード {#a-dashboard-that-people-make-themselves}

`WidgetDashboard` は、監視やレポートの画面を一人ひとりが組み立てるための部品です。アプリにあるウィジェットを一度書いておくと、使う人は一覧から選んで好きな位置に置き、
大きさや見せる内容を変えられます。載せるウィジェットが決まっていて、順番だけを変えられればよいページには、`Dashboard` のほうが簡単です。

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

`editing` の間は、次のことができます。

- **足す**: 一覧のカードを、置きたい所へドラッグします。ダッシュボードの上では、カードがウィジェットに変わります。カードを押すと、最初に空いている所に入ります。同じウィジェットをいくつでも置けます
- **動かす、大きさを変える**: ウィジェットをドラッグすると動き、どの辺や角をドラッグしても大きさが変わります。ほかのウィジェットに重ねると、場所が入れ替わります。隣とはかならず少しすき間が空きます。大きくすると、じゃまになるものは下へずれます。ダッシュボードの外で離すと、いちばん近い端に置きます。<kbd>Esc</kbd> で取り消します
- **見せる内容を変える**: ウィジェットを押すと、題名、`fields` に書いた項目、位置、大きさを変える欄が開きます。その欄の「複製」を押すと、同じ設定のウィジェットがもう1つ増えます。外すボタンもそこにあります
- **キーボード**: ウィジェットの上の矢印キーで動き、角の上の矢印キーで大きさが変わります。<kbd>Enter</kbd> で編集の欄が開き、<kbd>Delete</kbd> で外れます
- **元に戻す**: ダッシュボードの上の「元に戻す」を押すか、<kbd>Ctrl</kbd>+<kbd>Z</kbd>(<kbd>⌘</kbd>+<kbd>Z</kbd>)で、1 つ前に戻ります。「やり直す」で、戻したものをもう一度入れます。続けて打った文字は 1 回で戻り、`editing` を終えるまで何度でも戻せます。終えたあとは、もう保存されているかもしれないので、戻せません

一覧と編集の欄は、端をドラッグして幅を変えられ、閉じることもできます。
スマホでは、どちらもダッシュボードに重なります。一覧は閉じた形で始まり、中からドラッグするとよけて、ウィジェットを足すと閉じます。`remember` に名前を付けると、幅をブラウザーが覚えます。

### ウィジェットを用意する {#your-widgets}

ウィジェットには、題名、一覧に出す短い説明、`draw` を書きます。`draw` はどの部品でも返せます。Najimu の部品でも、自分でデータを読み込む部品でもかまいません。
一覧の画像には、ウィジェットそのものを小さく描きます。描くたびに通信が起きるものには `picture` を渡してください。
同じ `group` を書いたウィジェットは、一覧でその名前の下にまとまります。12 個を超えると、一覧に検索の欄が出ます。

- `fields` には、使う人が変えられる項目を書きます。項目ごとに編集の欄へ入力欄が出て、値は `draw` の `settings` に入ります。`text`、`number`、`switch`、`select` で足りないときは、`editor` で自分の入力欄を下に出せます
- `settings` に入るのは文字、数、オンとオフだけです。配列やオブジェクトは `data` に入れます。`draw` と `editor` に渡り、`editor` からは `onChange(settings, data)` で両方を一度に変えられます。最初の値はウィジェットの `data` に書きます。位置といっしょに保存するので、JSON にできる値にしてください。アプリを更新したあとも、前の版で保存した値が届きます
- `minSize` と `maxSize` は、最小と最大の大きさです。ドットの間隔いくつ分かで書きます。2 つを同じにすると、大きさは変えられません
- `grows` は、表のように日によって長さが変わるものに付けます。高さが中身に合わせて `maxSize` まで伸び、下のウィジェットはその分ずれます。変わるのは見え方だけで保存はされず、`editing` の間は使う人が決めた大きさに戻ります
- ウィジェットの大きさは、使う人が決めたとおりになります。チャートと `BarList` には [`height="fill"`](../charts.md#as-high-as-its-place) を付けてください

### `Dashboard` から移す {#from-a-dashboard}

[`Dashboard`](#arranging-the-widgets) で保存した幅と高さは列と行の数ですが、`WidgetDashboard` ではドットの数です。次のように書きかえると、並び順は変わらず、1列の幅が15になります。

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

`widget` には `widgets` に書いた名前を渡します。この例では、前の `id` と同じ名前にしています。

### 小さくすると中身が減る {#a-small-widget-shows-less}

ウィジェットを小さくすると、スクロールしなくて済むように、中に見せるものが減ります。

- `Stat` は `hint` と `change` を消し、次に数字を小さくして、最後は 1 行になります
- `height="fill"` のチャートは凡例を消し、次に軸の数を消します。`BarList` は入る行だけを出します
- 自分の部品も、CSS に `@container najimu-widget (max-height: 6em)` と書けば同じことができます

減らせるものが無くなると、それ以上は小さくなりません。

### 列の数ではなくドットの間隔を決める {#dots-instead-of-columns}

列の数は決まっていません。`editing` の間はドットが出て、ウィジェットの縁はどの辺もドットに合います。ウィジェットは 16 px ずつ動き、隣とは 8 px 以上空きます。ダッシュボードの幅が広いほど、ドットは増えます。
位置と大きさは、この間隔を 1 として数えます。`cells={{ width: 160, height: 140 }}` のように間隔を広げると、選べる大きさが減る代わりに、手早く並べられます。

並べたとおりに出すには幅が足りないとき、ウィジェットは読む順に並び、スマートフォンでは縦 1 列になります。このときの高さは中身に合わせて伸び、`maxSize` があればそこで止まります。変わるのは見え方だけで保存はされないので、幅が広がれば元の位置に戻ります。
`editing` の間は配置を変えずに、列の幅を狭めます。一覧を開いている間も同じで、足すウィジェットは、閉じているときと同じ右端まで置けます。小さいダッシュボードで一覧を開いている間だけ、横にスクロールします。

### 保存する {#saving-it}

`onChange` には、どのウィジェットか、列と行、大きさ、使う人が変えた題名と設定が、ただのデータで渡されます。そのまま保存し、次に `items` へ渡してください。
アプリから無くなったウィジェットは出ません。`column` と `row` が無いものは、最初に空いている所に入ります。位置はドットの間隔で数えるので、あとで `cells` を変えるときは、保存した位置も直してください。

<!-- props: WidgetDashboardProps DashboardWidget WidgetPlace WidgetCells WidgetDraw WidgetEdit -->

## ウィジェットを大きく見る {#a-widget-over-the-whole-page}

`enlargeable` を付けると、ウィジェットを画面いっぱいに見せるボタンが付きます。そのときは `children` に `isLarge` も渡されるので、グラフを高くできます。
`(item, { isLarge }) => <LineChart height={isLarge ? 480 : 200} … />` のように書きます。`description` には、何を数えたかなどの短い説明を書きます。題名の下に出ます。

## 配置を保存する {#saving-the-arrangement}

`onChange` には、全部のウィジェットが新しい順で渡されます。保存するのは id、幅、高さだけにします。題名はアプリの側のものです。言語によって変わり、
アプリの更新でウィジェットが無くなることもあります。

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

## 読み込み中と失敗 {#a-widget-that-waits-or-fails}

データはウィジェットごとに読み込みます。待っている間は `Skeleton` を、失敗したら `LoadError` を中に置きます。`LoadError` の `onRetry` でやり直せます。こうすると、遅い数が 1 つあってもほかのウィジェットは待たされません。
[知らせる](./feedback.md#waiting)を見てください。

## 画面全体の期間（TimeRangePicker） {#the-time-that-all-of-it-shows}

`TimeRangePicker` で、ダッシュボード全体が表す期間を選びます。今までの一定時間か、ある時刻から別の時刻までです。`RefreshButton` は、押したときか決まった間隔で
数を取り直します。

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

`TimeRange` は選ばれた形のまま保存します。ページのアドレスに入れるときも同じです。「過去 1 時間」は、明日開いても過去 1 時間になります。`timeRangeOf` で
始まりと終わりが求まるので、チャートとサーバーに渡します。時刻はタイムゾーンの無い、壁の時計が示すとおりのものです。見る人がいろいろな場所にいるときは、
両方に `timeZone` を渡します。

`loading` の間、`RefreshButton` は次の更新をしません。遅いサーバーに二重に問い合わせることがなくなります。誰もページを見ていない間も休みます。
レポートのように日の単位で選ぶときは、[`DateRangePicker`](./dates.md#periods-with-one-press) を使います。

<!-- props: TimeRangePicker RefreshButton -->

## ログと、その検索（LogView、QueryField） {#logs-and-a-search-for-them}

`LogView` はサービスが書いた行を見せ、`QueryField` はそれを絞り込みます。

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

検索をするのはアプリです。`QueryField` は渡されたキーと値を候補に出し、Enter で `onSubmit` を呼ぶだけです。`parseQuery` で文字を項目に分けると、
`key`、`operator`、`value` と、前に `-` が付いたかどうかの `not` になります。書かれた文字を、そのままデータベースのクエリに入れないでください。

`fields` には、その行についてほかにわかっていることを入れます。行を開くと出ます。`onFind` を渡すと、同じ値を探すボタンがそれぞれに付きます。
`follow` を付けると、読む人がスクロールして離れるまで一番新しい行を見せ続けます。全部の行がページにあるので、ブラウザーの検索で見つかります。
その分、出すのは多くても数千行にして、期間を短くして探してもらいます。

<!-- props: LogView QueryField LogLine QueryKey -->

<!-- props: QueryTerm -->

## 1 つのリクエストの中身（TraceView） {#the-parts-of-one-request}

`TraceView` は、リクエストの中の処理と、それぞれにかかった時間を見せます。ほかの処理を待たせている長いものが目に入ります。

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

`start` と `duration` はミリ秒です。`start` はどこから数えてもよく、エポックからの値でも構いません。一番早いものが軸の 0 になります。
`parent` の処理がまだ届いていないものは一番上の段に出るので、途中のトレースも読めます。たくさんのリクエストを合計して見るときは
[`FlameGraph`](../charts.md#where-the-time-went) を使います。

<!-- props: TraceView TraceSpan -->

## 起きている問題と、目標（AlertList、ServiceGoal） {#what-is-wrong-and-the-goal}

`AlertList` は、起きている問題を、対応が要るものから順に並べます。`ServiceGoal` は、サービスが目標（SLO）をどれくらい守れているかと、
目標を割るまでにあとどれだけ失敗してよいかを見せます。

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

状態は `firing`（発生中）、`pending`（様子見）、`silenced`（通知を止めている）、`resolved`（解決済み）の 4 つです。新しいアラートが来ても、一覧からの
お知らせはありません。知らせるには [`toast`](./feedback.md) を使います。

`target` と `actual` はパーセントではなく割合です。99.9% は `0.999` と書きます。数は切り上げないので、99.89% が、守れた 99.9% のように見えることはありません。

<!-- props: AlertList ServiceGoal AlertItem -->

## 写して使えるページ {#a-whole-page-to-copy}

Najimu のカタログの「Examples / Shop overview」に、出来上がったページがあります。上に期間、その下に 8 つのウィジェットがあり、足す、元に戻す、最初に戻す操作もできます。
ソースは `apps/catalog/stories/screens/shop` にあります。

<!-- translated from: e034ae788f9f -->
