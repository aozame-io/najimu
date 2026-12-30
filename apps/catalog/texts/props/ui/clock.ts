/** The descriptions of the props in clock of ui. */
export default {
  'Left out, the language of the provider or of the page.': {
    ja: '省くと、プロバイダーかページの言語になります。',
    zh: '省略时使用 provider 或页面的语言。',
  },
  'Digits, or a face with hands.': {
    ja: '数字か、針のある文字盤か。',
    zh: '数字，或带指针的表盘。',
  },
  'The time zone it shows, by its IANA name: `Asia/Tokyo`. Left out, that of the device.': {
    ja: '見せるタイムゾーン。IANA の名前で渡します。例: `Asia/Tokyo`。省くと端末のタイムゾーンになります。',
    zh: '显示的时区，用 IANA 名称：`Asia/Tokyo`。省略时为设备的时区。',
  },
  'Shows the seconds too: as digits, or as a third hand.': {
    ja: '秒も見せます。数字では秒の桁、文字盤では 3 本目の針になります。',
    zh: '也显示秒：数字形式，或第三根指针。',
  },
  '12 hours with AM and PM, or 24 hours. Left out, as the country of the language does.': {
    ja: '午前・午後の付く 12 時間制か、24 時間制か。省くと、言語の国の書き方に従います。',
    zh: '带上午、下午的 12 小时制，或 24 小时制。省略时按该语言所在国家的习惯。',
  },
  'Shows the day below the time: in another time zone it may be another day.': {
    ja: '時刻の下に日付を出します。タイムゾーンが違うと日付も違うことがあります。',
    zh: '在时间下方显示日期：在别的时区可能是另一天。',
  },
  "A fixed moment to show: a `Date`, a time in milliseconds, or text that `Date` reads. With it the clock stands still, and a server writes the same as the browser. Without it, the browser's clock is used and the time keeps up with it.":
    {
      ja: '見せる時点を固定します。`Date`、ミリ秒の数値、`Date` が読める文字列のどれかを渡します。渡すと時計は止まり、サーバーとブラウザーが同じものを書きます。省くとブラウザーの時計を使い、時刻は時計に合わせて変わります。',
      zh: '要显示的固定时刻：`Date`、毫秒数，或 `Date` 能读取的文字。传入后时钟停住，服务器与浏览器输出相同。省略时使用浏览器的时钟，时间随之更新。',
    },
};
