## components-loading

用于页面的一部分：内容还在路上，或者没有取到。

- `Loading` 放在内容将要出现的位置。为了让很快返回的结果不闪烁，它等 0.3 秒才显示。屏幕阅读器会立即读出
- `LoadError` 说明哪些内容没有取到，并给出重试按钮。页面的其他部分照常可用。整个页面请用 `ErrorPage`
- 显示所取内容的组件接受同样的三个 prop：`loading`、`error`、`onRetry`。已经显示的内容会保留，错误排在加载中之前
- 对于用户所做的操作，例如保存，请用 `Button` 的 `busy`

## components-loading--in-a-field

在 `ComboBox` 中，这一行显示在列表里。焦点留在输入框中，所以方向键没有选中任何项时，按 Enter 即可重试。

## components-loading--in-components

每个组件的 prop 都相同。还没有任何内容时，这一行代替内容显示。已经有内容时，内容保持原样，这一行跟在后面。`empty` 只在既没有加载也没有出错时显示。

## components-loading--shapes

知道内容的形状时，用 `Skeleton` 占住位置，内容到达时周围就不会移动。`Skeleton` 不会被朗读，所以把文字放在旁边带 `status` 的 `VisuallyHidden` 里，整个组件只放一次。

## components-loading--with-error

加上 `block`，它会显示在还没有其他内容的卡片或面板中央。
