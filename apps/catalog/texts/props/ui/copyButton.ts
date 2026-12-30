/** The descriptions of the props in copyButton of ui. */
export default {
  'Else `Copy`.': { ja: '省くと `Copy` です。', zh: '省略时为 `Copy`。' },
  'Shown, and said, once it is done: `Copied`.': {
    ja: '終わったときに画面に出て、読み上げられる言葉。例: `Copied`',
    zh: '完成后显示并朗读的文字：`Copied`。',
  },
  'The text that is copied, or a function that makes it once the button is pressed.': {
    ja: 'コピーする文字。ボタンを押したときに文字を作る関数も渡せます。',
    zh: '要复制的文本，或在按下按钮时生成文本的函数。',
  },
  'The picture that is copied: a file, an address, or a function that makes the file. It is copied as a PNG. With `text` too, the place it is pasted into takes the one it can show.':
    {
      ja: 'コピーする画像。ファイル、アドレス、ファイルを作る関数のどれかを渡します。PNG にしてコピーします。`text` も渡すと、貼り付ける先が表示できるほうを使います。',
      zh: '要复制的图片：文件、地址，或生成文件的函数。会以 PNG 格式复制。如果同时传入 `text`，粘贴的地方会使用它能显示的那一个。',
    },
  'Told when it is on the clipboard.': {
    ja: 'クリップボードに入ったときに呼ばれます。',
    zh: '放进剪贴板后调用。',
  },
  'Told what the browser said when nothing was copied, and what that means: `denied`, `unsupported` or `failed`. The words are shown here already.':
    {
      ja: 'コピーできなかったときに、ブラウザーが返したエラーと、その理由（`denied`、`unsupported`、`failed` のどれか）を受け取ります。理由の文はこの部品がもう出しています。',
      zh: '没能复制时，接收浏览器返回的错误和它的原因：`denied`、`unsupported` 或 `failed`。原因的文字已由此组件显示。',
    },
  "Other words for the reasons: `{ unsupported: 'Select the address and copy it.' }`.": {
    ja: "理由ごとの文を変えます。例: `{ unsupported: 'Select the address and copy it.' }`",
    zh: "替换各个原因的文字：`{ unsupported: 'Select the address and copy it.' }`。",
  },
};
