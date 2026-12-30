## components-menu

ボタンから開く操作の一覧です。

- 位置と開け閉め（`hidden`・外側のクリック・Escape）は、開く側が持つ
- 入・切のある項目には `checked` を渡す。メニューは開いたままなので、いくつも続けて変えられる
- `href` を渡した項目はリンクになる。消す操作には `tone="danger"`、今はできないことには `disabled`

## components-menu--own-button

`MenuDetails` は、自分で書いた `<summary>` から一覧を開きます。キー操作は `Menu` と同じです。

## components-menu--kinds-of-items

ページへのリンク、今はできないこと、消す操作。
