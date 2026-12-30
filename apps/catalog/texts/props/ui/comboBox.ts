/** The descriptions of the props in comboBox of ui. */
export default {
  'Lets people add what is not in the list, such as a new tag: `(text) => ({ id: text, title: text })`. What it gives back is chosen. Give back nothing where the app adds it itself, later.':
    {
      ja: '新しいタグのように、一覧に無いものを足せるようにします: `(text) => ({ id: text, title: text })`。返したものが選ばれます。アプリがあとで自分で足すときは、何も返しません。',
      zh: '允许添加列表中没有的内容，例如新标签：`(text) => ({ id: text, title: text })`。返回的内容会被选中。如果由应用稍后自行添加，则不返回任何内容。',
    },
  'How many can be chosen. Then the others are off, until one is taken away.': {
    ja: '選べる数。そこまで選ぶと、1 つ外すまでほかは選べません。',
    zh: '最多可选的数量。达到后，其他选项不可选，直到移除一项。',
  },
  'The item that is chosen. Left out, the control keeps it itself.': {
    ja: '選ばれている項目。書かなければ部品が自分で持ちます。',
    zh: '已选择的项目。省略时由组件自己保存。',
  },
  'The items that are chosen. Left out, the control keeps them itself.': {
    ja: '選ばれている項目の並び。書かなければ部品が自分で持ちます。',
    zh: '已选择的各个项目。省略时由组件自己保存。',
  },
  'What there is to choose. With `onSearch`, what was found for the words so far.': {
    ja: '選べるもの。`onSearch` を使うときは、今の言葉で見つかったもの。',
    zh: '可选的内容。使用 `onSearch` 时，为按当前文字找到的内容。',
  },
  '`undefined` when the field is emptied.': {
    ja: '欄が空になると `undefined` です。',
    zh: '输入框被清空时为 `undefined`。',
  },
  'Finds the items elsewhere, such as on a server. Called for each change of the words.': {
    ja: 'サーバーなど、ほかの場所で探します。言葉が変わるたびに呼ばれます。',
    zh: '在别处查找，例如服务器。文字每次变化时调用。',
  },
  "What is said, and shown when there is none: `(count) => count === 0 ? 'No results' : ...`.": {
    ja: "読み上げられる言葉。1 つも無いときは画面にも出ます。例: `(count) => count === 0 ? 'No results' : ...`",
    zh: "朗读的文字，没有结果时也会显示：`(count) => count === 0 ? 'No results' : ...`。",
  },
  'The name of the button that opens the list: `Show the list`.': {
    ja: '一覧を開くボタンの名前。例: `Show the list`',
    zh: '打开列表的按钮的名称：`Show the list`。',
  },
  'The name of the list of what is chosen: `Chosen`.': {
    ja: '選んだものの一覧の名前。例: `Chosen`',
    zh: '已选内容列表的名称：`Chosen`。',
  },
  'Its name in a form that is sent, with the `id` of what is chosen.': {
    ja: 'フォームで送るときの名前。選んだものの `id` が送られます。',
    zh: '发送表单时的名称，值是所选项的 `id`。',
  },
  'The name of the button that takes one away: `Remove Tokyo`.': {
    ja: '1 つ外すボタンの名前。`Remove Tokyo` など。',
    zh: '移除某一项的按钮的名称：`Remove Tokyo`。',
  },
};
