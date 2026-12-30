## components-eventtimeline

把大量事件按每小时、每天或每周一行排列。

- 同一行的事件是并排的圆点。按下该行即可展开，用文字显示
- 颜色、形状和大小是给眼睛看的。`kinds` 的名称和 `title` 用文字说明同样的内容
- 故障等持续一段时间的情况，显示为行旁边的色带
- 没有事件的小时、日期或星期合并为一行
- 事件不多、希望文字始终可见时，请使用 `Timeline`

## components-eventtimeline--days

每行代表一天。事件非常多的日子只画 60 个圆点，优先画大的，并写出剩余数量。

## components-eventtimeline--half-a-year

半年的日期。看不见的行在滚动到之前不会计算布局。

## components-eventtimeline--many-periods

先后发生的时段在同一列，一天有多少个都一样。只有同时发生的才并排显示。

## components-eventtimeline--newest-first

传入 `newestFirst` 时，最后一行排在最上面，可以从今天往回读。`open` 让这一行一开始就展开。`note` 在行末显示简短的文字。

## components-eventtimeline--weeks

每行代表一周，适用于跨越好几个月的事件。

## components-eventtimeline--still-going-on

传入 `from` 和 `to` 时，两端没有事件的时间也会显示。没有结束时间的时段表示仍在继续。
