/** The descriptions of the props in data of charts. */
export default {
  'Its name, for the legend, the hover and the table.': {
    ja: '種類の名前。凡例、ポインターを重ねたときの表示、表に出ます。',
    zh: '类别的名称，用于图例、悬停提示和表格。',
  },
  'In a bar chart, `line` draws it as a line over the bars, on the same axis: the mean of the last days, or a plan. It is no part of a stack. With `stacked="share"` its numbers are shares, such as `0.5`.':
    {
      ja: '棒グラフで `line` にすると、棒の上に線で描きます。軸は棒と同じです。直近の数日の平均や、計画の数に使います。積み上げには入りません。`stacked="share"` のとき、数は `0.5` のような割合で書きます。',
      zh: '在柱状图中，`line` 把它画成柱子上方的线，与柱子共用数值轴：用于最近几天的平均值或计划值。它不计入堆叠。使用 `stacked="share"` 时，它的数字写成 `0.5` 这样的比例。',
    },
  'For a line, a broken one: for what is not measured now, such as last month or a forecast.': {
    ja: '線を破線にします。先月の数や予測など、今測ったものではない数のため。',
    zh: '把线画成虚线：用于不是当前测得的数据，如上个月或预测。',
  },
  'The key of a few words about each of its numbers, such as `of 4 calls` beside a share. They show after the number on hover and in the table. A row without them has only its number.':
    {
      ja: 'それぞれの数に添える短い言葉のキー。割合の横の「4 件のうち」など。ポインターを重ねたときと表で、数の後ろに出ます。言葉の無い行は数だけです。',
      zh: '每个数字的简短说明所在的键，例如比例旁边的“共 4 个电话”。悬停时和表格中显示在数字之后。没有说明的行只有数字。',
    },
  'What it is, written on the line: `Goal`.': {
    ja: '何の線か。線の上に書きます。`Goal` など。',
    zh: '这条线是什么，写在线上，如 `Goal`。',
  },
  'Left out, the color of the text.': { ja: '省くと、文字の色です。', zh: '省略时为文字的颜色。' },
  'Its name.': { ja: '名前。', zh: '名称。' },
  'One of the eight chart colors by its number, or any CSS color.': {
    ja: '8 色のチャートの色の番号か、CSS の色。',
    zh: '八种图表颜色之一的编号，或任意 CSS 颜色。',
  },
  'The key of its numbers in each row of `data`.': {
    ja: '`data` の各行で、この系列の数が入っているキー。',
    zh: '`data` 每一行中存放该系列数值的键。',
  },
  'Left out, the series take the chart colors in order: the first is 1, the second 2.': {
    ja: '省くと、系列の順にグラフの色を使います。最初の系列が 1、次が 2 です。',
    zh: '省略时，各系列按顺序使用图表颜色：第一个是 1，第二个是 2。',
  },
  'In a bar chart, the key of a color for single bars, such as a grey for the months of last year. What it names is written as `color` is. A row without one has the color of the series. Say what the color means in `rowColors`, in the name of the row or in a `note`.':
    {
      ja: '棒グラフで、1 本ごとの色が入っているキー。去年の月を灰色にするときなどに使います。色の書き方は `color` と同じです。色の無い行は系列の色になります。色の意味は `rowColors`、行の名前、`note` のどれかで伝えてください。',
      zh: '柱状图中单根柱子的颜色所在的键，例如把去年的月份设为灰色。写法与 `color` 相同。没有颜色的行使用系列的颜色。请在 `rowColors`、行的名称或 `note` 中说明颜色的含义。',
    },
  "What each color of `rowColor` means, such as `{ color: 2, label: 'Late' }`. The words are in the legend, and after the number on hover and in the table.":
    {
      ja: "`rowColor` のそれぞれの色の意味。`{ color: 2, label: '遅れ' }` のように書きます。凡例と、マウスを乗せたときの数の横と、表に出ます。",
      zh: "`rowColor` 中每种颜色的含义，例如 `{ color: 2, label: '延迟' }`。显示在图例、悬停时的数字旁和表格中。",
    },
  'Where the line is, in the numbers of the axis.': {
    ja: '線を引く位置。軸の数字で書きます。',
    zh: '线所在的位置，用坐标轴上的数值表示。',
  },
  'Its number, which decides its size.': { ja: '大きさを決める数字。', zh: '决定其大小的数值。' },
};
