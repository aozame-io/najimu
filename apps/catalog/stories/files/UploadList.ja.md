## components-uploadlist

選ばれたファイルの一覧です。`DropZone` か `FileField` の下に置きます。

- `busy` と、0 から 1 までの `progress` を渡すとバーが出る。`progress` が無ければ輪が回る
- `error` には、ファイルが届かなかった理由を書く。`onRetry` を渡すと、送り直すボタンが出る
- `done` を渡すと、届いたファイルにチェックが付く。まだ送っていないファイルには渡さない
- `onCancel` は送っている途中のファイルを止め、`onRemove` は一覧から外す
- 届いたものと失敗したものは、読み上げソフトに 1 回だけ伝わる。送るのはアプリで、この部品は何も送らない

## components-uploadlist--default

大きさが分かっていて送っている途中のもの、大きさが分からないもの、失敗したもの、届いたものを並べています。

## components-uploadlist--with-drop-zone

`DropZone` と一緒に使う例です。先に選んだファイルを送っている途中でも、ファイルを足せます。
