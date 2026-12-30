## icons

`@najimu/icons` 的全部图标。用英文单词搜索，点击即可复制它的 import 语句。

- 每个图标都是一个组件，应用里只会包含你 import 的那些
- 大小和颜色跟随周围的文字。只有想改变时才设置 `size` 或 CSS 的 `color`
- 屏幕阅读器会跳过它。如果只靠图标表达意思，请加上 `label`

## icons--in-components

把图标元素直接传给组件。其他图标库的图标也可以：大小和颜色由组件决定。

## icons--props

大小、颜色、线条粗细、填充浓度（`tone`）和无障碍名称都是每个图标的 props。不写时跟随周围的文字。

## icons--styles

同一组图标的四种样式。每一种都是外层元素上的 CSS：实心是 `--najimu-icon-solid: 1`，双色调是 `--najimu-icon-tone: 0.2`，锐角是 `--najimu-icon-cap: square` 加 `--najimu-icon-join: miter`。在主题里用 `iconStyle` 和 `iconCorners` 选择。只让一个图标变成实心，写 `<HeartIcon solid />`。

## icons--in-a-theme

想一次改变多个图标时，在外层元素上用 CSS：颜色用 `color`，线条用 `--najimu-icon-stroke`。
