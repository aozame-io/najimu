/** The descriptions of the props in tree of ui. */
export default {
  'The ids of the items that are open.': { ja: '開いている項目の id。', zh: '已展开项目的 id。' },
  'Gets what is open then, and the item that was opened or closed. Without it, all stays as it is.':
    {
      ja: 'そのあと開いている項目と、開いた（閉じた）項目を受け取ります。省くと、開け閉めできなくなります。',
      zh: '接收操作后展开的项目，以及被展开或关闭的项目。省略时无法展开或关闭。',
    },
  'Whether a letter leads to the next item that starts with it. Not where letters are shortcuts.': {
    ja: '文字を打つと、その文字で始まる次の項目に移るか。文字をショートカットに使う所では `false` にします。',
    zh: '输入字母时，是否跳到下一个以它开头的项目。字母用作快捷键的地方请设为 `false`。',
  },
  'Draws the content of a row, in place of the arrow, the icon and the title. A link or a button in it does its own work: Enter on the row presses the first one. Keep the function the same while nothing changes, and the rows are not drawn again.':
    {
      ja: '矢印・アイコン・題の代わりに、行の中身を描きます。中のリンクやボタンは自分の仕事をし、行で Enter を押すと最初の 1 つが押されます。何も変わらない間は同じ関数を渡すと、行を描き直しません。',
      zh: '代替箭头、图标和标题来绘制行的内容。其中的链接和按钮各自工作，在行上按 Enter 会按下第一个。内容没有变化时传入同一个函数，就不会重新绘制各行。',
    },
  'The id of what names a row, when `children` puts more in it than its name.': {
    ja: '行の名前になる要素の id。`children` で名前以外のものも行に入れるときに使います。',
    zh: '给行命名的元素的 id。用 `children` 在行里放入名称以外的内容时使用。',
  },
  'An item was pressed, or Enter or Space on it.': {
    ja: '項目が押されたか、その上で Enter か Space が押されました。',
    zh: '点击了某个项目，或在上面按了 Enter 或空格。',
  },
  'The id of the chosen item.': { ja: '選んだ項目の id。', zh: '已选项目的 id。' },
};
