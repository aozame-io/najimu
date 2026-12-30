## components-chatreactions

人どうしのやり取りに要る部品です。`Chat` の部品と一緒に使い、リアクション、返信、既読、入力中の表示、メンションを足します。全部を組み合わせた画面は `Examples/Messaging app` にあります。

- `ChatReactions` と `ChatReceipt` は `ChatMessage` の `actions` に、`ReactionButton` は `tools` に、`ChatQuote` は本文の先頭に置く
- `ChatText` は、ただの文字をリンクとメンション付きで描く。`ChatInput` を `ChatMentions` で囲むと、`@` で人の一覧が開く
- `ChatDivider` と `ChatEvent` はメッセージの間に、`ChatTyping` はメッセージの下に置く

## components-chatreactions--default

押すとリアクションが付き、もう一度押すと取り消せる。最後のボタンで別のリアクションを足せる。

## components-chatreactions--mentions

`@` で一覧が開く。矢印キーで選び、Enter か Tab で決め、Escape で閉じる。

## components-chatreactions--quotes

メッセージの中の引用、返信をやめるボタンが付いた入力欄の上の引用、ピン留めしたメッセージ。

## components-chatreactions--receipts

サーバーに届いた、相手に届いた、読まれた。グループでは、読んだ人の数か、読んだ人を出せる。

## components-chatreactions--talk

同じ人が続けて書いたメッセージは、名前を出さずにつなげる（`joined`）。未読の始まりは線で、会話の中の出来事は中央の小さい文字で示す。読んでいる人へのメンションは目立つ。

## components-chatreactions--writing

1 人、2 人、名前を並べきれない人数。誰も書いていない間も、行の高さは変わらない。
