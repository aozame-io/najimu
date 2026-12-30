## components-menubutton

押すと操作の一覧が開くボタンです。開け閉めもキー操作も、この部品が持ちます。

- 項目を選ぶと閉じる。`checked` のある項目は続けて選べるように開いたまま
- 矢印・Home・End・頭文字で動き、Escape か外側のクリックで閉じる
- アイコンだけにするときも、`label` に名前を書く
- `SubMenu` は、横にさらに項目を開く項目。たいていは 1 段で足りる
- `ContextMenu` は同じ一覧を、右クリックなどでコンテキストメニューを求めた場所に開く

## components-menubutton--nested

右の矢印キーで中に入り、左の矢印キーか Escape で戻ります。スマホでは、項目の下に開きます。

## components-menubutton--with-header

項目の上に説明を出せます。並べ方のように1つを選ぶ項目は、選ぶとメニューが閉じます。

## components-menubutton--right-click

同じ操作を、右クリック、長押し、Shift+F10、メニューキーで開く。そこを探さない人もいるので、見える所にも `Menu` を置く。
