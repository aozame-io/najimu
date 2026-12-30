## components-guide

在实际的屏幕上带领用户完成一项操作。卡片依次指向各个位置。

- `target` 是 CSS 选择器，因此不必改动被说明的屏幕。所指的位置可以稍后才出现，例如在打开的对话框里
- `action: 'press'` 会等到用户自己按下该位置，`fill` 会等到用户填写完
- 引导打开时页面照常可用，不会困住用户。按 Escape 或关闭按钮即可结束
- 步骤所指的位置已经不在时，`onMissing` 会通知应用

## components-guide--default

按“查看操作引导”开始。引导会跟着用户进入对话框，并等待用户操作。

## components-guide--missing

编写引导之后屏幕改变了，所说明的位置已经不在。2 秒后卡片会说明这一点，并让用户继续，`onMissing` 会通知应用。

## components-guide--shown

进行到中间的一步。所说明位置以外的部分变暗，但照常可用。
