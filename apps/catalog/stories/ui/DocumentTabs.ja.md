## components-documenttabs

使う人が開いたファイルやページを並べるタブです。見えているのは 1 つで、どれも閉じたり、並べ替えたりできます。ページの決まった表示を切り替えるなら `Tabs` を使います。

- `unsaved` を付けたタブには点が付く。閉じると失うものがあるときは、`onClose` の中で確認する
- タブはドラッグで動かす。指では、長押ししてから動かす。すぐに動かすと横にスクロールする
- キーボードでは、矢印で選び、Shift と矢印で動かし、Delete で閉じる
- ドラッグもキーボードも使えない人は、右端のメニューで同じことができる
- 列がいくつもあるときは、1 つの `DragArea` に入れる。`transfer` を渡すと、ほかのウィンドウへも移せる

## components-documenttabs--keyboard

Shift と矢印でタブを動かし、Delete で閉じる。閉じたあと、フォーカスは隣のタブへ移る。

## components-documenttabs--many

幅が足りないと横にスクロールする。指でなぞっても、ホイールでも、タブを端までドラッグしても動く。

## components-documenttabs--split

2 つの列を 1 つの `DragArea` に入れた例。タブは、もう一方の列へも、その下の表示の上へも移せる。

## components-documenttabs--menu

右端のメニューからも、ドラッグせずに同じことができる。

## components-documenttabs--other-windows

`transfer` を渡すと、アプリのほかのウィンドウへ移せる。ウィンドウを開くのはアプリの役目。
