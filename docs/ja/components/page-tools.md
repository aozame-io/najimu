# ページを調べる道具

このページのコードには、`@najimu/ui` のほかに `@najimu/devtools` も要ります。[パッケージ](../install.md#packages)を見てください。

`PageTools` は、確認用に公開したアプリに置くバーです。見る人はページの寸法を測り、使われているスタイルを確かめ、色を取り、ほかの人からの見え方も試せます。Soroe のカタログにある道具を、アプリの画面全体で使えるようにしたものです。ブラウザーには何も入れなくてよいので、デザイナーのスマートフォンでも使えます。

## 道具のバー {#the-bar}

```tsx file=src/Preview.tsx live=300
import { PageTools } from '@najimu/devtools/react';
import { Card, Heading, Stack } from '@najimu/ui/react';

export default function Preview() {
  return (
    <Stack>
      <PageTools />
      <Card>
        <Heading level={2}>Your order is on its way</Heading>
        <p>It arrives on Friday between nine and twelve.</p>
      </Card>
    </Stack>
  );
}
```

- **寸法を測る**: ポインターを重ねた要素の外側の余白、枠線、内側の余白、大きさを表示します。ドラッグすると好きな長さを測れます。<kbd>Alt</kbd> を押したまま別の要素に動かすと、2 つの間の距離が出ます。ルーラーを押すと、その位置にガイド線を引けます
- **スタイルを見る**: ポインターを重ねた要素のフォント、色とコントラスト、余白、CSS 変数を表示します
- **色を取る**: 取った色を HEX、RGB、OKLCH で表示し、コピーできます。その色の CSS 変数も並びます
- **見え方を変える**: ライトとダークの配色、大きな文字、少ない動き、高いコントラスト、印刷用のスタイル、遅いアニメーション、色覚や視力の違う人の見え方を試せます

並べる道具は `tools` で選びます。取った色は `onPick` でアプリに届きます。バーを外すと、ページは元に戻ります。

これはアプリを作る人のための道具です。作る人だけが見る場所に出してください。次は一例です。

```tsx nocheck
const PageTools = lazy(() => import('./PageTools'));

{
  import.meta.env.MODE === 'preview' ? <PageTools /> : null;
}
```

<!-- props: PageTools PickedColor -->

## フレームワークを使わない場合 {#without-a-framework}

`@najimu/devtools/page` には、バーを除いた同じ道具があり、フレームワークなしで使えます。それぞれ関数を呼ぶと始まります。

```ts nocheck
import { emulatePage, inspectPage, measurePage, pickColor } from '@najimu/devtools/page';

const stopMeasuring = measurePage();
stopMeasuring();

const stopInspecting = inspectPage();
stopInspecting();

button.addEventListener('click', async () => {
  const picked = await pickColor();
  if (picked !== undefined) console.log(picked.hex);
});

const page = emulatePage();
page.apply({ colorScheme: 'dark', textScale: 1.5, vision: 'deuteranopia' });
page.stop();
```

- 道具を入り切りする自作のボタンには、そのボタンか外側の要素に `data-najimu-tools` を付けてください。道具の対象から外れます
- `variablesWith` は、ある色を値に持つ CSS 変数を探します。`formatColor` は、色を HEX、RGB、OKLCH のどれかで書きます
- 道具の表示は英語です。ほかの言葉は英語の文をキーにして `words` で渡します。例は `measurePage({ words: { Close: '閉じる' } })` です

## 自分で道具を組み立てる {#tools-of-your-own}

上の関数は、もっと小さな部品でできています。自作のボタンで動かす道具や、何度も入り切りする道具には、次の部品を使います。

```ts file=src/ownTools.ts
import {
  createHoverOverlay,
  createInspector,
  createRulers,
  describeBoxes,
  pickPixel,
  pointAtColor,
  RULER_SIZE,
} from '@najimu/devtools/page';

export const inspector = createInspector();
inspector.enable();
inspector.disable();

// The boxes that Measure draws, and the rulers beside them
const boxes = createHoverOverlay({
  label: describeBoxes,
  inset: RULER_SIZE + 4,
  onDraw: (target) => rulers.shade(target),
});
const rulers = createRulers({ onPause: boxes.setPaused });
export const measure = (isOn: boolean) =>
  [boxes, rulers].forEach((tool) => (isOn ? tool.enable() : tool.disable()));

export async function pick() {
  const color = await pickPixel();
  if (color === 'unsupported') return (await pointAtColor())?.color;
  return color === 'none' ? undefined : color;
}
```

- `createInspector`、`createRulers`、`createHoverOverlay` が返すものは、`enable` で始まり、`disable` で止まります。要素の横に出す文は `label` で決めます。`elementAt` は、ある位置の要素をシャドウルートの中まで探します
- `createInspector({ labelDelay: 500 })` と書くと、要素の枠はすぐに、スタイルの説明は 0.5 秒後に出ます。`'off'` にすると枠だけになります。スタイルを自分のパネルに出すページで使います。動いている間に変えるときは `setLabelDelay` を使います。どちらも `createHoverOverlay` にもあります
- `pickPixel` はブラウザーのスポイトを開くだけ、`pointAtColor` は要素の色を読むだけです。`pickColor` は両方を続けて使います。`<iframe>` の中のページのために外側のページがスポイトを開くときは、2 つを別々に使います
- `sameColor` は 2 つの色が同じかどうかを、`contrastWith` は重ねたときのコントラストを調べます
- `canvasScale` は、縮めて表示したフレームの中で、ページの 1 ピクセルが画面でどの大きさになるかを返します

`VISION` には、見え方ごとの CSS の `filter` が入っています。ページの一部だけに掛けるときに使います。フィルターの中身は `VISION_FILTER_DEFS` にあるので、ページに 1 回だけ入れてください。

```ts file=src/seeAs.ts
import { VISION, VISION_FILTER_DEFS, type Vision } from '@najimu/devtools/page';

document.body.insertAdjacentHTML('beforeend', VISION_FILTER_DEFS);

export const seeAs = (el: HTMLElement, vision: Vision) => {
  el.style.filter = VISION[vision];
};
```

## 知っておくこと {#what-to-know}

- 画面のどの点からでも色を取れるのは、パソコンの Chrome と Edge です。ほかのブラウザーでは押した要素の色になるので、画像やグラデーションの中の色は取れません
- ダークの配色は端末の設定に合わせるスタイル（`prefers-color-scheme`）に効きます。ページが自前の切り替えを持つときは、そちらのままです
- 文字を大きくすると、ブラウザーの設定と同じように、`rem`、`em`、`%` で書いた大きさが変わります
- 別のオリジンのスタイルシートは、ブラウザーがページに読ませません。そこにある変数とメディアクエリは対象になりません
- `<iframe>` の中は調べません

<!-- translated from: 5eb9654156eb -->
