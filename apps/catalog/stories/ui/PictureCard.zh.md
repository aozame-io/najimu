## components-picturecard

上方是图片，下方是名称，整张卡片都可以按。用于模板、幻灯片、主题等。

- `current` 是当前显示的项，`pressed` 是选中的项。两者的线都会变粗
- 图片只给眼睛看，它表示什么也要写在文字中
- 可以传入 `onPointerDown`、`onKeyDown` 等 `<button>` 的属性，用于拖动
- 与所在位置同宽，请放在 `Grid` 中
- 约 160px 以内的较窄位置使用 `size="s"`
- 在表单中选择一项时，请使用 `ChoiceCard`

## components-picturecard--current

按一张即可转到那里。

## components-picturecard--small

在较窄的面板中，名称能放下更多文字。

## components-picturecard--pressed

选中的一张保持按下。
