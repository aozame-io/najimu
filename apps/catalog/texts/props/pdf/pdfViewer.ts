/** The descriptions of the props in pdfViewer of pdf. */
export default {
  'The PDF: its address, or its bytes (`Uint8Array`, `ArrayBuffer`, `Blob`). Keep the same object while the file is the same.':
    {
      ja: 'PDF のアドレスかバイト列（`Uint8Array`、`ArrayBuffer`、`Blob`）。ファイルが同じあいだは同じオブジェクトを渡します。',
      zh: 'PDF 的地址，或它的字节（`Uint8Array`、`ArrayBuffer`、`Blob`）。文件不变时请传入同一个对象。',
    },
  'The page to show, from 1. When it changes, the viewer goes there. Left out, the first.': {
    ja: '表示するページ。1 から数えます。変わると、ビューアーがそのページに移動します。省くと最初のページ。',
    zh: '要显示的页，从 1 开始。它变化时，查看器会跳到那一页。省略时为第一页。',
  },
  'The page that fills most of the viewer changed, by scrolling or by the buttons.': {
    ja: 'ビューアーをいちばん広く占めるページが、スクロールかボタンで変わったときに呼ばれます。',
    zh: '占据查看器最多的页因滚动或按钮而改变时调用。',
  },
  '`width` fills the width, `page` shows a whole page, a number is a scale (1 is 100%). Left out, `width`.':
    {
      ja: '`width` は幅いっぱい、`page` は 1 ページ全体、数は倍率（1 が 100%）。省くと `width`。',
      zh: '`width` 占满宽度，`page` 显示整页，数字是比例（1 为 100%）。省略时为 `width`。',
    },
  'The reader chose another scale or fit.': {
    ja: '読者が別の倍率か合わせ方を選んだときに呼ばれます。',
    zh: '读者选择了别的比例或适应方式时调用。',
  },
  "The address of a copy of pdf.js's `pdf.worker.min.mjs`. Left out, a large file holds the page up while it opens.":
    {
      ja: 'pdf.js の `pdf.worker.min.mjs` のコピーのアドレス。省くと、大きなファイルを開くあいだ画面が止まります。',
      zh: 'pdf.js 的 `pdf.worker.min.mjs` 副本的地址。省略时，打开大文件会让页面停顿。',
    },
  'The address of a folder with copies of `cmaps/`, `standard_fonts/`, `wasm/` and `iccs/` of `pdfjs-dist`.':
    {
      ja: '`pdfjs-dist` の `cmaps/`・`standard_fonts/`・`wasm/`・`iccs/` のコピーを置いたフォルダのアドレス。',
      zh: '存放 `pdfjs-dist` 的 `cmaps/`、`standard_fonts/`、`wasm/` 和 `iccs/` 副本的文件夹地址。',
    },
  'For a file that is protected by a password.': {
    ja: 'パスワードで保護されたファイルに使います。',
    zh: '用于受密码保护的文件。',
  },
  'The file is open: how many pages it has.': {
    ja: 'ファイルが開いたときに呼ばれます。ページの数が渡されます。',
    zh: '文件已打开时调用，并给出页数。',
  },
  'The file could not be opened. `error.kind` says why: `missing`, `network`, `invalid`, `password`…':
    {
      ja: 'ファイルを開けなかったときに呼ばれます。理由は `error.kind` に入ります（`missing`、`network`、`invalid`、`password` など）。',
      zh: '文件无法打开时调用。原因在 `error.kind` 中：`missing`、`network`、`invalid`、`password` 等。',
    },
  'What reads the PDF. Left out, pdf.js (`pdfjs-dist`, which the app installs).': {
    ja: 'PDF を読むもの。省くと pdf.js（アプリがインストールする `pdfjs-dist`）。',
    zh: '读取 PDF 的引擎。省略时为 pdf.js（由应用安装的 `pdfjs-dist`）。',
  },
  '`false` leaves out the links of the pages: those to an address open in another tab, those to a page go there.':
    {
      ja: '`false` でページのリンクを外します。付けたままなら、アドレスへのリンクは別のタブで開き、ページへのリンクはそのページへ移動します。',
      zh: '`false` 去掉页面上的链接。保留时，指向地址的链接在另一个标签页中打开，指向页面的链接会到那一页。',
    },
  "`false` takes away the button that shows small pictures of the pages; `'open'` shows them from the start.":
    {
      ja: "`false` でページの小さな絵を出すボタンを外します。`'open'` なら最初から絵の列が出ます。",
      zh: "`false` 去掉显示页面小图的按钮；`'open'` 让小图从一开始就显示。",
    },
  '`false` takes the search away: the button, and Ctrl+F while the viewer has the keyboard.': {
    ja: '`false` で検索を外します。ボタンと、ビューアーにキーボードがあるあいだの Ctrl+F の両方が無くなります。',
    zh: '`false` 去掉查找：按钮，以及键盘在查看器里时的 Ctrl+F。',
  },
};
