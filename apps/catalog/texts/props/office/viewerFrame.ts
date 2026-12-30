/** The descriptions of the props in viewerFrame of office. */
export default {
  'The file: its address, or its bytes (`Uint8Array`, `ArrayBuffer`, `Blob`). Keep the same object while the file is the same.':
    {
      ja: 'ファイルのアドレスかバイト列（`Uint8Array`、`ArrayBuffer`、`Blob`）。ファイルが同じあいだは同じオブジェクトを渡します。',
      zh: '文件的地址，或它的字节（`Uint8Array`、`ArrayBuffer`、`Blob`）。文件不变时请传入同一个对象。',
    },
  'The file could not be shown. `error.kind` says why: `missing`, `network`, `invalid`, `password`, `old`, `large`…':
    {
      ja: 'ファイルを表示できなかったときに呼ばれます。理由は `error.kind` に入ります（`missing`、`network`、`invalid`、`password`、`old`、`large` など）。',
      zh: '文件无法显示。`error.kind` 说明原因：`missing`、`network`、`invalid`、`password`、`old`、`large` 等。',
    },
  'A locale for the words, the numbers and the days, such as `ja`. Left out, that of `UiProvider`, then of the page.':
    {
      ja: '言葉と数字と日付のロケール（`ja` など）。省くと `UiProvider` のロケール、それも無ければページのロケール。',
      zh: '文字、数字和日期使用的语言区域，例如 `ja`。省略时用 `UiProvider` 的，其次用页面的。',
    },
  'What the file is, in a few words: the name of the viewer for screen readers.': {
    ja: '何のファイルかを短く書きます。スクリーンリーダーが読むビューアーの名前になります。',
    zh: '用几个词说明这是什么文件：屏幕阅读器读出的查看器名称。',
  },
  'A button that saves the file. A text is the name of the saved file.': {
    ja: 'ファイルを保存するボタン。文字列を渡すと、保存するファイルの名前になります。',
    zh: '保存文件的按钮。传入文字时，它是保存的文件名。',
  },
  "Sends the app's cookies along when the file is on another origin.": {
    ja: 'ファイルが別のオリジンにあるときに、アプリの Cookie も一緒に送ります。',
    zh: '文件在另一个源上时，一并发送应用的 Cookie。',
  },
  "Words of your own in place of ours: `{ download: 'Save' }`.": {
    ja: "用意された言葉の代わりに使う言葉。`{ download: 'Save' }` のように書きます。",
    zh: "用你自己的文字替换内置的文字：`{ download: 'Save' }`。",
  },
};
