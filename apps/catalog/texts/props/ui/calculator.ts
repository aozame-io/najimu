/** The descriptions of the props in calculator of ui. */
export default {
  'Its name for screen readers. Left out, `Calculator` in the language of the app.': {
    ja: '読み上げソフト用の名前。省くと、アプリの言語の「電卓」になります。',
    zh: '供屏幕阅读器使用的名称。省略时为应用语言中的“计算器”。',
  },
  'The number it starts with, such as what stands in the field it was opened from.': {
    ja: '最初に出す数。開いた元の入力欄に入っている数などを渡します。',
    zh: '开始时显示的数，例如打开它的输入框里的数。',
  },
  'Called at each `=` with the result, as a number and as text with all its digits (`"0.3"`).': {
    ja: '`=` のたびに呼ばれます。結果を数値と、すべての桁が入った文字列（`"0.3"`）で受け取ります。',
    zh: '每次按 `=` 时调用，得到结果的数值和包含全部位数的文本（`"0.3"`）。',
  },
  'Adds a button that gives the app the number and its text. A sum that waits for `=` is done first.':
    {
      ja: '数値とその文字列をアプリに渡すボタンを足します。`=` を待っている計算は先に済ませます。',
      zh: '添加一个按钮，把数值和它的文本交给应用。还在等 `=` 的计算会先算完。',
    },
  'The text of that button. Left out, `Use this number` in the language of the app.': {
    ja: 'そのボタンの文字。省くと、アプリの言語の「この数を使う」になります。',
    zh: '这个按钮的文字。省略时为应用语言中的“使用这个数”。',
  },
  'The language of the digits, the point and the grouping. Left out, the language of the app.': {
    ja: '数字、小数点、桁区切りの言語。省くと、アプリの言語になります。',
    zh: '数字、小数点和分组所用的语言。省略时为应用的语言。',
  },
};
