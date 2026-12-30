## components-layout

排列与分组。

- `Stack`：纵向或横向等距排列。组件自身不带外边距
- `Card`：围住一组内容。不要在 `Card` 里面再放 `Card`。`title`、`actions`、`footer` 把常见的部分放在固定的位置
- `AspectRatio`：保持图片或视频的形状，内容加载出来时页面不会跳动
- `Heading`：标题。按照在页面中的层级选择 `level`，而不是按大小

## components-layout--card-parts

标题、标题行末尾的操作，以及分隔线下方的补充说明。

## components-layout--ratio

无论宽度是多少，盒子都是 16 比 9。里面的内容会填满盒子，超出的部分被裁掉。
