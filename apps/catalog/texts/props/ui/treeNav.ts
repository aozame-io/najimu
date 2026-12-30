/** The descriptions of the props in treeNav of ui. */
export default {
  'What is in it. An empty list is a folder with nothing in it.': {
    ja: '中に入っているもの。空の配列は、何も入っていないフォルダです。',
    zh: '里面的内容。空列表表示一个空文件夹。',
  },
  'What is in it is on its way: `true`, or the words to say it with. It shows inside while the item is open, after the `children` that are there. Give an item that was never opened `children: []`.':
    {
      ja: '中身を取ってきている途中です。`true` か、伝える言葉を渡します。項目が開いている間、中にある `children` の後に出ます。まだ開いたことのない項目には `children: []` を渡してください。',
      zh: '正在获取里面的内容：传入 `true`，或用来说明的文字。项目展开时显示在里面，位于已有的 `children` 之后。从未展开过的项目请传入 `children: []`。',
    },
  'What is in it could not be fetched: the sentence for the user. It counts before `loading`.': {
    ja: '中身を取ってこられなかったときに、使う人に見せる文。`loading` より先に出ます。',
    zh: '里面的内容没有获取到时写给用户的句子。优先于 `loading`。',
  },
  'Makes the title a link, which can also be opened in a new tab. The app says with `selected` which one shows.':
    {
      ja: '題をリンクにします。新しいタブでも開けます。今どれを見せているかは、アプリが `selected` で伝えます。',
      zh: '把标题变成链接，也可以在新标签页中打开。当前显示的是哪一项，由应用通过 `selected` 说明。',
    },
  'At the end of the row, a part of it: a `Badge`, an icon that says how it went.': {
    ja: '行の終わりに、行の一部として出すもの。`Badge` や、結果を表すアイコンなど。',
    zh: '显示在行尾、属于该行的内容：`Badge`、表示结果的图标等。',
  },
  'Buttons of their own at the end of the row, such as a `Menu`. A mouse sees them on the row it is over. With the keys, Tab goes from the row to them.':
    {
      ja: '行の終わりに置く、独立したボタン。`Menu` など。マウスでは、乗せている行だけに見えます。キーでは、行から Tab で移ります。',
      zh: '放在行尾的独立按钮，例如 `Menu`。使用鼠标时，只在所指的行上显示。使用键盘时，用 Tab 从该行移过去。',
    },
  'A small heading over its `children`, which are always there and not indented. The keys pass it by. Not in another section.':
    {
      ja: '`children` の上に出す小さい見出しにします。中身はいつも見えていて、字下げしません。キーは見出しを飛ばします。見出しの中に見出しは置けません。',
      zh: '让它成为 `children` 上方的小标题。里面的内容始终显示，也不缩进。键盘移动时会跳过它。不能放在另一个小标题里。',
    },
};
