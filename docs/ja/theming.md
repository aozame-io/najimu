# テーマ

Najimu の色、大きさ、書体は、どれも `--najimu-` で始まる CSS 変数です。変数を変えると、すべての部品が変わります。

[サンプルアプリ](./samples.md)では、7 つのテーマをアプリまるごとで試して、作った見た目のコードをコピーできます。

## ライトとダーク {#light-and-dark}

何も渡さなければ、テーマはライトです。変えるときは `UiProvider` に `dark` か `system` を渡します。`system` は端末の設定に合わせます。
紙に印刷するときは、いつもライトです。
中の部品からは `useUi` で変えられます。選んだものは `onChange` で保存します。

```tsx file=src/ThemedApp.tsx
import { SegmentedControl, UiProvider, useUi, type Theme } from '@najimu/ui/react';

const THEMES: { id: Theme; title: string }[] = [
  { id: 'light', title: 'Light' },
  { id: 'dark', title: 'Dark' },
  { id: 'system', title: 'System' },
];
const saved = THEMES.find(({ id }) => id === localStorage.getItem('theme'))?.id ?? 'system';

function ThemeSwitch() {
  const { theme, setTheme } = useUi();
  return <SegmentedControl label="Theme" items={THEMES} value={theme} onChange={setTheme} />;
}

export function ThemedApp() {
  return (
    <UiProvider theme={saved} onChange={({ theme }) => localStorage.setItem('theme', theme)}>
      <ThemeSwitch />
    </UiProvider>
  );
}
```

テーマを変えても、部品は描き直しません。CSS 変数だけが変わります。

### サーバーで描くページ {#pages-drawn-on-a-server}

`<html>` 要素にもテーマを書きます。JavaScript が動く前の最初の表示から、正しい色になります。

```tsx nocheck
<html lang="en" data-najimu-theme={theme}>
  <body>
    <UiProvider theme={theme}>{children}</UiProvider>
  </body>
</html>
```

使う人がテーマを選べるなら、選んだテーマをサーバーが知っている必要があります。たとえば `onChange` でクッキーに保存します。`system` なら
何もしなくてかまいません。

### ページの一部だけ {#a-part-of-the-page}

`UiProvider` の中にもう 1 つ `UiProvider` を置くと、渡したものだけが変わります。背景は自分で塗ってください。

```tsx file=src/DarkPart.tsx live
import { Button, Heading, Stack, Switch, UiProvider } from '@najimu/ui/react';

const box = {
  padding: 'var(--najimu-space-xl)',
  background: 'var(--najimu-bg)',
  borderRadius: 'var(--najimu-radius-m)',
};

export default function DarkPart() {
  return (
    <UiProvider theme="dark">
      <div style={box}>
        <Stack>
          <Heading level={2}>Always dark</Heading>
          <Switch defaultChecked>Notifications</Switch>
          <Stack row>
            <Button emphasis="strong">Save</Button>
            <Button>Cancel</Button>
          </Stack>
        </Stack>
      </div>
    </UiProvider>
  );
}
```

### 独自のテーマがあるページに置く {#in-a-page-with-a-theme-of-its-own}

いちばん外側の `UiProvider` は、アプリの背後のページのために、テーマと `tokens` を `<html>` 要素にも書きます。ほかの仕組みで管理しているページに Najimu の部品を少しだけ置くなら、`page={false}` を渡して止めてください。言語、言葉、テーマ、`tokens` はプロバイダーの中にだけ届き、外側は何も変わりません。

```tsx file=src/Meeting.tsx live
import { Calendar, ja, UiProvider } from '@najimu/ui/react';
import { useState } from 'react';

export default function Meeting() {
  const [day, setDay] = useState('2026-12-26');
  return (
    <UiProvider page={false} locale="ja-JP" words={{ ja }}>
      <Calendar value={day} onChange={setDay} />
    </UiProvider>
  );
}
```

`theme` を省くと、部品は周りのテーマに合わせます。ページに `data-najimu-theme` があればそのテーマ、無ければライトです。`useUi` は周りのテーマを知らないので、`useUi` でテーマを選ぶまでは `light` を返します。

### ページの上と下の端 {#the-top-and-the-bottom-of-the-page}

いちばん外側の `UiProvider` が入ったページは、上と下の端で止まります。Mac や iPhone のページのように端で跳ね返らないので、アプリの背後は見えません。横へのスワイプで前のページに戻る操作と、`<iframe>` の中から外のページへ続けてスクロールする操作は、そのまま使えます。`page={false}` を渡すと、ページの動きは変わりません。

スマホでは、ページを下に引いて読み込み直す操作も使えなくなります。アプリに必要なら、CSS で両方を元に戻せます。

```css
html {
  overscroll-behavior-y: auto;
}
```

## 自分の色を使う {#your-own-colors}

`UiProvider` に `tokens` を渡します。色、角丸、大きさ、書体を決められます。色は、両方のテーマで同じ 1 つの値か、テーマごとの値で書きます。

```tsx file=src/OwnLook.tsx live
import { Button, Stack, Switch, UiProvider, type Tokens } from '@najimu/ui/react';

const tokens: Tokens = {
  accent: { light: '#0f7b4d', dark: '#5fd39f' },
  radius: 10,
  controlHeight: 36,
};

export default function OwnLook() {
  return (
    <UiProvider tokens={tokens}>
      <Stack row>
        <Button emphasis="strong">Save</Button>
        <Button>Cancel</Button>
        <Switch defaultChecked>Notifications</Switch>
      </Stack>
    </UiProvider>
  );
}
```

- 色を 1 つ決めると、組になる色も決まります。その色の上の文字（黒と白のうち、コントラストが高いほう）、文字の後ろに敷く薄い色、
  文字として読める明るさにした `accentText` です。自分で渡せば、そちらを使います。
- `radius`、`controlHeight`、`fontSize` は px です。1 段小さいものと大きいものも合わせて変わります。
  `iconStyle` は[アイコンのスタイル](./icons.md#styles)で、`'line'`・`'solid'`・`'duotone'` から選びます。`iconCorners: 'sharp'` にするとシャープになります。`iconStroke` は線の太さです。`iconTone` は 2 トーンの塗りの濃さで、0.2 が合わないときに書きます。
- `space` は部品の間隔です。単位は px で、省くと 8 です。ほかの余白も合わせて変わります。`headingSize` はページの見出しの大きさ、
  `fontWeight` と `fontWeightBold` は本文と見出しの太さです。
- `lineHeight` はふつうの文字の行の高さです。文字の大きさの何倍かを数で書き、省くと 1.45 です。見出し、コード、長い文章の行の高さは変わりません。
- `surfaceRaised` はカード、メニュー、ダイアログ、ボタンの背景です。省くと `surface` から作ります。`buttonBorder` はボタンの枠で、省くと `text` と `surfaceRaised` から作ります。
- `shadow` はメニューやダイアログのように浮いて見えるものの影、`shadowSmall` は小さい影です。どちらにも `box-shadow` の値か `'none'` を書けます。
- `chartColors: ['accent']` と書くと、[チャート](./charts.md#colors)と地図の 1 つ目の系列が主な色になります。ほかの系列の色も、あと 7 つまで続けて書けます。
- `track` は進み具合バーの空の部分です。文字の色から作るので、`border` を濃くしても、空のバーが埋まっているようには見えません。
- 中に置いた `UiProvider` にも引き継がれ、そこで渡したトークンだけが変わります。
- トークンを変えても、中の部品は描き直しません。オブジェクトは、コンポーネントの外か state に置いてください。

スイッチやスライダーのように色だけが目印になる所では、ページの背景と 3:1 以上の差が必要です。明るい黄色はライトテーマでは足りないので、こうした
部品では少し暗くして使います。ダークテーマでは、暗い色を少し明るくします。ボタンは渡した色のままです。

トークンは `style` 属性に書き出されます。Content-Security-Policy で禁止しているときは、CSS で書いてください。

### 暗い色を渡す {#colors-that-are-dark}

アプリが一度に使う色が 1 組だけで、それが暗い色のときは、`theme="dark"` も一緒に渡してください。

```tsx file=src/Night.tsx live
import { Button, Card, Muted, Stack, UiProvider, type Tokens } from '@najimu/ui/react';

const night: Tokens = {
  surfaceRaised: '#2b251c',
  buttonBorder: '#a08c68',
  text: '#f3ead9',
  textMuted: '#cdbfa5',
  accent: '#e8b44c',
};

export default function Night() {
  return (
    <UiProvider theme="dark" tokens={night}>
      <Card>
        <Stack>
          <Muted size="s">Changed yesterday</Muted>
          <Button>Change the clock</Button>
        </Stack>
      </Card>
    </UiProvider>
  );
}
```

ライトテーマのまま暗い色を渡すと、一部しか合いません。渡していない色、文字にするアクセント色の明るさ、影は、テーマで決まります。
スクロールバーや `<select>` の一覧のようにブラウザーが描くものの明暗（`color-scheme`）も同じです。`<html>` にテーマが無いページは `color-scheme: light` になります。
サーバーで描くページと `page={false}` のページでは、[`<html>`](#pages-drawn-on-a-server) に `data-najimu-theme="dark"` を書いてください。

### CSS で書く {#in-css}

自分の CSS に変数を書くこともできます。ライトとダーク、使うなら `system` の分も書きます。自分の CSS はレイヤーに入っていないので、部品の CSS より優先されます。

```css
:root,
[data-najimu-theme] {
  --najimu-accent: #0f7b4d;
  --najimu-on-accent: #fff;
}

[data-najimu-theme='dark'] {
  --najimu-accent: #5fd39f;
  --najimu-on-accent: #0f1012;
}

@media (prefers-color-scheme: dark) {
  [data-najimu-theme='system'] {
    --najimu-accent: #5fd39f;
    --najimu-on-accent: #0f1012;
  }
}
```

`:root` に書くだけでは足りません。`UiProvider` は自分の要素にテーマを付けるので、中の部品にはその要素の値が使われるからです。CSS で書くと、組になる色は計算されません。
`--najimu-accent` の上の `--najimu-on-accent` と、`--najimu-bg` と `--najimu-surface` の上の `--najimu-accent-text`（書かなければアクセント色と同じ）が、4.5:1 以上あるかを
確かめてください。

## 変数の一覧 {#the-variables}

色の変数は次のとおりです。

- `--najimu-bg`、`--najimu-surface`、`--najimu-surface-raised`、`--najimu-surface-hover`: ページ、その上に乗る面、さらに上に重なるカードやメニュー
  （ダークでは少し明るい）、ポインターの下の行
- `--najimu-text`、`--najimu-text-muted`: 文字と、補足の文字
- `--najimu-border`: 線と箱の縁
- `--najimu-track`: 進み具合バーの空の部分のように、まだ埋まっていない所
- `--najimu-accent`、`--najimu-accent-soft`、`--najimu-on-accent`、`--najimu-accent-text`: 主な色、文字の後ろに敷く薄い色、主な色の上の文字、
  文字に使う主な色（変えなければ主な色と同じ）
- `--najimu-accent-mark`、`--najimu-on-accent-mark`: チェックボックスのように色だけが目印になる所の主な色と、その上のもの
- `--najimu-success`、`--najimu-warning`、`--najimu-danger` と、それぞれの `-soft`: 状態の色。飾りには使いません。`--najimu-on-danger` は
  `--najimu-danger` の上の文字です
- `--najimu-button-bg`、`--najimu-button-border`、`--najimu-input-bg`、`--najimu-input-border`、`--najimu-input-text`、
  `--najimu-switch-on`、`--najimu-switch-off`、`--najimu-switch-knob`: 1 種類の部品だけの色

大きさと文字の変数は次のとおりです。どちらのテーマでも同じ値です。

- `--najimu-space-2xs` から `--najimu-space-3xl`: 2、4、6、8、12、16、24、32px
- `--najimu-text-s` から `--najimu-text-2xl`: 14、16、18、26、36px
- `--najimu-line-height`: ふつうの文字の行の高さ。文字の大きさの 1.45 倍
- `--najimu-weight-normal`、`--najimu-weight-medium`、`--najimu-weight-bold`: 400、600、600
- `--najimu-radius-s`、`--najimu-radius-m`、`--najimu-radius-input`、`--najimu-radius-full`: 角丸
- `--najimu-control-s`、`--najimu-control-m`、`--najimu-control-l`、`--najimu-control-xl`: 部品の高さ。28、36、40、44px
- `--najimu-shadow-s`、`--najimu-shadow-m`: 影
- `--najimu-motion-fast`、`--najimu-motion-slow`、`--najimu-motion-loop`: 動きの長さ。システムで動きを減らす設定にしている人には、
  すべて 0 になります
- `--najimu-motion-wait`: 読み込み中の表示を出すまでに待つ長さ。0.3 秒。動きを減らす設定にしていても 0 になりません

[Najimu のカタログ](https://aozame-io.github.io/najimu/catalog/)のトークンのページで、すべての変数と値を見られます。`--najimu-base-*` は、これらの
名前の元になっている色です。予告なく変わるので、使わないでください。

自分の CSS でも同じ変数を使うと、どちらのテーマでも見た目が部品とそろいます。

## 書体 {#fonts}

何も指定しなければ、システムの書体を使います。

### Najimu の書体 {#the-typeface-of-najimu}

Najimu には専用の書体が付いています。Geist と Geist Mono からラテン文字だけを取り出したもので、2 つ合わせて 43 KB です。
アプリのどこかで 1 回読み込みます。

```ts nocheck
import '@najimu/theme/fonts.css';
```

`--najimu-font` と `--najimu-font-mono` はこの書体を最初に挙げているので、ほかに変える所はありません。日本語と中国語の文字はシステムの書体か、
自分で読み込んだ書体のままです。このファイルを読み込まないアプリにフォントは入りません。

### 自分の書体 {#your-own-fonts}

自分の書体を使うときは、読み込んでから、[トークン](#your-own-colors)の `font` と
`fontMono` に渡すか、変数を書きます。

```css
:root {
  --najimu-font: 'Inter', 'Noto Sans JP', system-ui, sans-serif;
  --najimu-font-mono: 'JetBrains Mono', ui-monospace, monospace;
}
```

アプリに出てくる文字の種類ごとに、書体を並べてください。たとえば Inter には、日本語や中国語の文字がありません。

## 動き {#motion}

部品が動くのは、何がどこから来てどこへ行ったかを見せるときだけです。

- ダイアログ、ドロワー、トーストは、出るときも消えるときも動きます。メニュー、選択肢の一覧、ポップオーバー、ツールチップは、出るときだけ動き、消えるときはすぐに消えます
- 選んだタブや `SegmentedControl` の項目の印は、次に選んだ項目へ滑って移ります
- `SortableList` の行と、残っているトーストは、新しい位置まで滑って移ります
- `Disclosure` は、対応しているブラウザーでは中身の高さまで伸び縮みします。`Progress` と `Meter` は、新しい値まで伸び縮みします

システムで動きを減らす設定にしている人には、何も動きません。すべての人に対して動きを止めるには、長さを 0 にします。

```css
:root {
  --najimu-motion-fast: 0s;
  --najimu-motion-slow: 0s;
}
```

閉じたダイアログやトーストは、消えていく 0.15 秒のあいだページに残ります。テストでは、`waitFor` などで消えるまで待ってください。
開いたものは、すぐに見えているものとして見つかります。

## 部品を 1 つだけ変える {#change-one-component}

ボタンや入力欄など、ほとんどの操作部品は `size`（`s`、`m`、`l`）と `accent` を受け取ります。リンク、タブ、進み具合のバー、メーター、カレンダーが受け取るのは
`accent` だけです。

```tsx file=src/OwnButtons.tsx live
import { Button, Stack, TextField } from '@najimu/ui/react';

export default function OwnButtons() {
  return (
    <Stack>
      <Stack row>
        <Button size="s">Small</Button>
        <Button>Medium</Button>
        <Button size="l" emphasis="strong">
          Large
        </Button>
        <Button emphasis="strong" accent={{ light: '#b3261e', dark: '#ffb4ab' }}>
          Another color
        </Button>
      </Stack>
      <TextField aria-label="City" size="l" style={{ maxWidth: '20rem' }} />
    </Stack>
  );
}
```

色の上の文字は `tokens` と同じように自動で黒か白になります。`accent` は、ログインに使うサービスの色のように、何かを伝えるために使います。アプリ全体の見た目は `tokens` で
決めてください。

`className` と `style` は、幅など、ページの中での置き方のために使います。`accent` と一緒に使う `style` は、オブジェクトで書いてください。

部品自身のクラス名（`najimu-button-btn` など）に CSS を書かないでください。内部の都合で付けた名前なので、どのバージョンでも変わることがあります。

<!-- translated from: 1f2dc4fbe2ff -->
