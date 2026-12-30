/** The descriptions of the props in dataTableProps of ui. */
export default {
  'How many rows stand on a page. Ways to the other pages show below the table, which sorts and filters all of `rows` before. When your server keeps the pages, leave it out and put a `Pagination` below.':
    {
      ja: '1 ページの行の数。ほかのページへの移動が、表の下に出ます。並べ替えと絞り込みは、先に `rows` の全部にかけます。ページをサーバーが分けるときは省き、下に `Pagination` を置きます。',
      zh: '每页的行数。前往其他页的按钮显示在表格下方，表格先对 `rows` 的全部行排序和筛选。由服务器分页时请省略，并在下方放置 `Pagination`。',
    },
  'What tells a row from the others.': { ja: '行どうしを見分けるもの。', zh: '用来区分各行。' },
  'With more rows than this, only those near what is in sight are on the page. The search of the browser then does not find the others. 200, unless it is given. `Infinity`: always all of them.':
    {
      ja: '行がこの数を超えると、見えている所の近くの行だけをページに置きます。ほかの行は、ブラウザーの検索では見つかりません。省くと 200 です。`Infinity` なら、いつも全部を置きます。',
      zh: '行数超过这个数时，页面上只有看得见的部分附近的行，其余的行用浏览器的查找找不到。省略时为 200。`Infinity` 表示始终放置所有行。',
    },
  'What stands below the column, in a last row: `(rows) => sum(rows)`. It gets the rows that pass the filters, also those that `showFirst` holds back. Of rows that come in pages these are only some: let your server count.':
    {
      ja: '最後の行で、この列の下に出すもの。例: `(rows) => sum(rows)`。絞り込みに合う行を受け取ります。`showFirst` でまだ出していない行も入ります。ページに分けた行では一部だけになるので、合計はサーバーで数えてください。',
      zh: '最后一行中显示在该列下方的内容：`(rows) => sum(rows)`。它得到符合筛选的行，包括 `showFirst` 尚未显示的行。分页加载时这些只是一部分，请由服务器计算。',
    },
  'How many rows show at first, of a long table. A button below shows as many again. The table sorts, filters and adds up all of `rows` before, so the first ones are the first of all.':
    {
      ja: '行が多い表で、初めに出す行の数。下のボタンを押すと、同じ数ずつ増えます。並べ替え、絞り込み、合計は、先に `rows` の全部にかけます。出るのは、全部の行の中で上から順の行です。',
      zh: '行数很多时，开始显示多少行。按下方的按钮会再显示同样多的行。表格先对 `rows` 的全部行排序、筛选和合计，因此显示的是全部行中最前面的行。',
    },
  'The user can hide it, with a button over the table. The first column always shows.': {
    ja: '表の上のボタンで、使う人がこの列を隠せます。最初の列はいつも出ます。',
    zh: '用户可以用表格上方的按钮隐藏该列。第一列始终显示。',
  },
  'More about a row, which opens below it with a button at its start. `null` for a row that has none. It is only asked for while the row is open.':
    {
      ja: '行の詳しい内容。行の先頭のボタンで、行の下に開きます。無い行では `null` を返します。行が開いている間だけ呼ばれます。',
      zh: '某一行的更多内容，用行首的按钮在其下方展开。没有内容的行返回 `null`。只在该行展开时调用。',
    },
  'The name of that button: `(row) => "Details of " + row.name`.': {
    ja: 'そのボタンの名前。例: `(row) => "Details of " + row.name`',
    zh: '该按钮的名称：`(row) => "Details of " + row.name`。',
  },
  'The ids of the rows that are open. Left out, the table keeps them.': {
    ja: '開いている行の id。書かなければ表が自分で持ちます。',
    zh: '已展开的行的 id。省略时由表格自己保存。',
  },
  'Those that are open at first, while the table keeps them.': {
    ja: '表が自分で持つとき、最初に開いておく行。',
    zh: '由表格自己保存时，最初展开的行。',
  },
  'The ids of the columns that are hidden. Left out, the table keeps them. See `hideable`.': {
    ja: '隠している列の id。書かなければ表が自分で持ちます。`hideable` を見てください。',
    zh: '已隐藏的列的 id。省略时由表格自己保存。参见 `hideable`。',
  },
  'Those that are hidden at first, while the table keeps them.': {
    ja: '表が自分で持つとき、最初に隠しておく列。',
    zh: '由表格自己保存时，最初隐藏的列。',
  },
  "The table sorts and filters them by the `value` of a column. For a column without one they are shown as given: sorting and filtering it is up to you, or to your server. The `id` of a row can be a number; `selected` and `expanded` hold it as a text: `'12'`.":
    {
      ja: "表が、列の `value` で並べ替えて絞り込みます。`value` の無い列については渡したとおりに表示するので、並べ替えと絞り込みはアプリかサーバーがします。行の `id` は数でもよく、`selected` と `expanded` では `'12'` のような文字になります。",
      zh: "表格按列的 `value` 对它们排序和筛选。没有 `value` 的列按给出的样子显示：排序和筛选由你的应用或服务器完成。行的 `id` 可以是数字；在 `selected` 和 `expanded` 中是文本：`'12'`。",
    },
  'Left out, the table keeps the order the user asks for. `null`: none, and you keep it.': {
    ja: '省くと、使う人が求めた並び順を表が覚えます。`null` は並び順なしで、並び順はアプリが持ちます。',
    zh: '省略时，表格会记住用户要求的顺序。`null`：没有顺序，并由你来保存。',
  },
  'The order at first, while the table keeps it.': {
    ja: '表が並び順を覚えるときの、最初の並び順。',
    zh: '由表格保存顺序时的初始顺序。',
  },
  'Left out, the table keeps what the user filters by.': {
    ja: '省くと、使う人の絞り込みを表が覚えます。',
    zh: '省略时，表格会记住用户的筛选。',
  },
  'The filters at first, while the table keeps them.': {
    ja: '表が絞り込みを覚えるときの、最初の絞り込み。',
    zh: '由表格保存筛选时的初始筛选。',
  },
  'The language whose order the text is sorted in: `ja`. Left out, it is that of the provider.': {
    ja: '文字を並べる順番の言語。例: `ja`。省くと、プロバイダーの言語になります。',
    zh: '文本排序所用的语言：`ja`。省略时用 provider 的语言。',
  },
  'What the column is sorted and filtered by: a text, a number, or a day as `2026-12-22`. With it the table sorts and filters the rows itself. Leave it out when your server does it.':
    {
      ja: '列の並べ替えと絞り込みに使う値。文字、数、または `2026-12-22` の形の日です。渡すと、表が自分で行を並べ替えて絞り込みます。サーバーがするときは省きます。',
      zh: '该列排序和筛选所依据的值：文本、数字，或形如 `2026-12-22` 的日期。有了它，表格会自己对行排序和筛选。由服务器完成时请省略。',
    },
  "Puts a filter in its head: for text, for a range of numbers or of days, or a few to tick. `'select'` offers the values that the rows have; `[{ id, title }]` names them yourself.":
    {
      ja: "見出しに絞り込みを付けます。文字、数の範囲、日の範囲、いくつかにチェックを付けるものがあります。`'select'` は行にある値を並べ、`[{ id, title }]` は選択肢に自分で名前を付けます。",
      zh: "在列头放一个筛选：文本、数字范围、日期范围，或几个可勾选的选项。`'select'` 列出行中已有的值；`[{ id, title }]` 由你自己命名。",
    },
  'The ids of the chosen rows. With `onSelect`, each row has a checkbox.': {
    ja: '選んだ行の id。`onSelect` があると、行ごとにチェックボックスが付きます。',
    zh: '已选行的 id。有 `onSelect` 时，每行都有一个复选框。',
  },
  'Shown when there are no rows: an `Empty`.': {
    ja: '行が無いときに出すもの。`Empty` を渡します。',
    zh: '没有行时显示的内容：一个 `Empty`。',
  },
  'Its title becomes a button that sorts by it.': {
    ja: '題が、その列で並べ替えるボタンになります。',
    zh: '它的标题会成为按该列排序的按钮。',
  },
  'Keeps it on one line. For short values, which a narrow window would break, Japanese ones most of all.':
    {
      ja: '折り返さずに 1 行で見せます。狭い画面で折り返されると困る短い値に使います。日本語では特に役立ちます。',
      zh: '保持在一行。用于在窄窗口中会被折断的短值，中文和日文尤其如此。',
    },
  'Draws the cell of a row.': { ja: '行のセルを描きます。', zh: '绘制某一行的单元格。' },
  'The person changed what the rows are narrowed to.': {
    ja: '利用者が絞り込みを変えました。',
    zh: '用户更改了筛选条件。',
  },
  'A row was opened or closed. Called with the ids of all that are open now, and with the id of that row.':
    {
      ja: '行が開いたか閉じました。今開いている行すべての id と、その行の id を渡します。',
      zh: '某一行已展开或收起。传入当前所有展开行的 id，以及该行的 id。',
    },
  'A column was hidden or shown again. Called with the ids of all that are hidden now.': {
    ja: '列を隠したか、また出しました。今隠れている列すべての id を渡します。',
    zh: '隐藏或重新显示了某一列。传入当前所有隐藏列的 id。',
  },
};
