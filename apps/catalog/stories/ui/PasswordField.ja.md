## components-passwordfield

パスワードの欄です。打ったものを、ボタンで見られます。

- 貼り付けと、パスワード管理ソフトを止めない（WCAG 3.3.8）。`autoComplete` に、今のものなら `current-password`、新しく決めるなら `new-password` を書く
- 決まり（長さなど）は間違える前に `FormField` の `hint` で伝える
- メールや電話に届く番号は `CodeField`。1 つの欄なので、貼り付けも自動入力もできる
- 新しいパスワードでは、`hint` に入れた `PasswordStrength` が、入力している間の強さを見せる。点数はアプリが出す

## components-passwordfield--strength

新しいパスワードの強さを、言葉と 4 つの段で見せます。言葉が変わると読み上げソフトが読みます。欄はヒントで説明されているので、欄と一緒にも読みます。
