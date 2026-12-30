/** The descriptions of the props in commentArea of files. */
export default {
  'The comments, as the app gave them to the viewer. Without them only the file is drawn.': {
    ja: 'アプリがビューアーに渡したコメント。無ければファイルだけを描きます。',
    zh: '应用传给查看器的评论。没有时只绘制文件。',
  },
  'What `useComments` gives. The marks in the file use the same.': {
    ja: '`useComments` が返す値。ファイルの中の印にも同じものを渡します。',
    zh: '`useComments` 返回的值。文件中的标记也使用同一个值。',
  },
  'A place in words: `Page 3`, `Line 12`. Without a thread it is that of a new comment.': {
    ja: '場所を表す言葉。`Page 3` や `Line 12` のように書きます。スレッドが渡されないときは、新しいコメントの場所です。',
    zh: '用文字表示的位置：`Page 3`、`Line 12`。没有传入讨论串时，是新评论的位置。',
  },
  'Where a thread is in the file, as a number: the list is in this order. Left out, as the app gives them.':
    {
      ja: 'スレッドがファイルのどこにあるかを表す数。一覧はこの順に並びます。省くと、アプリが渡した順です。',
      zh: '讨论串在文件中的位置，用数字表示：列表按此排序。省略时按应用给出的顺序。',
    },
  'Whether what a thread was about is gone from the file. It stays in the list, which says so.': {
    ja: 'コメントを付けた部分がファイルから無くなったかどうか。無くなったスレッドも一覧に残り、そのことを表示します。',
    zh: '评论所针对的内容是否已不在文件中。这样的讨论串仍留在列表里，并会加以说明。',
  },
  'A thread was chosen in the list: bring its place into sight.': {
    ja: '一覧でスレッドが選ばれたときに呼ばれます。その場所が見えるようにします。',
    zh: '在列表中选择了一个讨论串时调用：请让它的位置进入视野。',
  },
  'The button for a new comment was pressed. Call `state.start` with what is selected in the file, or `state.pick(true)` to have the person point at it.':
    {
      ja: '新しいコメントのボタンが押されたときに呼ばれます。ファイルの中で選ばれている部分を渡して `state.start` を呼ぶか、`state.pick(true)` を呼んで場所を指してもらいます。',
      zh: '按下新评论按钮时调用。用文件中选中的内容调用 `state.start`，或调用 `state.pick(true)` 让用户指出位置。',
    },
  'What to do while pointing: `Press where the comment goes.`': {
    ja: '場所を指してもらう間に出す案内。例: `Press where the comment goes.`',
    zh: '指出位置期间显示的提示。例如：`Press where the comment goes.`',
  },
  'A place that needs no pointing, for the keyboard: the page, the chosen cell.': {
    ja: '指さなくても付けられる場所。キーボードで使う人のためのもので、今のページや選んでいるセルを渡します。',
    zh: '无需指点即可评论的位置，供键盘用户使用：当前页面、选中的单元格。',
  },
  'The file. It gets the height and the width that the list leaves.': {
    ja: 'ファイルの表示。一覧を除いた残りの幅と高さを使います。',
    zh: '文件。它使用列表之外剩余的宽度和高度。',
  },
};
