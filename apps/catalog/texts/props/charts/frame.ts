/** The descriptions of the props in frame of charts. */
export default {
  'What happened at a row, such as a release: a line at its place, with its name above the plot, on hover and in the table.':
    {
      ja: '行に起きた、リリースのような出来事。その位置に線を引き、名前をグラフの上と、触れたときの数と、表に書きます。',
      zh: '某一行发生的事，如发布：在该位置画一条线，名称写在图的上方、悬停时的数值旁和表格中。',
    },
  'What the chart shows, in a few words: its name for screen readers, and the caption of its table.':
    {
      ja: 'チャートが何を表すかを短く書きます。スクリーンリーダーが読む名前と、表のキャプションになります。',
      zh: '用几个词说明图表展示什么：它是读屏软件读出的名称，也是表格的标题。',
    },
  'One row for each place along the horizontal axis, in order.': {
    ja: '横の軸に並ぶ場所ごとに 1 行。並べる順に書きます。',
    zh: '横轴上的每个位置一行，按顺序排列。',
  },
  "The key of the name of a row: `day` for `{ day: 'Mon', orders: 12 }`.": {
    ja: "行の名前が入っているキー。`{ day: 'Mon', orders: 12 }` なら `day`。",
    zh: "存放行名称的键：对 `{ day: 'Mon', orders: 12 }` 来说是 `day`。",
  },
  'What is drawn: for each series the key of its numbers, and its name.': {
    ja: '描くもの。系列ごとに、数字が入っているキーと名前を書きます。',
    zh: '要画的内容：每个系列写出存放其数值的键和它的名称。',
  },
  "How numbers are written: options of `Intl.NumberFormat` such as `{ style: 'percent' }`, or a function.":
    {
      ja: "数の書き方。`{ style: 'percent' }` のような `Intl.NumberFormat` のオプションか、関数。",
      zh: "数值的写法：`Intl.NumberFormat` 的选项（如 `{ style: 'percent' }`），或一个函数。",
    },
  'Where the value axis starts. Left out, at zero, or below it when there are negative numbers.': {
    ja: '値の軸の始まり。省くと 0 から。負の数があるときは 0 より下から。',
    zh: '数值轴的起点。省略时从零开始；有负数时从零以下开始。',
  },
  'Where the value axis ends. Left out, at a round number above the largest value.': {
    ja: '値の軸の終わり。省くと、いちばん大きい値より上のきりのよい数。',
    zh: '数值轴的终点。省略时取大于最大值的一个整齐的数。',
  },
  'The height of the plot in pixels, without the legend and the names. Left out, 200. `fill` takes the height of what the chart is in, which has to have one, as a widget of a dashboard does.':
    {
      ja: '描く領域の高さ（ピクセル）。凡例と名前は含みません。省くと 200。`fill` で、置いた所の高さに合わせます。置く所には、ダッシュボードのウィジェットのように決まった高さが要ります。',
      zh: '绘图区的高度（像素），不含图例和名称。省略时为 200。`fill` 会占满所在位置的高度，该位置必须有自己的高度，例如仪表盘的小组件。',
    },
  '`false` takes away the link that opens the numbers as a table. Screen readers get the table either way.':
    {
      ja: '`false` にすると、数字を表で開くリンクが無くなります。どちらでも、スクリーンリーダーには表が届きます。',
      zh: '`false` 会去掉以表格打开数值的链接。无论哪种情况，读屏软件都能得到表格。',
    },
  'The heading of the first column of the table: what `x` is, such as `Day`.': {
    ja: '表の最初の列の見出し。`x` が何かを書きます（`Day` など）。',
    zh: '表格第一列的表头：说明 `x` 是什么，例如 `Day`。',
  },
  'The words of the link to the table. Left out: "Data table", in English, Japanese or Chinese.': {
    ja: '表を開くリンクの言葉。省くと「Data table」が英語、日本語、中国語のどれかで出ます。',
    zh: '打开表格的链接文字。省略时为“Data table”，以英语、日语或中文显示。',
  },
  'Lines across the plot at a number that matters, such as a goal. The value axis reaches them, unless `min` or `max` leave them out.':
    {
      ja: '目標など、大事な数の位置に引く線。値の軸はこの線まで伸びます。`min` か `max` の外にある線は引きません。',
      zh: '在重要的数值（如目标）处横穿图表的线。数值轴会延伸到这些线，除非它们在 `min` 或 `max` 之外。',
    },
  'Shows `Try again` beside the `error`, and is called when it is pressed.': {
    ja: '`error` の横に `Try again` を出します。押されたときに呼ばれます。',
    zh: '在 `error` 旁边显示 `Try again`，按下时调用。',
  },
  'The numbers are on their way: `true`, or the words to say it with. With no rows yet, the words are where the plot will be, as high as it. With some, they stay, and the words are below.':
    {
      ja: '数を取ってきている途中です。`true` か、伝える言葉を渡します。まだ行が無ければ、チャートが入る場所に同じ高さで言葉が出ます。行があれば残り、言葉はその下に出ます。',
      zh: '正在获取数据：传入 `true`，或用来说明的文字。还没有行时，文字显示在图表的位置上，高度相同。已有的行会保留，文字显示在下方。',
    },
  'The numbers could not be fetched: the sentence for the user. It counts before `loading`.': {
    ja: '数を取ってこられなかったときに、使う人に見せる文。`loading` より先に出ます。',
    zh: '数据没有获取到时写给用户的句子。优先于 `loading`。',
  },
  'What shows in place of the plot when there is no row, and nothing is loading or failed.': {
    ja: '行が無く、読み込み中でもエラーでもないときに、チャートの代わりに出すもの。',
    zh: '没有行，并且既不在加载也没有失败时，代替图表显示的内容。',
  },
  'A press on a place along the axis: show more of its row, such as the orders of that month.': {
    ja: '横軸のどこかを押したときに呼ばれ、その行を受け取ります。その月の注文など、くわしい内容を見せるときに使います。',
    zh: '按下横轴上的某处时调用，并收到该行：用于显示详情，例如该月的订单。',
  },
  'The names of the series above the plot. Left out, they are there when there are two or more, or `rowColors`.':
    {
      ja: 'グラフの上に出す系列の名前。省くと、系列が 2 つ以上あるか `rowColors` があるときに出ます。',
      zh: '图表上方的系列名称。省略时，有两个以上系列或有 `rowColors` 时显示。',
    },
};
