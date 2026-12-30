/** The descriptions of the props in timeSeriesProps of charts. */
export default {
  'One row for each time that was measured.': {
    ja: '測った時刻ごとに 1 行。',
    zh: '每个测量时间一行。',
  },
  'The key of the time of a row: `2026-12-22T09:30:15` as a clock on the wall shows it. One with a time zone, such as a `Z` at its end, throws an error.':
    {
      ja: '行の時刻のキー。`2026-12-22T09:30:15` のように、壁の時計が示すとおりに書きます。末尾の `Z` のようなタイムゾーンが付いていると、エラーになります。',
      zh: '行的时间所在的键。写成 `2026-12-22T09:30:15`，即墙上时钟显示的时间。带时区（例如末尾的 `Z`）会抛出错误。',
    },
  'The time where the plot starts, also when nothing was measured then. Left out, the first in `data`.':
    {
      ja: '描く期間の始まり。その時刻に何も測っていなくてもかまいません。省くと `data` の最初の時刻です。',
      zh: '绘图区开始的时间，那时没有测量也可以。省略时是 `data` 中的第一个时间。',
    },
  'The time where the plot ends. Left out, the last in `data`.': {
    ja: '描く期間の終わり。省くと `data` の最後の時刻です。',
    zh: '绘图区结束的时间。省略时是 `data` 中的最后一个时间。',
  },
  'Lines, lines with a light fill below, or a bar for each row. Bars of several series are always on top of each other.':
    {
      ja: '線、下を薄く塗った線、行ごとの棒のどれか。棒は、系列がいくつかあると必ず積み上がります。',
      zh: '线、下方带浅色填充的线，或每行一根柱子。多个系列的柱子总是堆叠在一起。',
    },
  'The series are parts of one sum, on top of each other. For numbers from zero up.': {
    ja: '系列を 1 つの合計の内訳として積み上げます。0 以上の数に使います。',
    zh: '各系列是同一个总和的组成部分，逐层堆叠。用于零以上的数字。',
  },
  'A logarithmic value axis, for numbers from very small to very large. Those not above zero are gaps. Not with `stacked` or bars.':
    {
      ja: '値の軸を対数にします。とても小さい数からとても大きい数まである場合に使います。0 以下の数は空きになります。`stacked` と棒では効きません。',
      zh: '对数数值轴，用于从很小到很大的数字。不大于零的数字成为空缺。对 `stacked` 和柱子无效。',
    },
  'Lines across the plot at a number that matters, such as the one that sets off an alert.': {
    ja: 'アラートが鳴る値のように、大事な数に引く横線。',
    zh: '在重要数字处横穿绘图区的线，例如触发警报的数值。',
  },
  'What happened meanwhile: releases, incidents.': {
    ja: 'その間に起きたこと。リリースや障害など。',
    zh: '期间发生的事情：发布、故障。',
  },
  'Charts of the page with the same `group` show the time under the pointer together.': {
    ja: 'ページの中で `group` が同じチャートは、ポインターのある時刻を一緒に示します。',
    zh: '页面上 `group` 相同的图表会一起显示指针所在的时间。',
  },
  'Called with the part of the time that the user has marked: by dragging over the plot, or with Shift and the arrow keys, then Enter. Load that part, and give it back as `from` and `to`.':
    {
      ja: '使う人が選んだ期間を受け取ります。選び方は、描く領域でのドラッグか、Shift と矢印キーのあとの Enter です。その期間のデータを読み込み、`from` と `to` に渡してください。',
      zh: '收到用户选中的时间段：在绘图区拖动，或按 Shift 加方向键后按 Enter。加载这一段，再作为 `from` 和 `to` 传回。',
    },
  'Numbers of each whole series beside its name, in this order. The legend is then a small table.':
    {
      ja: '系列の名前の横に、系列全体についての数をこの順で出します。凡例は小さな表になります。',
      zh: '在系列名称旁按此顺序显示整个系列的数字。图例会变成一个小表格。',
    },
  'The names of the series below the plot, which also hide and show them. Left out, they are there when there are two or more, or `stats`.':
    {
      ja: '描く領域の下に出る系列の名前。押すと系列を隠したり出したりできます。省くと、系列が 2 つ以上あるときか `stats` があるときに出ます。',
      zh: '绘图区下方的系列名称，按下可以隐藏或显示该系列。省略时，有两个以上系列或有 `stats` 时显示。',
    },
  'The height of the plot in pixels, without the legend and the times. Left out, 200. `fill` takes the height of what the chart is in, which has to have one, as a widget of a dashboard does.':
    {
      ja: '描く領域の高さ（ピクセル）。凡例と時刻は含みません。省くと 200 です。`fill` で、置いた所の高さに合わせます。置く所には、ダッシュボードのウィジェットのように決まった高さが要ります。',
      zh: '绘图区的高度（像素），不含图例和时间。省略时为 200。`fill` 会占满所在位置的高度，该位置必须有自己的高度，例如仪表盘的小组件。',
    },
  'The heading of the first column of the table. Left out: "Time", in the language of the app.': {
    ja: '表の最初の列の見出し。省くと、アプリの言語で「時刻」と出ます。',
    zh: '表格第一列的表头。省略时是应用语言的“时间”。',
  },
  'A locale for the numbers and times, such as `de-DE`. Left out, that of `UiProvider`, then of the page.':
    {
      ja: '数と時刻のロケール。`de-DE` など。省くと `UiProvider` のもの、それも無ければページのものです。',
      zh: '数字和时间的区域设置，例如 `de-DE`。省略时用 `UiProvider` 的，其次是页面的。',
    },
  'Its name, for the legend, the numbers at the pointer and the table.': {
    ja: '系列の名前。凡例、ポインターの所の数、表に出ます。',
    zh: '系列的名称，用于图例、指针处的数字和表格。',
  },
  'A broken line: for what is not measured now, such as the week before or a forecast.': {
    ja: '破線。先週の値や予測のように、今測っているのではないものに使います。',
    zh: '虚线：用于并非当前测量的内容，例如上一周或预测。',
  },
  'When it was, written as in `data`.': {
    ja: '起きた時刻。`data` と同じ書き方です。',
    zh: '发生的时间，写法与 `data` 相同。',
  },
  'When it was over. Given, the time between is shaded: an incident, a maintenance.': {
    ja: '終わった時刻。渡すと、その間に色が付きます。障害やメンテナンスに使います。',
    zh: '结束的时间。给出时，其间会加上底色：故障、维护。',
  },
  'What it was, in a few words.': {
    ja: '何が起きたかを短い言葉で。',
    zh: '用几个词说明发生了什么。',
  },
};
