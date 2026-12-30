## components-keyboard

画面に出るキーボードです。店頭の端末、暗証番号、タッチ画面、ゲームで使います。

- `for` には入力先の欄の id を渡す。文字はカーソルの位置に入り、選んだ範囲があればそこを置き換える。フォーカスは欄に残り、その欄には端末のキーボードが出ない
- `layout` にはキーの配列をデータで渡す。`numberKeys`、`decimalKeys`、`latinKeys`、`kanaKeys` が付いていて、自分の配列も書ける
- 消すキーは押し続けると続けて消す
- ひらがなはそのまま入力する。漢字には変換しない。変換には辞書が要るため
- 本物のキーボードでは Tab でキーに入り、矢印キーでキーからキーへ動く

## components-keyboard--amount

金額の入力。`decimalKeys` には小数点がある。

## components-keyboard--any-field

`for` を渡さないときは、フォーカスのある欄か、最後にフォーカスのあった欄に入力する。

## components-keyboard--hiragana

ひらがな。濁点などは文字のあとに押す。か のあとに ゛ を押すと が になる。

## components-keyboard--own-layout

アプリが自分で書く配列。キーの行を並べ、キーは 1 文字かオブジェクトで書く。

## components-keyboard--pin

数字だけの配列。この欄に入るのは 4 文字までで、それを超えて打った分は入らない。

## components-keyboard--shuffled

`shuffle` を付けると、キーボードが出るたびに数字の場所が変わる。指の動きから暗証番号を読み取られないようにするため。どのキーも自分の数字を読み上げソフトに伝える。

## components-keyboard--without-field

入力欄なしで使う。`onKey` はすべてのキーで呼ばれる。ゲームなどに使える。
