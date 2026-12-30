/** The descriptions of the props in histogram of charts. */
export default {
  'Lines at the number that this share of all is not above: `[0.5, 0.95]` for the median and the 95th percentile.':
    {
      ja: '全体のうちこの割合がそれ以下に収まる数の所に、線を引きます。`[0.5, 0.95]` なら中央値と 95 パーセンタイルです。',
      zh: '在全部数字中有这一比例不超过的数字处画线：`[0.5, 0.95]` 是中位数和第 95 百分位数。',
    },
  'How the numbers that were measured are written: options of `Intl.NumberFormat`, or a function.':
    {
      ja: '測った数の書き方。`Intl.NumberFormat` のオプションか、関数を渡します。',
      zh: '测得数字的写法：`Intl.NumberFormat` 的选项或一个函数。',
    },
  'What is counted, for the numbers on hover and the table: `Requests`. Left out: "Count", in the language of the app.':
    {
      ja: '何を数えたか。ホバーしたときの数と表に出ます。`リクエスト` など。省くと、アプリの言語で「個数」と出ます。',
      zh: '统计的是什么，用于悬停时的数字和表格，例如 `请求`。省略时是应用语言的“数量”。',
    },
  'What is measured, as the heading of the first column of the table: `Response time`.': {
    ja: '何を測ったか。表の最初の列の見出しになります。`応答時間` など。',
    zh: '测量的是什么，作为表格第一列的表头，例如 `响应时间`。',
  },
  'All the numbers. The chart counts them.': {
    ja: '数の全部。チャートが数えます。',
    zh: '全部数字，由图表统计。',
  },
  'About how many bars there are. Their ends are at round numbers. Left out, 20.': {
    ja: '棒のおおよその本数。棒の端は切りのよい数になります。省くと 20 です。',
    zh: '柱子的大致数量，边界落在整数处。省略时为 20。',
  },
  'The numbers when they are counted already, from small to large, as a server of metrics does. Each has a bar as wide as the others.':
    {
      ja: '数え終わっている数。メトリクスのサーバーが返す形で、小さい順に並べます。棒の幅はどれも同じです。',
      zh: '已经统计好的数字，按从小到大排列，与指标服务器返回的形式相同。每根柱子一样宽。',
    },
  'The height of the plot in pixels, without the names below it. Left out, 200. `fill` takes the height of what the chart is in, which has to have one, as a widget of a dashboard does.':
    {
      ja: '描く領域の高さ（ピクセル）。下の名前は含みません。省くと 200 です。`fill` で、置いた所の高さに合わせます。置く所には、ダッシュボードのウィジェットのように決まった高さが要ります。',
      zh: '绘图区的高度（像素），不含下方的名称。省略时为 200。`fill` 会占满所在位置的高度，该位置必须有自己的高度，例如仪表盘的小组件。',
    },
};
