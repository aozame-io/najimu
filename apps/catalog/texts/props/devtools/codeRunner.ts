/** The descriptions of the props in codeRunner of devtools. */
export default {
  'What the code is, for screen readers: `The example with a loop`.': {
    ja: 'コードの説明。読み上げソフト用です。例: `The example with a loop`',
    zh: '代码的说明，供屏幕阅读器使用：`The example with a loop`。',
  },
  'The JavaScript to run. `await` works at the top, `return` gives a value back, and so does a single expression such as `1 + 1`. TypeScript is not JavaScript: it does not run.':
    {
      ja: '実行する JavaScript。いちばん外側で `await` を使えます。値は `return` で返します。`1 + 1` のような 1 つの式だけなら、その値を返します。TypeScript は JavaScript ではないので動きません。',
      zh: '要运行的 JavaScript。最外层可以使用 `await`，用 `return` 返回值；只有一个表达式（如 `1 + 1`）时返回它的值。TypeScript 不是 JavaScript，不能运行。',
    },
  'Variables for the code, by name. They are copied (`structuredClone`): no functions, no elements.':
    {
      ja: 'コードに渡す変数を、名前ごとに書きます。コピーして渡す（`structuredClone`）ので、関数や要素は渡せません。',
      zh: '交给代码的变量，按名称书写。它们会被复制（`structuredClone`）：不能传函数和元素。',
    },
  "The HTML of the page the code runs in, `''` for an empty one. The page is shown. Without it the code runs in a worker: there is no `document`, and an endless loop can always be ended. Scripts and `onclick` in the HTML do not run, only `code` does.":
    {
      ja: "コードが動くページの HTML。空なら `''`。ページは表示されます。渡さないとコードは Worker で動きます。そのときは `document` が無く、無限ループもいつでも終了できます。HTML の中のスクリプトと `onclick` は動かず、動くのは `code` だけです。",
      zh: "代码所在页面的 HTML，空页面写 `''`。这个页面会显示出来。没有它时代码在 Worker 中运行：没有 `document`，无限循环随时可以结束。HTML 中的脚本和 `onclick` 不会运行，只有 `code` 会。",
    },
  'The height of that page, in pixels or as any CSS length.': {
    ja: 'そのページの高さ。ピクセルの数か、CSS の長さ。',
    zh: '该页面的高度，像素数或任意 CSS 长度。',
  },
  'Gives that page the theme of where it is: light or dark, and the colors and sizes as `--najimu-*` properties, for its CSS to use.':
    {
      ja: 'そのページに、置いた場所のテーマを渡します。ライトとダークの別と、CSS で使う `--najimu-*` のプロパティ（色と大きさ）です。',
      zh: '把所在位置的主题交给该页面：浅色或深色，以及供其 CSS 使用的 `--najimu-*` 属性（颜色和大小）。',
    },
  "What the code may do: `network` (`true`, or a list of origins), `dialogs`, `popups`, `downloads`. It may do none of these unless you say so. The app's page, its cookies and its storage are out of its reach whatever you say.":
    {
      ja: 'コードに許すこと: `network`（`true` かオリジンの一覧）、`dialogs`、`popups`、`downloads`。書かなければどれもできません。どう書いても、アプリのページ、Cookie、保存したデータには触れられません。',
      zh: '代码可以做的事：`network`（`true` 或源的列表）、`dialogs`、`popups`、`downloads`。除非写明，否则都不能做。无论怎样写，它都接触不到应用的页面、Cookie 和存储。',
    },
  'After this many milliseconds the code is ended. `0` never ends it.': {
    ja: 'このミリ秒が過ぎるとコードを終了します。`0` なら終了しません。',
    zh: '超过这么多毫秒就结束代码。`0` 表示从不结束。',
  },
  'The console takes this many lines in one run. The rest is dropped.': {
    ja: '1 回の実行でコンソールが受け取る行数。残りは捨てます。',
    zh: '一次运行中控制台接收的行数。其余的会被丢弃。',
  },
  'Runs the code as soon as it is there, and again after it has changed. Else it waits for the button.':
    {
      ja: 'コードが表示されたときに実行し、変わったあとにも実行します。付けなければボタンを待ちます。',
      zh: '代码一显示就运行，改变后再次运行。否则等待按钮。',
    },
  'The code has come to its end, or has been ended: what it gave, or the error.': {
    ja: 'コードが終わったか、終了させられたときに呼ばれます。返した値かエラーを受け取ります。',
    zh: '代码已经结束，或被结束：它返回的值，或错误。',
  },
};
