/** The descriptions of the props in dataGrid of dashboard. */
export default {
  'What the rows are, for screen readers.': {
    ja: '何の行か。読み上げソフト用です。',
    zh: '这些行是什么，供屏幕阅读器使用。',
  },
  'The first one names the row.': {
    ja: '最初の列が、行の名前になります。',
    zh: '第一列是行的名称。',
  },
  'For numbers: at the end, so that the digits stand under each other.': {
    ja: '数の列のため。桁がそろうように、端に寄せます。',
    zh: '用于数字：靠末端对齐，让各位数字上下对齐。',
  },
  'A cell was changed: put the text into the row, or refuse it by leaving the row as it is.': {
    ja: 'セルが変更されたときに呼ばれます。渡された文字列を行に入れます。行をそのままにすれば変更を断れます。',
    zh: '单元格被修改时调用：把文字放进行里；让行保持原样即可拒绝修改。',
  },
  'The text of the cell: what is edited, and what is handed back changed.': {
    ja: 'セルの文字列。編集されるのも、変更されて渡されるのもこの文字列です。',
    zh: '单元格的文字：被编辑的和修改后传回的都是它。',
  },
  'What shows of it while it is not edited, such as a `Badge`. Else the text.': {
    ja: '編集していない間に見せるもの。`Badge` など。なければ文字列をそのまま見せます。',
    zh: '未编辑时显示的内容，例如 `Badge`。没有时显示文字。',
  },
  'How it is edited: as text, as a number, or as one of a few (`[{ id, title }]`, where `value` gives the id). Without it the cells are only read.':
    {
      ja: '編集のしかた。文字、数、少ない中からの 1 つのどれかです。選択肢は `[{ id, title }]` と書き、`value` は id を返します。なければセルは読むだけです。',
      zh: '编辑方式：文字、数字，或几个选项之一（`[{ id, title }]`，此时 `value` 返回 id）。没有时单元格只读。',
    },
  'Shown when there are no rows, and nothing is loading or failed: an `Empty`.': {
    ja: '行が無く、読み込み中でもエラーでもないときに出すもの。`Empty` を入れます。',
    zh: '没有行，并且既没有加载也没有出错时显示的内容：一个 `Empty`。',
  },
  'How the rows are sorted, for the arrow beside the title. `null` for not at all.': {
    ja: '行の並び方。題名の横の矢印に出ます。並べていなければ `null` です。',
    zh: '各行的排序方式，显示为标题旁的箭头。未排序时为 `null`。',
  },
  'Shows a button below that adds a row. The new row gets the focus once it is in `rows`.': {
    ja: '表の下に、行を足すボタンを出します。新しい行が `rows` に入ると、そこへフォーカスが移ります。',
    zh: '在下方显示添加一行的按钮。新行进入 `rows` 后会获得焦点。',
  },
  'A press on the title of a `sortable` column: sort the `rows` yourself. The grid does not, or a row would jump away while it is edited.':
    {
      ja: '`sortable` な列の題名を押したときに呼ばれます。`rows` の並べ替えはアプリがします。表が並べ替えると、編集中の行が別の場所へ飛んでしまうからです。',
      zh: '按下 `sortable` 列的标题时调用：请自行对 `rows` 排序。表格不会自动排序，否则正在编辑的行会跳走。',
    },
  'Its title becomes a button that calls `onSort`.': {
    ja: '題名がボタンになり、押すと `onSort` が呼ばれます。',
    zh: '标题变成按钮，按下会调用 `onSort`。',
  },
  'The rows, from top to bottom.': { ja: '上から順に並ぶ行。', zh: '从上到下的各行。' },
};
