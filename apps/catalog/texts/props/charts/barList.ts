/** The descriptions of the props in barList of charts. */
export default {
  '`null` where there is no number: a dash stands in its place, and there is no bar.': {
    ja: '数が無いときは `null`。「–」と出て、棒は付きません。',
    zh: '没有数字时为 `null`：显示“–”，并且没有条形。',
  },
  'A few words after the name, quieter than it, such as `of 40 calls`. A `Badge` or a `Link` can stand there too.':
    {
      ja: '名前の後ろに、名前より控えめに出す短い言葉。「40 件のうち」など。`Badge` や `Link` も置けます。',
      zh: '名称后面的几个字，比名称低调，例如“共 40 个电话”。也可以放 `Badge` 或 `Link`。',
    },
  'For its place on the page, such as the width.': {
    ja: '幅など、ページの中での置き方のため。',
    zh: '用于在页面中的位置，例如宽度。',
  },
  'A locale for the numbers, such as `de-DE`. Left out, that of `UiProvider`, then of the page.': {
    ja: '数字のロケール（`de-DE` など）。省くと `UiProvider` のもの、それも無ければページのもの。',
    zh: '数值使用的区域设置，例如 `de-DE`。省略时用 `UiProvider` 的，其次用页面的。',
  },
  'What is compared, in a few words: the name of the list for screen readers.': {
    ja: '何を比べるかを短い言葉で。読み上げソフトに伝わる、リストの名前です。',
    zh: '用几个词说明比较的是什么：屏幕阅读器读出的列表名称。',
  },
  'In the order they are shown: sort them yourself, best with the largest first.': {
    ja: '表示する順に。並べ替えはアプリの側でします。大きいものから並べるのがおすすめです。',
    zh: '按显示的顺序。请自行排序，最好从大到小。',
  },
  'How numbers are written: options of `Intl.NumberFormat`, or a function.': {
    ja: '数の書き方。`Intl.NumberFormat` のオプションか関数。',
    zh: '数字的写法：`Intl.NumberFormat` 的选项，或一个函数。',
  },
  'The number that fills the whole line, such as 1 for shares. Left out, the largest.': {
    ja: '線の端まで届く数。割合なら 1。省くと、いちばん大きい数です。',
    zh: '占满整行的数值，例如比例用 1。省略时为最大的数值。',
  },
  'The color of all bars. Left out, the main color of the app.': {
    ja: '全部の棒の色。省くと、アプリの主な色です。',
    zh: '所有条形的颜色。省略时为应用的主色。',
  },
  'Its name. A `Link` makes the way to its page.': {
    ja: '名前。`Link` を渡すと、そのページへ行けます。',
    zh: '名称。传入 `Link` 就能前往对应的页面。',
  },
  'A color of its own, such as for the one that is meant.': {
    ja: 'この行だけの色。目立たせたい 1 つに使います。',
    zh: '这一行单独的颜色，例如用于要突出的那一个。',
  },
  '`fill`: as high as what the list is in, with as many rows as fit into it, from the top. It has to have a height, as a widget of a dashboard does. Screen readers get all rows. Left out, all of them show.':
    {
      ja: '`fill` にすると、置いた所と同じ高さになり、上から入る行だけを出します。置く所には、ダッシュボードのウィジェットのように決まった高さが要ります。スクリーンリーダーは全部の行を読みます。省くと全部の行を出します。',
      zh: '`fill`：与所在位置同高，从上往下只显示放得下的行。该位置必须有高度，例如仪表盘的小组件。屏幕阅读器可以读到所有行。省略时显示所有行。',
    },
};
