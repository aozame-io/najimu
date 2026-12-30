/** The descriptions of the props in fileBrowser of files. */
export default {
  'What the files are, for screen readers: the name of the folder.': {
    ja: '何のファイルか。読み上げソフト用に、フォルダの名前を書きます。',
    zh: '这些文件是什么，供屏幕阅读器使用：填写文件夹的名称。',
  },
  "What is in the folder that is open: files, and the folders in it (`kind: 'folder'`).": {
    ja: "開いているフォルダの中身。ファイルと、その中のフォルダ（`kind: 'folder'`）です。",
    zh: "打开的文件夹里的内容：文件，以及其中的文件夹（`kind: 'folder'`）。",
  },
  'Rows with columns, or tiles with pictures.': {
    ja: '列のある行か、画像の付いたタイル。',
    zh: '带有列的行，或带图片的平铺。',
  },
  'A file or a folder is opened: with a press on its name, a double click, Enter or a tap.': {
    ja: 'ファイルかフォルダが開かれたとき。名前を押す、ダブルクリック、Enter、タップのどれでも呼ばれます。',
    zh: '文件或文件夹被打开时：点击名称、双击、按 Enter 或轻触都会调用。',
  },
  'The ids of the chosen files. With `onSelect`, each one has a checkbox.': {
    ja: '選んだファイルの id。`onSelect` を渡すと、どのファイルにもチェックボックスが付きます。',
    zh: '所选文件的 id。传入 `onSelect` 后，每个文件都有复选框。',
  },
  'The columns of the list after the name.': {
    ja: 'リストで名前のあとに並べる列。',
    zh: '列表中名称之后的列。',
  },
  'Left out, the browser keeps the order the user asks for. `null`: none, `items` are in order.': {
    ja: '省くと、使う人が選んだ並び順を部品が覚えます。`null` なら並べ替えず、`items` の順に出ます。',
    zh: '省略时由组件记住使用者选择的顺序。`null` 表示不排序，按 `items` 的顺序显示。',
  },
  'The order at first, while the browser keeps it: by name when it is left out.': {
    ja: '部品が並び順を覚えるときの、最初の順。省くと名前の順です。',
    zh: '由组件记住顺序时的初始顺序。省略时按名称排序。',
  },
  'The actions for a file: `MenuItem`s. They open with the button at its end and with a right click. For a file that is one of several chosen ones, `items` are all of them.':
    {
      ja: 'ファイルの操作。`MenuItem` を並べます。行の終わりのボタンと右クリックで開きます。選んだ複数のファイルのうちの 1 つで開いたときは、`items` に選んだもの全部が入ります。',
      zh: '文件的操作：由 `MenuItem` 组成。用行尾的按钮或右键点击打开。如果文件是多个所选文件之一，`items` 就是所有所选文件。',
    },
  'Files are dragged into a folder of the list. Offer the same in the `menu`: not everyone drags.':
    {
      ja: 'リストの中のフォルダへファイルがドラッグされたとき。ドラッグできない人もいるので、同じことを `menu` にも入れます。',
      zh: '文件被拖入列表中的文件夹时。并非每个人都能拖动，请在 `menu` 里也提供同样的操作。',
    },
  'Files were dropped from the computer, on the list or on a folder in it. Those of a dropped folder come one by one, with the path they had in it.':
    {
      ja: 'パソコンのファイルがリストかその中のフォルダの上に落とされたとき。フォルダごと落とされたときは、中のファイルがフォルダの中でのパスと一緒に 1 つずつ入ります。',
      zh: '从电脑拖来的文件被放到列表或其中的文件夹上时。如果放下的是文件夹，其中的文件会逐个列出，并带有它们在文件夹里的路径。',
    },
  'A file got a new name. With it, F2 turns the name into a field.': {
    ja: 'ファイルの名前が変えられたとき。渡すと、F2 で名前が入力欄になります。',
    zh: '文件有了新名称时。传入后，按 F2 会把名称变成输入框。',
  },
  'The id of the file whose name is a field now, to start it from the `menu`.': {
    ja: '名前がいま入力欄になっているファイルの id。`menu` から名前の変更を始めるときに使います。',
    zh: '名称当前为输入框的文件的 id，用于从 `menu` 开始重命名。',
  },
  'The field of a name is opened (its id) or is done with (`undefined`).': {
    ja: '名前の入力欄が開いたとき（そのファイルの id）と、終わったとき（`undefined`）に呼ばれます。',
    zh: '名称输入框打开时（传入该文件的 id）和结束时（`undefined`）调用。',
  },
  'The Delete key was pressed on a chosen file. Ask first, or offer a way back.': {
    ja: '選んだファイルで Delete キーが押されたとき。先に確認するか、元に戻せるようにします。',
    zh: '在所选文件上按下 Delete 键时。请先确认，或提供撤销的方法。',
  },
  'Shown when there are no files: an `Empty`.': {
    ja: 'ファイルが無いときに出すもの。`Empty` を渡します。',
    zh: '没有文件时显示的内容：传入 `Empty`。',
  },
  'The language of the dates, the sizes and the order: `ja`. Left out, it is that of the provider.':
    {
      ja: '日付、サイズ、並び順の言語。例: `ja`。省くと `UiProvider` の言語です。',
      zh: '日期、大小和排序所用的语言，例如 `ja`。省略时使用 `UiProvider` 的语言。',
    },
  'Called with the ids of all that are chosen now.': {
    ja: '今選ばれているものすべての id を渡します。',
    zh: '传入当前所有已选项的 id。',
  },
  'The person asked for another order.': {
    ja: '利用者が別の並び順を求めました。',
    zh: '用户要求换一种顺序。',
  },
};
