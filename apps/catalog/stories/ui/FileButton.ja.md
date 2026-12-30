## components-filebutton

ファイルを選ぶ窓を開く `Button` です。

- `onFiles` には `accept` に合うものが渡る。合わないものは `onRefuse` へ。`Notice` で知らせる
- サーバーでも必ず確かめる。種類はファイルの名前から決まるだけ
- 見た目は `Button` と同じで、`emphasis`、`size`、`busy` も使える
- `directory` を付けると、フォルダごと選べる。元の場所は、各ファイルの `webkitRelativePath` で分かる
- `pickFiles` は、メニューの項目やショートカットから同じ窓を開く
- フォームで送るなら `FileField`、ファイルを落とす場所なら `DropZone`

## components-filebutton--from-a-menu

`pickFiles` は、押せるものなら何からでも同じ窓を開きます。
