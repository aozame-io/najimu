/** The descriptions of the props in filterBar of ui. */
export default {
  'What the list can be narrowed by. Each gets a button that opens its fields.': {
    ja: '何で絞り込めるか。それぞれにボタンが付き、押すと欄が開きます。',
    zh: '可按什么筛选。每一项都有一个打开其输入框的按钮。',
  },
  'What it is narrowed to, by the `id` of the field. Left out, the bar keeps it itself.': {
    ja: '今の絞り込み。`fields` の `id` ごとに持ちます。省くと、バーが自分で持ちます。',
    zh: '当前的筛选条件，按字段的 `id` 保存。省略时由筛选栏自己保存。',
  },
  'The filters at first, while the bar keeps them.': {
    ja: 'バーが自分で持つときの、最初の絞り込み。',
    zh: '由筛选栏自己保存时的初始条件。',
  },
  'Told at each change. `filterRows` narrows a list by them, and a `DataTable` takes them too.': {
    ja: '変わるたびに呼ばれます。`filterRows` で一覧を絞り込めます。`DataTable` にもそのまま渡せます。',
    zh: '每次变化时调用。可用 `filterRows` 筛选列表，也可直接传给 `DataTable`。',
  },
  'How many things are left. It shows, and screen readers hear each change.': {
    ja: '残った数。画面に出て、変わるたびに読み上げられます。',
    zh: '剩余的数量。会显示出来，每次变化时屏幕阅读器都会读出。',
  },
  'The name of the bar for screen readers, and of the sheet in a narrow place: `Filters`.': {
    ja: '読み上げで使うバーの名前。狭い場所では、シートの見出しにもなります: `Filters`。',
    zh: '供屏幕阅读器使用的筛选栏名称，在窄的地方也是面板的标题：`Filters`。',
  },
  'The locale of days and numbers. Left out, it is that of the provider, or of the page.': {
    ja: '日付と数の書き方の言語。省くと、プロバイダーかページの言語です。',
    zh: '日期和数字的语言区域。省略时使用提供者或页面的语言。',
  },
  'What stands before the buttons: a `SearchField` or a `SearchBox`.': {
    ja: 'ボタンの前に置くもの。`SearchField` か `SearchBox` です。',
    zh: '放在按钮前面的内容：`SearchField` 或 `SearchBox`。',
  },
};
