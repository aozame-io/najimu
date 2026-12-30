## components-stopwatch

从 0 开始向上计时，可以暂停和计次。

- 时间是与开始时刻之差，不数跳动的次数，所以标签页在后台或设备休眠都不会少算
- `precision` 是显示的精度：秒、十分之一秒或百分之一秒
- 它带有 `role="timer"`。屏幕阅读器读到这里时读出时间；每次计次都会朗读，但不会每次跳动都朗读
- 最新的计次在最上面。每一行有这次计次用了多久，以及从开始算起的时间
- `useStopwatch` 以值的形式给出同样的内容，用于自己的布局

## components-stopwatch--seconds-only

只到秒，没有计次：用来显示一项工作花了多久。

## components-stopwatch--with-use-stopwatch

与 `useStopwatch` 一起使用：由应用绘制，钩子负责计时。
