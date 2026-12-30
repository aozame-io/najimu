## components-emojipicker

選べる絵文字をすべて見せ、名前で検索できます。

- 絵文字は端末が描く。画像もフォントも配らない。端末に絵がない絵文字は外すので、空の四角は出ない
- 名前と検索語は英語、日本語、中国語の 3 つで、アプリの言語で決まる。ピッカーが初めて表示されるときに読み込み、ピッカーのないアプリは読み込まない
- 検索欄では下矢印キーで絵文字へ移り、Enter で最初に見つかったものを選ぶ。絵文字の中では矢印キーで動き、Home と End で行の端へ移る
- 最近使ったものと肌の色はアプリが持つ。`onRecentChange` と `onToneChange` を使う
- `EmojiButton` はボタンの横にピッカーを開く。`insertAtCaret` は絵文字を入力欄に打ち込む

## components-emojipicker--as-a-reaction

メッセージの下のリアクションです。数の付いたボタンはアプリのもので、`EmojiButton` は新しいリアクションを足します。

## components-emojipicker--in-a-chat-field

チャットの入力欄のバーに置いた例です。`EmojiButton` を `tools` に入れ、`insertAtCaret` でカーソルがあった場所に絵文字を打ち込みます。ピッカーは閉じ、フォーカスは入力欄に戻ります。

## components-emojipicker--japanese

日本語の例です。言語はプロバイダーの言語で決まり、名前、種類、検索が日本語になります。ひらがなでカタカナの語が見つかり、英語の語でも絵文字が見つかります。

## components-emojipicker--recent-and-tone

最近使ったものが先頭に並びます。肌の色は、色を付けられるすべての絵文字に付きます。
