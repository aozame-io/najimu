/** The descriptions of the props in runCode of devtools. */
export default {
  'What the code threw, when it `failed`.': {
    ja: '`failed` のとき、コードが投げたエラー。',
    zh: '状态为 `failed` 时，代码抛出的错误。',
  },
  'The frame the code runs in. Put it on the page to see what `html` draws.': {
    ja: 'コードが動いているフレーム。`html` が描くものを見せるには、ページに置きます。',
    zh: '运行代码的框架。要看到 `html` 绘制的内容，请把它放到页面上。',
  },
  'Ends the run.': { ja: '実行を止めます。', zh: '停止运行。' },
  'How a run went: - `done`: it came to its end - `failed`: it threw, or is no JavaScript (`error`) - `timeout`: it did not come to its end in time and was ended - `stopped`: `stop()` ended it, or it sent far too much - `blocked`: the page does not let it run (its Content-Security-Policy)':
    {
      ja: '実行の終わり方。- `done`: 最後まで動いた - `failed`: エラーになったか、JavaScript として正しくない（`error`） - `timeout`: 時間内に終わらず止められた - `stopped`: `stop()` で止めたか、送る量が多すぎた - `blocked`: ページの Content-Security-Policy が実行を許さない',
      zh: '运行的结果。- `done`：已运行完毕 - `failed`：抛出了错误，或不是有效的 JavaScript（`error`） - `timeout`：未在时限内结束而被终止 - `stopped`：被 `stop()` 终止，或发送了过多内容 - `blocked`：页面不允许运行（其 Content-Security-Policy）',
    },
  'How long it took, in milliseconds.': {
    ja: 'かかった時間（ミリ秒）。',
    zh: '所用时间（毫秒）。',
  },
  'What the code gave, as text for people. Undefined when it gave nothing.': {
    ja: 'コードが返した値を、人が読む文字にしたもの。何も返さなければ undefined です。',
    zh: '代码返回的值，以便于阅读的文字表示。没有返回值时为 undefined。',
  },
  'What the code gave, as a copy (`structuredClone`). Undefined for what cannot be copied, such as a function. The code decides what this is: check it before use.':
    {
      ja: 'コードが返した値の写し（`structuredClone`）。関数のように写せない値では undefined です。中身はコードしだいなので、使う前に確かめます。',
      zh: '代码返回值的副本（`structuredClone`）。无法复制的值（如函数）为 undefined。内容由代码决定：使用前请先检查。',
    },
  "The HTML of the page the code runs in, `''` for an empty one. Without it the code runs in a worker: there is no `document`, and an endless loop can always be ended.":
    {
      ja: "コードを動かすページの HTML。空のページなら `''`。省くとワーカーで動き、`document` は無く、終わらないループも必ず止められます。",
      zh: "运行代码的页面 HTML，空页面用 `''`。省略时在 worker 中运行：没有 `document`，且总能终止无限循环。",
    },
  'What the code may do. Nothing of it, unless said.': {
    ja: 'コードに許すこと。書かなければ何も許しません。',
    zh: '允许代码做的事。未写明的一律不允许。',
  },
  'After this many milliseconds it is ended. `0` never ends it.': {
    ja: 'このミリ秒を過ぎると止めます。`0` なら止めません。',
    zh: '超过这个毫秒数后终止。`0` 表示永不终止。',
  },
  'Called for each line of the console.': {
    ja: 'コンソールの 1 行ごとに呼びます。',
    zh: '控制台每输出一行时调用。',
  },
  '`console.clear()` was called.': {
    ja: '`console.clear()` が呼ばれました。',
    zh: '调用了 `console.clear()`。',
  },
  'The console is full (`maxLines`): no more lines come.': {
    ja: 'コンソールがいっぱい（`maxLines`）になりました。もう行は来ません。',
    zh: '控制台已满（`maxLines`）：不会再有新的行。',
  },
  'Where the page of `html` is put. Else at the end of the document.': {
    ja: '`html` のページを置く場所。省くと文書の最後です。',
    zh: '放置 `html` 页面的位置。省略时在文档末尾。',
  },
  'What is in the page of `html`, for screen readers.': {
    ja: '`html` のページが何かを、スクリーンリーダーに伝えます。',
    zh: '说明 `html` 页面的内容，供屏幕阅读器使用。',
  },
  'Done when the code has come to its end, or has been ended. Never fails.': {
    ja: 'コードが最後まで動くか、止められると解決します。失敗（reject）はしません。',
    zh: '代码运行完毕或被终止时完成。不会失败。',
  },
  'Done when nothing runs any more, with how that came. Timers and the page go on after `result`: in a worker until `timeout`, in a page until `stop()`, or until the page answers no more (`timeout`).':
    {
      ja: '何も動かなくなると、終わり方とともに解決します。タイマーやページは `result` の後も動き続けます。ワーカーでは `timeout` まで、ページでは `stop()` を呼ぶか、応答しなくなる（`timeout`）までです。',
      zh: '不再有任何内容运行时完成，并给出结束方式。计时器和页面在 `result` 之后仍会继续：worker 中直到 `timeout`，页面中直到 `stop()` 或页面不再响应（`timeout`）。',
    },
};
