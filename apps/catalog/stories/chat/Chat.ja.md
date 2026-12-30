## components-chat

アシスタントやほかの人との会話です。メッセージの一覧と、その下の入力欄でできています。

- `Chat` は枠で、高さを決めておく。`ChatMessages` がスクロールし、返事が届いている間は最後を見せ続ける。読む人が上にスクロールすると動かなくなり、ボタンで最後に戻れる
- `streaming` を付けた `ChatMessage` は、まだ届いている途中。読み上げソフトには、全体が届いたときに 1 回だけ伝わる
- `ChatInput` では Enter で送り、Shift+Enter で改行する。日本語や中国語の変換を確定する Enter では送らない。スマートフォンでは Enter は改行で、ボタンで送る
- 部品はどこにも送らない。`onSend` で文字がアプリに渡る。Markdown を描くのもアプリの側

## components-chat--suggestions

始めはメッセージが無い。何を聞けるかをボタンで見せる。

## components-chat--files

`onFiles` を渡すとファイルのボタンが出て、貼り付けとドロップでもファイルを受け取る。ファイルはアプリが持ち、`attachments` で見せる。

## components-chat--people

何人かで話すときは、`named` で書いた人の名前を出す。`Avatar` と時刻も添えられる。

## components-chat--states

吹き出しの無い長い答え（`plain`）、届かなかったメッセージ（`error`。`onRetry` があるとやり直すボタンが出る）、送っている途中のメッセージ（`busy`）、届いている途中の返事。

## components-chat--loading

古いメッセージは、ほかのメッセージの上に届きます。`ChatMessages` の `loading` と `error` もそこに出ます。`ChatAttachment` は、どこまで届いたか（`busy`、`progress`）か、届かなかった理由（`error`）を見せます。
