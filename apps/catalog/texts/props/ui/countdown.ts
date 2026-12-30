/** The descriptions of the props in countdown of ui. */
export default {
  'The moment it counts down to: a `Date`, a time in milliseconds, or text that `Date` reads.': {
    ja: '数え下ろす先の時点。`Date`、ミリ秒の数値、`Date` が読める文字列のどれかを渡します。',
    zh: '倒计时的目标时刻：`Date`、毫秒数，或 `Date` 能读取的文字。',
  },
  'What comes then, for screen readers: `Until the sale`.': {
    ja: 'そのとき何が来るのか。読み上げソフト用です。例: `Until the sale`',
    zh: '到时会发生什么，供屏幕阅读器使用：`Until the sale`。',
  },
  'Without the seconds: it then changes once a minute.': {
    ja: '秒を出しません。数字は 1 分に 1 回変わります。',
    zh: '不显示秒：这时每分钟变化一次。',
  },
  "The moment to count from. With it the numbers stand still, and a server writes the same as the browser. Without it, the browser's clock is used.":
    {
      ja: '数え始める時点。渡すと数字は止まり、サーバーとブラウザーが同じものを書きます。省くとブラウザーの時計を使います。',
      zh: '开始计算的时刻。传入后数字停住，服务器与浏览器输出相同。省略时使用浏览器的时钟。',
    },
  'Called once when the moment comes while the page is open.': {
    ja: 'ページを開いている間にその時点が来たときに、1 回呼ばれます。',
    zh: '页面打开期间那个时刻到来时调用一次。',
  },
};
