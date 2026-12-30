## components-filebutton

ファイルを選ぶ窓を開く `Button` です。

- `onFiles` には `accept` に合うものが渡る。合わないものは `onRefuse` へ。`Notice` で知らせる
- サーバーでも必ず確かめる。種類はファイルの名前から決まるだけ
- 見た目は `Button` と同じで、`emphasis`、`size`、`busy` も使える
- フォームで送るなら `FileField`、ファイルを落とす場所なら `DropZone`
