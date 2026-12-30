## components-settingrow

設定 1 つ分の行です。何の設定か、何が変わるかを書き、行の終わりに操作を置きます。

- 続けて並べた行の間には線が入る。`Card` にそのまま入れる
- ラベルの要る操作は関数で描く。題名が操作のラベルになり、説明も一緒に読み上げられる
- 幅が狭い所では、操作がひとりでに文の下へ回る。`below` を付けるといつも下に置く
- `Switch` のようにすぐ反映する設定と、ボタンで保存する欄は、同じページに置かない。ボタンで保存するほうには `UnsavedBar` を付ける

## components-settingrow--rows

スイッチ、リスト、ボタン、見せるだけの値を並べた例です。

## components-settingrow--below

`below` を付けると、操作が文の下で幅いっぱいに広がります。

## components-settingrow--unsaved

`UnsavedBar` です。何かを変えると出て、自分が入っているフォームを送ります。保存した値と欄の値が同じに戻ると消えます。フォーカスは元の場所に戻ります。

## components-settingrow--save-failed

`error` を渡すと、帯の文の代わりに、保存できなかった理由が出ます。入力した内容は残ります。
