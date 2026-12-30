## components-keyboard

显示在屏幕上的键盘，用于自助终端、PIN 码、触摸屏和游戏。

- `for` 是它输入到的输入框的 id。文字插入到光标处，有选中的内容时替换它；焦点留在输入框里，设备键盘不会在该输入框弹出
- `layout` 是按键，以数据的形式给出：自带 `numberKeys`、`decimalKeys`、`latinKeys` 和 `kanaKeys`，应用也可以写自己的布局
- 按住删除键会连续删除
- 平假名按原样输入，不转换成汉字：转换需要词典
- 用实体键盘时，Tab 进入按键，方向键在按键之间移动

## components-keyboard--amount

金额：`decimalKeys` 带小数点。

## components-keyboard--any-field

不传 `for` 时，它输入到有焦点的输入框，或最后有过焦点的输入框。

## components-keyboard--hiragana

平假名。浊点等符号在假名之后按：先按 か，再按 ゛，得到 が。

## components-keyboard--own-layout

应用自己的布局：若干行按键，按键是一个字符或一个对象。

## components-keyboard--pin

只有数字。输入框最多容纳四位，多按的不会输入。

## components-keyboard--shuffled

加上 `shuffle` 后，每次键盘出现时数字的位置都不同，别人就无法从手指的位置读出 PIN 码。每个键仍然会向屏幕阅读器报出自己的数字。

## components-keyboard--without-field

不用输入框：每按一个键都会调用 `onKey`，可用于游戏。
