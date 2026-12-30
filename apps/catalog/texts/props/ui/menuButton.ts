/** The descriptions of the props in menuButton of ui. */
export default {
  'The text of the button.': { ja: 'ボタンの文字。', zh: '按钮的文字。' },
  'Shown in place of the label, which becomes the accessible name and the tooltip.': {
    ja: 'ラベルの代わりに見せるもの。ラベルはアクセシブルな名前とツールチップになります。',
    zh: '代替标签显示的内容，标签则成为无障碍名称和工具提示。',
  },
  'The side of the button that the list lines up with.': {
    ja: '一覧をボタンのどちら側にそろえるか。',
    zh: '列表与按钮的哪一侧对齐。',
  },
  '`s` makes the button and the items lower, for a narrow bar. A finger gets higher ones.': {
    ja: '`s` で、ボタンと項目が低くなります。狭いバーで使います。指で使う画面では高めです。',
    zh: '`s` 会让按钮和各项变矮，用于较窄的工具栏。用手指操作时会更高。',
  },
  'Words above the items, on what they are about: how a test went. Nothing to press, which the arrow keys would not reach: for that use a `Popover`.':
    {
      ja: '項目の上に出す説明。例: 試験の結果。矢印キーが届かないので、押す物は入れられません。押す物があるなら `Popover` を使います。',
      zh: '显示在各项上方的说明，例如测试结果。方向键到不了这里，所以不要放可点击的内容；需要时请使用 `Popover`。',
    },
  '`MenuItem`s and `MenuSeparator`s. A function is only called when the menu is about to open: for one on each of many rows.':
    {
      ja: '`MenuItem` と `MenuSeparator`。関数で渡すと、開く直前に初めて呼ばれます。たくさんの行に1つずつ置くときに使います。',
      zh: '`MenuItem` 和 `MenuSeparator`。传入函数时，只在菜单即将打开时调用，适合在很多行中各放一个。',
    },
};
