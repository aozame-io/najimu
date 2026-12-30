/** The descriptions of the props in documentTabs of ui. */
export default {
  'Ties the tabs to their `TabPanel`: the same `id` there as `tabs`. In a `DragArea` also the id of the list.':
    {
      ja: 'タブと `TabPanel` を結び付けます。そちらの `tabs` と同じ `id` にします。`DragArea` の中では、一覧の id にもなります。',
      zh: '把标签页与 `TabPanel` 关联起来：与那里的 `tabs` 使用同一个 `id`。在 `DragArea` 中，它也是列表的 id。',
    },
  'What is open in it, for screen readers: `Open files`.': {
    ja: '何が開いているか。読み上げソフト用です。例: `Open files`',
    zh: '其中打开的是什么，供屏幕阅读器使用，例如 `Open files`。',
  },
  'Called when a tab should close: ask first when it is `unsaved`. `next` is the tab to select then, and undefined after the last one. Left out, the tabs cannot be closed.':
    {
      ja: 'タブを閉じようとしたときに呼ばれます。`unsaved` なら、先に使う人に確認してください。`next` は次に選ぶタブで、最後の 1 つを閉じたあとは undefined です。省くとタブは閉じられません。',
      zh: '要关闭标签页时调用。如果是 `unsaved`，请先询问用户。`next` 是接下来应选中的标签页，关闭最后一个之后为 undefined。省略时不能关闭标签页。',
    },
  'Called with all of them, in the new order. For tabs that also go to other rows, leave it out, and put all rows in one `DragArea`.':
    {
      ja: '新しい順番の全部を受け取ります。別の列へも移せるようにするときは省き、全部の列を 1 つの `DragArea` に入れます。',
      zh: '收到新顺序的全部标签页。如果标签页还要移到其他行，请省略它，并把所有行放进同一个 `DragArea`。',
    },
  'Lets tabs go to other windows of your app, and come from them. In a `DragArea`, give it to that.':
    {
      ja: 'アプリのほかのウィンドウとの間で、タブを動かせるようにします。`DragArea` の中では、`DragArea` に渡します。',
      zh: '让标签页可以在应用的不同窗口之间移动。在 `DragArea` 中时，请传给 `DragArea`。',
    },
  'Its name, such as that of the file. A long one ends with dots, and the tooltip has all of it.': {
    ja: '名前。ファイルの名前など。長いときは「…」で縮め、全体はツールチップに出ます。',
    zh: '名称，例如文件名。过长时以“…”缩短，完整内容显示在工具提示中。',
  },
  'Before the title.': { ja: '名前の前に置くもの。', zh: '放在名称前面的内容。' },
  'Marks it with a dot: closing it now would lose something.': {
    ja: '点の印を付けます。いま閉じると失われるものがあるときに。',
    zh: '加上圆点标记：现在关闭会丢失内容。',
  },
  'Tells the tabs apart.': { ja: 'タブを見分けるもの。', zh: '用来区分各个标签页。' },
  'What is open, in the order of the tabs.': {
    ja: '開いているもの。タブの順に並べます。',
    zh: '已打开的内容，按标签页的顺序排列。',
  },
  'The id of the tab that shows.': { ja: '見せているタブの id。', zh: '当前显示的标签页的 id。' },
  'Another tab was chosen. Called with its id.': {
    ja: '別のタブが選ばれました。その id を渡します。',
    zh: '选择了另一个标签页。传入它的 id。',
  },
};
