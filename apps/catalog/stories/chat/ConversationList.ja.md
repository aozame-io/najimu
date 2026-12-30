## components-conversationlist

メッセージアプリの会話の一覧です。1 行に、最後のメッセージか、入力中の表示か、書きかけの下書きと、未読の数が出ます。

- 並び順はアプリが決める。ピン留めした会話を先に、その次に新しい順で渡す
- 行はボタンで、`href` を渡すとリンクになる。アイコンと丸の意味は、読み上げソフトには言葉で伝わる
- 会話に対する操作は、`Menu` にして `actions` に入れる
- `loading` と `error` の表示は、会話の代わりに出る。すでに会話があれば、その下に出る

## components-conversationlist--actions

どの行にも、最後に `Menu` が付く。

## components-conversationlist--nothing

最初の会話を始める前や、検索で見つからなかったとき。

## components-conversationlist--loading

会話を取ってきている間です。

## components-conversationlist--failure

すでにある会話は残ります。`onRetry` を渡すと、やり直すボタンが出ます。
