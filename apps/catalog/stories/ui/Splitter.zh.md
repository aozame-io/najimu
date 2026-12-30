## components-splitter

两个部分，中间有一条可以拖动的线，例如列表和其中选中的内容。

- `value` 是第一部分所占的空间，用百分比表示。把它存到应用的状态里
- 用键盘时，方向键移动这条线，Home 和 End 分别移到 `min` 和 `max`
- `label` 用这条线调整的那部分来命名
- 在窄屏幕上，改为一次只显示一个部分

## components-splitter--vertical

加上 `vertical` 后，两个部分上下排列。这时需要给它一个高度。
