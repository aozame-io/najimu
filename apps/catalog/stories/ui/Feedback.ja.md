## components-feedback

状況を伝える部品です。

- `Empty`: 何も無い所。「無い」だけで終わらせず、どうすれば出るかを書く。`title`・`icon`・`actions` で、見出しと絵とボタンを足せる
- `ErrorBox`: 失敗の中身。元のメッセージを省かずに見せる。操作の結果として出るなら `alert` を付ける
- `Muted`: 補助の文字。`opacity` で薄くしない
- `Kbd`: 操作の隣に添えるキーボードショートカット

## components-feedback--nothing-found

`title` があるとき、下の文には理由か、することを書きます。それをするボタンは `actions` に置きます。`icon` は目で見るためだけのものです。
