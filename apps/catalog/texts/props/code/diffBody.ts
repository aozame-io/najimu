/** The descriptions of the props in diffBody of code. */
export default {
  'The text before the change.': { ja: '変更前の文章。', zh: '更改前的文本。' },
  'The text after it.': { ja: '変更後の文章。', zh: '更改后的文本。' },
  'In place of the two texts: what `git diff` or `diff -u` wrote, of one file or of several.': {
    ja: '2 つの文章の代わりに渡す、`git diff` か `diff -u` の出力。複数のファイルが入っていてもかまいません。',
    zh: '代替两段文本：`git diff` 或 `diff -u` 的输出，可以包含一个或多个文件。',
  },
  'The name of the file, shown over the changes. It tells the language. A patch says the names itself.':
    {
      ja: '変更点の上に出すファイル名。言語もこれで決まります。パッチには名前が入っています。',
      zh: '显示在更改上方的文件名，并决定语言。补丁本身带有文件名。',
    },
  'The language, when no name tells it: `tsx`, `python`.': {
    ja: '名前から分からないときの言語。`tsx`、`python` など。',
    zh: '无法从名称得知时的语言：`tsx`、`python`。',
  },
  'What the changes are, for screen readers, when `name` does not say it.': {
    ja: '読み上げソフトに伝える、何の変更かの説明。`name` で分からないときに渡します。',
    zh: '当 `name` 不能说明时，告诉屏幕阅读器这是什么更改。',
  },
  'One column (`unified`), or before and after side by side (`split`). The user can change it. In a narrow place it is always one column.':
    {
      ja: '1 列（`unified`）か、変更前と変更後を左右に並べる（`split`）か。使う人が切り替えられます。狭い場所ではいつも 1 列です。',
      zh: '单列（`unified`），或更改前后左右并排（`split`）。用户可以切换。在较窄的地方始终是单列。',
    },
  'So many lines that did not change stay around each change. The others wait behind a button. `Infinity` shows all.':
    {
      ja: '変更の前後に残す、変わっていない行の数。ほかの行はボタンで開きます。`Infinity` で全部出ます。',
      zh: '每处更改前后保留多少未更改的行。其余的行用按钮展开。`Infinity` 显示全部。',
    },
  'Breaks long lines at the edge from the start, in one column. Side by side they always break.': {
    ja: '1 列のとき、最初から長い行を端で折り返します。左右に並べるときはいつも折り返します。',
    zh: '单列时从一开始就在边缘换行。左右并排时始终换行。',
  },
  '`false` leaves out the bar with the name, the counts and the buttons.': {
    ja: '`false` にすると、名前、行数、ボタンのバーを出しません。',
    zh: '`false` 时不显示带有名称、行数和按钮的栏。',
  },
  'Something of yours before the numbers of a line, such as a mark or a small button.': {
    ja: '行の番号の前に置くもの。印や小さいボタンなど。',
    zh: '放在一行的行号前的内容，例如标记或小按钮。',
  },
  'As high as the box it is in, and scrolls inside. Else it is as high as the changes.': {
    ja: '入れた箱と同じ高さになり、中でスクロールします。付けないと、変更点と同じ高さです。',
    zh: '与所在的框一样高，并在内部滚动。否则与更改内容一样高。',
  },
};
