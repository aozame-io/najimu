# 版を上げる

新しい版にするとき、アプリで直すところをまとめています。ここに無い版では、直すところはありません。増えたものは[新着情報](./whats-new.md)にあります。

## 0.3.0 {#new-in-030}

アプリで使う `@najimu` のパッケージは、全部まとめて 0.3.0 に上げて、版をそろえてください。

この版では、値の形とイベントの名前を、どの部品でも同じにしました。TypeScript のアプリでは、直すところを全部 TypeScript が教えてくれます。JavaScript のアプリでは、「前」の列の名前を検索してください。

| 前                                                      | 後                                                                                       | 理由                                                                                                     |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `<ComboBox value={person} onChange={setPerson}>`        | `<ComboBox value={person?.id} onChange={(id, person) => setPerson(person)}>`             | 選ぶ部品は、`Select` や `RichSelect` と同じく、どれも id を持つようになりました。項目は 2 番目に渡ります |
| `<MultiSelect value={tags} onChange={setTags}>`         | `<MultiSelect value={tags.map(({ id }) => id)} onChange={(ids, tags) => setTags(tags)}>` | 選ぶ部品は、`Select` や `RichSelect` と同じく、どれも id を持つようになりました。項目は 2 番目に渡ります |
| `<ComboBox onSearch={find} value={person}>`             | `<ComboBox onSearch={find} value={person?.id} chosenItem={person}>`                      | 選んだものが `items` に無いことがあります。渡さないと、その項目が見つかるまで欄に id が出ます            |
| `<ListBox value={['list']} onChange={([id]) => f(id)}>` | `<ListBox value="list" onChange={f}>`                                                    | 1 つ選ぶときは id が 1 つです。`multiple` のときは、前と同じく並びです                                   |
| `<Tabs selected={x} onSelect={f}>`                      | `<Tabs value={x} onChange={f}>`                                                          | `SegmentedControl` と同じく、値を持って変えるものです                                                    |
| `<TabPanel selected={x}>`                               | `<TabPanel value={x}>`                                                                   | 同じ                                                                                                     |
| `<DocumentTabs selected={x} onSelect={f}>`              | `<DocumentTabs value={x} onChange={f}>`                                                  | 同じ                                                                                                     |
| `Disclosure`、`Menu`、`Popover` の `onToggle={f}`       | `onOpenChange={f}`                                                                       | 開いたときにも閉じたときにも呼ばれます。`onAsideOpenChange` と同じ言い方です                             |
| `CommandPalette` の `{ id, title, onRun: f }`           | `{ id, title, onClick: f }`                                                              | ボタンなので、ボタンと同じ名前にしました                                                                 |
| `toast(text, { action: { label, onPress: f } })`        | `{ label, onClick: f }`                                                                  | ボタンなので、ボタンと同じ名前にしました                                                                 |
| `SwipeActions` の `{ label, onPress: f }`               | `{ label, onClick: f }`                                                                  | ボタンなので、ボタンと同じ名前にしました                                                                 |
| `<CommentOffer onPress={f}>`                            | `<CommentOffer onClick={f}>`                                                             | ボタンなので、ボタンと同じ名前にしました                                                                 |

変わらないところもあります。`TextField` や `Select` など、ブラウザーの入力欄をそのまま使う部品の `onChange` は、これまでどおりイベントを渡します。React Hook Form の `register` がそのまま使えます。`Tree`、`DataTable`、`FileBrowser` のような一覧は、`selected` と `onSelect` のままです。

## 0.2.1 {#new-in-021}

書き直すところは 2 つです。どちらも TypeScript が教えてくれます。

- `TimeSelect` の `onFocus` と `onBlur` に渡るイベントは、`target` と `relatedTarget` だけになりました。`e.currentTarget` を読んでいるところは `e.target` にしてください
- 自分で用意した言葉では、`redo` を `@najimu/devtools` の言葉から `@najimu/ui` の言葉へ移してください。`undo` と同じ所です

動きも 1 つ変わります。こちらは**エラーが出ません**。行が 200 を超える `DataTable` は、見えている所の近くの行だけをページに置きます。詳しくは[行の多い表](./components/data.md#long-tables)にあります。

- 下のほうの行を探すテストは、その行を見つけられません。テストでは表に `wholeUpTo={Infinity}` を渡すか、その行までスクロールするか、先に絞り込んでください
- ブラウザーの検索では、ページに置いていない行が見つかりません。検索を使う画面では、列に `filter` を付けるか、`wholeUpTo` を上げてください
- `<tr>` を数えるコードや、番号で取るコードは、結果が変わります。行の位置は `aria-rowindex` で分かります（見出しが 1）
- 印刷では、これまでどおり全部の行が出ます

小さい変化も 2 つあります。これも**エラーは出ません**。

- `Popover` に関数で渡した中身は、初めて開くまでページにありません。テストでは、先にボタンを押してください
- `Popover` や、`DatePicker` など面が開く欄は、ページの中の `<iframe>` を押すと閉じます

## 0.2.0 {#new-in-020}

アプリで使う `@najimu` のパッケージは、全部まとめて 0.2.0 に上げて、版をそろえてください。0.2.0 のアルファ版を使っていたアプリでは、`@alpha` を付けずに入れ直します。
`@alpha` で入るのは、作っている途中の次の版です。0.2.0-alpha.9 から上げるときに、書き直すところはありません。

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
| `href="javascript:…"`。`action`、`formAction`、`Frame` の `src` も同じ                                 | `Button` の `onClick`                                                                 | 同上。リンクからはアドレスが消える                                                  |
| `onclick="…"` のような文字のハンドラー                                                                 | `onClick={f}`                                                                         | 同上                                                                                |
| `html` か自分のページへの `<Frame sandbox={['allow-scripts', 'allow-same-origin']}>`（**エラーなし**） | 信頼できるページなら `sandbox={false}`。そうでなければ `allow-same-origin` を書かない | 両方あると、中のページが sandbox を外せる。`allow-same-origin` を付けないようにした |

### 色が墨になった {#the-colors-are-ink}

**エラーなし** です。`accent` を渡していないアプリでは、主な色が藍から墨に変わります。ライトテーマではほぼ黒、ダークテーマではほぼ白です。主なボタン、リンク、選んだもの、
スイッチ、フォーカスの線、1 色のチャートと地図が変わります。灰色も少し変わり、成功、注意、失敗の色は少し落ち着いた色になりました。系列がいくつもあるチャートの 8 色は、前のままです。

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
      <Button emphasis="strong">Save</Button>
    </UiProvider>
  );
}
```

### ボタンの強さは `emphasis` で書く {#buttons-say-how-strong-they-are}

`tone` と `quiet` の 2 つで決めていた見た目を、分けました。`emphasis` はボタンがどれくらい目立つか、`tone` は意味だけを表します。
直す所は TypeScript が教えてくれます。3 行目だけは **エラーなし** です。

| 前                               | 後                                                          | 理由                                                          |
| -------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------- |
| `<Button tone="primary">`        | `<Button emphasis="strong">`                                | 墨のベタ塗り。いちばん押してほしいボタン                      |
| `<Button quiet>`                 | `<Button emphasis="quiet">`                                 | ポインターを乗せるまで箱がない                                |
| `<Button tone="danger">`         | そのまま。最後に消すボタンには `emphasis="strong"` も付ける | `danger` だけだと、赤いベタ塗りではなく、赤い線と文字になった |
| `ButtonTone`                     | `ButtonEmphasis`                                            | props の型の名前                                              |
| `<Notice tone="info">`           | `<Notice tone="neutral">`                                   | `Badge` と同じ名前にした                                      |
| `<ConfirmDialog tone="primary">` | `<ConfirmDialog tone="neutral">`                            | 同じ                                                          |
| `<KeyButton tone="accent">`      | `<KeyButton emphasis="strong">`                             | 入力を終えるキー                                              |
| `<KeyButton tone="strong">`      | `<KeyButton emphasis="quiet">`                              | 削除など、何かをするキー                                      |

ほかのボタンも同じように書き直します。`ButtonLink`、`IconButton`、`CopyButton`、`LocationButton`、`@najimu/ui/dom` の `button` と、`ToggleButton` の `quiet` です。
トーストは `Notice` と同じく `info` を `neutral` に、`SwipeActions` の操作は `primary` を `neutral` にします。

ほとんどは [scripts/rewriteLooks.ts](https://github.com/aozame-io/najimu/blob/main/scripts/rewriteLooks.ts) で書き直せます。このファイル 1 つをアプリに保存して、Bun で動かします。キーの分は書き直しません。

```bash
bun rewriteLooks.ts src          # says what it would do
bun rewriteLooks.ts src --write  # writes it
```

`tone="danger"` のように、人が決める行は、そのあとに一覧で出ます。

### 文字が大きくなり、ページの一覧が上まで通った {#larger-text-and-pages-up-to-the-top}

これも **エラーなし** です。

- **文字と操作する部品が大きくなりました**: 本文は 14px から 16px、小さい文字は 12px から 14px、ボタンと入力欄の高さは 28px から 36px です。高さがぎりぎりだった行は、
  余裕が要るかもしれません。前の大きさには、下のように `tokens` で戻せます
- **地の色が明るい灰色になりました**。カードは囲む線がなくなり、地の上に面だけで載ります。選んだものはうすい墨の上に載り、墨のベタ塗りは、押してほしいボタンだけです
- **`AppLayout` のページの一覧が、ウィンドウの一番上まで通りました**。バーは中身の上だけにあります。`title` はページの一覧の上に出ます。`title` のある `Sidebar` を入れたときは
  `Sidebar` の題名がそこに出て、`AppLayout` の `title` はバーに残ります。前の並びに戻す props はありません。`nav` と `title` に渡しているものは、そのまま動きます
- **ページの一覧がある `AppLayout` の `title` は、HTML に 2 つ入ります**。ページの一覧の上とバーの中にあり、使わないほうを CSS で隠しています。`getByText('Shop').first()` のように
  最初の 1 つを取る試験は、隠れているほうに当たることがあります。Playwright では、見えているほうを `getByText('Shop').filter({ visible: true })` で取ります
- **ページの一覧の端は、`navResizable` を付けなくてもドラッグできます**。動かないようにするには `navResizable={false}` を渡します
- **パソコンでは、ウィンドウを狭くしてもページの一覧が横に残ります**。480px より狭いときだけボタンの中に入ります。前のようにするには `navNarrow="drawer"` を渡します
- **`Badge` と `Tag` の `accent`** は、塗りではなく、文字を囲む墨の線になりました
- **`collapsible` を付けた `NavList` の矢印**は、名前の後ろから前に移りました

```tsx file=src/SizesOfBefore.tsx
import { Button, UiProvider } from '@najimu/ui/react';

export default function SizesOfBefore() {
  return (
    <UiProvider tokens={{ fontSize: 14, controlHeight: 28 }}>
      <Button emphasis="strong">Save</Button>
    </UiProvider>
  );
}
```

### 広がった型 {#types-that-got-wider}

`ColorPickerProps` を受け取る自作の部品のように、型を読んで使うコードだけに関係します。TypeScript が教えてくれます。

- [新着情報](./whats-new.md#forms-and-fields)に並べた部品では `value` と `onChange` を省けるので、型の上でどちらも `undefined` になりえます。`Progress` の `value` と
  `max`、`ProgressCircle` と `Meter` の `max` も同じです
- `Image`、`Gallery`、`Video`、`Frame`、`AspectRatio`、小さいウィンドウの `ratio` は、数か、`'16 / 9'` のような文字です

### 動きが変わったもの {#what-behaves-in-another-way}

どれも **エラーなし** です。

- `AppLayout` の横のメニューは、何も書かなくてもしまえます。メニューのボタンが広い画面にも出ます。`nav` だけを渡した `AppLayout` には、ボタンのためのバーが出ます。
  前の見た目に戻すには `navCollapsible={false}` と書きます。スクリプトの無いページの見た目は変わりません
- `AppLayout` の横のメニューは、中身をスクロールしてもウィンドウに残り、メニューだけでスクロールします
- `nav` と `aside` の両方がある `AppLayout` では、`aside` が `Drawer` に入る境の幅が、760px から 1056px になりました。ページを開いたときは閉じています。どちらか片方だけなら変わりません
- `navResizable` の端で、メニューを閉じられるようになりました。Home キーを押すと、180px ではなく 0 になります。アイコンだけに畳んだとき（`rail`）にも端があります。`navCollapsible={false}` なら前と同じです
- `ConfirmDialog` は、何も進んでいなければ、`busy={false}` と書いてあってもボタンを押したときに閉じます。`onConfirm` の中で、何かを待ち始める前に `busy` を
  `true` にしてください。前は、`busy` を書くだけで開いたままになりました
- `required` を付けた `RichSelect` と `TreeSelect` は、何も選ばれていないと、ほかの欄と同じようにフォームの送信を止めます
- `name` の無い `SegmentedControl` は送られません。前は、誰も付けていない名前で送られていました
- アプリが値を持たない部品は、フォームをリセットすると、はじめの値に戻ります
- `MiniWindow` は、ブラウザーの CSS だけで置き場所に付いていきます。Chrome 125、Firefox 147、Safari 26 から使えます
- `TreeSelect` の行の矢印を押すと、その行が開閉するだけになりました。前は、その行が選ばれていました
- `UiProvider` を使ったページは、上と下の端で跳ね返らずに止まります。スマホでページを下に引いて読み込み直す操作も使えなくなります。どちらも [CSS の 1 行](./theming.md#the-top-and-the-bottom-of-the-page)で元に戻せます
- React 18、Preact 10、Hono 4 と、それより古いバージョンのアプリは、エラーで止まるようになりました。Hono ではビルドのとき、React と Preact では起動したときに止まります。
  もともと対応していない版ですが、Bun では何も言われずにインストールでき、一部の部品は動いていました。使える版は[インストール](./install.md)にあります

## 0.1.4 {#new-in-014}

書き直すところはありません。見た目が 1 つ変わります。1 色のグラフと地図は、テーマの `accent` の色になります。系列に `color: 1` と書くと、前の色に戻ります。

<!-- translated from: 481b873200b8 -->
