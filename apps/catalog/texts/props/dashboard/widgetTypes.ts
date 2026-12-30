/** The descriptions of the props in widgetTypes of dashboard. */
export default {
  'Every widget that the app has, by its name. While `editing` they are in a list at the side.': {
    ja: 'アプリにあるウィジェットの全部。名前をキーにします。`editing` の間、横の一覧に出ます。',
    zh: '应用拥有的所有小组件，以名称为键。`editing` 期间显示在侧面的列表中。',
  },
  'Those that are on the dashboard. Save it, and hand it back the next time.': {
    ja: 'ダッシュボードに載っているもの。保存しておき、次に開くときに渡します。',
    zh: '仪表盘上的小组件。请保存，下次再传回。',
  },
  'Called with all that are on it after the user changed something.': {
    ja: '使う人が何かを変えたあと、載っているもの全部を渡して呼びます。',
    zh: '用户更改后调用，传入仪表盘上的所有小组件。',
  },
  'Whether the user can add, move, resize, set and remove widgets now.': {
    ja: 'ウィジェットを足す、動かす、大きさを変える、設定する、外す操作が今できるかどうか。',
    zh: '用户现在能否添加、移动、调整大小、设置和移除小组件。',
  },
  'The cells that places and sizes count in.': {
    ja: '位置と大きさを数えるマス。',
    zh: '位置和大小所用的格子。',
  },
  'A name under which the browser keeps how wide the panels at the sides are.': {
    ja: '横の欄の幅を、ブラウザーがこの名前で覚えます。',
    zh: '浏览器用这个名称记住两侧面板的宽度。',
  },
  'What it shows: its heading, and its name in the list.': {
    ja: '何を見せるか。見出しと、一覧での名前になります。',
    zh: '显示什么：它的标题，也是列表中的名称。',
  },
  'What it shows.': { ja: '見せるもの。', zh: '显示的内容。' },
  'A few words on it, in the list.': { ja: '一覧に出す短い説明。', zh: '列表中的简短说明。' },
  'Its picture in the list. Left out, it is drawn there itself, small.': {
    ja: '一覧での画像。省くと、ウィジェットそのものを小さく描きます。',
    zh: '列表中的图片。省略时，以缩小的小组件本身显示。',
  },
  'How large it is when it is added, in cells.': {
    ja: '足したときの大きさ。マスの数です。',
    zh: '添加时的大小，以格子计算。',
  },
  'The least it can be.': { ja: '最小の大きさ。', zh: '最小的大小。' },
  'The most it can be. The same as `minSize`, and it stays as it is.': {
    ja: '最大の大きさ。`minSize` と同じにすると、大きさは変えられません。',
    zh: '最大的大小。与 `minSize` 相同时，大小不可更改。',
  },
  'What the user can set in it, beside its title.': {
    ja: '題名のほかに、使う人が変えられる項目。',
    zh: '除标题外，用户可以设置的项目。',
  },
  'More to set than `fields` can ask for: controls of your own, below them.': {
    ja: '`fields` で足りないときの、自分で作る入力欄。`fields` の下に出ます。',
    zh: '`fields` 不够用时，在其下方放置你自己的控件。',
  },
  'Its own name, for the same widget can be there twice.': {
    ja: 'それぞれに付ける名前。同じウィジェットを 2 つ置けるので、ウィジェットの名前とは別です。',
    zh: '它自己的名称，因为同一个小组件可以出现两次。',
  },
  'Which one of the `widgets` it is.': {
    ja: '`widgets` のどれか。',
    zh: '是 `widgets` 中的哪一个。',
  },
  'The column it starts in, from 1. Without it and `row`, it gets the first room there is.': {
    ja: '左端の列。1 から数えます。`row` と一緒に省くと、最初に空いている所に入ります。',
    zh: '起始列，从 1 开始。与 `row` 一起省略时，放到第一个空位。',
  },
  'The row it starts in, from 1.': { ja: '上端の行。1 から数えます。', zh: '起始行，从 1 开始。' },
  'How many columns it takes. Left out, as many as the widget has at first.': {
    ja: '使う列の数。省くと、ウィジェットの初めの幅です。',
    zh: '占用的列数。省略时为小组件最初的宽度。',
  },
  'How many rows it takes.': { ja: '使う行の数。', zh: '占用的行数。' },
  'The title that the user gave it. Left out, that of the widget.': {
    ja: '使う人が付けた題名。省くと、ウィジェットの題名です。',
    zh: '用户起的标题。省略时为小组件的标题。',
  },
  'What a user has set in a widget, by the `key` of the field.': {
    ja: '使う人が設定した値。項目の `key` で引きます。',
    zh: '用户在小组件中设置的值，以项目的 `key` 为键。',
  },
  'How far it is from one column to the next, at least. The wider the dashboard, the more there are. Left out, 16.':
    {
      ja: '列から次の列までの最小の間隔。ダッシュボードが広いほど、列が増えます。省くと 16 です。',
      zh: '相邻两列的最小间距。仪表盘越宽，列越多。省略时为 16。',
    },
  'How far it is from one row to the next. Left out, 16.': {
    ja: '行から次の行までの間隔。省くと 16 です。',
    zh: '相邻两行的间距。省略时为 16。',
  },
  'What the user has set, and else what the `fields` have at first.': {
    ja: '使う人が設定した値。まだなら、`fields` の初めの値です。',
    zh: '用户设置的值；尚未设置时为 `fields` 的初始值。',
  },
  'Which one on the dashboard it is. One that is still in the list has none.': {
    ja: 'ダッシュボードの上のどれか。まだ一覧にあるものには無い。',
    zh: '仪表盘上的哪一个。还在列表中的没有。',
  },
  'Which one on the dashboard it is.': {
    ja: 'ダッシュボードの上のどれか。',
    zh: '仪表盘上的哪一个。',
  },
  'What its `editor` keeps beside the `settings`: lists and objects too, as long as they can be written as JSON.':
    {
      ja: '`editor` が `settings` のほかに持つ値。JSON にできれば、配列やオブジェクトも入れられます。',
      zh: '`editor` 在 `settings` 之外保存的值。只要能写成 JSON，也可以是数组和对象。',
    },
  'What the `editor` has kept, and else the `data` of the widget. It was saved, so check what is in it.':
    {
      ja: '`editor` が入れた値。まだなら、ウィジェットの `data` です。保存されていた値なので、中身を確かめてから使ってください。',
      zh: '`editor` 保存的值；尚未保存时为小组件的 `data`。它来自保存的数据，请检查内容后再使用。',
    },
  'The `data` that it has at first: what the `editor` starts from, when that is more than `settings` can hold.':
    {
      ja: '初めの `data`。`settings` に入らない形の値を `editor` で扱うときに書きます。',
      zh: '初始的 `data`。当 `editor` 处理的值超出 `settings` 能存放的形式时使用。',
    },
  'Both at once. Without `data`, that stays as it is.': {
    ja: '両方を一度に変えます。`data` を省くと、`data` は変わりません。',
    zh: '一次更改两者。省略 `data` 时，它保持不变。',
  },
  'For what is longer on some days, such as a table: it gets as high as what is in it, up to `maxSize`, and those below make way. Only while it is shown: `editing`, it is as high as the user made it.':
    {
      ja: '表のように、日によって長さが変わるものに付けます。高さが中身に合わせて `maxSize` まで伸び、下のものがずれます。`editing` の間は、使う人が決めた高さです。',
      zh: '用于表格等每天长度不同的内容。高度随内容增加，最多到 `maxSize`，下方的小组件让出位置。`editing` 期间为用户设定的高度。',
    },
  'Where it belongs in the list: those of a group are together, below its name.': {
    ja: '一覧での分類。同じ名前のものが、その下にまとまります。',
    zh: '在列表中所属的分组。同一组的小组件排在组名下方。',
  },
  'The title that it has now.': { ja: '今の題名。', zh: '现在的标题。' },
  'Where it is drawn: on the dashboard, over the whole page (`enlargeable`), or as the small picture of itself in the list.':
    {
      ja: '描く場所。ダッシュボードの上、ページ全体（`enlargeable`）、一覧の小さい画像のどれかです。',
      zh: '绘制的位置：仪表盘上、整个页面上（`enlargeable`），或列表中的小图片。',
    },
  'What the widget keeps beside its `settings`, such as a list.': {
    ja: 'ウィジェットが `settings` のほかに持つもの。リストなどです。',
    zh: '小组件在 `settings` 之外保存的内容，例如列表。',
  },
  'How high it is when it is added, in cells.': {
    ja: '足したときの高さ。マスで数えます。',
    zh: '添加时的高度，以格为单位。',
  },
};
