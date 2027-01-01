## components-popover

ボタンの横に出る、小さい面です。少しの設定や、言葉の説明を入れます。

- 開いていても、ページのほかの場所は使える。外を押すか Escape で閉じて、フォーカスはボタンに戻る
- 場所が無ければ反対側に出て、スクロールしてもボタンに付いていく
- 操作を並べるなら `Menu`、答えるまで進めないなら `Dialog`

## components-popover--open

開いたままの見本。色やはみ出しを、自動の検査でも見る。

## components-popover--closed-from-inside

中身を関数にすると、中のものから閉じられます。

## components-popover--active

`active` は、中の何かが効いている間、ボタンに印を付けます。ラベルにも書きます。

## components-popover--opened-by-the-app

`open` を渡すと、アプリのショートカットからも開けます。フォーカスは中に移り、中身はそのとき初めて作られます。

## components-popover--beside-a-frame

フレームの中を押しても閉じます。その操作は、このページには伝わりません。
