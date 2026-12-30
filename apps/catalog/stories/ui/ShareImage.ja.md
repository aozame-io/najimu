## components-shareimage

自分のページのリンクと一緒に、ほかのサイトが見せる画像です。大きさは 1200 × 630 ピクセルで、ここでは縮めて見せています。

- PNG にするには、サーバーで `next/og` か satori を使うか、ビルドのときにブラウザーで撮る。それぞれの例がガイドにある
- 文字の大きさは、長さに合わせて決まる。長すぎる分は省略する
- ほかのサイトに出るものなので、ページのテーマではなく `theme` と `accent` に従う
- 画像のアドレス、題名、説明をページの `<head>` に入れるのは `ShareTags`

## components-shareimage--dark

`theme` と、自分で決めた `accent`。

## components-shareimage--long-title

長い題名は小さく書き、それでも入らない分は省略する。サイト名の位置は変わらない。

## components-shareimage--tags

`ShareTags` が `<head>` に入れるもの。その下は、リンクがただの文字のままになる GitHub 向けの Markdown。

## components-shareimage--with-picture

写真や、ページそのものの画面を入れる。
