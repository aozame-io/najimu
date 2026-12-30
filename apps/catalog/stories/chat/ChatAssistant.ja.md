## components-chatassistant

アシスタントとのチャットで、メッセージのほかに見せるものです。どれも `ChatMessage` の中に置きます。

- `ChatReasoning` はアシスタントが考えたことを折りたたんで見せる。届いている間は開いている
- `ChatTool` は検索や計算、ほかのサービスの呼び出し。どこまで進んだか、何を渡して何が返ってきたかを見せ、アプリが求めるときは動かす前に聞く
- `ChatSources` は答えのもとになったページを並べる。ウェブのアドレスでないものはリンクにしない
- `ChatBranch`、`ChatFeedback`、`CopyButton` はメッセージの `actions` に置く。`ChatEdit` は自分のメッセージの場所に置く
- どの部品もモデルとはやり取りしない。どのサービスのモデルでも、届いたものをアプリが部品に渡す

## components-chatassistant--default

全部をつないだ画面です。前からある部品も使っています。チャットの一覧は `NavList`、モデルを選ぶのは `Select`、答えを描くのは `@najimu/markdown` の `Markdown` です。返事は考えて、検索して、カレンダーに書く前に聞きます。この画面はモデルを呼びません。

## components-chatassistant--tools

ツールのそれぞれの状態。中身のあるツールは押すと開く。

## components-chatassistant--approval

答えを待っているツール。答えるとボタンが消えるので、フォーカスはツールに移る。`ChatMessages` の中では、質問が出たときと、そのあとツールがどうなったかが読み上げソフトに伝わる。

## components-chatassistant--thought-and-sources

アシスタントが考えたことと、答えのもとになったページ。開くまではそれぞれ 1 行。

## components-chatassistant--reply-actions

返答の下には、返答の版と、良かったかどうかのボタン。その上は、書き直せるように開いた質問。
