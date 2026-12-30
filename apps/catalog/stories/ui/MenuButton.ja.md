## components-menubutton

押すと操作の一覧が開くボタンです。開け閉めもキー操作も、この部品が持ちます。

- 項目を選ぶと閉じる。`checked` のある項目は続けて選べるように開いたまま
- 矢印・Home・End・頭文字で動き、Escape か外側のクリックで閉じる
- アイコンだけにするときも、`label` に名前を書く
- `ContextMenu` は同じ一覧を、右クリックなどでコンテキストメニューを求めた場所に開く

## components-menubutton--right-click

同じ操作を、右クリック、長押し、Shift+F10、メニューキーで開く。そこを探さない人もいるので、見える所にも `Menu` を置く。
