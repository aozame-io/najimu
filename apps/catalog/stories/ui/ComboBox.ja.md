## components-combobox

長い一覧から、打って探して選ぶ欄です。いくつも選ぶなら `MultiSelect`。

- 全角・半角、大文字・小文字は区別しない。日本語の変換を決める Enter では選ばれない
- 一覧に無い言葉は残らない。欄を離れると、選んだものに戻る。自由に書けるようにするなら `TextField`
- サーバーで探すときは `onSearch` で受け取り、待っている間は `loading` に言葉を渡す
- 数が少ないなら `Select` のほうが早い

## components-combobox--open

開いたままの見本。

## components-combobox--new-ones

`onCreate` を渡すと、一覧に無い言葉を、Enter か一覧の最後の行で足せます。選べる数は `max` で決めます。
