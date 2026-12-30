## components-drawer

`Dialog` 的同类组件。用 `<Button opens={id}>` 打开。

- `Drawer`：从窗口边缘出现。用于小屏幕上的导航，或所选行的详细内容
- `ConfirmDialog`：在无法撤销的操作之前询问。标题写明是什么事，按钮写明会做什么（不要写"确定"）。如果可以撤销，就不要询问，在 `Toast` 中放一个"撤销"会更好

## components-drawer--bottom

从底部出现的面板，手机应用里常见。高度随内容而定。把手柄往下拉可以关闭，关闭按钮和 Escape 也可以。

## components-drawer--confirm-open

展开状态的示例。

## components-drawer--open

展开状态的示例。自动检查也会查看颜色和是否溢出。

## components-drawer--busy

传入 `busy` 后，对话框会一直打开，直到收到回应。这期间里面的内容都不能按。成功后会自行关闭。

## components-drawer--failure

没有成功时，对话框保持打开并显示 `error`，可以用同一个按钮重试。
