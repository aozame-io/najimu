## components-clock

现在的时刻，以数字或带指针的表盘显示。`Countdown` 是距离某个时刻的天数和时间。

- `timeZone` 接受 IANA 名称（`Asia/Tokyo`）。省略时显示设备的时间
- 每次更新时读取浏览器的时钟，自己不计数，所以标签页在后台待过之后仍然正确。页面上所有时钟在同一瞬间更新
- 在浏览器绘制一次之前，数字是 `--:--`，表盘没有指针：服务器不知道读者的时间。传入 `now` 后显示那个时刻并停住
- 屏幕阅读器读到时钟时才读出时间。变化时不会朗读
- 指针是跳动的，不是平滑转动，所以对要求减少动态效果的人没有需要关闭的东西

## components-clock--analog

带指针的表盘。屏幕阅读器得到的是文字形式的时间。

## components-clock--counting-down

它自己继续计数，到那个时刻时调用一次 `onDone`。

## components-clock--live

不传 `now`：显示设备的时间，并随时钟更新。

## components-clock--time-zones

同一时刻在三个地方。加上 `date`，每个地方显示自己的日期。

## components-clock--until-a-moment

`Countdown`：距离某个时刻还剩多久，单位的名称使用应用的语言。
