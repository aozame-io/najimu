## components-inlineedit

その場で入力欄に変わる文字です。ページの題や、行の中の名前に使います。

- 押すか、フォーカスを置いて Enter を押すと始まる。Enter か、欄からフォーカスが出ると保存される。Escape は元の文字に戻す
- `onSave` には新しい文字が渡る。アプリの状態に入れて、そこから送る
- まとめて送るフォームでは `TextField` を使う

## components-inlineedit--empty

文字が無い間は `placeholder` がそこに何が入るかを伝える。

## components-inlineedit--failure

保存している間（`busy`）は、新しい文字がもう出ています。この例では 1 回目が失敗します。元の文字に戻って横に `error` が出て、もう一度始めると、入力した文字が欄に入っています。
