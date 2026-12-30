## examples-change-the-look

外观可以在两个地方改变。两者都只通过 CSS 变量生效，所以组件不会重新绘制。

- 整个应用：`UiProvider` 的 `tokens`。颜色、圆角、文字和组件的大小、字体。浅色和深色可以使用不同的颜色
- 单个组件：`size` 和 `accent`。颜色上面的文字会自动选用更易读的黑色或白色

## examples-change-the-look--light-accent

在浅色上，文字会变成黑色。

## examples-change-the-look--own-parts

只改变某一种部分的颜色：叠在表面之上的内容和按钮的边框。文字的行高也更大。
