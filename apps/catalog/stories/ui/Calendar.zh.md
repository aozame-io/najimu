## components-calendar

从一个月中选择日期。选择一段时间用 `RangeCalendar`。

- 日期是 `2026-12-22` 这样的字符串。没有时刻也没有时差，所以生日不会错位
- 方向键按天移动，Home 和 End 到一周的两端，Page Up 和 Page Down 按月移动，加上 Shift 则按年移动
- 文字、数字、一周的第一天、周末、书写方向和历法都跟随 `locale`。这些全部由浏览器提供
- 要显示其他历法，可以写成 `ja-JP-u-ca-japanese`（日本年号）。传入和得到的日期始终是公历的 `2026-12-22`
- 节假日等用 `noteOf` 传入：日期上会出现圆点，名称显示在下方。组件不自带节假日列表
- `fill` 让日历占满所在位置的宽度，例如在手机上
- 如果"今天"由店铺所在地的时间决定，使用 `today={todayIn('Asia/Tokyo')}`
- 方向键也能到达不可选的日期（`min`、`max`、`isOff`），这样听屏幕阅读器的人也能知道哪些日期不可选
- `jumps` 把标题变成月和年的列表，`onMonthChange` 告知正在显示的月份

## components-calendar--wide

`fill` 让日历占满所在位置的宽度，例如在手机上。

## components-calendar--countries

各个国家的顺序、数字和周末都不同。最后四个不是公历。

## components-calendar--era-change

年号交替的时候：1 月 7 日之前是昭和 64 年，8 日起是平成元年。标题显示焦点所在日期的年号。

## components-calendar--holidays

节假日。焦点或指针到达日期时，名称显示在下方。屏幕阅读器会在日期之后读出名称。

## components-calendar--some-days-off

到年底为止，周末除外。

## components-calendar--far-away

加上 `jumps` 后，月和年变成列表，用于生日或很久以前的日期。
