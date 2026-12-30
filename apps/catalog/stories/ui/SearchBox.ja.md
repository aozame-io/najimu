## components-searchbox

打っている間に候補を出す、検索の欄です。

- Enter で、一覧にあってもなくても、その言葉で検索する（`onSubmit`）。一覧からだけ選ぶなら `ComboBox`
- `items` は、前に検索した言葉、ページ、人など。`onSearch` を渡すと、サーバーで探す
- 候補を選ぶと、その言葉で検索する。`onChoose` を渡すと、ページを開くなど、することを自分で決められる

## components-searchbox--open

開いたままの見本。
