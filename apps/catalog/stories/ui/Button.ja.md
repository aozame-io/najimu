## components-button

操作のボタンです。ラベルは「何が起きるか」を動詞で書きます。

- `emphasis="strong"` は、その画面でいちばんしてほしい操作に 1 つだけ。並べて置くバーや、行の中では `quiet`（枠はなく、文字だけ）。狭い行では `size="s"` も
- 何かを消す操作は `tone="danger"`。`strong` も付けるのは、本当に消す最後のボタンだけ。`ConfirmDialog` では初めからそうなっている
- フォームを送るボタンには `type="submit"` を付ける（何も書かなければ `button`）
- ダイアログを開け閉めするときは、`onClick` ではなく `opens` / `closes` にダイアログの `id` を渡す
- 押したあとに待つ間は `busy`。フォーカスはそのままで、もう一度押しても何も起きない
- 行や表の中など狭い所では `IconButton`。外へのリンクは `ButtonLink`
- 戻ると進むのように 1 つのことのためのボタンは `ButtonGroup` でつなげる。`label` に、何のボタンかを書く

## components-button--group

1 つの形につなげます。ボタンの間の線は 1 本です。`label` は 1 回だけ読み上げられます。

## components-button--all-kinds

目立たせ方が 3 段、それぞれに、ふつうのものと、何かを消すものがあります。

## components-button--icon-only-pressed

`pressed` は、使用中の絞り込みのように、押したままになるボタンに付けます。

## components-button--in-a-row

同じ大きさなら、横に並ぶものはどれもボタンと同じ高さです。

## components-button--on-a-screen

赤のベタ塗りは、本当に消す最後のボタンだけです。そこへ進むボタンは、文字だけを赤にします。

## components-button--close

一度にたくさん見せるアプリ向けです。`tokens={{ controlHeight: 28, fontSize: 14, space: 6 }}` を渡しています。
