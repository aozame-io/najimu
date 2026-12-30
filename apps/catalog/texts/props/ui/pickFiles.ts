/** The descriptions of the props in pickFiles of ui. */
export default {
  'The window was closed without a file. For an app that waits: one of the three always comes.': {
    ja: 'ファイルを選ばずに窓が閉じられました。結果を待つアプリでは、3 つのうちどれかが必ず呼ばれます。',
    zh: '没有选择文件就关闭了窗口。对于等待结果的应用：三者之一一定会被调用。',
  },
  'More than one file at a time.': {
    ja: '一度に 2 つ以上のファイルを選べます。',
    zh: '一次可以选择多个文件。',
  },
  'The files that were chosen. Look at them on the server too: the type comes from the name.': {
    ja: '選ばれたファイル。サーバーでも確かめてください。種類は名前から決まるだけです。',
    zh: '选中的文件。请在服务器上也检查一次：类型只由文件名决定。',
  },
  'Files that `accept` does not name, which the window of the system lets people choose. Say so.': {
    ja: '`accept` に合わないファイル。OS の窓では選べることがあります。使う人に知らせてください。',
    zh: '不符合 `accept` 的文件，在系统的窗口中也可能选到。请告知用户。',
  },
  'A whole folder, with the folders in it. `webkitRelativePath` of each file says where it was. A browser that cannot do it asks for files.':
    {
      ja: 'フォルダごと、中のフォルダも選びます。元の場所は、各ファイルの `webkitRelativePath` で分かります。できないブラウザーでは、ファイルを選びます。',
      zh: '选择整个文件夹，包括其中的文件夹。每个文件原来的位置见 `webkitRelativePath`。不支持的浏览器会改为选择文件。',
    },
};
