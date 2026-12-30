/** The descriptions of the props in schedule of dashboard. */
export default {
  'The day a week begins with, 0 for Sunday. Else as usual in the country.': {
    ja: '週の始まりの曜日。日曜が 0。省くと、その国でふつうの曜日になります。',
    zh: '一周从哪天开始，0 为星期日。省略时按当地的习惯。',
  },
  'For a page that is drawn on a server, which may be a day ahead of the user: see `todayIn`.': {
    ja: 'サーバーで描くページのため。サーバーは、使う人より 1 日進んでいることがあります。`todayIn` を使います。',
    zh: '用于在服务器上绘制的页面，服务器可能比用户早一天：请看 `todayIn`。',
  },
  'Whose schedule it is, for screen readers.': {
    ja: 'だれの予定表か。スクリーンリーダーが読みます。',
    zh: '这是谁的日程表，供屏幕阅读器朗读。',
  },
  'A day that is shown, `2026-12-22`: with its month, with its week, or alone.': {
    ja: '表示する日。`2026-12-22` の形です。その日の月、その日の週、その日だけのどれかで表示します。',
    zh: '要显示的日期，如 `2026-12-22`：显示它所在的月、所在的周，或只显示这一天。',
  },
  'With it, there is a switch between the views, and the number of a day leads to that day.': {
    ja: 'これがあると、表示の切り替えが出ます。日の数字を押すとその日の表示に移ります。',
    zh: '有它时会出现视图切换，按日期的数字会进入那一天。',
  },
  'A press on an event: open it, in a `Dialog` for one.': {
    ja: '予定を押したときに呼ばれます。`Dialog` などでその予定を開きます。',
    zh: '按下日程时调用：打开它，例如用 `Dialog`。',
  },
  'A press on the button of a day, or on a free hour: add an event at these times, or ask for the rest first.':
    {
      ja: '日のボタンか空いている時間を押したときに呼ばれます。渡された時間に予定を足すか、先に残りの項目を尋ねます。',
      zh: '按下某一天的按钮或空闲的时间时调用：在这些时间添加日程，或先询问其余内容。',
    },
  'The language and the country: the words, the day a week begins with, 12 or 24 hours.': {
    ja: '言語と国。言葉、週の最初の曜日、12 時間と 24 時間のどちらで書くかが決まります。',
    zh: '语言和国家：决定文字、一周从星期几开始、12 小时制还是 24 小时制。',
  },
  'The time it is, `2026-12-22T09:30`: a line marks it in the hours. Without it there is no line.':
    {
      ja: 'いまの時刻。`2026-12-22T09:30` の形です。時間の中のその位置に線が引かれます。なければ線は出ません。',
      zh: '现在的时刻，如 `2026-12-22T09:30`：在时间中用一条线标出。没有时不画线。',
    },
  'The first and the last hour of a day that always show. Events outside them add their hours.': {
    ja: '1 日のうち、いつも見せる最初と最後の時間。その外に予定があれば、その時間も見せます。',
    zh: '一天中始终显示的第一个和最后一个小时。这之外有日程时，也会显示那些小时。',
  },
  'How many events of a day the month shows before it counts the rest.': {
    ja: '月の表示で、1 日に見せる予定の数。残りは件数で見せます。',
    zh: '月视图中一天显示多少个日程，其余的只显示数量。',
  },
  '`Previous month`, or week, or day.': {
    ja: '`Previous month`。週と日の表示では、前の週と前の日です。',
    zh: '`Previous month`，或上一周、前一天。',
  },
  '`Next month`, or week, or day.': {
    ja: '`Next month`。週と日の表示では、次の週と次の日です。',
    zh: '`Next month`，或下一周、后一天。',
  },
  'The name of the switch between the views: `View`.': {
    ja: '表示の切り替えの名前。例: `View`',
    zh: '视图切换的名称：`View`。',
  },
  'The button of a day that adds an event: `(day) => "Add on " + day`.': {
    ja: 'その日に予定を足すボタンの名前。例: `(day) => "Add on " + day`',
    zh: '在某一天添加日程的按钮的名称：`(day) => "Add on " + day`。',
  },
  'The events of a day that the month does not show: `(count) => count + " more"`.': {
    ja: '月の表示で見せていない予定の数え方。例: `(count) => count + " more"`',
    zh: '月视图中未显示的日程的说法：`(count) => count + " more"`。',
  },
  'With it, events are moved: dragged with a mouse, or with Shift and an arrow key. Called with the event and its new times, as long as before: put them into the event, or leave it to refuse.':
    {
      ja: 'これがあると、予定を動かせます。マウスでつかむか、Shift と矢印キーで動かします。予定と、長さを変えない新しい時刻が渡されるので、予定に入れます。予定をそのままにすれば、動かすのを断れます。',
      zh: '有它时日程可以移动：用鼠标拖动，或按 Shift 和方向键。调用时传入日程和它的新时间（长度不变）：把新时间放进日程；让日程保持原样即可拒绝。',
    },
  'With it, events are made longer or shorter: at their lower edge with a pointer, or with Alt, Shift and an arrow key. Called with the event and its new times, which begin as before.':
    {
      ja: 'これがあると、予定を長く、または短くできます。下の端をポインターでつかむか、Alt と Shift と矢印キーで変えます。予定と新しい時刻が渡されます。始まりの時刻は変わりません。',
      zh: '有它时日程可以变长或变短：用指针拖动下边缘，或按 Alt、Shift 和方向键。调用时传入日程和它的新时间，开始时间不变。',
    },
  'Said after an event was moved or changed its length: `(title, when) => title + ", " + when`.': {
    ja: '予定を動かしたあとと、長さを変えたあとに読み上げる言葉。例: `(title, when) => title + ", " + when`',
    zh: '移动日程或改变长度后朗读的文字：`(title, when) => title + ", " + when`。',
  },
  'What is in the schedule.': { ja: 'スケジュールに入れる予定。', zh: '日程中的各项安排。' },
  'The person went to another day. Give it back as `day`.': {
    ja: '利用者が別の日へ移りました。その日を `day` に渡します。',
    zh: '用户切换到了另一天。请把它传回 `day`。',
  },
  'What shows at once: a month, a week or a day.': {
    ja: '一度に見せる長さ。月、週、日のどれかです。',
    zh: '一次显示的范围：月、周或日。',
  },
};
