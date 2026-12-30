/** The descriptions of the props in timeSelect of ui. */
export default {
  'Gets the time as in `value`, and `undefined` for the `placeholder`.': {
    ja: '`value` と同じ形の時刻を受け取ります。`placeholder` が選ばれたときは `undefined`。',
    zh: '得到与 `value` 相同格式的时间；选中 `placeholder` 时为 `undefined`。',
  },
  'The month that is chosen at first, where the app does not keep it.': {
    ja: '最初に選ばれている月。アプリが値を持たないときに書きます。',
    zh: '最初选中的月份，用于应用不保存该值时。',
  },
  'The chosen month, as `2026-03` in every language. Undefined while one of the two is not chosen. Left out, the control keeps it itself.':
    {
      ja: '選ばれている月。どの言語でも `2026-03` の形です。2 つのどちらかが選ばれていない間は undefined。書かなければ部品が自分で持ちます。',
      zh: '所选月份，在每种语言中都为 `2026-03`。两者之一未选时为 undefined。省略时由组件自己保存。',
    },
  'The chosen time, as `09:30` in every language. Left out, the list keeps it itself.': {
    ja: '選ばれている時刻。どの言語でも `09:30` の形です。渡さなければ、一覧が自分で持ちます。',
    zh: '选中的时间，在任何语言中都是 `09:30` 的形式。不传时由列表自己保存。',
  },
  'The time that is chosen at first, where the app does not keep it.': {
    ja: '最初に選ばれている時刻。アプリが値を持たないときに使います。',
    zh: '一开始选中的时间，用于应用不保存值的情况。',
  },
  'The first and the last time of the list: `09:00`, `18:00`.': {
    ja: '一覧の最初と最後の時刻。例: `09:00`、`18:00`',
    zh: '列表中的第一个和最后一个时间：`09:00`、`18:00`。',
  },
  'How far apart the times are, in minutes.': {
    ja: '時刻の間隔。分で書きます。',
    zh: '时间之间的间隔，以分钟为单位。',
  },
  'Shown while no time is chosen: `Choose a time`. Without it, the first time is chosen.': {
    ja: '時刻が選ばれていない間に出す言葉。例: `Choose a time`。渡さなければ、最初の時刻が選ばれます。',
    zh: '未选择时间时显示的文字：`Choose a time`。不传时会选中第一个时间。',
  },
  'The language and the country that say whether there are 12 or 24 hours.': {
    ja: '12 時間制か 24 時間制かを決める言語と国。',
    zh: '决定使用 12 小时制还是 24 小时制的语言和国家。',
  },
  'Given by a `FormField`, whose label then names both lists.': {
    ja: '`FormField` から渡されます。そのラベルが両方の一覧の名前になります。',
    zh: '由 `FormField` 传入，它的标签会成为两个列表的名称。',
  },
  'The first and the last month to choose: `2020-01`, `2030-12`. Their years are the list of years.':
    {
      ja: '選べる最初と最後の月。例: `2020-01`、`2030-12`。年の一覧はこの 2 つの年の間になります。',
      zh: '可选的第一个和最后一个月份：`2020-01`、`2030-12`。年份列表就是这两个年份之间的年份。',
    },
  'The language that says the names of the months, and whether the year comes first.': {
    ja: '月の名前と、年を先に置くかどうかを決める言語。',
    zh: '决定月份名称以及年份是否在前的语言。',
  },
  'The last time of the list.': { ja: '一覧の最後の時刻。', zh: '列表中的最后一个时间。' },
  'Called with the month, `2026-12`, or with `undefined` while a part is missing.': {
    ja: '月を `2026-12` の形で渡します。足りない所がある間は `undefined` です。',
    zh: '传入月份 `2026-12`，缺少某部分时传入 `undefined`。',
  },
  'The last month to choose.': { ja: '選べる最後の月。', zh: '可以选择的最后一个月。' },
};
