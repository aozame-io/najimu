/** The descriptions of the props in busyArea of ui. */
export default {
  'What the user did is under way: nothing in the area can be changed or pressed until it is over.':
    {
      ja: '使う人がした操作が続いている間に付けます。終わるまで、中のものは変えることも押すこともできません。',
      zh: '用户的操作正在进行时设置。结束之前，里面的内容不能修改也不能点击。',
    },
  'What is under way, said to screen readers at once and shown after 0.3 seconds: `Saving`. Left out, the area only stops, for where a `Button` with `busy` beside it already says it.':
    {
      ja: '何をしているところかを書きます。例: `Saving`。読み上げソフトにはすぐ伝わり、画面には 0.3 秒たってから出ます。省くと止めるだけになります。横にある `busy` の `Button` がすでに伝えている所で使います。',
      zh: '正在做什么，例如 `Saving`。会立即告知屏幕阅读器，0.3 秒后显示在画面上。省略时只停住区域，用于旁边带 `busy` 的 `Button` 已经说明的地方。',
    },
  'Shows a button that stops what is under way, and is called when it is pressed.': {
    ja: '続いている操作を止めるボタンを出します。押されたときに呼ばれます。',
    zh: '显示一个停止当前操作的按钮，按下时调用。',
  },
  'The words of that button: `Cancel`.': {
    ja: 'そのボタンの文字。例: `Cancel`',
    zh: '该按钮的文字，例如 `Cancel`',
  },
  'Stops the whole page, with nothing inside it. Only for what must not be interrupted, such as a payment: give it `onCancel` whenever stopping is possible. Escape presses that button.':
    {
      ja: 'ページ全体を止めます。中には何も入れません。支払いのように、途中で触られると困る操作にだけ使います。止められる操作なら `onCancel` を渡します。Escape はそのボタンを押します。',
      zh: '停住整个页面，里面不放任何内容。只用于付款这类不能被打断的操作。只要可以停止，就传入 `onCancel`。按 Escape 等于按下该按钮。',
    },
  'The form, or the part of the page, that waits. Not with `page`.': {
    ja: '待たせるフォームやページの一部。`page` と一緒には使いません。',
    zh: '需要等待的表单或页面的一部分。不与 `page` 一起使用。',
  },
};
