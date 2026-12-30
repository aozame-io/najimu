/** The descriptions of the props in filePreview of files. */
export default {
  'The files to go through, in the order of the list. Folders are passed over.': {
    ja: '順に見ていくファイル。リストと同じ順に並べます。フォルダは飛ばします。',
    zh: '依次查看的文件，顺序与列表相同。文件夹会被跳过。',
  },
  'The id of the file that is shown. Left out, the preview is closed.': {
    ja: '見せるファイルの id。省くとプレビューは閉じています。',
    zh: '要显示的文件的 id。省略时预览处于关闭状态。',
  },
  'Another file is asked for, or `undefined` when it is closed.': {
    ja: '別のファイルに移るときに、その id が渡されます。閉じるときは `undefined` です。',
    zh: '切换到其他文件时收到它的 id；关闭时为 `undefined`。',
  },
  'What is in the file, by its kind: an `Image`, a `Video`, a `PdfViewer`. Return nothing for one that cannot be shown: its sign and a few words stand there then.':
    {
      ja: 'ファイルの中身。種類に合わせて `Image`、`Video`、`PdfViewer` などを返します。見せられないファイルでは何も返しません。その種類の印と短い文が代わりに出ます。',
      zh: '文件的内容，按种类返回 `Image`、`Video`、`PdfViewer` 等。无法显示的文件不返回任何内容，这时会显示该种类的图标和一句话。',
    },
  'What opens the files that `children` returns nothing for, by the ends of their names. The first that fits is used.':
    {
      ja: '`children` が何も返さなかったファイルを開くもの。拡張子に合う最初の 1 つを使います。',
      zh: '用来打开 `children` 没有返回内容的文件，按扩展名选择，使用第一个匹配的。',
    },
  'Where the `viewers` get a file from: its address, a function that fetches it, or a `Blob`.': {
    ja: '`viewers` に渡すファイルの取り込み元。URL、取り込む関数、`Blob` のどれかを返します。',
    zh: '`viewers` 从哪里获取文件：地址、获取文件的函数或 `Blob`。',
  },
  'The buttons at the top, such as to download and to share.': {
    ja: '上に並べるボタン。ダウンロードや共有などです。',
    zh: '顶部的按钮，例如下载和共享。',
  },
};
