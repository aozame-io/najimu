# 版を上げる

新しい版にするとき、アプリで直すところと、増えたものをまとめています。ここに無い版では、直すところはありません。

## 0.2.0 {#new-in-020}

この版は、アルファ版として出ています。`bun add @najimu/ui@alpha` で入ります。`@alpha` を付けなければ、今までどおり 0.1.4 が入ります。
版がそろうように、アプリで使う `@najimu` のパッケージ全部に `@alpha` を付けてください。

この版では、props をより安全にし、フォームの部品の props を HTML と同じ名前にそろえました。直すところのほとんどは TypeScript が教えてくれます。
教えられないものには **エラーなし** と書いています。

### 書き直す props {#props-to-rewrite}

| 前                                                                                                       | 後                                                                 | 理由                                                                                 |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `<SegmentedControl selected={x} onSelect={f}>`                                                           | `<SegmentedControl value={x} onChange={f}>`                        | フォームで送るものは HTML と同じ名前にする                                           |
| `<ListBox selected={x} onSelect={f}>`                                                                    | `<ListBox value={x} onChange={f}>`                                 | 同上                                                                                 |
| `<Switch onChange={(e) => f(e.currentTarget.checked)}>`                                                  | `<Switch onChange={f}>`                                            | `Choice` と同じく `true` か `false` が来る                                           |
| `<TimeSelect onChange={(e) => f(e.currentTarget.value)}>`                                                | `<TimeSelect onChange={f}>`                                        | `TimeField` と同じく時刻か `undefined` が来る                                        |
| `<TimeSelect ref={r}>`                                                                                   | `id` を付ける                                                      | 値を自分で持ち、リセットにも応える部品になり、ブラウザーの一覧そのものではなくなった |
| `<TextField type="checkbox">`、`radio`、`range`、`color`、`submit`、`button`、`reset`、`image`、`hidden` | `Choice`、`Slider`、`ColorPicker`、`Button`。`hidden` は `<input>` | 文字の欄の見た目になるだけで、使い道が無かった                                       |

### 書けなくなった props {#props-that-can-no-longer-be-written}

データを `{...settings}` と広げたときのように、型を通らずに渡っても効きません。

| 前                                                                                                     | 後                                                                                    | 理由                                                                                |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `dangerouslySetInnerHTML`、`innerHTML`、`outerHTML`、`srcDoc`                                          | `children` を書く。使う人の文章には `Markdown`、HTML のページには `<Frame html={…}>`  | 文字の中のスクリプトが、アプリとして動いてしまう                                    |
| `href="javascript:…"`。`action` と `formAction` も同じ                                                 | `Button` の `onClick`                                                                 | 同上。リンクからはアドレスが消える                                                  |
| `onclick="…"` のような文字のハンドラー                                                                 | `onClick={f}`                                                                         | 同上                                                                                |
| `html` か自分のページへの `<Frame sandbox={['allow-scripts', 'allow-same-origin']}>`（**エラーなし**） | 信頼できるページなら `sandbox={false}`。そうでなければ `allow-same-origin` を書かない | 両方あると、中のページが sandbox を外せる。`allow-same-origin` を付けないようにした |

### 色が墨になった {#the-colors-are-ink}

**エラーなし** です。`accent` を渡していないアプリでは、主な色が藍から墨に変わります。ライトテーマではほぼ黒、ダークテーマではほぼ白です。主なボタン、リンク、選んだもの、
スイッチ、フォーカスの線、1 色のチャートと地図が変わります。灰色は少し暖かく、成功、注意、失敗の色は少し落ち着いた色になりました。系列がいくつもあるチャートの 8 色は、前のままです。

`accent` を渡しているアプリでは、その色はそのままで、灰色と状態の色だけが変わります。自分の CSS で `--najimu-accent` を目印に使っている所など、主な色だけで何かを伝えている所は、
一度見てください。墨は文字の横では目立ちません。

前の色に戻すには、`UiProvider` に前の色を渡します。新しい灰色のままでよければ、`accent` だけで足ります。

```tsx file=src/ColorsOfBefore.tsx
import { Button, UiProvider, type Tokens } from '@najimu/ui/react';

const before: Tokens = {
  accent: { light: '#5b5bd6', dark: '#8f8ff0' },
  bg: { light: '#f6f7f9', dark: '#15171b' },
  surface: { light: '#ffffff', dark: '#1c1f24' },
  surfaceHover: { light: '#f0f2f5', dark: '#2c2f35' },
  border: { light: '#e3e6ea', dark: '#3a3f48' },
  inputBorder: '#7f8691',
  text: { light: '#1d2330', dark: '#e6e8eb' },
  textMuted: { light: '#4c525b', dark: '#bbc0c8' },
  danger: { light: '#991e3b', dark: '#ff93a9' },
  success: { light: '#075d36', dark: '#7fd4a0' },
  warning: { light: '#724a00', dark: '#f2b26b' },
};

export default function ColorsOfBefore() {
  return (
    <UiProvider tokens={before}>
      <Button tone="primary">Save</Button>
    </UiProvider>
  );
}
```

### 広がった型 {#types-that-got-wider}

`ColorPickerProps` を受け取る自作の部品のように、型を読んで使うコードだけに関係します。TypeScript が教えてくれます。

- [増えたもの](#what-is-new)に並べた部品では `value` と `onChange` を省けるので、型の上でどちらも `undefined` になりえます。`Progress` の `value` と
  `max`、`ProgressCircle` と `Meter` の `max` も同じです
- `Image`、`Gallery`、`Video`、`Frame`、`AspectRatio`、小さいウィンドウの `ratio` は、数か、`'16 / 9'` のような文字です

### 動きが変わったもの {#what-behaves-in-another-way}

どれも **エラーなし** です。

- `AppLayout` の横のメニューは、何も書かなくてもしまえます。メニューのボタンが広い画面にも出ます。`nav` だけを渡した `AppLayout` には、ボタンのためのバーが出ます。
  前の見た目に戻すには `navCollapsible={false}` と書きます。スクリプトの無いページの見た目は変わりません
- `AppLayout` の横のメニューは、中身をスクロールしてもウィンドウに残り、メニューだけでスクロールします
- `navResizable` の端で、メニューを閉じられるようになりました。Home キーを押すと、180px ではなく 0 になります。アイコンだけに畳んだとき（`rail`）にも端があります。`navCollapsible={false}` なら前と同じです
- `ConfirmDialog` は、何も進んでいなければ、`busy={false}` と書いてあってもボタンを押したときに閉じます。`onConfirm` の中で、何かを待ち始める前に `busy` を
  `true` にしてください。前は、`busy` を書くだけで開いたままになりました
- `required` を付けた `RichSelect` と `TreeSelect` は、何も選ばれていないと、ほかの欄と同じようにフォームの送信を止めます
- `name` の無い `SegmentedControl` は送られません。前は、誰も付けていない名前で送られていました
- アプリが値を持たない部品は、フォームをリセットすると、はじめの値に戻ります
- `MiniWindow` は、ブラウザーの CSS だけで置き場所に付いていきます。Chrome 125、Firefox 147、Safari 26 から使えます
- `TreeSelect` の行の矢印を押すと、その行が開閉するだけになりました。前は、その行が選ばれていました

### 増えたもの {#what-is-new}

- `RichSelect`、`TreeSelect`、`ComboBox`、`MultiSelect`、`ListBox`、`Slider`、`RangeSlider`、`DateField`、`TimeField`、`DatePicker`、`DateRangePicker`、`MonthSelect`、`TimeSelect`、
  `SegmentedControl`、`ColorPicker`、`ColorGroup`、`ColorPopover` では、`value`、`defaultValue`、`onChange` のどれも省けます。`name` を付ければ、状態を持たずに
  フォームで使えます。[フォーム](./forms.md#values)を見てください
- `Dialog`、`ConfirmDialog`、`Drawer`、`CommandPalette` は `open` と `onClose` を受け取ります。このとき `id` は要りません。`ConfirmDialog` には `onCancel` もあります
- `ToolButton` にも、`Button` と同じ `opens` と `closes` が付きました
- `FormField` の `required` は、言葉を書かなくても、ページの言語で「必須」と出ます
- `value` の無い `Progress` は、進んでいることだけを見せます。`max` は省くと 1 です。`ProgressCircle` と `Meter` も同じです
- `SegmentedControl` に `disabled` が付きました
- `StageLayout` が増えました。動画や通話の横にチャットなどを並べ、シアター表示にもできます。[画像と動画](./components/media.md#a-video-with-a-chat-beside-it)を見てください
- `ChatMessages` に `compact` が付きました。動画の横の、書き込みの多いチャットのためです
- `MiniWindowHost` の小さいウィンドウは、端をドラッグして幅を変えられます。中の `Video` には、隅へ送るボタンが付きます。`useMiniWindow().dock()` でも送れます
- `SearchField` は、アプリの `onKeyDown` も呼びます。前は呼んでいませんでした
- `MenuItem` に、リンクにする `href`、`tone="danger"`、`disabled` が付きました。[メニュー](./components/overlays.md#a-list-of-actions)を見てください
- `Popover` の中身を関数で書くと、中から閉じられます
- `CommandPalette` に、サーバーで探すための `onSearch` が付きました
- トーストに `id`、`title`、`busy` を渡せます。同じ `id` の次のトーストは、その場で入れ替わります。`Notice` にも `busy` が付きました
- `DataTable` に、合計の行（列の `total`）、開く行（`details`）、隠せる列（`hideable`）が付きました。[データ](./components/data.md#totals-details-and-hidden-columns)を見てください
- `FormField` は `limit` で文字数を数え、`TextArea` は `grows` で文に合わせて伸びます。[フォーム](./forms.md#how-long-a-text-may-be)へ
- `ComboBox` と `MultiSelect` は、`onCreate` で一覧に無いものを足せます。`MultiSelect` には `max` もあります。[選ぶ部品](./components/choosing.md#words-that-are-not-in-the-list-yet)へ
- `DropZone` に `maxFileSize` と `maxFiles` が付き、`onRefuse` に理由が届きます。[ファイル](./components/text-fields.md#files)へ
- どんな一覧も絞り込める `FilterBar` と、候補の出る検索欄の `SearchBox` が入りました。[データ](./components/data.md#searching-and-filtering)へ
- 日付と時刻をまとめて選ぶ `DateTimePicker` が入りました。カレンダーは `jumps` で遠い月へ移れ、`onMonthChange` で出ている月が分かります。[日付](./components/dates.md#a-day-with-a-time)へ
- `Steps` に `description` と `error` と戻る操作が、`NavList` と `BottomNav` の項目に `count` が付きました。[ナビゲーション](./components/navigation.md#steps)へ
- `MonthSelect` は、アプリが値を消すと空になります
- Safari でも、`DateField`、`TimeField`、日付を選ぶ部品の欄を押すと、中の数字が選ばれます。前は、続けて打った数字が元の数字の間に入っていました
- Safari で `Gallery` と `Carousel` が動いている途中に続けて押しても、正しい画像で止まります
- `@najimu/chat` にビデオ通話の画面が入りました。`VideoCall`、`CallLobby`、`IncomingCall` と、カメラとマイクを扱う `useCallMedia` です。[ビデオ通話](./components/calls.md)を見てください
- 組織を管理する部品のパッケージ `@najimu/organization` が増えました。メンバー、招待、権限、チームを扱えます。[組織](./components/organizations.md)を見てください
- `@najimu/organization` に、部署と所属する人を整理する `OrgEditor` と、人、部署、役職を選ぶ欄 `OrgSelect` があります。[組織](./components/organizations.md#departments-and-their-people)を見てください
- `@najimu/charts` に、監視の画面のためのチャートが増えました。`TimeSeriesChart`、`Gauge`、`Histogram`、`StateTimeline`、`HostMap`、`ServiceMap`、`FlameGraph`、`Candlestick`、
  `Treemap`、`Funnel`、`Sankey` です。[チャート](./charts.md#numbers-that-are-watched)を見てください
- `BarChart` は `stacked="share"` で 100% の内訳を積み上げ、系列の `rowColors` で色の意味を書けます。`BarChart`、`LineChart`、`DonutChart` には、押したときの `onOpen` が付きました
- `@najimu/dashboard` に、`TimeRangePicker`、`RefreshButton`、`QueryField`、`LogView`、`TraceView`、`AlertList`、`ServiceGoal` が増えました。[ダッシュボード](./components/dashboards.md#the-time-that-all-of-it-shows)を見てください
- `Dashboard` のウィジェットは、`enlargeable` でページ全体に広げられ、`description` も書けます。`DataGrid` に `onSort` と `onAdd`、`Board` の列に `actions` と `footer`、`Schedule` の予定に
  `place` が付きました
- `@najimu/icons` に、手、電話を切る、カメラを切る、画面の共有のアイコンが増えました
- CSS をページの中に持つ使い方では、`@najimu/charts/styles/barChart.css` のように、使うチャートの CSS だけを読めます。[チャート](./charts.md#only-the-styles-of-some-charts)を見てください
- `StateTimeline`、`Treemap`、`Sankey` でも、Esc で数字の表示が消えます
- システムのハイコントラストでも、`Select` の矢印が消えなくなりました
- 写真ギャラリーとカルーセルが、急いで続けて押しても途中で止まらなくなりました
- 長いコードのあるページを画像で保存しても、固まらなくなりました
- 開いている `Dialog`、`ConfirmDialog`、`Drawer`、`FilePreview` などをアプリが画面から外しても、フォーカスは開く前の場所に戻ります。`onCancel` で外しても同じです
- `useDevice` で、ウィンドウの幅に関係なく、スマホ、タブレット、パソコンのどれで見ているかと、その OS が分かります。`deviceOf` は、フレームワークなしでも、サーバーでも使えます。
  [スマホとタブレット](./phones.md#a-phone-a-tablet-or-a-computer)を見てください
- アプリのページの一覧に、名前、検索、一番下の欄を付ける `Sidebar` が入りました。`NavList` には、見出し（`section`）、フォルダ、`collapsible`、`mark`、`actions` が
  付きました。[ナビゲーション](./components/navigation.md#a-sidebar)を見てください
- `AppLayout` に `remember` を付けると、両側の幅と開閉を覚えるので、アプリで保存のコードを書かずに済みます。`navOpen` と `onNavOpenChange` も付きました。`navNarrow="side"` を付けると、
  パソコンの狭いウィンドウでもメニューが横に残ります。[レイアウト](./components/layout.md#a-side-panel-at-the-end)を見てください
- `AppLayout` の両側の端を押しても、ページがスクロールしなくなりました

## 0.1.4 {#new-in-014}

書き直すところはありません。見た目が 1 つ変わります。1 色のグラフと地図は、テーマの `accent` の色になります。系列に `color: 1` と書くと、前の色に戻ります。

次のものが増えました。

- `UiProvider` の `tokens` に `headingSize`、`fontWeight`、`fontWeightBold`、`space`、`shadow`、`shadowSmall`、`chartColors` が増えました。[テーマ](./theming.md)を見てください
- `BarChart` は `rowColor` で 1 本ごとに色を変えられます。`BarList` は `null` と `note` を受け取り、`ScatterChart` には押したときの `onOpen` が付きました。[チャート](./charts.md)を見てください
- `EventTimeline` は、重ならない `periods` を同じ列にまとめます

<!-- translated from: 37f491e18e16 -->
