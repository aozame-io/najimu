/** The descriptions of the props in stateTimeline of charts. */
export default {
  'From top to bottom.': { ja: '上から下への順です。', zh: '从上到下。' },
  'The states there are, with their names and colors.': {
    ja: '状態の種類と、その名前と色。',
    zh: '有哪些状态，以及各自的名称和颜色。',
  },
  'The time where the chart starts, written as in the spans.': {
    ja: '描く期間の始まり。`spans` と同じ書き方です。',
    zh: '图表开始的时间，写法与 `spans` 相同。',
  },
  'The time where it ends.': { ja: '描く期間の終わり。', zh: '图表结束的时间。' },
  'The key of the state whose share of the time is at the end of each row: `up`, for how long a service was there.':
    {
      ja: '行の端に、この状態だった時間の割合を出します。サービスが動いていた割合なら `up` のように、状態のキーを渡します。',
      zh: '状态的键，每行末尾显示处于该状态的时间比例：例如 `up`，表示服务可用的时间。',
    },
  '`false` takes away the link that opens the spans as a table. Screen readers get the table either way.':
    {
      ja: '`false` にすると、期間を表で開くリンクが消えます。スクリーンリーダーには、どちらでも表が渡ります。',
      zh: '`false` 会去掉以表格打开各时间段的链接。屏幕阅读器始终可以读到表格。',
    },
  'A locale for the times, such as `de-DE`. Left out, that of `UiProvider`, then of the page.': {
    ja: '時刻のロケール。`de-DE` など。省くと `UiProvider` のもの、それも無ければページのものです。',
    zh: '时间的区域设置，例如 `de-DE`。省略时用 `UiProvider` 的，其次是页面的。',
  },
  'What was in these states: `Payments`.': {
    ja: '何の状態か。`決済` など。',
    zh: '处于这些状态的是什么：`支付`。',
  },
  'From the first to the last. Where there is none, nothing is known.': {
    ja: '始めから終わりまでの順に並べます。何も無い所は、わからない時間として空きます。',
    zh: '从最早到最晚排列。没有内容的地方表示情况未知。',
  },
  'The address of its page. The name is then a link.': {
    ja: 'ページのアドレス。渡すと名前がリンクになります。',
    zh: '页面的地址。传入后名称会成为链接。',
  },
  'When it began: `2026-12-22T09:30` as a clock on the wall shows it, without a time zone.': {
    ja: '始まった時刻。`2026-12-22T09:30` のように、壁の時計が示すとおりに、タイムゾーンを付けずに書きます。',
    zh: '开始的时间：`2026-12-22T09:30`，即墙上时钟显示的时间，不带时区。',
  },
  'The key of its state.': { ja: '状態のキー。', zh: '状态的键。' },
  'When it was over. Left out, it goes on until the next one, or to the end.': {
    ja: '終わった時刻。省くと、次の始まりか、最後まで続きます。',
    zh: '结束的时间。省略时持续到下一段开始或到最后。',
  },
  'What is under `state` in the spans that are in it.': {
    ja: 'この状態の期間が `state` に持つキー。',
    zh: '处于该状态的时间段在 `state` 中写的键。',
  },
  'Its name, for the legend, the hover and the table: `Down`.': {
    ja: '状態の名前。凡例と、マウスを乗せたときと、表に出ます。`停止` など。',
    zh: '名称，用于图例、悬停提示和表格：`停止`。',
  },
  'Whether it is good or bad. It counts before `color`.': {
    ja: '良い状態か悪い状態か。`color` より優先されます。',
    zh: '是好还是坏。优先于 `color`。',
  },
  'Left out, the states take the chart colors in order.': {
    ja: '省くと、チャートの色を順に使います。',
    zh: '省略时，各状态依次使用图表颜色。',
  },
};
