## components-errorpage

ページ全体、またはページの一部を出せないときの画面です。

- `kind` で絵と文が決まる。文は `UiProvider` の言語で出て、`title` と中の文を書けばそちらに替わる
- 次に何をすればよいかを書き、`actions` に出口を置く。やり直す、戻る、サインインするなど
- 読む人のせいにしない。コードやスタックトレースは文に入れず、`code` と `details` に分ける。報告する人と調べる人のためのもの
- クライアントの JavaScript が要らない。500 ならサーバーがそのまま送れ、オフラインならサービスワーカーが出せる

## components-errorpage--drawing-alone

`ErrorArt` は絵だけの部品で、自分で組むレイアウトに使います。読み上げソフトには何も伝えないので、横に文を置きます。

## components-errorpage--kinds

`kind` ごとの絵と文です。ツールバーで言語を変えると、ほかの言語の文を読めます。

## components-errorpage--own-content

いつ戻るか、誰に聞けばよいかなど、アプリだけが知っていることは自分の文で書きます。文の中にリンクを置いてもかまいません。

## components-errorpage--part-of-a-page

`compact` はページの一部に使います。ページのほかの所は動いているので、題の `level` はページの題より下にします。使う人の操作のあとに出るなら `alert` を付けると、出たときに読み上げられます。

## components-errorpage--whole-window

`fill` を付けると画面の高さいっぱいになり、文が真ん中に来ます。

## components-errorpage--details

`details` に技術的なメッセージを入れます。畳んだまま出るので、画面は誰にとっても同じに読めます。エラーを報告する人は開いて写せます。
