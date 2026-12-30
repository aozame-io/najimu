## components-dashboard--enlarging

`enlargeable` を付けると、ウィジェットを画面いっぱいに見られます。`children` には `isLarge` で伝わります。

## components-dashboard

数字・チャート・リストなどのウィジェットを並べます。`editing` の間は、使う人が自分に合わせて並べ替えられます。

- つまみをドラッグすると動き、角をドラッグすると大きさが変わる。Escape で取り消す
- つまみと角の上で矢印キーを押しても、同じことができる
- どちらも使えない人のために、つまみを押すと同じことをするボタンが出る

幅があれば 4 列、狭くなると 2 列、1 列になります。順番はいつも同じです。ウィジェットはアプリの state にあるリストで、`onChange` がリスト全体を渡すので、そのまま保存できます。

## components-dashboard--actions

`actions` は、編集していない間、題名の行の終わりに何かを置きます。

## components-dashboard--no-widgets

ウィジェットが全部無くなると `empty` が出ます。
