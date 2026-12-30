/** The descriptions of the props in logView of dashboard. */
export default {
  'A locale for the dates, such as `de-DE`. Left out, that of `UiProvider`, then of the page.': {
    ja: '日付のロケール。`de-DE` など。省くと `UiProvider` のもの、それも無ければページのものです。',
    zh: '日期的区域设置，例如 `de-DE`。省略时用 `UiProvider` 的，其次是页面的。',
  },
  'In the order they are shown.': { ja: '表示する順に並べます。', zh: '按显示的顺序排列。' },
  'Long lines go on below. Else they end at the edge, and are whole when opened.': {
    ja: '長い行を折り返します。付けないと端で切れ、開くと全部読めます。',
    zh: '长行换行显示。否则在边缘处截断，展开后可看到全部。',
  },
  'Shows a button at each field, to look for the lines with the same value.': {
    ja: 'それぞれの項目にボタンが付き、同じ値の行を探せます。',
    zh: '在每个字段处显示按钮，用于查找具有相同值的行。',
  },
  'Stays at the end while new lines come, until the reader scrolls away. For lines with the newest last.':
    {
      ja: '新しい行が来ても末尾を見せ続けます。読む人がスクロールして離れると止まります。新しい行が最後に来る並びで使います。',
      zh: '有新行时保持在末尾，直到读者滚动离开。用于最新行在最后的情况。',
    },
  'The height in pixels. Left out, 360.': {
    ja: '高さ（ピクセル）。省くと 360 です。',
    zh: '高度（像素）。省略时为 360。',
  },
  'What shows when there is no line, and nothing is loading or failed.': {
    ja: '1 行も無く、読み込み中でも失敗でもないときに出すもの。',
    zh: '没有任何行，也没有在加载或失败时显示的内容。',
  },
  'What the lines are of, for screen readers: `Logs of the shop`.': {
    ja: '何のログか。スクリーンリーダー用です。`店のログ` など。',
    zh: '是什么的日志，供屏幕阅读器使用：`商店的日志`。',
  },
  'Words to mark in the lines, as they were searched for.': {
    ja: '行の中で目立たせる言葉。検索した言葉を渡します。',
    zh: '在各行中标出的词，即搜索的词。',
  },
  'How serious the line is. It gives the line its color.': {
    ja: 'その行の重さ。行の色が決まります。',
    zh: '这一行的严重程度，决定它的颜色。',
  },
  'Tells the lines apart.': { ja: '行を見分ける id。', zh: '用于区分各行。' },
  'When, as a clock on the wall shows it: `2026-12-22T09:30:15.120`.': {
    ja: '日時。その場所の時計で見たままに書きます。`2026-12-22T09:30:15.120` など。',
    zh: '时间，按当地时钟显示的写法：`2026-12-22T09:30:15.120`。',
  },
  'The line as it was written.': { ja: '書かれたままの行。', zh: '原样写下的行。' },
  'What is known beside the text. The line can be opened to read it.': {
    ja: '文のほかにわかっていること。行を開くと読めます。',
    zh: '除文字外的其他信息。展开该行即可阅读。',
  },
};
