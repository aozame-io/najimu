/** The descriptions of the props in codeBody of code. */
export default {
  'The code.': { ja: 'コードの文字。', zh: '代码文本。' },
  'The name of the file, shown over it. It tells the language, and what the code is to a screen reader.':
    {
      ja: '上に出すファイル名。言語もこれで決まり、読み上げソフトはこの名前で読みます。',
      zh: '显示在上方的文件名。它决定语言，也是屏幕阅读器读出的名称。',
    },
  'The language, when no `name` tells it: `tsx`, `python`. Without either the text has one color.':
    {
      ja: '`name` から分からないときの言語。`tsx`、`python` など。どちらも無いと 1 色で表示します。',
      zh: '无法从 `name` 得知时的语言：`tsx`、`python`。两者都没有时，文本为单色。',
    },
  'What the code is, for screen readers, when `name` does not say it.': {
    ja: '読み上げソフトに伝える、何のコードかの説明。`name` で分からないときに渡します。',
    zh: '当 `name` 不能说明时，告诉屏幕阅读器这是什么代码。',
  },
  '`false` leaves the numbers out, as for a few lines in a chat.': {
    ja: '`false` にすると行番号を出しません。チャットの数行のコードなどに。',
    zh: '`false` 时不显示行号，例如聊天中的几行代码。',
  },
  'The number of the first line, for a piece from the middle of a file.': {
    ja: '最初の行の番号。ファイルの途中だけを出すときに使います。',
    zh: '第一行的行号，用于文件中间的一段。',
  },
  'Lines to point out: `[3, [8, 12]]`.': {
    ja: '印を付ける行。`[3, [8, 12]]` のように書きます。',
    zh: '要标出的行：`[3, [8, 12]]`。',
  },
  'Scrolls to this line, and to another one when it changes.': {
    ja: 'この行までスクロールします。値を変えると、変えた先の行へ動きます。',
    zh: '滚动到这一行；值改变时滚动到新的行。',
  },
  'Breaks long lines at the edge from the start. The user can change it with the button.': {
    ja: '最初から長い行を端で折り返します。使う人はボタンで切り替えられます。',
    zh: '从一开始就在边缘换行。用户可以用按钮切换。',
  },
  '`false` leaves out the bar with the name and the buttons.': {
    ja: '`false` にすると、名前とボタンのバーを出しません。',
    zh: '`false` 时不显示带有名称和按钮的栏。',
  },
  'More buttons for the bar.': { ja: 'バーに足すボタン。', zh: '添加到栏中的按钮。' },
  'Comments on lines, which the app keeps: the threads, and what to do with a new one, a reply and the rest.':
    {
      ja: '行に付けるコメント。保存するのはアプリです。スレッドと、新しいコメントや返信などを受け取る関数を渡します。',
      zh: '行上的评论，由应用保存：传入评论串，以及处理新评论、回复等操作的函数。',
    },
  'Something of yours before the number of a line, such as a mark or a small button.': {
    ja: '行番号の前に置くもの。印や小さいボタンなど。',
    zh: '放在行号前的内容，例如标记或小按钮。',
  },
  'As high as the box it is in, and scrolls inside. Else it is as high as the code.': {
    ja: '入れた箱と同じ高さになり、中でスクロールします。付けないと、コードと同じ高さです。',
    zh: '与所在的框一样高，并在内部滚动。否则与代码一样高。',
  },
};
