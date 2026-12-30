## components-toolbar

ツールバーの部品です。

- `ToolButton` はアイコンだけ。`label` にはショートカットも添える（`Zoom in [⌥ +]`）
- 1 つ選ぶなら `ToolSelect`、いくつも選ぶなら `ToolMenu`。`MenuField` で、チェックボックスの下に欄を置ける
- `ToolButton` に無い属性（`aria-expanded` など）が要るときは `Tool`。高さは同じで、中身はアイコンか短い言葉
- 狭いバーでは `size="s"`。指で使う画面では高めのまま
- 役割の違うまとまりの間にだけ `ToolSeparator` を置く

## components-toolbar--fields

チェックボックスの下に欄を並べるとき。選んでも閉じないので、いくつも続けて変えられる。

## components-toolbar--small

狭いバーや、行の終わりに置くとき。

## components-toolbar--icon-only

ときどき変えるだけのものは `iconOnly`。値は名前とツールチップにあり、選んでいる間は色が付く
