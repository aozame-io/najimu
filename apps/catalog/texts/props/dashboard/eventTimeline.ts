/** The descriptions of the props in eventTimeline of dashboard. */
export default {
  'Tells the events apart.': { ja: '出来事を見分けるための id。', zh: '用来区分各个事件。' },
  'When it happened, as a clock on the wall shows it: `2026-12-22T09:30`. A day alone has no time.':
    {
      ja: '起きた時刻。壁の時計が示すとおりに書きます。例: `2026-12-22T09:30`。日だけなら時刻は出ません。',
      zh: '发生的时间，按墙上时钟显示的写法：`2026-12-22T09:30`。只写日期则不显示时间。',
    },
  'The `key` of one of `kinds`: it gives the dot its color and shape.': {
    ja: '`kinds` のどれかの `key`。点の色と形が決まります。',
    zh: '`kinds` 中某一项的 `key`，决定圆点的颜色和形状。',
  },
  'How large the dot is. Say in `title` what makes it large: the size is for the eye.': {
    ja: '点の大きさ。目で見るためのものなので、大きくした訳は `title` にも書きます。',
    zh: '圆点的大小。大小是给眼睛看的，请在 `title` 中写明为什么大。',
  },
  'What is under `kind` in the events of this kind.': {
    ja: 'この種類の出来事の `kind` に入っている値。',
    zh: '这一类事件的 `kind` 中的值。',
  },
  'Its name, above the rows and at each event.': {
    ja: '名前。行の上と、それぞれの出来事に出ます。',
    zh: '名称，显示在各行上方以及每个事件旁。',
  },
  'The color of its dots.': { ja: '点の色。', zh: '圆点的颜色。' },
  'A filled dot or a ring, so that the color is not the only sign.': {
    ja: '塗った点か輪か。色だけに頼らずに見分けるためのものです。',
    zh: '实心圆点或圆环，这样颜色就不是唯一的标志。',
  },
  'Tells the periods apart.': { ja: '期間を見分けるための id。', zh: '用来区分各个时段。' },
  'What went on: `Outage`.': { ja: '続いていたこと。例: `Outage`。', zh: '持续的情况：`Outage`。' },
  'When it began: `2026-12-22T09:40`, or a whole day, `2026-12-22`.': {
    ja: '始まり。`2026-12-22T09:40` のような時刻か、`2026-12-22` のような日。',
    zh: '开始时间：`2026-12-22T09:40`，或整天 `2026-12-22`。',
  },
  'When it ended. A whole day is the last one it was on. Left out, it still goes on.': {
    ja: '終わり。日で書くと、その日いっぱいまで続きます。省くと、まだ続いています。',
    zh: '结束时间。写日期时，表示持续到那一天结束。省略则表示仍在继续。',
  },
  'The color of the band. Left out, `danger`.': {
    ja: '帯の色。省くと `danger`。',
    zh: '色带的颜色。省略时为 `danger`。',
  },
  'What the list is of, for screen readers: `Events of the server`.': {
    ja: '何の一覧か。読み上げソフト用です。例: `Events of the server`',
    zh: '列表的内容，供屏幕阅读器使用：`Events of the server`。',
  },
  'What happened, in any order.': {
    ja: '起きたこと。順は問いません。',
    zh: '发生的事件，顺序不限。',
  },
  'What a row stands for. A `week` is for events over many months.': {
    ja: '1 行が表す長さ。`week` は何か月にもわたる出来事に。',
    zh: '一行代表的时间单位。`week` 适用于跨越好几个月的事件。',
  },
  'With `unit="week"`, the day a week begins with, 0 for Sunday. Else as usual in the country.': {
    ja: '`unit="week"` のときの週の始まりの曜日。0 が日曜。省くと、その国の習慣に合わせます。',
    zh: '`unit="week"` 时一周的第一天，0 为星期日。省略时按该国家的习惯。',
  },
  'The last row on top, and the last event first in each row: for reading back from today.': {
    ja: '最後の行をいちばん上にし、行の中でも最後の出来事を先に出します。今日からさかのぼって読むときに。',
    zh: '最后一行排在最上面，每行中也先显示最后的事件：适合从今天往回读。',
  },
  'Which rows are open at first, also in a page without a script. A number counts from the top, past those in which nothing happened: with `newestFirst`, `1` is the newest. Or say it for each row.':
    {
      ja: '最初から開いておく行。スクリプトの無いページでも開いています。数は、何も起きなかった行を飛ばして上から数えます。`newestFirst` なら `1` が最新の行です。行ごとに決める関数も渡せます。',
      zh: '一开始就展开的行，在没有脚本的页面中也是如此。数字从上往下数，跳过没有事件的行：使用 `newestFirst` 时，`1` 是最新的一行。也可以传入函数，逐行决定。',
    },
  'A few words at the end of a row, such as `Red 9.4 h` or a `Badge`. Asked for each row, also for a stretch in which nothing happened. Nothing to press: the row is a button itself.':
    {
      ja: '行の右端に出す短い言葉。`Red 9.4 h` や `Badge` など。何も起きなかった行も含めて、行ごとに呼ばれます。行そのものがボタンなので、押せるものは入れないでください。',
      zh: '行末的简短文字，例如 `Red 9.4 h` 或 `Badge`。每一行都会调用，包括没有事件的行。行本身就是按钮，请不要放可以按的东西。',
    },
  'Its first moment, as a clock on the wall shows it: `2026-12-22T00:00`.': {
    ja: '行の最初の時刻。壁の時計が示すとおりに書いたもの。例: `2026-12-22T00:00`。',
    zh: '该行的第一个时刻，按墙上时钟显示的写法：`2026-12-22T00:00`。',
  },
  'The moment it is over, which is the first one of the next: `2026-12-23T00:00`.': {
    ja: '行が終わる時刻。次の行の最初の時刻と同じです。例: `2026-12-23T00:00`。',
    zh: '该行结束的时刻，也就是下一行的第一个时刻：`2026-12-23T00:00`。',
  },
  'Its events, in the order they are shown. Empty where nothing happened.': {
    ja: '行の中の出来事。画面に出る順です。何も起きなかった行では空です。',
    zh: '该行的事件，按显示的顺序。没有事件时为空。',
  },
  'The kinds of events, with their names, colors and shapes.': {
    ja: '出来事の種類。名前と色と形を持ちます。',
    zh: '事件的种类，包括名称、颜色和形状。',
  },
  'What went on for a while: a band beside the rows.': {
    ja: 'しばらく続いたこと。行の横の帯になります。',
    zh: '持续一段时间的情况，显示为行旁边的色带。',
  },
  'The first time to show, even if nothing happened: `2026-12-22T00:00`. Left out, the first event or period.':
    {
      ja: '出し始める時刻。何も起きていなくても出ます。例: `2026-12-22T00:00`。省くと、最初の出来事か期間から。',
      zh: '开始显示的时间，即使没有事件也会显示：`2026-12-22T00:00`。省略时从第一个事件或时段开始。',
    },
  'The last time to show. The hour or day it is in is still there. Left out, the last event or end of a period.':
    {
      ja: '出し終える時刻。その時刻を含む時間や日までは出ます。省くと、最後の出来事か、期間の終わりまで。',
      zh: '显示到的时间，包含该时间所在的小时或日期。省略时到最后一个事件或时段结束为止。',
    },
  'Instead of the rows when there are none.': {
    ja: '行が 1 つも無いときに、代わりに出すもの。',
    zh: '没有任何行时显示的内容。',
  },
  'What happened, in a few words.': {
    ja: '起きたことを短く書きます。',
    zh: '用几个词说明发生了什么。',
  },
  'More about it, below the title.': { ja: '題名の下に出す詳しい話。', zh: '标题下方的详细说明。' },
};
