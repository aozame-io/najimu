/** The descriptions of the props in waterfall of charts. */
export default {
  'What the chart shows, in a few words: the name of the list for screen readers.': {
    ja: '何のチャートかを短い言葉で。スクリーンリーダーが読む一覧の名前になります。',
    zh: '用几个词说明图表显示什么：屏幕阅读器读出的列表名称。',
  },
  'The address of its page: the name is then a link.': {
    ja: 'そのページのアドレス。渡すと名前がリンクになります。',
    zh: '其页面的地址。传入后名称会成为链接。',
  },
  'What changed.': { ja: '何が変わったか。', zh: '什么发生了变化。' },
  'By how much: above zero for more, below zero for less.': {
    ja: 'どれだけ変わったか。増えたら正の数、減ったら負の数。',
    zh: '变化了多少：增加为正数，减少为负数。',
  },
  "What it was before: `{ label: 'Last week', value: 120 }`. Left out, the changes start at zero.":
    {
      ja: "変わる前の数: `{ label: '先週', value: 120 }`。省くと、増減は 0 から始まります。",
      zh: "变化之前的数字：`{ label: '上周', value: 120 }`。省略时从零开始。",
    },
  'The changes, in the order they are shown. Up to about ten; put the small ones together.': {
    ja: '増減を、見せる順に。10 個くらいまでにし、小さいものは 1 つにまとめてください。',
    zh: '各项增减，按显示顺序排列。最多十项左右，较小的请合并成一项。',
  },
  'The name of the last bar, such as `This week`. Its number is the start and all changes together.':
    {
      ja: '最後の棒の名前。`今週` など。数は、最初の数にすべての増減を足したものになります。',
      zh: '最后一根柱子的名称，例如 `本周`。其数字是起始数字与全部增减之和。',
    },
  'How numbers are written: options of `Intl.NumberFormat`, or a function. Changes get a plus or a minus.':
    {
      ja: '数の書き方。`Intl.NumberFormat` のオプションか関数。増減にはプラスかマイナスが付きます。',
      zh: '数字的写法：`Intl.NumberFormat` 的选项或函数。增减会带上加号或减号。',
    },
  'The number where the bars start. Left out, zero, unless the changes would then be too small to see. The first and the last bar fade out where they are cut off.':
    {
      ja: '棒が始まる数。省くと 0 です。ただし、それでは増減が小さすぎて見えないときは、途中の数から始めます。最初と最後の棒は、切れている端がぼやけます。',
      zh: '柱子起始处的数字。省略时为零，但若增减会因此小到看不清，则从中间的数字开始。第一根和最后一根柱子在截断处渐隐。',
    },
  'The color of what got more. Left out, the first of the chart colors.': {
    ja: '増えたものの色。省くと、チャートの 1 番目の色。',
    zh: '增加部分的颜色。省略时为第一种图表颜色。',
  },
  'The color of what got less. Left out, the second of the chart colors.': {
    ja: '減ったものの色。省くと、チャートの 2 番目の色。',
    zh: '减少部分的颜色。省略时为第二种图表颜色。',
  },
};
