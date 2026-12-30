/** The descriptions of the props in menu of ui. */
export default {
  'Where it leads: it is a link then, which can also be opened in a new tab. Without `checked`.': {
    ja: '移動先。リンクになり、新しいタブでも開けます。`checked` とは一緒に使えません。',
    zh: '指向的地址。此时它是链接，也可以在新标签页中打开。不能与 `checked` 一起使用。',
  },
  '`danger`: it takes something away. Put it last, after a `MenuSeparator`.': {
    ja: '`danger` は、何かを消す操作です。`MenuSeparator` の後の最後に置きます。',
    zh: '`danger`：会删除某些内容。请放在最后，前面加 `MenuSeparator`。',
  },
  'It cannot be chosen now, and the keys pass it by. Say why in another place.': {
    ja: '今は選べません。キーでも飛ばします。理由は別の場所に書いてください。',
    zh: '现在不能选择，键盘移动时也会跳过。请在别处说明原因。',
  },
  'Makes it a toggle, with a check mark while it is on.': {
    ja: 'オンとオフの項目にします。オンの間はチェックの印が付きます。',
    zh: '让它成为开关，打开时显示对勾。',
  },
  'The shortcut, already formatted for the platform.': {
    ja: 'ショートカット。使う環境に合わせて書いたもの。',
    zh: '快捷键，已按所在平台的写法。',
  },
  'The id of a `Dialog` to open, as in `Button`.': {
    ja: '開く `Dialog` の id。`Button` と同じです。',
    zh: '要打开的 `Dialog` 的 id，与 `Button` 相同。',
  },
  'Shown before the field, and its name.': {
    ja: '入力欄の前に出す、入力欄の名前。',
    zh: '显示在输入框前面的文字，也是它的名称。',
  },
  'The field: a `Select`, for example.': {
    ja: '入力欄。例: `Select`',
    zh: '输入控件，例如 `Select`。',
  },
  'The `<summary>`, which is the button, and a `MenuBody`.': {
    ja: 'ボタンになる `<summary>` と `MenuBody`。',
    zh: '作为按钮的 `<summary>` 和一个 `MenuBody`。',
  },
  'Lays the list over the page, lined up with this side of the button. Left out, the CSS places it.':
    {
      ja: '一覧をページの上に重ね、ボタンのこの側にそろえます。省くと CSS で置きます。',
      zh: '让列表覆盖在页面之上，并与按钮的这一侧对齐。省略时由 CSS 决定位置。',
    },
  'Closes the menu also where it has `checked`: for one of a few that go together, such as an order, where nobody turns on a second one.':
    {
      ja: '`checked` があっても、選ぶとメニューを閉じます。並べ方のように、いくつかから1つを選ぶ項目に使います。',
      zh: '即使有 `checked`，选择后也关闭菜单。用于从几项中选一项的情况，例如排序方式。',
    },
  'Opens and closes it from the app, for a shortcut: the focus goes to the first item. Give it `onOpenChange` too, and keep what that says. Left out, only the button opens it.':
    {
      ja: 'アプリから開け閉めします。ショートカットで開くときに使い、フォーカスは最初の項目に移ります。`onOpenChange` も渡し、その値を持っておいてください。省くとボタンだけで開きます。',
      zh: '由应用打开和关闭，例如用快捷键打开，焦点会移到第一项。请同时传入 `onOpenChange` 并保存它给出的值。省略时只能用按钮打开。',
    },
  'Told when the user opens or closes it, not when `open` does.': {
    ja: '使う人が開け閉めしたときに呼ばれます。`open` で変えたときは呼ばれません。',
    zh: '用户打开或关闭时调用。通过 `open` 改变时不会调用。',
  },
  'The words of the item.': { ja: '項目の言葉。', zh: '项目的文字。' },
  'The item was pressed.': { ja: '項目が押されました。', zh: '按下了该项目。' },
  'Before the words.': { ja: '言葉の前に出るアイコン。', zh: '显示在文字前的图标。' },
};
