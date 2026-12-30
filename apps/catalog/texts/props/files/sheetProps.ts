/** The descriptions of the props in sheetProps of files. */
export default {
  'What is in it, for screen readers.': {
    ja: '何が入っているか。読み上げソフト用です。',
    zh: '里面是什么，供屏幕阅读器使用。',
  },
  'The texts of the cells, row by row; or how many rows there are and a function that gives a text.':
    {
      ja: 'セルの文字を行ごとに並べた配列。または、行の数と、セルの文字を返す関数。',
      zh: '按行排列的单元格文本；或者行数加上一个返回文本的函数。',
    },
  'What stands in front of a row, else its number from 1.': {
    ja: '行の先頭に出す文字。渡さなければ 1 から数えた番号。',
    zh: '行首显示的文字，默认为从 1 开始的编号。',
  },
  'The height of the rows in pixels, or of each one. With 0 a row is hidden. Else 28.': {
    ja: '行の高さ（ピクセル）。関数を渡すと行ごとに決められます。0 の行は隠れます。渡さなければ 28。',
    zh: '行高（像素），也可以逐行指定。为 0 时隐藏该行。默认为 28。',
  },
  'Draws what is in a cell, in place of its text.': {
    ja: '文字の代わりに、セルの中身を描きます。',
    zh: '绘制单元格的内容，代替文本。',
  },
  'The look of a cell: its color, its lines, how its text is aligned.': {
    ja: 'セルの見た目。色、罫線、文字のそろえ方を決めます。',
    zh: '单元格的外观：颜色、边框和文字对齐方式。',
  },
  'Cells that are one. Rows and columns count from 0.': {
    ja: '結合したセル。行と列は 0 から数えます。',
    zh: '合并的单元格。行和列从 0 开始计数。',
  },
  'The first rows and columns that stay in sight. Not where they would take more than half of it.':
    {
      ja: 'スクロールしても残す、最初の行と列の数。見えている範囲の半分より大きくなるときは固定しません。',
      zh: '始终可见的前几行和前几列。如果会占去一半以上的可见区域，则不固定。',
    },
  'Light in the dark theme too, for cells that bring their own colors.': {
    ja: 'ダークテーマでも表を明るいままにします。自分の色を持つセルに使います。',
    zh: '在深色主题中也保持浅色，用于自带颜色的单元格。',
  },
  'Words to mark in the cells.': { ja: 'セルの中で印を付ける言葉。', zh: '在单元格中标记的词语。' },
  'Something at the end of a cell, such as the pin of a comment. The titles are in row -1.': {
    ja: 'コメントの印など、セルの端に置くもの。見出しは -1 行目。',
    zh: '单元格末尾的内容，例如评论的标记。标题在第 -1 行。',
  },
  'Another cell was chosen, with a press or the keys. The titles are in row -1.': {
    ja: 'クリックかキーで、別のセルが選ばれた。見出しは -1 行目。',
    zh: '通过点按或按键选择了另一个单元格。标题在第 -1 行。',
  },
  'While somebody is asked to point at a cell: the next press or Enter is for this.': {
    ja: 'セルを指すように頼んでいるあいだに渡す。次のクリックか Enter で選んだセルを受け取る。',
    zh: '请用户指定单元格时传入：下一次点按或 Enter 会交给它。',
  },
  'Chooses a cell and brings it into sight, each time it is another object.': {
    ja: '渡したセルを選び、見える所に出す。別のオブジェクトを渡すたびに動く。',
    zh: '选择一个单元格并让它进入视野，每次传入另一个对象时执行。',
  },
  'Buttons for what is chosen, beside `Copy`.': {
    ja: '選んでいるものに使うボタン。「コピー」の横に出る。',
    zh: '用于所选内容的按钮，位于“复制”旁。',
  },
  'Which column the rows are sorted by, for the arrow in its head.': {
    ja: '行を並べ替えている列。見出しの矢印に使います。',
    zh: '行按哪一列排序，用于标题中的箭头。',
  },
  'The head of a column was pressed. Without it the heads only name the columns.': {
    ja: '列の見出しを押すと呼ばれます。渡さなければ、見出しは列の名前を示すだけです。',
    zh: '点击列标题时调用。不传时，标题只显示列名。',
  },
  'The columns, from left to right.': { ja: '左から順に並ぶ列。', zh: '从左到右的各列。' },
};
