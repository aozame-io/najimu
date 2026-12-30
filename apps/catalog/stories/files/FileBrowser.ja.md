## components-filebrowser

ストレージのファイルとフォルダを、行かタイルで並べる部品です。

- 押すとファイルが選ばれる。Shift と、Ctrl か Cmd で複数を選べる。名前を押す、ダブルクリック、Enter、タップで開く
- どの操作もキーボードでできる。矢印、Space、F2、Delete、Ctrl+A と、名前の最初の文字
- `onMove` を渡すとフォルダへドラッグでき、`onFiles` を渡すとパソコンからファイルを落とせる。ドラッグできない人もいるので、同じことを `menu` とボタンでもできるようにする
- 部品はファイルを持たず、何も送らない。アプリが送り、新しい `items` を渡す

## components-filebrowser--tiles

写真や動画に向く並べ方です。矢印キーは上下左右に動きます。

## components-filebrowser--own-column

`'modified'` と `'size'` は、はじめから使えます。自分の列は `DataTable` と同じように書きます。

## components-filebrowser--on-their-way

送っている途中のファイルもすぐにリストに出します。`busy` と `progress` を渡します。

## components-filebrowser--first-load

最初のファイルが届くまでの `loading` です。

## components-filebrowser--no-files

`empty` には、ここで何ができるかを書きます。
