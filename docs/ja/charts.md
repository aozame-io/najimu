# チャート

`@najimu/charts` は数を Najimu の見た目で描きます。あるのは、棒グラフ（並べる形と積み上げる形）、折れ線グラフ、ドーナツグラフ、
ランキング、散布図、監視用の時系列グラフ、ヒートマップ、スパークラインです。Najimu とは別のパッケージなので、チャートを使わないアプリには何も入りません。
チャートを 1 つのページに並べ、使う人が配置を変えられるようにするには、[ダッシュボード](./components/dashboards.md)を見てください。

```sh
bun add @najimu/charts @najimu/core
```

`@najimu/ui` は無くても使えます。その場合は、`@najimu/core/react` の `UiProvider` でアプリを包みます。`@najimu/ui` を使うアプリには、もうあります。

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

Preact では `@najimu/charts/preact` から、hono/jsx では `@najimu/charts/hono` から読み込みます。チャートは言語とテーマを、アプリの
[`UiProvider`](./install.md) から読みます。

- **小さい。** 下にチャートのライブラリは無く、canvas も使いません。描く領域は HTML と CSS で、SVG は線と輪と点にだけ使います。
- **HTML だけで出来上がる。** ブラウザーで何も測りません。サーバーがチャートを丸ごと書き、チャートは置かれた場所の幅に合わせて伸び縮みします。
  ポインターを重ねたときの数は CSS で出すので、レポートのような HTML だけのページでも、スクリプトなしで出ます。指でタップしたときも同じです。
  散布図と `TimeSeriesChart` の数を出すときだけ、ページのスクリプトが要ります。
- **見えなくても読める。** どのチャートの数も、表か一覧の文字として入っています。系列の名前は凡例に出ます。

## データ {#data}

`BarChart` と `LineChart` は同じ形のデータを受け取ります。横軸の場所ごとにオブジェクトを 1 つ、順に並べます。`x` は場所の名前が入るキーで、
`series` の項目はそれぞれ、数の並び 1 本のキーを指します。ある系列の数が無い行や `null` の行では、棒は描かれず、線はそこで切れます。
無い数を作って埋めることはしません。

どちらも次の props を受け取ります。

<!-- props: ChartProps -->

`series` の項目は次のとおりです。

<!-- props: ChartSeries -->

### 数に添える短い言葉 {#a-few-words-about-a-number}

同じ 75% でも、4 件のうちと 400 件のうちでは意味が違います。`note` には、系列のそれぞれの数に添える短い言葉のキーを渡します。
言葉は、ポインターを重ねたときと表で、数の後ろに出ます。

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

### 1 本だけ色を変える {#a-bar-of-another-color}

系列の `rowColor` には、棒ごとの色が入っているキーを渡します。終わった期間を灰色にしたり、目立たせたい 1 本だけ色を変えたりできます。`rowColors` には
色の意味を書きます。凡例と、数の横と、表に出ます。使わないときは、名前か `note` で意味を伝えてください。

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

### 押してくわしく見る {#more-of-one-place}

`onOpen` を渡すと、横軸のそれぞれの場所を押せるようになり、その行が渡されます。くわしい内容のページや `Dialog` を開くときに使います。<kbd>Tab</kbd> キーで
止まるのはグラフ全体で 1 か所だけで、そこから矢印キーで移ります。`DonutChart` にも同じものがあり、押した部分が渡されます。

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

### 数が届くまで {#numbers-that-are-on-their-way}

数を取ってきている間は、チャートに `loading` を渡します。まだ行が無いときは、チャートが入る場所に同じ高さで言葉が出ます。数が届いても周りは
動きません。すでに出ている行はそのまま残り、言葉はその下に出ます。取ってこられなかったときは、`error` にその文を渡します。`onRetry` を渡すと、
やり直すボタンが出ます。見せるものが無いときの表示は `empty` に渡します。

この下の `DonutChart`、`BarList`、`ScatterChart`、`Heatmap` にも、同じ 4 つを渡せます。`Sparkline` にはありません。横に添える言葉のほうで伝えてください。

## 棒 {#bars}

`BarChart` は量を比べます。系列が 2 つ以上あれば、グループごとに横に並びます。上の props のほかに `stacked` を受け取ります。

### 積み上げ棒 {#stacked-bars}

`stacked` を付けると、行の系列が 1 本の棒の部分になります。棒の高さは系列の合計で、0 より小さい数は 0 の線から下へ伸びます。
注文をどこから来たかで分けるときのように、合計に意味があるときに使います。

`stacked="share"` にすると、どの棒も同じ高さになり、全体に占める割合で分かれます。数と割合は、どちらもマウスを乗せたときと表に出ます。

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

### 棒に重ねる線 {#a-line-over-the-bars}

`shape: 'line'` を付けた系列は、棒の上に線で描きます。直近の数日の平均や、計画の数に使います。値の軸は棒と同じなので、棒と同じ種類の数を渡します。
`stacked` のとき、線は積み上げに入りません。平均はグラフでは計算しないので、行のデータに入れてください。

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

## 折れ線 {#lines}

`LineChart` は数が順番（多くは時間）に沿ってどう変わるかを見せます。ポインターのある場所について、すべての系列の数が出ます。
上の props のほかに `area` を受け取ります。`area` は 0 まで薄く塗るもので、系列が 1 つのときに向いています。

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

訪問数とパーセントの率のように大きさの違う 2 つの量は、2 つのチャートに分けます。値の軸はわざと 1 本にしています。2 本にすると、
線がどこで交わるかは軸の取り方で決まり、数については何も表しません。

## 監視する数 {#numbers-that-are-watched}

`TimeSeriesChart` は、応答時間、リクエスト数、CPU の使用率など、ダッシュボードで見張る数のためのチャートです。描く領域は 1 つの期間で、
行はその中のどの時刻にあってもかまいません。`LineChart` は行ごとに 1 つの場所を取り、下に名前を書きます。レポートの日や月には、そちらを使います。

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

- **その時刻の数**は、ポインターを載せるか矢印キーを押すと出ます。指では、描く領域をなぞって読めます。
- **凡例の名前を押す**と系列が隠れ、値の軸も合わせて変わります。`stats` を渡すと、最新、最小、平均、最大の数が名前の横に出ます。
- **ドラッグすると期間を選べて**、`onZoom` が両端を渡します。その期間のデータを読み込み、`from` と `to` に渡してください。キーボードでは
  <kbd>Shift</kbd> と矢印キーで選び、<kbd>Enter</kbd> で拡大します。ドラッグできない人もいて、指では拡大できません。
  ページには期間を選ぶ部品も置いてください。
- **`group` が同じチャート**は、ポインターのある時刻を一緒に示します。1 つのチャートで見つけた山を、ほかのチャートでも確かめられます。
- **`shape`** で、線、下を塗った線、棒を選びます。`stacked` は系列を積み上げ、`log` は値の軸を対数にします。

行が多くても動きます。およそ 2,000 行を超えると、画面で見分けられる分だけを描きます。細かく区切った時間ごとの最小と最大は必ず残すので、
1 行だけの山も消えません。表には 120 行までは全部の行が入り、それより多いと系列ごとの最新、最小、平均、最大が入ります。

時刻の書き方は[日付と時刻](#days-and-times)と同じで、タイムゾーンは付けません。ここでは秒も書けます。

<!-- props: TimeSeriesChartProps TimeSeries TimeEvent -->

### 1 つの数と段階 {#one-number-and-its-levels}

`Gauge` は、下限と上限の間にある 1 つの数を見せます。`levels` には、どの数から良い、高い、高すぎるのかを渡します。外側の細い弧が段階を表し、
段階の名前が数の下に出るので、色だけに頼りません。数が無いときは `null` を渡すと、横線が出ます。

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

### 大きさごとの個数 {#how-often-each-size-comes}

平均だけでは、ほとんどの応答が速くて少しだけとても遅いことが隠れます。`Histogram` は、大きさごとにいくつあるかを数えます。数を全部 `values` で渡すか、
サーバーがもう数えているなら `bins` で渡してください。区切りの幅はそろっていなくてもかまいません。棒の幅はどれも同じになります。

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

`bins` から求めるパーセンタイルは、区切りの中に数が均等に散らばっているとみなした値です。区切りが細かいほど正確になります。

<!-- props: HistogramProps HistogramBin -->

### 種類ごとの散らばり {#how-several-kinds-are-spread}

`BoxPlot` は、いくつかの種類の数がどう散らばっているかを比べます。種類ごとに数を全部渡せば、残りはチャートが求めます。箱には真ん中の半分の数が入り、
中の太い線が中央値です。中央値は行の端にも数で出ます。細い線は、箱の長さの 1.5 倍までにある数に届きます。それより遠い数は、1 つずつ点で出ます。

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

数が 5 つより少ない種類には、箱を描きません。わかっている以上のことを言ってしまうためで、数を 1 つずつ点で出します。ある種類の数がほかよりずっと小さいときは、
`log` を付けるとどちらも読めます。

<!-- props: BoxPlotProps BoxPlotRow -->

### いつどの状態だったか {#which-state-it-was-in}

`StateTimeline` は、いくつかのものがいつどの状態だったかを見せます。`to` の無い期間は、次の期間が始まるまで続きます。期間の無い所は何もわからない時間で、
斜線になります。時刻はほかのチャートと同じく、[壁の時計が示すとおり](#days-and-times)に書きます。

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

1 分ごとに確認しているなら、結果を全部渡してください。同じ結果が続くと 1 つの期間になります。`share` は、わかっている時間だけで割合を出します。

<!-- props: StateTimelineProps StateRow StateSpan TimelineState -->

### たくさんのホストを一度に {#many-hosts-at-once}

`HostMap` は、たくさんの同じ種類のものを 1 つずつ小さなマスで見せます。ほかと違う少数を見つけるためのもので、名前と数はポインターを載せると出ます。
悪い段階ほど色が濃くなるので、赤と緑の区別がつきにくい人にも目立ちます。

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

### どのサービスがどれを呼ぶか {#which-service-calls-which}

`ServiceMap` は、呼び出す側から呼び出される側へ、サービスを左から右に並べます。置き場所は自動で決まります。`tone` を付けると、項目や線に色が付きます。色だけでは伝わらないので、
何を表すかは `note` に書いてください。呼び出しが一周して戻るときの線は、下を通ります。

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

図が置き場所より広いときはスクロールできます。サービスが数百個あるなら、注目するサービスの周りだけを渡してください。

<!-- props: ServiceMapProps ServiceNode ServiceLink -->

### 時間を使った所 {#where-the-time-went}

`FlameGraph` は、プログラムやリクエストがどこで時間を使ったかを見せます。関数はそれぞれ `value` に合った幅になり、呼び出した関数の下に並びます。`value` には、呼び出した先の時間も
含めてください。押すと拡大し、上の関数を押すと戻ります。キーボードでは矢印キーで移り、<kbd>Enter</kbd> で拡大、<kbd>Esc</kbd> で戻ります。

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

何か所からも呼ばれる関数を探すときは、検索欄の文字を `highlight` に渡してください。幅が全体の 1000 分の 1 に満たないものは、拡大するまで描きません。

<!-- props: FlameGraphProps FlameFrame -->

### 始まり、終わり、最高、最低 {#start-end-highest-and-lowest}

`Candlestick` は、期間ごとに数がどこから始まってどこで終わり、どこまで動いたかを見せます。上がったときは箱の中が空になります。上がったときの色は、緑の国もあれば赤の国もあります。
`rising` と `falling` で色を選べます。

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

## 目標と前の期間 {#a-goal-and-the-period-before}

数は、比べる相手が無いとほとんど何も伝えません。`marks` は、棒グラフと折れ線グラフの大事な数の位置に、名前の付いた線を横に引きます。
値の軸はこの線まで伸びるので、まだ遠い目標も見えます。ただし、自分で指定した `min` か `max` の外にある線は引かず、スクリーンリーダーにだけ伝えます。
`dashed` は系列の線を破線にします。先週の数や予測のように、今測ったものではない数に使います。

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

### その日に起きたこと {#what-happened-on-a-day}

`events` は、棒グラフと折れ線グラフの行に、リリースや新しい料金のような出来事を示します。`at` には、その行の `x` の値を書きます。その位置に縦の線を棒の後ろに引き、
名前をグラフの上に書きます。場所が足りない名前は途中で切るか、三角の印だけを残します。名前の全体は、触れたときの数と一緒に出て、表にもあります。
`data` に無い行の出来事は出しません。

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

## 全体の内訳 {#parts-of-a-whole}

`DonutChart` は全体の内訳を輪で見せ、横にそれぞれの数と割合を書きます。合計に意味があり、部分が少ないときに使います。6 つくらいを超えたら、
小さいものを「その他」にまとめるか、`BarList` を使います。角度より長さのほうが比べやすいためです。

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

### 大きさで見る内訳 {#parts-by-their-size}

`Treemap` は、フォルダごとのディスク使用量のように、大きさの差が大きい何十個もの内訳に向いています。それぞれが数に合った大きさの面になり、`group` が同じものは隣り合って
同じ色になります。ほとんど同じ 2 つを比べるなら、[`BarList`](#a-ranking) のほうが向いています。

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

言葉が入らない小さな面は、ホバーで読めます。スクリーンリーダーは全部を読みます。

<!-- props: TreemapProps TreemapItem -->

### 段階ごとの減り方 {#from-step-to-step}

`Funnel` は、段階ごとにどれだけ先へ進んだかを見せます。段階と段階の間には、前の段階から進んだ割合が出ます。うまくいっていない所を探すなら、まずここを見てください。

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

### 何が増えて何が減ったか {#what-made-it-more-or-less}

`Waterfall` は、ある数が別の数になるまでに、何が増えて何が減ったかを見せます。どの棒も、前の棒が終わった所から始まります。最後の棒の数は `start` と `changes` から
求めるので、増減と食い違うことはありません。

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

大きい数に対して増減が小さいと、そのままでは見えません。そのときは棒が 0 から始まらず、最初と最後の棒は切れている端がぼやけます。この 2 本の長さは比べないでください。
`min={0}` を渡すと、いつも 0 から始まります。増えるのが良いこととは限らないので、色は `rising` と `falling` で変えられます。増減には必ずプラスかマイナスが付きます。

<!-- props: WaterfallProps WaterfallChange -->

### どこからどこへ {#from-where-to-where}

`Sankey` は、何段階かにわたって、どこからどこへどれだけ進んだかを見せます。同じ名前は必ず同じ項目になり、段は `flows` から決まります。流れは先へ進むだけで、元の所へ戻るものがあると
エラーになります。呼び出しのように一周することがあるなら、[`ServiceMap`](#which-service-calls-which) を使ってください。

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

## ランキング {#a-ranking}

`BarList` は名前と数の一覧で、それぞれの下に棒が付きます。訪問の多いページや、売り上げの多い商品に使います。長い名前も収まり、名前を `Link` にもできます。
渡した順に表示するので、先に並べ替えておきます。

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

`note` には、名前の後ろに添える短い言葉（「40 件のうち」など）や `Badge` を渡せます。数が無いものは `value` を `null` にすると、「–」と出ます。

<!-- props: BarListProps BarListItem -->

## 点 {#points}

`ScatterChart` は、2 つの数がどう関わるかを見せる散布図です。プルリクエストの大きさとマージまでの時間のように、1 つのものを 1 つの点で表します。
100〜1,000 個の点で、全体の形と、そこから離れた点を見るためのものです。`x` と `y` には、それぞれ数のキーと、何の数かを書きます。`name` は点の名前のキーです。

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

- `group` を渡すと、点の種類ごとに系列が分かれ、色が付きます。色だけに頼らずに見分けられるように、塗った点と輪が系列ごとに交互になります。
  系列ごとに決めるときは `shape` を使います。
- `highlight` は一部の点を大きくし、その点が何なのかを凡例と表に書きます。
- `log` は軸を対数にします。同じ距離が、同じ差ではなく同じ倍率を表します。大きさや時間のように、とても小さい数からとても大きい数まであるときに使います。
  線は 10 の累乗に引き、軸が短いときはその 2 倍と 5 倍にも引きます。0 以下の数は対数の軸に置けないので、その行は表にだけ出ます。
- 棒や折れ線の軸と違い、ここの軸は 0 を含むとは限りません。含めるには `min: 0` を渡します。

ポインターを点に近づけると、名前と数が出ます。クリックするとその点が選ばれ、指でタップするといちばん近い点が選ばれるので、点にぴったり触れる必要はありません。
キーボードでは、左右の矢印だけでも（`x` の順）、上下の矢印だけでも（`y` の順）、すべての点に行けます。<kbd>Esc</kbd> で選択を外します。
どれが選ばれたかは `onSelect` が、行の `id` の値で知らせます。`selected` を渡すと、選ぶ点をアプリが決められます。プルリクエストのページのように、
押して何かを開くときは `onOpen` を渡します。クリック、タップ、<kbd>Enter</kbd> で、点を選ぶ代わりに開きます。矢印キーで通っただけでは開きません。
これらにはページのスクリプトが要ります。スクリプトが無くても、点と表は出ます。

### 日付と時刻 {#days-and-times}

`time: true` を渡すと、`x` は日付（`2026-12-22`）か時刻（`2026-12-22T09:30`）の軸になります。軸は線の所で始まって線の所で終わり、線は
きりのよい所に引きます。ちょうどの時刻、0 時、月曜日、月や年の最初の日です。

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

時刻は、[`Schedule`](./components/dates.md) と同じく、壁の時計が示すとおりに、タイムゾーンなしで書きます。読む人の時刻に直してから渡してください。
多くの API が返す `2026-12-22T09:30:00Z` のように、タイムゾーンの付いた時刻を渡すとエラーになります。点が間違った時刻に出ないようにするためです。
次のように書くと、東京の時刻の `2026-12-22T18:30:00` になります。

```ts nocheck
const ended = new Date(at).toLocaleString('sv-SE', { timeZone: 'Asia/Tokyo' }).replace(' ', 'T');
```

時刻が `null` か空の行は、点が出ず、表にだけ出ます。

<!-- props: ScatterChartProps ScatterAxis ScatterTimeAxis ScatterSeries ScatterHighlight -->

## 2 つの軸を色で見せる {#two-things-by-color}

`Heatmap` は、注文の曜日と時刻のように、2 つのことが重なる所の数を見せます。数が大きいほど色が濃くなり、濃さは 5 段階です。傾向を見るためのもので、
正確な数はポインターを重ねると出ます。表にもあります。`null` のマスは破線になります。数えていないことを表し、0 とは違います。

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

## スパークライン {#sparkline}

`Sparkline` は数の並びの形を、単語 1 つほどの大きさで見せます。[`Stat`](./components/data.md) や表のセルで、今の数の横に置きます。
軸も、ポインターを重ねたときの表示もありません。いちばん小さい値からいちばん大きい値までを使って描くので、分かるのは向きで、大きさは分かりません。
何を表すかは `label` に書きます。スクリーンリーダーに届くのはこれだけです。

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

## 値の軸 {#the-value-axis}

軸は線で始まって線で終わり、線の間隔は 10 の累乗の 1 倍・2 倍・5 倍のどれかです（0、200、400、600）。軸には 0 が入るので、棒の高さを比べられます。
`min` と `max` は軸の端を動かします。0 から遠い数の折れ線や、100% まで見せたい割合に使います。

`format` は数の書き方を決めます。`Intl.NumberFormat` のオプションを渡すと、チャートが `UiProvider` の言語に合わせて書きます。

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

軸の数は 1 万から短く書きます（`$15K`）。ポインターを重ねたときと表では省かずに書きます。行が多いと、軸の下の名前は一部だけになり、
狭い場所ではさらに減ります。

## 置いた所の高さに合わせる {#as-high-as-its-place}

チャートの幅は置いた所に合い、高さは `height` のピクセル数になります。`height="fill"` にすると高さも置いた所に合い、その高さが変わるとチャートも伸び縮みします。
使う人が[大きさを変えるウィジェット](./components/dashboards.md#a-dashboard-that-people-make-themselves)の中や、背の高いものの隣で使います。

- 置く所に、決まった高さが要ります。無いと、合わせる高さがありません
- `LineChart`、`BarChart`、`TimeSeriesChart`、`ScatterChart`、`Histogram`、`CandlestickChart`、`Treemap`、`DonutChart`、`BarList` で使えます
- 低いチャートでは、`table={false}` を付けると表へのリンクの分だけ広く使えます。スクリーンリーダーには表が残ります

## 色 {#colors}

色が 1 つだけのチャートは、アプリの主な色（`UiProvider` の `accent`）になります。系列が 1 つのもの、`BarList`、`Sparkline`、`Heatmap`、地図の濃淡です。
系列がいくつかあるときは、`accent` が何色でも 8 つのチャートの色が順に付きます。1 つ目の系列が 1、2 つ目が 2 です。この順は、色の見え方が違う人にも隣どうしを見分けられるように
選んであります。どの色もライトとダークのそれぞれの面の上で十分にはっきり見えます（3:1）。9 つ目の系列は 1 つ目の色に戻るので、
その前に小さい系列を「その他」にまとめます。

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

系列の色は指定すれば変わりません。`color: 3` は 3 つ目のチャートの色です。CSS の色も使え、`{ light, dark }` の形でも渡せます。
フィルターで系列が減ることがあるなら色を指定して、残った系列の色が変わらないようにします。色をどこでも同じように変えるには、
`UiProvider` に `chartColors` を同じ順で渡します。`'accent'` はアプリの主な色です。

```tsx nocheck
<UiProvider tokens={{ accent: '#0f7b4d', chartColors: ['accent', '#d9541e'] }}>…</UiProvider>
```

書かなかった色は元のままです。自分で選ぶときは、隣どうしを見分けられるかを確かめてください。1 つ目を主な色に替えると、2 つ目の色と近くなることがあります。

ここでの赤と緑は、悪いと良いを表しません。ほかと同じ、ただの 2 つの系列です。

## チャートが見えなくても {#without-seeing-the-chart}

- 棒グラフ、折れ線グラフ、箱ひげ図、ヒートマップの下には「データの表」があり、開くと数が表で出ます。スクリーンリーダーが読むのはこの表で、描く領域はスクリーンリーダーから隠してあります。
  `table={false}` はこのリンクを消し、スクリーンリーダー向けの表は残します。
- `label` はチャートの名前で、表のキャプションにもなります。`xLabel` は表の最初の列の見出しです。
- `DonutChart`、`BarList`、`Treemap`、`Funnel`、`Waterfall`、`Sankey`、`HostMap`、`ServiceMap` はスクリーンリーダーに一覧として伝わります。数はすべて文字で書いてあります。`Gauge` はメーター、`FlameGraph` はツリーとして伝わります。
- 散布図の点は一覧にもなっていて、矢印キーで次の点へ進めます。すべての点は表にあります。
- `TimeSeriesChart` は時間に沿って動かすスライダーで、その時刻の数を読み上げます。`events` の内容は表の前に読み上げられます。
- `marks` の名前と数は、表の前に読み上げられます。棒グラフと折れ線グラフの `events` も同じです。こちらは表の中でも、行の名前の後ろに入ります。
- ポインターを重ねたときの数は表と同じです。<kbd>Esc</kbd> を押すと、ポインターを動かさなくても消えます。
- 指でタップしても、その場所の数が出ます。そのために、チャートはタップやクリックでフォーカスを受け取ります。<kbd>Tab</kbd> キーでは止まりません。
- スパークラインは 1 枚の絵です。何を表すかは `label` が伝えます。

## スタイル {#styles}

バンドラーがアプリをビルドするなら、Najimu の部品と同じく、スタイルはチャートと一緒に入ります。次の 2 つの場合は 1 行が要ります。

- CSS を扱うバンドラーを通さずに hono/jsx がサーバーで描くページでは、`UiProvider` の中に `<ChartStyles />` を 1 回置きます。
  厳しい Content-Security-Policy のための `nonce` を受け取ります。
- ビルドをまったくしないページでは `@najimu/core/styles.css` のあとに `@najimu/charts/styles.css` をリンクします。

<!-- props: ChartStylesProps -->

### 使うチャートのスタイルだけを読む {#only-the-styles-of-some-charts}

`styles.css` には、すべてのチャートのスタイルが入っています。1 つの HTML ファイルのレポートのように、CSS をページの中に持つ場合は、
そのページにあるチャートの分だけを読めます。ファイルはチャートごとにあり、名前は部品の名前の最初の文字を小文字にしたものです。
`BarChart` は `@najimu/charts/styles/barChart.css`、`TimeSeriesChart` は `@najimu/charts/styles/timeSeriesChart.css` です。

```ts file=src/reportStyles.ts
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const files = ['core/styles.css', 'charts/styles/barChart.css', 'charts/styles/barList.css'];
const css = await Promise.all(
  files.map((file) => readFile(fileURLToPath(import.meta.resolve(`@najimu/${file}`)), 'utf8')),
);
export const style = `<style>${css.join('\n')}</style>`;
```

- **1 つのファイルで、そのチャートに足ります。** 凡例、表、チャートの色のように、ほかのチャートと共通のスタイルも入っています。
- **いくつ並べても、順番は自由です。** 共通のスタイルは重なって入りますが、チャートの見た目は変わらず、圧縮すれば重なりのほとんどは消えます。
  1 つのページに多くの種類のチャートを置くなら、`styles.css` のほうが小さいこともあります。大きさを比べてください。
- `@najimu/core/styles.css` も 1 回入れます。どのチャートも使う `--najimu-` の変数が入っています。
- **バンドラーでビルドするアプリでは使いません。** チャートが自分のスタイルを持ってくるので、同じスタイルが 2 回入ります。

## 紙に印刷するとき {#on-paper}

ブラウザーが背景を印刷しない設定でも、棒、色、凡例の印は紙に出ます。グラフは 2 ページに分かれません。
閉じた表を開くリンクは紙に出ません。表の数も印刷するときは、表を開いておきます。

## ここに無いもの {#what-is-not-here}

値の軸が 2 本あるチャートはありません。それにはチャートのライブラリを使い、上のチャートの色を渡してください。
世界地図は [`@najimu/maps`](./maps.md) にあります。

<!-- translated from: 8fa83e3b25fa -->
