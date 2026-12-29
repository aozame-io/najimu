# 画面の一部を画像で保存する

このページのコードには、`@najimu/ui` のほかに `@najimu/devtools` も要ります。[パッケージ](../install.md#packages)を見てください。

`PictureButton` は、ページの中の要素を画像として保存したり、コピーしたりするボタンです。報告に載せるグラフや、共有するカードに使えます。画像はブラウザーの中で作り、どこにも送りません。

## ボタン {#the-button}

```tsx file=src/Report.tsx live=300
import { PictureButton } from '@najimu/devtools/react';
import { Card, Heading, Stack } from '@najimu/ui/react';

export default function Report() {
  return (
    <Stack>
      <div id="report">
        <Card>
          <Heading level={2}>Seats sold this week</Heading>
          <p>201 of 300</p>
        </Card>
      </div>
      <PictureButton target="#report" name="seats" margin={16} />
    </Stack>
  );
}
```

- **PNG** と **WebP** は、ページと同じ見た目になります。縦横とも画面の 2 倍の画素数で、`scale` で変えられます。Safari は WebP を書き出せません
- **SVG** は図形と文字でできていて、デザインツールで分解して編集できます。CSS の見た目をすべて表せるわけではないので、入らなかったものを保存後に表示します
- **コピー**は、PNG をクリップボードに入れます

並べる操作は `actions` で選びます。1 つならボタンを押すとすぐに実行し、2 つ以上ならメニューを開きます。`margin` で周りに余白を取ると、要素の影まで画像に入ります。`background` は背景の色です。指定しなければ、要素が何も塗っていない所は透明になります。

要素の中に置いても、このボタンは画像に入りません。ほかにも外したいものがあれば、`data-najimu-no-picture` を付けてください。その場所は空いたままになります。

<!-- props: PictureButton -->

## フレームワークを使わない場合 {#without-a-framework}

`@najimu/devtools/picture` を使うと、ボタンもフレームワークもなしで同じ画像を作れます。

```ts nocheck
import { pictureOf, savePicture } from '@najimu/devtools/picture';

const chart = document.querySelector('#chart');

// Saves chart.png
await savePicture(chart, 'chart', { margin: 16, background: '#fff' });

// The file, to send it or show it
const { blob, skipped } = await pictureOf(chart, { format: 'svg' });
```

`skipped` には、要素にあって SVG では表せなかったものの名前が英語で入ります。

### ページの範囲を選ぶ {#an-area-of-the-page}

`area` を渡すと、要素の大きさの代わりに、ページの中のその範囲を画像にします。値はページの左上から数えたピクセルで、どれだけスクロールしていても変わりません。要素に `document.documentElement` を渡せば、開いているダイアログも含めて全部が入ります。

```ts nocheck
const page = document.documentElement;

// All of a long page, with more pixels than usual
await savePicture(page, 'page', {
  area: { x: 0, y: 0, width: page.scrollWidth, height: page.scrollHeight },
  maxPixels: 8192 ** 2,
});

// What is in the window now
const area = { x: scrollX, y: scrollY, width: innerWidth, height: innerHeight };
const { blob } = await pictureOf(page, { area });
```

画面に固定した要素や、端に貼り付く要素は、そのときページで見えている位置に入ります。ほかの要素を渡すと、その要素の中にあるものだけが入ります。

## 知っておくこと {#what-to-know}

- 別のオリジンの画像は、そのサーバーがページに読み取りを許している場合（CORS）だけ入ります。それ以外は抜けます
- SVG に入るのはフォントの名前だけで、フォント自体は入りません。同じ見た目になるのは、そのフォントが入っている環境だけです
- `<iframe>` の中は画像に入りません
- とても大きな画像では画素数を減らします。iPhone は、全体で 4096 × 4096 を超える画像を描けないためです。もっと描けるパソコンのブラウザー向けには、`maxPixels` で上限を上げられます。ブラウザーの限界を超えると、画像を作れずエラーになります。SVG にこの上限はありません
- WebP の縦と横は、それぞれ 16383 ピクセルまでです。長いページは、PNG で保存するほうが細かく残ります
- スクロールする枠の中に書いたダイアログは、枠をスクロールしていると、PNG と WebP では枠の形に切り取られます

<!-- translated from: ddab966c3e26 -->
