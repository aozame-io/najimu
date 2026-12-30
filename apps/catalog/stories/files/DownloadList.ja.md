## components-downloadlist

ダウンロードしているものと、その進み具合の一覧です。

- `useDownloads` がファイルを取ってきて保存し、`items`、`onCancel`、`onRetry`、`onRemove` に渡すものを返す
- サーバーが大きさを伝えないときは輪が回り、届いた量が出る
- `done` を渡すと、届いたファイルにチェックが付く。`useDownloads` を使えば自動で入る
- ボタンの並びのような狭い場所に 1 つだけ見せるなら `DownloadStatus`
- 数百 MB のファイルにはリンクを使う。進み具合はブラウザーが見せる

## components-downloadlist--default

大きさが分かっているもの、分からないもの、失敗したもの、届いたものを並べています。

## components-downloadlist--one-in-a-narrow-place

`DownloadStatus` を狭い場所に置いた例です。

## components-downloadlist--with-use-downloads

少しずつ届くファイルを `useDownloads` で受け取る例です。
