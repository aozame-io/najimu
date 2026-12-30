## components-calculator

和桌上的计算器用法相同：四则运算、百分比和正负号。

- 每一步在按下一个键时计算，从左到右：`2 + 3 × 4 =` 是 20，和桌上的计算器一样
- 小数按十进制计算，所以 `0.1 + 0.2` 是 `0.3`。结果最多显示 12 位
- 除以 0，或者位数太多无法显示时，数字的位置显示一条消息。按 `C` 清除
- 可以用键盘输入：数字、`+ - * /`、Enter 或 `=`、Backspace、`%`，清除用 Escape 或 Delete
- 小数点、分组和负号随语言而定
- 不会把文本当作算式来执行

## components-calculator--division-by-zero

无法得到数字时，原因显示在数字的位置，之后只有 `C` 可以继续。

## components-calculator--for-a-field

放在金额输入框旁边：计算器打开时带着输入框里的数，`onUse` 把结果放回输入框。

## components-calculator--in-german

小数点、分组和负号随语言而定：这里是德语。
